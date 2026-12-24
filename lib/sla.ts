import type { Language, SlaPolicy, Ticket, TicketPriority, TicketSlaState } from './types';

export const DEFAULT_SLA_POLICIES: Record<TicketPriority, SlaPolicy> = {
  critical: {
    priority: 'critical',
    firstResponseMinutes: 15,
    resolutionMinutes: 120,
    warningThresholdPercent: 70,
    autoEscalateOnBreach: true,
    businessHoursOnly: false,
    label: {
      ar: 'حرجة — أول استجابة 15 د · الحل ساعتان',
      fr: 'Critique — 1ère réponse 15m · Résolution 2h',
      en: 'Critical — First response 15m · Resolution 2h',
    },
  },
  high: {
    priority: 'high',
    firstResponseMinutes: 30,
    resolutionMinutes: 240,
    warningThresholdPercent: 75,
    autoEscalateOnBreach: true,
    businessHoursOnly: false,
    label: {
      ar: 'عالية — أول استجابة 30 د · الحل 4 ساعات',
      fr: 'Haute — 1ère réponse 30m · Résolution 4h',
      en: 'High — First response 30m · Resolution 4h',
    },
  },
  medium: {
    priority: 'medium',
    firstResponseMinutes: 120,
    resolutionMinutes: 720,
    warningThresholdPercent: 80,
    autoEscalateOnBreach: true,
    businessHoursOnly: true,
    label: {
      ar: 'متوسطة — أول استجابة ساعتان · الحل 12 ساعة',
      fr: 'Moyenne — 1ère réponse 2h · Résolution 12h',
      en: 'Medium — First response 2h · Resolution 12h',
    },
  },
  low: {
    priority: 'low',
    firstResponseMinutes: 480,
    resolutionMinutes: 2880,
    warningThresholdPercent: 85,
    autoEscalateOnBreach: false,
    businessHoursOnly: true,
    label: {
      ar: 'منخفضة — أول استجابة 8 ساعات · الحل 48 ساعة',
      fr: 'Basse — 1ère réponse 8h · Résolution 48h',
      en: 'Low — First response 8h · Resolution 48h',
    },
  },
};

export function createInitialSlaState(
  createdAtIso: string,
  priority: TicketPriority,
  policies: Record<TicketPriority, SlaPolicy> = DEFAULT_SLA_POLICIES
): TicketSlaState {
  const policy = policies[priority];
  const createdMs = new Date(createdAtIso).getTime();
  return {
    firstResponseDueAt: new Date(createdMs + policy.firstResponseMinutes * 60_000).toISOString(),
    resolutionDueAt: new Date(createdMs + policy.resolutionMinutes * 60_000).toISOString(),
    accumulatedPauseMinutes: 0,
    firstResponseBreached: false,
    resolutionBreached: false,
    escalatedBySla: false,
  };
}

export interface SlaEvaluation {
  phase: 'first_response' | 'resolution' | 'completed' | 'paused';
  status: 'on_track' | 'warning' | 'breached' | 'met' | 'paused';
  remainingMinutes: number;
  targetMinutes: number;
  elapsedPercent: number;
  dueAtIso: string;
  firstResponseBreached: boolean;
  resolutionBreached: boolean;
}

export function evaluateTicketSla(
  ticket: Ticket,
  nowIso: string,
  policies: Record<TicketPriority, SlaPolicy> = DEFAULT_SLA_POLICIES
): SlaEvaluation {
  const policy = policies[ticket.priority];
  const nowMs = new Date(nowIso).getTime();
  const pauseBonusMs = (ticket.sla.accumulatedPauseMinutes || 0) * 60_000;

  if (ticket.status === 'resolved' || ticket.status === 'closed') {
    const resolvedMs = ticket.sla.resolvedAt
      ? new Date(ticket.sla.resolvedAt).getTime()
      : new Date(ticket.updatedAt).getTime();
    const resDueMs = new Date(ticket.sla.resolutionDueAt).getTime() + pauseBonusMs;
    const breached = ticket.sla.resolutionBreached || resolvedMs > resDueMs;
    return {
      phase: 'completed',
      status: breached ? 'breached' : 'met',
      remainingMinutes: Math.round((resDueMs - resolvedMs) / 60_000),
      targetMinutes: policy.resolutionMinutes,
      elapsedPercent: breached ? 100 : Math.min(100, Math.max(5, Math.round(((resolvedMs - new Date(ticket.createdAt).getTime()) / Math.max(1, policy.resolutionMinutes * 60_000)) * 100))),
      dueAtIso: new Date(resDueMs).toISOString(),
      firstResponseBreached: ticket.sla.firstResponseBreached,
      resolutionBreached: breached,
    };
  }

  if (ticket.status === 'waiting_customer' || ticket.sla.pausedAt) {
    const dueMs = (ticket.sla.firstRespondedAt
      ? new Date(ticket.sla.resolutionDueAt).getTime()
      : new Date(ticket.sla.firstResponseDueAt).getTime()) + pauseBonusMs;
    const targetMinutes = ticket.sla.firstRespondedAt
      ? policy.resolutionMinutes
      : policy.firstResponseMinutes;
    const pausedRefMs = ticket.sla.pausedAt ? new Date(ticket.sla.pausedAt).getTime() : nowMs;
    const remainingMinutes = Math.round((dueMs - pausedRefMs) / 60_000);
    const createdMs = new Date(ticket.createdAt).getTime();
    const elapsedPercent = Math.min(
      99,
      Math.max(4, Math.round(((pausedRefMs - createdMs - pauseBonusMs) / Math.max(1, targetMinutes * 60_000)) * 100))
    );
    return {
      phase: 'paused',
      status: 'paused',
      remainingMinutes,
      targetMinutes,
      elapsedPercent,
      dueAtIso: new Date(dueMs).toISOString(),
      firstResponseBreached: ticket.sla.firstResponseBreached,
      resolutionBreached: ticket.sla.resolutionBreached,
    };
  }

  const createdMs = new Date(ticket.createdAt).getTime();
  const frDueMs = new Date(ticket.sla.firstResponseDueAt).getTime() + pauseBonusMs;
  const resDueMs = new Date(ticket.sla.resolutionDueAt).getTime() + pauseBonusMs;
  const frBreached = ticket.sla.firstRespondedAt
    ? new Date(ticket.sla.firstRespondedAt).getTime() > frDueMs
    : nowMs > frDueMs;
  const resBreached = nowMs > resDueMs;

  if (!ticket.sla.firstRespondedAt) {
    const remainingMinutes = Math.round((frDueMs - nowMs) / 60_000);
    const elapsedPercent = Math.max(
      0,
      Math.min(100, Math.round(((nowMs - createdMs - pauseBonusMs) / Math.max(1, policy.firstResponseMinutes * 60_000)) * 100))
    );
    const status = frBreached
      ? 'breached'
      : elapsedPercent >= policy.warningThresholdPercent
        ? 'warning'
        : 'on_track';
    return {
      phase: 'first_response',
      status,
      remainingMinutes,
      targetMinutes: policy.firstResponseMinutes,
      elapsedPercent,
      dueAtIso: new Date(frDueMs).toISOString(),
      firstResponseBreached: frBreached,
      resolutionBreached: resBreached,
    };
  }

  const remainingMinutes = Math.round((resDueMs - nowMs) / 60_000);
  const elapsedPercent = Math.max(
    0,
    Math.min(100, Math.round(((nowMs - createdMs - pauseBonusMs) / Math.max(1, policy.resolutionMinutes * 60_000)) * 100))
  );
  const status = resBreached
    ? 'breached'
    : elapsedPercent >= policy.warningThresholdPercent
      ? 'warning'
      : 'on_track';

  return {
    phase: 'resolution',
    status,
    remainingMinutes,
    targetMinutes: policy.resolutionMinutes,
    elapsedPercent,
    dueAtIso: new Date(resDueMs).toISOString(),
    firstResponseBreached: frBreached,
    resolutionBreached: resBreached,
  };
}

export function formatRemainingDuration(minutes: number, lang: Language): string {
  const abs = Math.abs(minutes);
  const days = Math.floor(abs / 1440);
  const hours = Math.floor((abs % 1440) / 60);
  const mins = abs % 60;

  let body = '';
  if (days > 0) {
    body = lang === 'ar' ? `${days}ي ${hours}س` : `${days}d ${hours}h`;
  } else if (hours > 0) {
    body = lang === 'ar' ? `${hours}س ${mins}د` : `${hours}h ${mins}m`;
  } else {
    body = lang === 'ar' ? `${mins} د` : `${mins}m`;
  }

  if (minutes < 0) {
    if (lang === 'ar') return `تجاوز ${body}`;
    if (lang === 'fr') return `Dépassé ${body}`;
    return `Overdue ${body}`;
  }
  if (lang === 'ar') return `متبقٍ ${body}`;
  if (lang === 'fr') return `Reste ${body}`;
  return `${body} left`;
}
