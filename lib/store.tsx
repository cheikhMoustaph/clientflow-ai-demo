'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { analyzeTextWithFlowAi } from './flow-ai';
import { CATEGORY_LABELS, DEPT_LABELS } from './i18n';
import { BASE_DEMO_NOW, createInitialSeedState } from './seed-data';
import { createInitialSlaState, evaluateTicketSla } from './sla';
import type {
  AppNotification,
  AuditLogEntry,
  AutomationRule,
  ClientFlowState,
  CompanySettings,
  DemoRole,
  DepartmentId,
  KnowledgeArticle,
  Language,
  ServiceType,
  SlaPolicy,
  ThemeMode,
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  CityId,
} from './types';

const STORAGE_KEY = 'clientflow_ai_demo_state_v1';

interface PersistedOverlay {
  version: number;
  lang: Language;
  theme: ThemeMode;
  activeRole: DemoRole;
  activeCustomerId: string;
  activeAgentId: string;
  activeSupervisorId: string;
  simulatedOffsetMinutes: number;
  modifiedTickets: Ticket[];
  createdTickets: Ticket[];
  slaPolicies: Record<TicketPriority, SlaPolicy>;
  automations: AutomationRule[];
  automationExecutions: ClientFlowState['automationExecutions'];
  notifications: AppNotification[];
  auditLogs: AuditLogEntry[];
  settings: CompanySettings;
  articles: KnowledgeArticle[];
  incidents: ClientFlowState['incidents'];
  lastResetAt: string;
}

interface CreateTicketPayload {
  subject: string;
  description: string;
  category: TicketCategory;
  serviceType: ServiceType;
  city: CityId;
  customerId?: string;
  attachmentName?: string;
}

interface ClientFlowContextValue {
  state: ClientFlowState;
  hydrated: boolean;
  setLang: (lang: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  setActiveRole: (role: DemoRole) => void;
  setActiveCustomer: (customerId: string) => void;
  setActiveAgent: (agentId: string) => void;
  advanceSimulatedTime: (minutes: number) => void;
  resetSimulatedTime: () => void;
  resetDemo: () => void;
  createTicket: (payload: CreateTicketPayload) => Ticket;
  addMessage: (
    ticketId: string,
    body: string,
    authorType: 'customer' | 'agent' | 'supervisor',
    options?: { isAiAssisted?: boolean; attachmentName?: string; actorNameOverride?: string }
  ) => { sent: boolean; duplicate?: boolean };
  logAiDecision: (ticketId: string, decision: 'AI_APPROVE' | 'AI_EDIT' | 'AI_REJECT', detail: string) => void;
  addInternalNote: (ticketId: string, note: string, isCoaching?: boolean) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus, actorRole?: DemoRole) => void;
  updateTicketPriority: (ticketId: string, priority: TicketPriority) => void;
  reassignTicket: (ticketId: string, agentId: string, departmentId?: DepartmentId) => void;
  escalateTicket: (ticketId: string, reason: string) => void;
  approveEscalation: (ticketId: string, note?: string) => void;
  submitSurvey: (ticketId: string, rating: 1 | 2 | 3 | 4 | 5, comment: string) => void;
  reopenTicket: (ticketId: string, reason?: string) => void;
  setFollowUpReminder: (ticketId: string, reminder: string) => void;
  linkTicketToIncident: (ticketId: string, incidentId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toggleAutomation: (ruleId: string) => void;
  updateSlaPolicy: (priority: TicketPriority, patch: Partial<SlaPolicy>) => void;
  updateCompanySettings: (patch: Partial<CompanySettings>) => void;
  updateArticle: (articleId: string, patch: { titleAr?: string; summaryAr?: string; contentAr?: string }) => void;
  addArticle: (article: Omit<KnowledgeArticle, 'id' | 'code' | 'views' | 'helpfulCount' | 'updatedAt' | 'version' | 'versions'>) => void;
}

const ClientFlowContext = createContext<ClientFlowContextValue | null>(null);

function saveOverlay(state: ClientFlowState, touchedIds: Set<string>, createdIds: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    const overlay: PersistedOverlay = {
      version: state.version,
      lang: state.lang,
      theme: state.theme,
      activeRole: state.activeRole,
      activeCustomerId: state.activeCustomerId,
      activeAgentId: state.activeAgentId,
      activeSupervisorId: state.activeSupervisorId,
      simulatedOffsetMinutes: state.simulatedOffsetMinutes,
      modifiedTickets: state.tickets.filter((t) => touchedIds.has(t.id) && !createdIds.has(t.id)),
      createdTickets: state.tickets.filter((t) => createdIds.has(t.id)),
      slaPolicies: state.slaPolicies,
      automations: state.automations,
      automationExecutions: state.automationExecutions.slice(0, 60),
      notifications: state.notifications.slice(0, 40),
      auditLogs: state.auditLogs.slice(0, 120),
      settings: state.settings,
      articles: state.articles,
      incidents: state.incidents,
      lastResetAt: state.lastResetAt,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(overlay));
  } catch {
    // Gracefully ignore storage quota issues in restricted browsers
  }
}

function hydrateState(seed: ClientFlowState): {
  state: ClientFlowState;
  touched: Set<string>;
  created: Set<string>;
} {
  const touched = new Set<string>();
  const created = new Set<string>();
  if (typeof window === 'undefined') return { state: seed, touched, created };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { state: seed, touched, created };
    const overlay = JSON.parse(raw) as Partial<PersistedOverlay>;
    if (!overlay || overlay.version !== seed.version) return { state: seed, touched, created };

    const modifiedMap = new Map<string, Ticket>();
    for (const mt of overlay.modifiedTickets ?? []) {
      modifiedMap.set(mt.id, mt);
      touched.add(mt.id);
    }
    const createdTickets = overlay.createdTickets ?? [];
    for (const ct of createdTickets) {
      created.add(ct.id);
      touched.add(ct.id);
    }

    const baseTickets = seed.tickets.map((t) => modifiedMap.get(t.id) ?? t);
    const mergedTickets = [...createdTickets, ...baseTickets];
    const offset = typeof overlay.simulatedOffsetMinutes === 'number' ? overlay.simulatedOffsetMinutes : 0;

    return {
      state: {
        ...seed,
        lang: overlay.lang ?? seed.lang,
        theme: overlay.theme ?? seed.theme,
        activeRole: overlay.activeRole ?? seed.activeRole,
        activeCustomerId: overlay.activeCustomerId ?? seed.activeCustomerId,
        activeAgentId: overlay.activeAgentId ?? seed.activeAgentId,
        activeSupervisorId: overlay.activeSupervisorId ?? seed.activeSupervisorId,
        simulatedOffsetMinutes: offset,
        simulatedNowIso: new Date(new Date(BASE_DEMO_NOW).getTime() + offset * 60_000).toISOString(),
        tickets: mergedTickets,
        slaPolicies: overlay.slaPolicies ?? seed.slaPolicies,
        automations: overlay.automations ?? seed.automations,
        automationExecutions: overlay.automationExecutions ?? seed.automationExecutions,
        notifications: overlay.notifications ?? seed.notifications,
        auditLogs: overlay.auditLogs ?? seed.auditLogs,
        settings: overlay.settings ?? seed.settings,
        articles: overlay.articles ?? seed.articles,
        incidents: overlay.incidents ?? seed.incidents,
        lastResetAt: overlay.lastResetAt ?? seed.lastResetAt,
      },
      touched,
      created,
    };
  } catch {
    return { state: seed, touched, created };
  }
}

export function ClientFlowProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ClientFlowState>(() => createInitialSeedState());
  const [hydrated, setHydrated] = useState(false);
  const touchedRef = useRef<Set<string>>(new Set());
  const createdRef = useRef<Set<string>>(new Set());

  // Hydrate persisted overlay on client mount asynchronously to avoid cascading sync setState
  useEffect(() => {
    const id = window.setTimeout(() => {
      const seed = createInitialSeedState();
      const { state: next, touched, created } = hydrateState(seed);
      touchedRef.current = touched;
      createdRef.current = created;
      setState(next);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Sync HTML dir, lang, and dark class
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.lang, state.theme]);

  // Cross-tab synchronization
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === STORAGE_KEY) {
        const { state: next, touched, created } = hydrateState(createInitialSeedState());
        touchedRef.current = touched;
        createdRef.current = created;
        setState(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const commit = useCallback((updater: (prev: ClientFlowState) => ClientFlowState, touchedTicketId?: string, isNew?: boolean) => {
    setState((prev) => {
      const next = updater(prev);
      if (touchedTicketId) touchedRef.current.add(touchedTicketId);
      if (touchedTicketId && isNew) createdRef.current.add(touchedTicketId);
      saveOverlay(next, touchedRef.current, createdRef.current);
      return next;
    });
  }, []);

  const setLang = useCallback((lang: Language) => commit((s) => ({ ...s, lang })), [commit]);
  const setTheme = useCallback((theme: ThemeMode) => commit((s) => ({ ...s, theme })), [commit]);
  const setActiveRole = useCallback((activeRole: DemoRole) => commit((s) => ({ ...s, activeRole })), [commit]);
  const setActiveCustomer = useCallback((activeCustomerId: string) => commit((s) => ({ ...s, activeCustomerId })), [commit]);
  const setActiveAgent = useCallback((activeAgentId: string) => commit((s) => ({ ...s, activeAgentId })), [commit]);

  const advanceSimulatedTime = useCallback(
    (minutes: number) => {
      commit((prev) => {
        const nextOffset = prev.simulatedOffsetMinutes + minutes;
        const nextNowIso = new Date(new Date(BASE_DEMO_NOW).getTime() + nextOffset * 60_000).toISOString();
        const newNotifications: AppNotification[] = [];
        const newAudits: AuditLogEntry[] = [];
        const newExecs: ClientFlowState['automationExecutions'] = [];
        const autoEscalateRule = prev.automations.find((a) => a.id === 'auto-4' && a.enabled);

        const nextTickets = prev.tickets.map((t) => {
          if (t.status === 'resolved' || t.status === 'closed' || t.status === 'waiting_customer') return t;
          const ev = evaluateTicketSla(t, nextNowIso, prev.slaPolicies);
          const newlyFrBreached = ev.firstResponseBreached && !t.sla.firstResponseBreached;
          const newlyResBreached = ev.resolutionBreached && !t.sla.resolutionBreached;
          const newlyBreached = newlyFrBreached || newlyResBreached;

          if (newlyBreached) {
            touchedRef.current.add(t.id);
            const breachPhaseLabelAr = newlyFrBreached && !newlyResBreached
              ? 'مهلة أول استجابة (First Response)'
              : newlyResBreached
                ? 'مهلة الحل الكامل (Resolution)'
                : 'مهلة SLA';
            const shouldEscalate = Boolean(autoEscalateRule) && (t.priority === 'critical' || t.priority === 'high') && t.status !== 'escalated';
            if (newNotifications.length < 5) {
              newNotifications.push({
                id: `notif-sla-${Date.now()}-${t.id}`,
                title: {
                  ar: shouldEscalate ? `تصعيد تلقائي SLA (${breachPhaseLabelAr}): ${t.ticketNumber}` : `تحذير تجاوز ${breachPhaseLabelAr}: ${t.ticketNumber}`,
                  fr: shouldEscalate ? `Escalade auto SLA : ${t.ticketNumber}` : `Dépassement SLA : ${t.ticketNumber}`,
                  en: shouldEscalate ? `Auto SLA Escalation: ${t.ticketNumber}` : `SLA Breach Alert: ${t.ticketNumber}`,
                },
                body: {
                  ar: `تم تقديم الوقت المحاكى (+${minutes} دقيقة) وتجاوز ${breachPhaseLabelAr} للتذكرة.`,
                  fr: `L’heure simulée a avancé (+${minutes} min), dépassant l’échéance SLA.`,
                  en: `Simulated time advanced (+${minutes} min), breaching the active SLA phase.`,
                },
                createdAt: nextNowIso,
                read: false,
                targetRole: 'supervisor',
                severity: 'critical',
                ticketId: t.id,
              });
            }
            if (shouldEscalate && newExecs.length < 5) {
              newExecs.push({
                id: `exec-sla-${Date.now()}-${t.id}`,
                ruleId: 'auto-4',
                ticketNumber: t.ticketNumber,
                executedAt: nextNowIso,
                result: 'simulated',
                detail: {
                  ar: `تصعيد تلقائي بعد تجاوز ${breachPhaseLabelAr} (وقت محاكى).`,
                  fr: `Escalade automatique simulée suite au dépassement SLA.`,
                  en: `Simulated auto-escalation after active SLA phase expired.`,
                },
              });
            }
            return {
              ...t,
              status: shouldEscalate ? ('escalated' as const) : t.status,
              updatedAt: nextNowIso,
              sla: {
                ...t.sla,
                firstResponseBreached: ev.firstResponseBreached,
                resolutionBreached: ev.resolutionBreached,
                escalatedBySla: shouldEscalate ? true : t.sla.escalatedBySla,
              },
              messages: shouldEscalate
                ? [
                    ...t.messages,
                    {
                      id: `msg-sla-${Date.now()}-${t.id}`,
                      authorType: 'system' as const,
                      authorName: 'SLA Engine (محاكاة)',
                      body: `تم تصعيد التذكرة تلقائياً إلى المشرف المناوب بسبب تجاوز ${breachPhaseLabelAr} (وقت محاكى).`,
                      createdAt: nextNowIso,
                    },
                  ]
                : t.messages,
            };
          }
          return t;
        });

        newAudits.push({
          id: `aud-time-${Date.now()}`,
          timestamp: nextNowIso,
          actorName: 'Demo Time Control',
          actorRole: 'system',
          action: 'ADVANCE_SIMULATED_TIME',
          entityType: 'sla',
          entityRef: `+${minutes}m`,
          detail: `تقديم الوقت المحاكى إلى ${nextNowIso.slice(0, 16).replace('T', ' ')} UTC.`,
        });

        return {
          ...prev,
          simulatedOffsetMinutes: nextOffset,
          simulatedNowIso: nextNowIso,
          tickets: nextTickets,
          notifications: [...newNotifications, ...prev.notifications].slice(0, 40),
          automationExecutions: [...newExecs, ...prev.automationExecutions].slice(0, 60),
          auditLogs: [...newAudits, ...prev.auditLogs].slice(0, 120),
        };
      });
    },
    [commit]
  );

  const resetSimulatedTime = useCallback(() => {
    commit((prev) => ({
      ...prev,
      simulatedOffsetMinutes: 0,
      simulatedNowIso: BASE_DEMO_NOW,
    }));
  }, [commit]);

  const resetDemo = useCallback(() => {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore
      }
    }
    touchedRef.current = new Set();
    createdRef.current = new Set();
    const fresh = createInitialSeedState();
    fresh.lastResetAt = new Date().toISOString();
    setState(fresh);
  }, []);

  const createTicket = useCallback(
    (payload: CreateTicketPayload): Ticket => {
      let createdTicket!: Ticket;
      commit((prev) => {
        const customerId = payload.customerId ?? prev.activeCustomerId;
        const customer = prev.customers.find((c) => c.id === customerId) ?? prev.customers[0];
        const analysis = analyzeTextWithFlowAi({
          text: `${payload.subject} ${payload.description}`,
          customerSegment: customer.segment,
          explicitCategory: payload.category,
          existingTickets: prev.tickets,
          customerId: customer.id,
          city: payload.city,
          articles: prev.articles,
        });

        const nextSeq = 2501 + createdRef.current.size + prev.tickets.filter((t) => t.id.startsWith('tkt-new-')).length;
        const id = `tkt-new-${Date.now()}`;
        const ticketNumber = `NVT-2026-${nextSeq}`;
        const nowIso = prev.simulatedNowIso;

        const deptAgents = prev.staff.filter(
          (s) => s.role === 'agent' && s.departmentId === analysis.departmentId && s.status !== 'offline'
        );
        const assignedAgentId = prev.settings.autoAssignEnabled
          ? (deptAgents[0]?.id ?? 'agt-01')
          : undefined;
        const supervisor = prev.staff.find(
          (s) => s.role === 'supervisor' && s.departmentId === analysis.departmentId
        );

        const matchingIncident =
          payload.category === 'internet_outage'
            ? prev.incidents.find((i) => i.city === payload.city && i.status !== 'resolved')
            : undefined;

        createdTicket = {
          id,
          ticketNumber,
          customerId: customer.id,
          departmentId: analysis.departmentId,
          assignedAgentId,
          supervisorId: supervisor?.id ?? 'sup-01',
          category: payload.category,
          priority: analysis.priority,
          status: assignedAgentId ? 'open' : 'new',
          sentiment: analysis.sentiment,
          channel: 'portal',
          city: payload.city,
          serviceType: payload.serviceType,
          subject: payload.subject,
          description: payload.description,
          createdAt: nowIso,
          updatedAt: nowIso,
          reopenedCount: 0,
          firstContactResolved: false,
          aiAssisted: true,
          aiConfidence: analysis.confidence,
          incidentId: matchingIncident?.id,
          sla: createInitialSlaState(nowIso, analysis.priority, prev.slaPolicies),
          messages: [
            {
              id: `msg-${Date.now()}-1`,
              authorType: 'customer',
              authorName: customer.name,
              body: payload.description,
              createdAt: nowIso,
              attachments: payload.attachmentName
                ? [{ name: payload.attachmentName, sizeKb: 248, type: 'application/octet-stream' }]
                : undefined,
            },
            {
              id: `msg-${Date.now()}-sys`,
              authorType: 'system',
              authorName: 'Flow AI Routing (محاكاة)',
              body: `تم تصنيف التذكرة (${CATEGORY_LABELS[payload.category].ar}) وتوجيهها إلى قسم ${DEPT_LABELS[analysis.departmentId].ar} بأولوية ${analysis.priority}.`,
              createdAt: nowIso,
            },
          ],
          internalNotes: [
            {
              id: `note-${Date.now()}`,
              authorName: 'Flow AI (محاكاة)',
              note: analysis.explanation.ar,
              createdAt: nowIso,
            },
          ],
          coachingNotes: [],
          tags: [payload.category, analysis.priority, ...(analysis.repeatedComplaintDetected ? ['repeated'] : [])],
        };

        touchedRef.current.add(id);
        createdRef.current.add(id);

        const nextIncidents = matchingIncident
          ? prev.incidents.map((inc) =>
              inc.id === matchingIncident.id
                ? { ...inc, linkedTicketIds: [id, ...inc.linkedTicketIds] }
                : inc
            )
          : prev.incidents;

        return {
          ...prev,
          tickets: [createdTicket, ...prev.tickets],
          incidents: nextIncidents,
          notifications: [
            {
              id: `notif-new-${Date.now()}`,
              title: {
                ar: `تذكرة جديدة: ${ticketNumber}`,
                fr: `Nouveau ticket : ${ticketNumber}`,
                en: `New Ticket: ${ticketNumber}`,
              },
              body: {
                ar: `${customer.name} — ${payload.subject}`,
                fr: `${customer.name} — ${payload.subject}`,
                en: `${customer.name} — ${payload.subject}`,
              },
              createdAt: nowIso,
              read: false,
              targetRole: (analysis.sentiment === 'frustrated' ? 'supervisor' : 'agent') as AppNotification['targetRole'],
              severity: (analysis.priority === 'critical' || analysis.priority === 'high' ? 'warning' : 'info') as AppNotification['severity'],
              ticketId: id,
            },
            ...prev.notifications,
          ].slice(0, 40),
          automationExecutions: [
            {
              id: `exec-new-${Date.now()}`,
              ruleId: payload.category === 'billing_dispute' ? 'auto-2' : 'auto-1',
              ticketNumber,
              executedAt: nowIso,
              result: 'simulated' as const,
              detail: {
                ar: `تصنيف وتوجيه تلقائي إلى ${DEPT_LABELS[analysis.departmentId].ar}.`,
                fr: `Routage automatique vers ${DEPT_LABELS[analysis.departmentId].fr}.`,
                en: `Auto-routed to ${DEPT_LABELS[analysis.departmentId].en}.`,
              },
            },
            ...prev.automationExecutions,
          ].slice(0, 60),
          auditLogs: [
            {
              id: `aud-new-${Date.now()}`,
              timestamp: nowIso,
              actorName: customer.name,
              actorRole: 'customer' as const,
              action: 'CREATE_TICKET',
              entityType: 'ticket' as const,
              entityRef: ticketNumber,
              detail: payload.subject,
            },
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      });
      return createdTicket;
    },
    [commit]
  );

  const addMessage = useCallback(
    (
      ticketId: string,
      body: string,
      authorType: 'customer' | 'agent' | 'supervisor',
      options?: { isAiAssisted?: boolean; attachmentName?: string; actorNameOverride?: string }
    ): { sent: boolean; duplicate?: boolean } => {
      const trimmed = body.trim();
      if (!trimmed) return { sent: false };

      const existingTicket = state.tickets.find((t) => t.id === ticketId);
      const lastStaffOrSame = existingTicket?.messages
        .slice()
        .reverse()
        .find((m) => m.authorType === authorType);
      if (lastStaffOrSame && lastStaffOrSame.body.trim() === trimmed) {
        return { sent: false, duplicate: true };
      }

      commit((prev) => {
        const nowIso = prev.simulatedNowIso;
        const staffMember =
          authorType === 'agent'
            ? prev.staff.find((s) => s.id === prev.activeAgentId)
            : authorType === 'supervisor'
              ? prev.staff.find((s) => s.id === prev.activeSupervisorId)
              : undefined;
        const customer = prev.customers.find((c) => c.id === prev.activeCustomerId);
        const authorName =
          options?.actorNameOverride ??
          (authorType === 'customer' ? (customer?.name ?? 'العميل') : (staffMember?.name ?? 'فريق الدعم'));

        return {
          ...prev,
          tickets: prev.tickets.map((t) => {
            if (t.id !== ticketId) return t;
            const isStaffReply = authorType === 'agent' || authorType === 'supervisor';
            const firstRespondedAt = t.sla.firstRespondedAt ?? (isStaffReply ? nowIso : undefined);
            const nextStatus: TicketStatus =
              authorType === 'customer' && t.status === 'waiting_customer'
                ? 'in_progress'
                : isStaffReply && (t.status === 'new' || t.status === 'open')
                  ? 'in_progress'
                  : t.status;
            return {
              ...t,
              status: nextStatus,
              updatedAt: nowIso,
              aiAssisted: options?.isAiAssisted ? true : t.aiAssisted,
              sla: {
                ...t.sla,
                firstRespondedAt,
                pausedAt: authorType === 'customer' ? undefined : t.sla.pausedAt,
              },
              messages: [
                ...t.messages,
                {
                  id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  authorType,
                  authorName,
                  body: trimmed,
                  createdAt: nowIso,
                  isAiAssisted: options?.isAiAssisted,
                  attachments: options?.attachmentName
                    ? [{ name: options.attachmentName, sizeKb: 192, type: 'application/octet-stream' }]
                    : undefined,
                },
              ],
            };
          }),
          auditLogs: [
            {
              id: `aud-msg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              timestamp: nowIso,
              actorName: authorName,
              actorRole: authorType,
              action: options?.isAiAssisted ? 'APPROVE_AI_REPLY' : 'ADD_MESSAGE',
              entityType: 'ticket' as const,
              entityRef: prev.tickets.find((t) => t.id === ticketId)?.ticketNumber ?? ticketId,
              oldValue: existingTicket?.status,
              newValue: authorType === 'customer' ? 'customer_reply' : 'in_progress',
              detail: trimmed.slice(0, 140),
            },
            ...prev.auditLogs,
          ].slice(0, 150),
        };
      }, ticketId);
      return { sent: true };
    },
    [commit, state.tickets]
  );

  const logAiDecision = useCallback(
    (ticketId: string, decision: 'AI_APPROVE' | 'AI_EDIT' | 'AI_REJECT', detail: string) => {
      commit((prev) => {
        const nowIso = prev.simulatedNowIso;
        const actor = prev.staff.find((s) => s.id === prev.activeAgentId);
        const ticket = prev.tickets.find((t) => t.id === ticketId);
        return {
          ...prev,
          auditLogs: [
            {
              id: `aud-ai-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
              timestamp: nowIso,
              actorName: actor?.name ?? 'موظف الدعم',
              actorRole: 'agent' as const,
              action: decision,
              entityType: 'ticket' as const,
              entityRef: ticket?.ticketNumber ?? ticketId,
              detail,
            },
            ...prev.auditLogs,
          ].slice(0, 150),
        };
      });
    },
    [commit]
  );

  const addInternalNote = useCallback(
    (ticketId: string, note: string, isCoaching = false) => {
      commit((prev) => {
        const nowIso = prev.simulatedNowIso;
        const actor = isCoaching
          ? prev.staff.find((s) => s.id === prev.activeSupervisorId)
          : prev.staff.find((s) => s.id === prev.activeAgentId);
        const entry = {
          id: `note-${Date.now()}`,
          authorName: actor?.name ?? 'فريق الدعم',
          note,
          createdAt: nowIso,
        };
        return {
          ...prev,
          tickets: prev.tickets.map((t) =>
            t.id !== ticketId
              ? t
              : isCoaching
                ? { ...t, coachingNotes: [...t.coachingNotes, entry], updatedAt: nowIso }
                : { ...t, internalNotes: [...t.internalNotes, entry], updatedAt: nowIso }
          ),
        };
      }, ticketId);
    },
    [commit]
  );

  const updateTicketStatus = useCallback(
    (ticketId: string, status: TicketStatus, actorRole: DemoRole = 'agent') => {
      commit((prev) => {
        const nowIso = prev.simulatedNowIso;
        const target = prev.tickets.find((t) => t.id === ticketId);
        if (!target) return prev;

        const nextNotifications = [...prev.notifications];
        if (status === 'resolved') {
          nextNotifications.unshift({
            id: `notif-res-${Date.now()}`,
            title: {
              ar: `تم حل التذكرة ${target.ticketNumber}`,
              fr: `Ticket résolu : ${target.ticketNumber}`,
              en: `Ticket Resolved: ${target.ticketNumber}`,
            },
            body: {
              ar: 'يمكنك الآن تقييم الخدمة عبر استبيان الرضا داخل بوابة العميل.',
              fr: 'Vous pouvez maintenant évaluer le service via l’enquête CSAT.',
              en: 'You can now rate the service using the satisfaction survey.',
            },
            createdAt: nowIso,
            read: false,
            targetRole: 'customer',
            severity: 'success',
            ticketId,
          });
        }

        return {
          ...prev,
          tickets: prev.tickets.map((t) => {
            if (t.id !== ticketId) return t;
            const enteringPause = status === 'waiting_customer' && !t.sla.pausedAt;
            const leavingPause = t.status === 'waiting_customer' && status !== 'waiting_customer' && t.sla.pausedAt;
            const pauseDelta = leavingPause
              ? Math.max(0, Math.round((new Date(nowIso).getTime() - new Date(t.sla.pausedAt!).getTime()) / 60_000))
              : 0;

            return {
              ...t,
              status,
              updatedAt: nowIso,
              firstContactResolved:
                status === 'resolved'
                  ? t.messages.filter((m) => m.authorType === 'agent').length <= 1
                  : t.firstContactResolved,
              sla: {
                ...t.sla,
                resolvedAt: status === 'resolved' || status === 'closed' ? nowIso : t.sla.resolvedAt,
                pausedAt: enteringPause ? nowIso : leavingPause ? undefined : t.sla.pausedAt,
                accumulatedPauseMinutes: (t.sla.accumulatedPauseMinutes || 0) + pauseDelta,
              },
              messages: [
                ...t.messages,
                {
                  id: `msg-st-${Date.now()}`,
                  authorType: 'system' as const,
                  authorName: 'ClientFlow Lifecycle',
                  body: `تم تحديث حالة التذكرة إلى: ${status}.`,
                  createdAt: nowIso,
                },
              ],
            };
          }),
          notifications: nextNotifications.slice(0, 40),
          auditLogs: [
            {
              id: `aud-st-${Date.now()}`,
              timestamp: nowIso,
              actorName: actorRole === 'supervisor' ? 'المشرف المناوب' : 'موظف الدعم',
              actorRole,
              action: `STATUS_${status.toUpperCase()}`,
              entityType: 'ticket' as const,
              entityRef: target.ticketNumber,
              detail: `تغيير الحالة من ${target.status} إلى ${status}.`,
            },
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      }, ticketId);
    },
    [commit]
  );

  const updateTicketPriority = useCallback(
    (ticketId: string, priority: TicketPriority) => {
      commit((prev) => {
        const nowIso = prev.simulatedNowIso;
        const target = prev.tickets.find((t) => t.id === ticketId);
        if (!target) return prev;
        const newSla = createInitialSlaState(target.createdAt, priority, prev.slaPolicies);
        return {
          ...prev,
          tickets: prev.tickets.map((t) =>
            t.id !== ticketId
              ? t
              : {
                  ...t,
                  priority,
                  updatedAt: nowIso,
                  sla: {
                    ...t.sla,
                    firstResponseDueAt: newSla.firstResponseDueAt,
                    resolutionDueAt: newSla.resolutionDueAt,
                  },
                }
          ),
          auditLogs: [
            {
              id: `aud-pri-${Date.now()}`,
              timestamp: nowIso,
              actorName: 'فريق الدعم',
              actorRole: prev.activeRole,
              action: 'CHANGE_PRIORITY',
              entityType: 'ticket' as const,
              entityRef: target.ticketNumber,
              detail: `تغيير الأولوية إلى ${priority}.`,
            },
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      }, ticketId);
    },
    [commit]
  );

  const reassignTicket = useCallback(
    (ticketId: string, agentId: string, departmentId?: DepartmentId) => {
      commit((prev) => {
        const nowIso = prev.simulatedNowIso;
        const agent = prev.staff.find((s) => s.id === agentId);
        const target = prev.tickets.find((t) => t.id === ticketId);
        if (!target || !agent) return prev;
        return {
          ...prev,
          tickets: prev.tickets.map((t) =>
            t.id !== ticketId
              ? t
              : {
                  ...t,
                  assignedAgentId: agentId,
                  departmentId: departmentId ?? agent.departmentId,
                  updatedAt: nowIso,
                  messages: [
                    ...t.messages,
                    {
                      id: `msg-re-${Date.now()}`,
                      authorType: 'system' as const,
                      authorName: 'Assignment Engine',
                      body: `تم إعادة إسناد التذكرة إلى: ${agent.name}.`,
                      createdAt: nowIso,
                    },
                  ],
                }
          ),
          auditLogs: [
            {
              id: `aud-re-${Date.now()}`,
              timestamp: nowIso,
              actorName: 'المشرف المناوب',
              actorRole: prev.activeRole,
              action: 'REASSIGN_TICKET',
              entityType: 'ticket' as const,
              entityRef: target.ticketNumber,
              detail: `إعادة إسناد إلى ${agent.name}.`,
            },
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      }, ticketId);
    },
    [commit]
  );

  const escalateTicket = useCallback(
    (ticketId: string, reason: string) => {
      commit((prev) => {
        const nowIso = prev.simulatedNowIso;
        const target = prev.tickets.find((t) => t.id === ticketId);
        if (!target) return prev;
        return {
          ...prev,
          tickets: prev.tickets.map((t) =>
            t.id !== ticketId
              ? t
              : {
                  ...t,
                  status: 'escalated' as const,
                  priority: t.priority === 'low' || t.priority === 'medium' ? 'high' : t.priority,
                  updatedAt: nowIso,
                  messages: [
                    ...t.messages,
                    {
                      id: `msg-esc-${Date.now()}`,
                      authorType: 'system' as const,
                      authorName: 'Escalation Desk',
                      body: `تم تصعيد التذكرة للمشرف: ${reason}`,
                      createdAt: nowIso,
                    },
                  ],
                }
          ),
          notifications: [
            {
              id: `notif-esc-${Date.now()}`,
              title: {
                ar: `تصعيد تذكرة: ${target.ticketNumber}`,
                fr: `Escalade ticket : ${target.ticketNumber}`,
                en: `Ticket Escalated: ${target.ticketNumber}`,
              },
              body: { ar: reason, fr: reason, en: reason },
              createdAt: nowIso,
              read: false,
              targetRole: 'supervisor' as const,
              severity: 'critical' as const,
              ticketId,
            },
            ...prev.notifications,
          ].slice(0, 40),
          auditLogs: [
            {
              id: `aud-esc-${Date.now()}`,
              timestamp: nowIso,
              actorName: 'فريق الدعم',
              actorRole: prev.activeRole,
              action: 'ESCALATE_TICKET',
              entityType: 'ticket' as const,
              entityRef: target.ticketNumber,
              detail: reason,
            },
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      }, ticketId);
    },
    [commit]
  );

  const approveEscalation = useCallback(
    (ticketId: string, note?: string) => {
      commit((prev) => {
        const nowIso = prev.simulatedNowIso;
        const sup = prev.staff.find((s) => s.id === prev.activeSupervisorId);
        return {
          ...prev,
          tickets: prev.tickets.map((t) =>
            t.id !== ticketId
              ? t
              : {
                  ...t,
                  priority: 'critical' as const,
                  status: 'in_progress' as const,
                  updatedAt: nowIso,
                  coachingNotes: note
                    ? [
                        ...t.coachingNotes,
                        {
                          id: `coach-${Date.now()}`,
                          authorName: sup?.name ?? 'المشرف',
                          note,
                          createdAt: nowIso,
                        },
                      ]
                    : t.coachingNotes,
                  messages: [
                    ...t.messages,
                    {
                      id: `msg-app-${Date.now()}`,
                      authorType: 'supervisor' as const,
                      authorName: sup?.name ?? 'المشرف',
                      body: note || 'تم اعتماد التصعيد ورفع أولوية التذكرة إلى حرجة للمتابعة الفورية.',
                      createdAt: nowIso,
                    },
                  ],
                }
          ),
        };
      }, ticketId);
    },
    [commit]
  );

  const submitSurvey = useCallback(
    (ticketId: string, rating: 1 | 2 | 3 | 4 | 5, comment: string) => {
      commit((prev) => {
        const nowIso = prev.simulatedNowIso;
        const target = prev.tickets.find((t) => t.id === ticketId);
        if (!target) return prev;
        const lowScore = rating <= 2;
        return {
          ...prev,
          tickets: prev.tickets.map((t) =>
            t.id !== ticketId
              ? t
              : {
                  ...t,
                  updatedAt: nowIso,
                  survey: { rating, comment, submittedAt: nowIso },
                  followUpReminder: lowScore ? 'متابعة إلزامية مع العميل بسبب تقييم رضا منخفض.' : t.followUpReminder,
                }
          ),
          notifications: lowScore
            ? [
                {
                  id: `notif-low-${Date.now()}`,
                  title: {
                    ar: `تقييم رضا منخفض (${rating}/5): ${target.ticketNumber}`,
                    fr: `Note CSAT basse (${rating}/5) : ${target.ticketNumber}`,
                    en: `Low CSAT (${rating}/5): ${target.ticketNumber}`,
                  },
                  body: {
                    ar: comment || 'تم إنشاء مهمة متابعة داخلية للمشرف تلقائياً.',
                    fr: comment || 'Tâche de suivi superviseur créée automatiquement.',
                    en: comment || 'Supervisor follow-up task created automatically.',
                  },
                  createdAt: nowIso,
                  read: false,
                  targetRole: 'supervisor' as const,
                  severity: 'warning' as const,
                  ticketId,
                },
                ...prev.notifications,
              ].slice(0, 40)
            : prev.notifications,
          auditLogs: [
            {
              id: `aud-csat-${Date.now()}`,
              timestamp: nowIso,
              actorName: 'العميل (محاكاة)',
              actorRole: 'customer' as const,
              action: 'SUBMIT_CSAT',
              entityType: 'ticket' as const,
              entityRef: target.ticketNumber,
              detail: `تقييم الرضا: ${rating}/5`,
            },
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      }, ticketId);
    },
    [commit]
  );

  const reopenTicket = useCallback(
    (ticketId: string, reason = 'المشكلة ما زالت قائمة — طلب إعادة فتح من بوابة العميل.') => {
      commit((prev) => {
        const nowIso = prev.simulatedNowIso;
        const target = prev.tickets.find((t) => t.id === ticketId);
        if (!target) return prev;
        return {
          ...prev,
          tickets: prev.tickets.map((t) =>
            t.id !== ticketId
              ? t
              : {
                  ...t,
                  status: 'reopened' as const,
                  reopenedCount: (t.reopenedCount || 0) + 1,
                  updatedAt: nowIso,
                  messages: [
                    ...t.messages,
                    {
                      id: `msg-reopen-${Date.now()}`,
                      authorType: 'customer' as const,
                      authorName: prev.customers.find((c) => c.id === t.customerId)?.name ?? 'العميل',
                      body: reason,
                      createdAt: nowIso,
                    },
                  ],
                }
          ),
          auditLogs: [
            {
              id: `aud-reopen-${Date.now()}`,
              timestamp: nowIso,
              actorName: 'العميل (محاكاة)',
              actorRole: 'customer' as const,
              action: 'REOPEN_TICKET',
              entityType: 'ticket' as const,
              entityRef: target.ticketNumber,
              detail: reason,
            },
            ...prev.auditLogs,
          ].slice(0, 120),
        };
      }, ticketId);
    },
    [commit]
  );

  const setFollowUpReminder = useCallback(
    (ticketId: string, reminder: string) => {
      commit((prev) => ({
        ...prev,
        tickets: prev.tickets.map((t) => (t.id === ticketId ? { ...t, followUpReminder: reminder } : t)),
      }), ticketId);
    },
    [commit]
  );

  const linkTicketToIncident = useCallback(
    (ticketId: string, incidentId: string) => {
      commit((prev) => {
        const ticket = prev.tickets.find((t) => t.id === ticketId);
        const incident = prev.incidents.find((i) => i.id === incidentId);
        if (!ticket || !incident || ticket.incidentId === incidentId) return prev;
        const nowIso = prev.simulatedNowIso;
        return {
          ...prev,
          tickets: prev.tickets.map((t) => (t.id === ticketId ? { ...t, incidentId, updatedAt: nowIso } : t)),
          incidents: prev.incidents.map((inc) =>
            inc.id === incidentId && !inc.linkedTicketIds.includes(ticketId)
              ? { ...inc, linkedTicketIds: [ticketId, ...inc.linkedTicketIds] }
              : inc
          ),
          auditLogs: [
            {
              id: `aud-link-${Date.now()}`,
              timestamp: nowIso,
              actorName: prev.staff.find((s) => s.id === prev.activeSupervisorId)?.name ?? 'نظام التوجيه',
              actorRole: prev.activeRole,
              action: 'LINK_INCIDENT',
              entityType: 'incident' as const,
              entityRef: incident.code,
              oldValue: ticket.incidentId ?? 'none',
              newValue: incident.code,
              detail: `ربط التذكرة ${ticket.ticketNumber} بالحادثة ${incident.code}.`,
            },
            ...prev.auditLogs,
          ].slice(0, 150),
        };
      }, ticketId);
    },
    [commit]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [commit]
  );

  const markAllNotificationsRead = useCallback(() => {
    commit((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, [commit]);

  const toggleAutomation = useCallback(
    (ruleId: string) => {
      commit((prev) => ({
        ...prev,
        automations: prev.automations.map((a) => (a.id === ruleId ? { ...a, enabled: !a.enabled } : a)),
      }));
    },
    [commit]
  );

  const updateSlaPolicy = useCallback(
    (priority: TicketPriority, patch: Partial<SlaPolicy>) => {
      commit((prev) => ({
        ...prev,
        slaPolicies: {
          ...prev.slaPolicies,
          [priority]: { ...prev.slaPolicies[priority], ...patch },
        },
      }));
    },
    [commit]
  );

  const updateCompanySettings = useCallback(
    (patch: Partial<CompanySettings>) => {
      commit((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }));
    },
    [commit]
  );

  const updateArticle = useCallback(
    (articleId: string, patch: { titleAr?: string; summaryAr?: string; contentAr?: string }) => {
      commit((prev) => ({
        ...prev,
        articles: prev.articles.map((a) => {
          if (a.id !== articleId) return a;
          const nextVer = a.version + 1;
          return {
            ...a,
            version: nextVer,
            updatedAt: prev.simulatedNowIso,
            title: patch.titleAr ? { ...a.title, ar: patch.titleAr } : a.title,
            summary: patch.summaryAr ? { ...a.summary, ar: patch.summaryAr } : a.summary,
            content: patch.contentAr ? { ...a.content, ar: patch.contentAr } : a.content,
            versions: [
              { version: nextVer, updatedAt: prev.simulatedNowIso, updatedBy: 'مدير العرض', note: 'تحديث مباشر داخل بيئة العرض' },
              ...a.versions,
            ],
          };
        }),
      }));
    },
    [commit]
  );

  const addArticle = useCallback(
    (article: Omit<KnowledgeArticle, 'id' | 'code' | 'views' | 'helpfulCount' | 'updatedAt' | 'version' | 'versions'>) => {
      commit((prev) => {
        const nextIdx = prev.articles.length + 1;
        const created: KnowledgeArticle = {
          ...article,
          id: `kb-custom-${Date.now()}`,
          code: `KB-${800 + nextIdx}`,
          views: 1,
          helpfulCount: 0,
          updatedAt: prev.simulatedNowIso,
          version: 1,
          versions: [{ version: 1, updatedAt: prev.simulatedNowIso, updatedBy: 'مدير العرض', note: 'إضافة مقالة جديدة' }],
        };
        return { ...prev, articles: [created, ...prev.articles] };
      });
    },
    [commit]
  );

  const value = useMemo<ClientFlowContextValue>(
    () => ({
      state,
      hydrated,
      setLang,
      setTheme,
      setActiveRole,
      setActiveCustomer,
      setActiveAgent,
      advanceSimulatedTime,
      resetSimulatedTime,
      resetDemo,
      createTicket,
      addMessage,
      logAiDecision,
      addInternalNote,
      updateTicketStatus,
      updateTicketPriority,
      reassignTicket,
      escalateTicket,
      approveEscalation,
      submitSurvey,
      reopenTicket,
      setFollowUpReminder,
      linkTicketToIncident,
      markNotificationRead,
      markAllNotificationsRead,
      toggleAutomation,
      updateSlaPolicy,
      updateCompanySettings,
      updateArticle,
      addArticle,
    }),
    [
      state,
      hydrated,
      setLang,
      setTheme,
      setActiveRole,
      setActiveCustomer,
      setActiveAgent,
      advanceSimulatedTime,
      resetSimulatedTime,
      resetDemo,
      createTicket,
      addMessage,
      logAiDecision,
      addInternalNote,
      updateTicketStatus,
      updateTicketPriority,
      reassignTicket,
      escalateTicket,
      approveEscalation,
      submitSurvey,
      reopenTicket,
      setFollowUpReminder,
      linkTicketToIncident,
      markNotificationRead,
      markAllNotificationsRead,
      toggleAutomation,
      updateSlaPolicy,
      updateCompanySettings,
      updateArticle,
      addArticle,
    ]
  );

  return <ClientFlowContext.Provider value={value}>{children}</ClientFlowContext.Provider>;
}

export function useClientFlow() {
  const ctx = useContext(ClientFlowContext);
  if (!ctx) throw new Error('useClientFlow must be used within ClientFlowProvider');
  return ctx;
}
