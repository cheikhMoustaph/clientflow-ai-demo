import { CATEGORY_LABELS, DEPT_LABELS, SENTIMENT_LABELS } from './i18n';
import type {
  ClientFlowState,
  DepartmentId,
  Language,
  Sentiment,
  Ticket,
  TicketCategory,
  TicketStatus,
} from './types';

/**
 * Canonical single source of truth for ticket status classification.
 * Used identically across Executive Dashboard, Supervisor Dashboard,
 * Operations Map, Customer Portal, and Reports.
 */
export const OPEN_NON_ESCALATED_STATUSES: readonly TicketStatus[] = [
  'new',
  'open',
  'in_progress',
  'waiting_customer',
  'reopened',
];

export const ACTIVE_TICKET_STATUSES: readonly TicketStatus[] = [
  ...OPEN_NON_ESCALATED_STATUSES,
  'escalated',
];

export const CLOSED_TICKET_STATUSES: readonly TicketStatus[] = ['resolved', 'closed'];

export function isTicketOpenNonEscalated(ticket: Pick<Ticket, 'status'>): boolean {
  return OPEN_NON_ESCALATED_STATUSES.includes(ticket.status);
}

export function isTicketActive(ticket: Pick<Ticket, 'status'>): boolean {
  return ACTIVE_TICKET_STATUSES.includes(ticket.status);
}

export function isTicketResolvedOrClosed(ticket: Pick<Ticket, 'status'>): boolean {
  return CLOSED_TICKET_STATUSES.includes(ticket.status);
}

export interface DashboardKpis {
  totalTickets: number;
  /** Active non-escalated tickets */
  openTickets: number;
  /** All unresolved tickets = openTickets + escalatedTickets */
  activeTickets: number;
  resolvedTickets: number;
  escalatedTickets: number;
  reopenedTickets: number;
  avgFirstResponseMin: number;
  avgResolutionHours: number;
  slaComplianceRate: number;
  slaBreachedCount: number;
  csatAverage: number;
  csatResponses: number;
  fcrRate: number;
  reopenRate: number;
  aiAssistedRate: number;
  activeAgents: number;
  avgWorkloadPerAgent: number;
}

export function computeKpis(tickets: Ticket[], state: Pick<ClientFlowState, 'staff'>): DashboardKpis {
  const totalTickets = tickets.length;
  const openTickets = tickets.filter(isTicketOpenNonEscalated).length;
  const escalatedTickets = tickets.filter((t) => t.status === 'escalated').length;
  const activeTickets = openTickets + escalatedTickets;
  const resolvedTickets = tickets.filter(isTicketResolvedOrClosed).length;
  const reopenedTickets = tickets.filter((t) => t.reopenedCount > 0 || t.status === 'reopened').length;

  let frSum = 0;
  let frCount = 0;
  let resSum = 0;
  let resCount = 0;
  let slaMetCount = 0;
  let slaTotalCount = 0;
  let slaBreachedCount = 0;
  let csatSum = 0;
  let csatResponses = 0;
  let fcrCount = 0;
  let aiCount = 0;

  for (const t of tickets) {
    if (t.aiAssisted) aiCount++;
    if (t.sla.firstResponseBreached || t.sla.resolutionBreached) slaBreachedCount++;

    if (t.sla.firstRespondedAt) {
      const diff = (new Date(t.sla.firstRespondedAt).getTime() - new Date(t.createdAt).getTime()) / 60_000;
      if (diff >= 0 && diff < 20_000) {
        frSum += diff;
        frCount++;
      }
    }
    if (isTicketResolvedOrClosed(t)) {
      slaTotalCount++;
      if (!t.sla.resolutionBreached && !t.sla.firstResponseBreached) slaMetCount++;
      if (t.firstContactResolved) fcrCount++;
      if (t.sla.resolvedAt) {
        const diffH = (new Date(t.sla.resolvedAt).getTime() - new Date(t.createdAt).getTime()) / 3_600_000;
        if (diffH >= 0 && diffH < 500) {
          resSum += diffH;
          resCount++;
        }
      }
    }
    if (t.survey) {
      csatSum += t.survey.rating;
      csatResponses++;
    }
  }

  const agents = state.staff.filter((s) => s.role === 'agent');
  const activeAgents = agents.filter((a) => a.status === 'online' || a.status === 'busy').length;
  const avgWorkloadPerAgent = agents.length > 0 ? Number((activeTickets / agents.length).toFixed(1)) : 0;

  return {
    totalTickets,
    openTickets,
    activeTickets,
    resolvedTickets,
    escalatedTickets,
    reopenedTickets,
    avgFirstResponseMin: frCount > 0 ? Math.round(frSum / frCount) : 0,
    avgResolutionHours: resCount > 0 ? Number((resSum / resCount).toFixed(1)) : 0,
    slaComplianceRate: slaTotalCount > 0 ? Number(((slaMetCount / slaTotalCount) * 100).toFixed(1)) : 100,
    slaBreachedCount,
    csatAverage: csatResponses > 0 ? Number((csatSum / csatResponses).toFixed(2)) : 0,
    csatResponses,
    fcrRate: resolvedTickets > 0 ? Number(((fcrCount / resolvedTickets) * 100).toFixed(1)) : 0,
    reopenRate: totalTickets > 0 ? Number(((reopenedTickets / totalTickets) * 100).toFixed(1)) : 0,
    aiAssistedRate: totalTickets > 0 ? Number(((aiCount / totalTickets) * 100).toFixed(1)) : 0,
    activeAgents,
    avgWorkloadPerAgent,
  };
}

export function computeMonthlyTrends(tickets: Ticket[], lang: Language) {
  const buckets = new Map<
    string,
    { key: string; label: string; volume: number; resolved: number; slaMet: number; slaTotal: number; csatSum: number; csatCount: number }
  >();

  for (const t of tickets) {
    const d = new Date(t.createdAt);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    if (!buckets.has(key)) {
      const label = new Intl.DateTimeFormat(
        lang === 'ar' ? 'ar-MR' : lang === 'fr' ? 'fr-FR' : 'en-US',
        { month: 'short' }
      ).format(new Date(`${key}-01T12:00:00Z`));
      buckets.set(key, { key, label, volume: 0, resolved: 0, slaMet: 0, slaTotal: 0, csatSum: 0, csatCount: 0 });
    }
    const b = buckets.get(key)!;
    b.volume++;
    if (isTicketResolvedOrClosed(t)) {
      b.resolved++;
      b.slaTotal++;
      if (!t.sla.resolutionBreached && !t.sla.firstResponseBreached) b.slaMet++;
    }
    if (t.survey) {
      b.csatSum += t.survey.rating;
      b.csatCount++;
    }
  }

  return Array.from(buckets.values())
    .sort((a, b) => a.key.localeCompare(b.key))
    .slice(-6)
    .map((b) => ({
      month: b.label,
      volume: b.volume,
      resolved: b.resolved,
      sla: b.slaTotal > 0 ? Number(((b.slaMet / b.slaTotal) * 100).toFixed(1)) : 100,
      csat: b.csatCount > 0 ? Number((b.csatSum / b.csatCount).toFixed(2)) : 0,
    }));
}

export function computeByCategory(tickets: Ticket[], lang: Language) {
  const map = new Map<TicketCategory, number>();
  for (const t of tickets) map.set(t.category, (map.get(t.category) ?? 0) + 1);
  return Array.from(map.entries())
    .map(([category, count]) => ({
      category,
      name: CATEGORY_LABELS[category][lang],
      count,
    }))
    .sort((a, b) => b.count - a.count);
}

export function computeByDepartment(tickets: Ticket[], lang: Language) {
  const map = new Map<DepartmentId, { count: number; open: number; slaMet: number; slaTotal: number }>();
  for (const t of tickets) {
    const cur = map.get(t.departmentId) ?? { count: 0, open: 0, slaMet: 0, slaTotal: 0 };
    cur.count++;
    if (isTicketActive(t)) cur.open++;
    else {
      cur.slaTotal++;
      if (!t.sla.resolutionBreached && !t.sla.firstResponseBreached) cur.slaMet++;
    }
    map.set(t.departmentId, cur);
  }
  return Array.from(map.entries()).map(([deptId, v]) => ({
    departmentId: deptId,
    name: DEPT_LABELS[deptId][lang],
    count: v.count,
    open: v.open,
    sla: v.slaTotal > 0 ? Number(((v.slaMet / v.slaTotal) * 100).toFixed(1)) : 100,
  }));
}

export function computeBySentiment(tickets: Ticket[], lang: Language) {
  const order: Sentiment[] = ['positive', 'neutral', 'negative', 'frustrated'];
  const colors: Record<Sentiment, string> = {
    positive: '#10B981',
    neutral: '#22D3EE',
    negative: '#F59E0B',
    frustrated: '#EF4444',
  };
  return order.map((sentiment) => ({
    sentiment,
    name: SENTIMENT_LABELS[sentiment][lang],
    count: tickets.filter((t) => t.sentiment === sentiment).length,
    color: colors[sentiment],
  }));
}

export function computeAgentPerformance(tickets: Ticket[], state: Pick<ClientFlowState, 'staff'>) {
  const agents = state.staff.filter((s) => s.role === 'agent');
  return agents.map((agent) => {
    const assigned = tickets.filter((t) => t.assignedAgentId === agent.id);
    const active = assigned.filter(isTicketActive);
    const resolved = assigned.filter(isTicketResolvedOrClosed);
    const escalated = assigned.filter((t) => t.status === 'escalated');
    const slaMet = resolved.filter((t) => !t.sla.resolutionBreached && !t.sla.firstResponseBreached).length;
    const surveys = resolved.filter((t) => t.survey);
    const avgCsat =
      surveys.length > 0
        ? Number((surveys.reduce((acc, t) => acc + (t.survey?.rating ?? 0), 0) / surveys.length).toFixed(2))
        : 0;
    const qaTickets = resolved.filter((t) => t.qualityScore);
    const avgQuality =
      qaTickets.length > 0
        ? Math.round(qaTickets.reduce((acc, t) => acc + (t.qualityScore ?? 0), 0) / qaTickets.length)
        : 0;

    return {
      agent,
      total: assigned.length,
      active: active.length,
      resolved: resolved.length,
      escalated: escalated.length,
      slaRate: resolved.length > 0 ? Number(((slaMet / resolved.length) * 100).toFixed(1)) : 100,
      avgCsat,
      avgQuality,
    };
  });
}
