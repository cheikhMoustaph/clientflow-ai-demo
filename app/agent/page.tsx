'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bot,
  Check,
  Clock,
  Edit3,
  Paperclip,
  Search,
  Send,
  ShieldAlert,
  User,
  X,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { SlaBadge } from '@/components/ops/SlaBadge';
import {
  Card,
  PriorityBadge,
  SentimentBadge,
  StatusBadge,
} from '@/components/ui/primitives';
import { analyzeTextWithFlowAi, summarizeConversation } from '@/lib/flow-ai';
import {
  CATEGORY_LABELS,
  CITY_LABELS,
  COMMON_UI,
  DEPT_LABELS,
  PRIORITY_LABELS,
  SERVICE_LABELS,
  STATUS_LABELS,
  formatDateTime,
  t,
} from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { TicketPriority, TicketStatus } from '@/lib/types';

export default function AgentWorkspacePage() {
  const {
    state,
    addMessage,
    logAiDecision,
    addInternalNote,
    updateTicketStatus,
    updateTicketPriority,
    reassignTicket,
    escalateTicket,
    setFollowUpReminder,
  } = useClientFlow();

  const [queueFilter, setQueueFilter] = useState<'all' | 'assigned' | 'unassigned' | 'priority'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>('tkt-1500');
  const [mobilePanel, setMobilePanel] = useState<'inbox' | 'chat' | 'context'>('chat');
  const [replyText, setReplyText] = useState('');
  const [noteText, setNoteText] = useState('');
  const [reminderText, setReminderText] = useState('');
  const [aiRejected, setAiRejected] = useState<Record<string, boolean>>({});
  const [kbSearch, setKbSearch] = useState('');
  const [actionNotice, setActionNotice] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);

  const queueCounts = useMemo(() => ({
    all: state.tickets.length,
    assigned: state.tickets.filter((tk) => tk.assignedAgentId === state.activeAgentId).length,
    unassigned: state.tickets.filter((tk) => !tk.assignedAgentId).length,
    priority: state.tickets.filter((tk) => tk.priority === 'critical' || tk.priority === 'high').length,
  }), [state.tickets, state.activeAgentId]);

  const PRIORITY_ORDER: Record<TicketPriority, number> = { critical: 0, high: 1, medium: 2, low: 3 };

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.tickets
      .filter((tk) => {
        if (queueFilter === 'assigned' && tk.assignedAgentId !== state.activeAgentId) return false;
        if (queueFilter === 'unassigned' && tk.assignedAgentId) return false;
        if (queueFilter === 'priority' && tk.priority !== 'critical' && tk.priority !== 'high') return false;
        if (!q) return true;
        return (
          tk.ticketNumber.toLowerCase().includes(q) ||
          tk.subject.toLowerCase().includes(q) ||
          tk.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) =>
        queueFilter === 'priority'
          ? PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
          : 0
      )
      .slice(0, 60);
  }, [state.tickets, queueFilter, searchQuery, state.activeAgentId]);

  const selectedTicket = useMemo(
    () => state.tickets.find((tk) => tk.id === selectedId) ?? filteredTickets[0] ?? state.tickets[0],
    [state.tickets, selectedId, filteredTickets]
  );

  const customer = useMemo(
    () => state.customers.find((c) => c.id === selectedTicket?.customerId) ?? state.customers[0],
    [state.customers, selectedTicket]
  );

  const previousComplaints = useMemo(
    () =>
      selectedTicket
        ? state.tickets.filter((tk) => tk.customerId === customer.id && tk.id !== selectedTicket.id).slice(0, 5)
        : [],
    [state.tickets, customer.id, selectedTicket]
  );

  const aiAnalysis = useMemo(() => {
    if (!selectedTicket) return null;
    return analyzeTextWithFlowAi({
      text: `${selectedTicket.subject} ${selectedTicket.description}`,
      customerSegment: customer.segment,
      explicitCategory: selectedTicket.category,
      existingTickets: state.tickets.filter((tk) => tk.id !== selectedTicket.id),
      customerId: customer.id,
      city: selectedTicket.city,
      articles: state.articles,
    });
  }, [selectedTicket, customer, state.tickets, state.articles]);

  const summary = useMemo(
    () => (selectedTicket ? summarizeConversation(selectedTicket) : null),
    [selectedTicket]
  );

  const matchingKb = useMemo(() => {
    const q = kbSearch.trim().toLowerCase();
    return state.articles
      .filter((a) => !q || a.title.ar.toLowerCase().includes(q) || a.title.en.toLowerCase().includes(q) || a.code.toLowerCase().includes(q))
      .slice(0, 4);
  }, [state.articles, kbSearch]);

  const agents = state.staff.filter((s) => s.role === 'agent');

  const assignedAgent = agents.find((a) => a.id === selectedTicket?.assignedAgentId);
  const actingAgent = agents.find((a) => a.id === state.activeAgentId);

  const handleAcceptAiReply = () => {
    if (!selectedTicket || !aiAnalysis) return;
    const res = addMessage(selectedTicket.id, aiAnalysis.suggestedReply[state.lang], 'agent', {
      isAiAssisted: true,
    });
    if (res.duplicate) {
      setActionNotice({
        type: 'warn',
        text:
          state.lang === 'ar'
            ? 'تم إرسال هذا الرد المقترح مسبقاً — مُنع الإرسال المكرر.'
            : state.lang === 'fr'
              ? 'Cette réponse suggérée a déjà été envoyée — doublon bloqué.'
              : 'This suggested reply was already sent — duplicate blocked.',
      });
      return;
    }
    logAiDecision(selectedTicket.id, 'AI_APPROVE', 'اعتماد وإرسال رد Flow AI المقترح.');
    setActionNotice({
      type: 'ok',
      text:
        state.lang === 'ar'
          ? 'تم اعتماد رد Flow AI وإرساله داخل المحاكاة.'
          : state.lang === 'fr'
            ? 'Réponse Flow AI approuvée et envoyée (simulation).'
            : 'Flow AI reply approved and sent (simulation).',
    });
    setReplyText('');
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    const res = addMessage(selectedTicket.id, replyText.trim(), 'agent');
    if (res.duplicate) {
      setActionNotice({
        type: 'warn',
        text:
          state.lang === 'ar'
            ? 'لا يمكن إرسال نفس الرد مرتين متتاليتين.'
            : state.lang === 'fr'
              ? 'Impossible d’envoyer deux fois le même message.'
              : 'Cannot send the exact same reply twice in a row.',
      });
      return;
    }
    setActionNotice(null);
    setReplyText('');
  };

  return (
    <PortalShell
      title={state.lang === 'ar' ? 'مكتب موظف الدعم الموحد' : 'Support Agent Workspace'}
      subtitle={
        state.lang === 'ar'
          ? 'صندوق الوارد الثلاثي اللوحات مع مساعد Flow AI (محاكاة محلية) ومراقبة SLA.'
          : 'Three-panel workspace with local Flow AI simulation and live SLA tracking.'
      }
    >
      {/* Mobile Panel Switcher */}
      {actionNotice && (
        <div
          className={`mb-3 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
            actionNotice.type === 'warn'
              ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200'
              : 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/10 dark:text-emerald-200'
          }`}
        >
          <span>{actionNotice.text}</span>
          <button type="button" onClick={() => setActionNotice(null)} className="underline">
            {t(COMMON_UI.actions.close, state.lang)}
          </button>
        </div>
      )}
      <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl border border-slate-200 bg-white p-1 lg:hidden dark:border-slate-800 dark:bg-slate-900">
        {(['inbox', 'chat', 'context'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setMobilePanel(p)}
            className={`rounded-lg py-2 text-xs font-bold ${
              mobilePanel === p ? 'bg-[#155DFB] text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            {p === 'inbox'
              ? state.lang === 'ar' ? 'الصندوق' : 'Inbox'
              : p === 'chat'
                ? state.lang === 'ar' ? 'المحادثة' : 'Thread'
                : state.lang === 'ar' ? 'السياق وAI' : 'AI & SLA'}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* LEFT PANEL: INBOX */}
        <Card
          className={`flex flex-col p-3 lg:col-span-3 lg:h-[740px] ${
            mobilePanel === 'inbox' ? 'block' : 'hidden lg:flex'
          }`}
        >
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute start-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(COMMON_UI.actions.search, state.lang)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pe-3 ps-8 text-xs outline-none focus:border-[#155DFB] dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="mb-2.5 grid grid-cols-4 gap-1 text-[10px]">
            {(
              [
                ['all', state.lang === 'ar' ? 'الكل' : state.lang === 'fr' ? 'Tous' : 'All', queueCounts.all],
                ['assigned', state.lang === 'ar' ? 'لي' : state.lang === 'fr' ? 'Moi' : 'Mine', queueCounts.assigned],
                ['unassigned', state.lang === 'ar' ? 'غير مسند' : state.lang === 'fr' ? 'Libre' : 'Open', queueCounts.unassigned],
                ['priority', state.lang === 'ar' ? 'أولوية' : state.lang === 'fr' ? 'Haute' : 'High', queueCounts.priority],
              ] as const
            ).map(([k, lbl, cnt]) => (
              <button
                key={k}
                type="button"
                onClick={() => setQueueFilter(k)}
                className={`rounded-md py-1 font-bold ${
                  queueFilter === k
                    ? 'bg-[#155DFB] text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {lbl} ({cnt})
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-2 overflow-y-auto pe-1">
            {filteredTickets.map((tk) => {
              const active = selectedTicket?.id === tk.id;
              return (
                <button
                  key={tk.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(tk.id);
                    setMobilePanel('chat');
                  }}
                  className={`w-full rounded-xl border p-2.5 text-start transition-colors ${
                    active
                      ? 'border-[#155DFB] bg-blue-50/70 dark:border-cyan-500/60 dark:bg-blue-500/10'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] font-bold text-[#155DFB] dark:text-cyan-400">
                      {tk.ticketNumber}
                    </span>
                    <PriorityBadge priority={tk.priority} lang={state.lang} />
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs font-bold text-slate-900 dark:text-white">
                    {tk.subject}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-1">
                    <StatusBadge status={tk.status} lang={state.lang} />
                    <SentimentBadge sentiment={tk.sentiment} lang={state.lang} />
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {/* CENTER PANEL: CONVERSATION & ACTIONS */}
        <Card
          className={`flex flex-col p-4 lg:col-span-5 lg:h-[740px] ${
            mobilePanel === 'chat' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {selectedTicket && (
            <>
              <div className="border-b border-slate-200 pb-3 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#155DFB] dark:text-cyan-400">
                      {selectedTicket.ticketNumber}
                    </span>
                    <StatusBadge status={selectedTicket.status} lang={state.lang} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <select
                      aria-label="Status"
                      value={selectedTicket.status}
                      onChange={(e) => updateTicketStatus(selectedTicket.id, e.target.value as TicketStatus, 'agent')}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-800"
                    >
                      {(Object.keys(STATUS_LABELS) as TicketStatus[]).map((st) => (
                        <option key={st} value={st}>{STATUS_LABELS[st][state.lang]}</option>
                      ))}
                    </select>
                    <select
                      aria-label="Priority"
                      value={selectedTicket.priority}
                      onChange={(e) => updateTicketPriority(selectedTicket.id, e.target.value as TicketPriority)}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold dark:border-slate-700 dark:bg-slate-800"
                    >
                      {(Object.keys(PRIORITY_LABELS) as TicketPriority[]).map((p) => (
                        <option key={p} value={p}>{PRIORITY_LABELS[p][state.lang]}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <h2 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  {selectedTicket.subject}
                </h2>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {state.lang === 'ar' ? 'الموظف المسند إليه:' : state.lang === 'fr' ? 'Assigné à :' : 'Assigned to:'}{' '}
                  <strong className="text-slate-700 dark:text-slate-200">{assignedAgent?.name ?? (state.lang === 'ar' ? 'غير مسند' : 'Unassigned')}</strong>
                  {' · '}
                  {state.lang === 'ar' ? 'منفذ الإجراء الحالي:' : state.lang === 'fr' ? 'Opérateur actif :' : 'Acting operator:'}{' '}
                  <strong className="text-[#155DFB] dark:text-[#22D3EE]">{actingAgent?.name ?? '—'}</strong>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <select
                    aria-label="Reassign agent"
                    value={selectedTicket.assignedAgentId ?? ''}
                    onChange={(e) => e.target.value && reassignTicket(selectedTicket.id, e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="">{state.lang === 'ar' ? 'إسناد لموظف...' : 'Assign agent...'}</option>
                    {agents.map((a) => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      escalateTicket(
                        selectedTicket.id,
                        state.lang === 'ar'
                          ? 'تصعيد من مكتب الدعم لمتابعة المشرف الفورية.'
                          : 'Escalated from Agent Workspace for supervisor attention.'
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 dark:bg-rose-500/15 dark:text-rose-300"
                  >
                    <ShieldAlert className="h-3 w-3" />
                    {t(COMMON_UI.actions.escalate, state.lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => updateTicketStatus(selectedTicket.id, 'resolved', 'agent')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300"
                  >
                    <Check className="h-3 w-3" />
                    {t(COMMON_UI.actions.resolve, state.lang)}
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="my-3 flex-1 space-y-2.5 overflow-y-auto pe-1">
                {selectedTicket.messages.map((msg) => {
                  const isStaff = msg.authorType === 'agent' || msg.authorType === 'supervisor';
                  if (msg.authorType === 'system') {
                    return (
                      <div key={msg.id} className="rounded-lg bg-slate-100 px-3 py-1.5 text-center text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        {msg.body}
                      </div>
                    );
                  }
                  return (
                    <div key={msg.id} className={`flex ${isStaff ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs ${
                          isStaff
                            ? 'bg-[#155DFB] text-white'
                            : 'border border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between gap-2 text-[10px] opacity-80">
                          <span className="font-bold">
                            {msg.authorName}
                            {msg.isAiAssisted ? ' · Flow AI' : ''}
                          </span>
                          <span>{formatDateTime(msg.createdAt, state.lang)}</span>
                        </div>
                        <p className="leading-relaxed">{msg.body}</p>
                        {msg.attachments && msg.attachments.length > 0 && (
                          <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-black/15 px-1.5 py-0.5 text-[10px]">
                            <Paperclip className="h-3 w-3" /> {msg.attachments[0].name}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply + Internal Note */}
              <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                <form onSubmit={handleSendReply} className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={state.lang === 'ar' ? 'اكتب رداً محاكى للعميل...' : 'Type simulated reply...'}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-[#155DFB] dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#155DFB] px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{t(COMMON_UI.actions.submit, state.lang)}</span>
                  </button>
                </form>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder={state.lang === 'ar' ? 'إضافة ملاحظة داخلية للفريق...' : 'Add internal note...'}
                    className="flex-1 rounded-lg border border-dashed border-amber-300 bg-amber-50/40 px-2.5 py-1.5 text-[11px] outline-none dark:border-amber-500/40 dark:bg-amber-500/5"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!noteText.trim()) return;
                      addInternalNote(selectedTicket.id, noteText.trim(), false);
                      setNoteText('');
                    }}
                    className="rounded-lg border border-amber-300 px-2.5 py-1.5 text-[11px] font-bold text-amber-800 dark:border-amber-500/40 dark:text-amber-300"
                  >
                    {state.lang === 'ar' ? 'ملاحظة' : 'Note'}
                  </button>
                </div>
                {selectedTicket.internalNotes.length > 0 && (
                  <div className="max-h-20 space-y-1 overflow-y-auto rounded-lg bg-amber-50/60 p-2 text-[11px] text-amber-900 dark:bg-amber-500/10 dark:text-amber-200">
                    {selectedTicket.internalNotes.map((n) => (
                      <p key={n.id}>
                        <strong>{n.authorName}:</strong> {n.note}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </Card>

        {/* RIGHT PANEL: CONTEXT + SLA + FLOW AI */}
        <div
          className={`space-y-4 lg:col-span-4 lg:h-[740px] lg:overflow-y-auto lg:pe-1 ${
            mobilePanel === 'context' ? 'block' : 'hidden lg:block'
          }`}
        >
          {selectedTicket && aiAnalysis && (
            <>
              {/* SLA Card */}
              <Card className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                    <Clock className="h-4 w-4 text-[#06B6D4]" />
                    {state.lang === 'ar' ? 'متابعة اتفاقية SLA' : 'SLA Monitor'}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-500">
                    {DEPT_LABELS[selectedTicket.departmentId][state.lang]}
                  </span>
                </div>
                <SlaBadge
                  ticket={selectedTicket}
                  nowIso={state.simulatedNowIso}
                  policies={state.slaPolicies}
                  lang={state.lang}
                  showBar
                />
                <div className="mt-3 flex gap-1.5">
                  <input
                    type="text"
                    value={reminderText}
                    onChange={(e) => setReminderText(e.target.value)}
                    placeholder={selectedTicket.followUpReminder || (state.lang === 'ar' ? 'تذكير متابعة...' : 'Follow-up reminder...')}
                    className="flex-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!reminderText.trim()) return;
                      setFollowUpReminder(selectedTicket.id, reminderText.trim());
                      setReminderText('');
                    }}
                    className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white dark:bg-slate-700"
                  >
                    {t(COMMON_UI.actions.save, state.lang)}
                  </button>
                </div>
              </Card>

              {/* Flow AI Assistance */}
              <Card className="border-cyan-200/80 bg-gradient-to-b from-blue-50/40 to-white p-4 dark:border-cyan-500/30 dark:from-slate-900 dark:to-slate-900">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#155DFB] dark:text-cyan-300">
                    <Bot className="h-4 w-4" />
                    Flow AI ({state.lang === 'ar' ? 'محاكاة محلية' : 'Local Sim'})
                  </span>
                  <span className="rounded-full bg-[#155DFB]/10 px-2 py-0.5 text-[10px] font-bold text-[#155DFB] dark:bg-cyan-500/15 dark:text-cyan-300">
                    {aiAnalysis.confidence}% confidence
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded-lg bg-white p-2 border border-slate-200/70 dark:bg-slate-800 dark:border-slate-700">
                    <span className="text-slate-400">{state.lang === 'ar' ? 'التصنيف' : 'Category'}</span>
                    <p className="font-bold text-slate-900 dark:text-white">{aiAnalysis.categoryLabel[state.lang]}</p>
                  </div>
                  <div className="rounded-lg bg-white p-2 border border-slate-200/70 dark:bg-slate-800 dark:border-slate-700">
                    <span className="text-slate-400">{state.lang === 'ar' ? 'القسم المقترح' : 'Department'}</span>
                    <p className="font-bold text-slate-900 dark:text-white">{DEPT_LABELS[aiAnalysis.departmentId][state.lang]}</p>
                  </div>
                  <div className="rounded-lg bg-white p-2 border border-slate-200/70 dark:bg-slate-800 dark:border-slate-700">
                    <span className="text-slate-400">{state.lang === 'ar' ? 'الأولوية' : 'Priority'}</span>
                    <p className="font-bold text-slate-900 dark:text-white">{PRIORITY_LABELS[aiAnalysis.priority][state.lang]}</p>
                  </div>
                  <div className="rounded-lg bg-white p-2 border border-slate-200/70 dark:bg-slate-800 dark:border-slate-700">
                    <span className="text-slate-400">{state.lang === 'ar' ? 'المشاعر' : 'Sentiment'}</span>
                    <div className="mt-0.5"><SentimentBadge sentiment={aiAnalysis.sentiment} lang={state.lang} /></div>
                  </div>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {aiAnalysis.explanation[state.lang]}
                </p>

                {summary && (
                  <p className="mt-2 rounded-lg bg-slate-100 p-2 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <strong>{state.lang === 'ar' ? 'الملخص:' : 'Summary:'}</strong> {summary[state.lang]}
                  </p>
                )}

                {aiAnalysis.repeatedComplaintDetected && (
                  <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    {state.lang === 'ar' ? 'تنبيه: شكوى متكررة / يُوصى بالتصعيد' : 'Repeated complaint detected — escalate'}
                  </div>
                )}

                {!aiRejected[selectedTicket.id] && (
                  <div className="mt-3 rounded-xl border border-blue-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800/80">
                    <p className="mb-1 text-[10px] font-bold uppercase text-[#155DFB] dark:text-cyan-400">
                      {state.lang === 'ar' ? 'الرد المقترح' : 'Suggested Reply'}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {aiAnalysis.suggestedReply[state.lang]}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={handleAcceptAiReply}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#10B981] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-600"
                      >
                        <Check className="h-3 w-3" />
                        {state.lang === 'ar' ? 'اعتماد وإرسال (محاكاة)' : 'Approve & Send'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplyText(aiAnalysis.suggestedReply[state.lang]);
                          logAiDecision(selectedTicket.id, 'AI_EDIT', 'نقل اقتراح Flow AI إلى صندوق الرد للتعديل.');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold dark:border-slate-600"
                      >
                        <Edit3 className="h-3 w-3" />
                        {t(COMMON_UI.actions.edit, state.lang)}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAiRejected((prev) => ({ ...prev, [selectedTicket.id]: true }));
                          logAiDecision(selectedTicket.id, 'AI_REJECT', 'رفض اقتراح Flow AI بواسطة الموظف.');
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 dark:border-rose-500/40"
                      >
                        <X className="h-3 w-3" />
                        {t(COMMON_UI.actions.reject, state.lang)}
                      </button>
                    </div>
                  </div>
                )}

                {aiAnalysis.matchedArticles.length > 0 && (
                  <div className="mt-3">
                    <p className="mb-1 text-[10px] font-bold uppercase text-slate-500">
                      {state.lang === 'ar' ? 'إجراءات قاعدة المعرفة المطابقة' : 'Matched KB Procedures'}
                    </p>
                    <div className="space-y-1">
                      {aiAnalysis.matchedArticles.map((art) => (
                        <div key={art.id} className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2 py-1.5 text-[11px] dark:bg-slate-800">
                          <BookOpen className="h-3 w-3 shrink-0 text-[#06B6D4]" />
                          <span className="font-mono font-bold text-slate-500">{art.code}</span>
                          <span className="truncate font-medium text-slate-800 dark:text-slate-200">{t(art.title, state.lang)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Card>

              {/* Customer Profile Card */}
              <Card className="p-4">
                <div className="flex items-center gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
                  <User className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">{customer.name}</p>
                    <p className="font-mono text-[10px] text-slate-500">
                      {customer.accountCode} · {CITY_LABELS[customer.city][state.lang]}
                    </p>
                  </div>
                </div>
                <div className="mt-2.5 space-y-1.5 text-[11px]">
                  {customer.subscriptions.map((sub) => (
                    <div key={sub.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 dark:bg-slate-800">
                      <span className="font-medium">{t(sub.planName, state.lang)}</span>
                      <span className="text-slate-500">{SERVICE_LABELS[sub.serviceType][state.lang]}</span>
                    </div>
                  ))}
                </div>
                {previousComplaints.length > 0 && (
                  <div className="mt-3">
                    <p className="mb-1 text-[10px] font-bold uppercase text-slate-400">
                      {state.lang === 'ar' ? 'شكاوى سابقة للعميل' : 'Previous Complaints'}
                    </p>
                    {previousComplaints.map((pc) => (
                      <div key={pc.id} className="flex items-center justify-between py-1 text-[11px]">
                        <span className="truncate text-slate-600 dark:text-slate-300">{CATEGORY_LABELS[pc.category][state.lang]}</span>
                        <ArrowRight className="h-3 w-3 shrink-0 text-slate-400" />
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Quick KB Search */}
              <Card className="p-4">
                <p className="mb-2 text-xs font-bold text-slate-900 dark:text-white">
                  {state.lang === 'ar' ? 'بحث سريع في قاعدة المعرفة' : 'Quick KB Search'}
                </p>
                <input
                  type="text"
                  value={kbSearch}
                  onChange={(e) => setKbSearch(e.target.value)}
                  placeholder="KB-101..."
                  className="mb-2 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
                <div className="space-y-1">
                  {matchingKb.map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => setReplyText(t(art.summary, state.lang))}
                      className="flex w-full items-center justify-between rounded-lg px-2 py-1 text-start text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <span className="truncate">{t(art.title, state.lang)}</span>
                      <span className="font-mono text-[10px] text-[#155DFB]">{art.code}</span>
                    </button>
                  ))}
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
