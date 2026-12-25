'use client';

import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  CreditCard,
  FileText,
  MessageSquare,
  Paperclip,
  Plus,
  RotateCcw,
  Search,
  Send,
  Star,
  Wifi,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { SlaBadge } from '@/components/ops/SlaBadge';
import { Card, EmptyState, KpiCard, Modal, PriorityBadge, StatusBadge } from '@/components/ui/primitives';
import {
  CATEGORY_LABELS,
  CITY_LABELS,
  COMMON_UI,
  DEPT_LABELS,
  INCIDENT_STATUS_LABELS,
  INVOICE_STATUS_LABELS,
  SERVICE_LABELS,
  SUBSCRIPTION_STATUS_LABELS,
  formatDateTime,
  formatMru,
  t,
} from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { CityId, ServiceType, TicketCategory } from '@/lib/types';
import { createTicketSchema, messageSchema } from '@/lib/validation';

export default function CustomerPortalPage() {
  const { state, createTicket, addMessage, submitSurvey, reopenTicket } = useClientFlow();
  const [tab, setTab] = useState<'overview' | 'tickets' | 'kb' | 'status'>('overview');
  const [selectedTicketId, setSelectedTicketId] = useState<string>('tkt-1500');
  const [createOpen, setCreateOpen] = useState(false);
  const [replyBody, setReplyBody] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [kbQuery, setKbQuery] = useState('');
  const [surveyRating, setSurveyRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [surveyComment, setSurveyComment] = useState('');
  const [formError, setFormError] = useState('');
  const [justCreated, setJustCreated] = useState<string | null>(null);

  const [newSubject, setNewSubject] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<TicketCategory>('internet_outage');
  const [newService, setNewService] = useState<ServiceType>('fiber');
  const [newCity, setNewCity] = useState<CityId>('nouakchott');
  const [newAttachment, setNewAttachment] = useState('');

  const customer = useMemo(
    () => state.customers.find((c) => c.id === state.activeCustomerId) ?? state.customers[0],
    [state.customers, state.activeCustomerId]
  );

  const myTickets = useMemo(
    () => state.tickets.filter((tk) => tk.customerId === customer.id),
    [state.tickets, customer.id]
  );

  const selectedTicket = useMemo(
    () => myTickets.find((tk) => tk.id === selectedTicketId) ?? myTickets[0] ?? null,
    [myTickets, selectedTicketId]
  );

  const outstandingAmount = customer.invoices
    .filter((inv) => inv.status !== 'paid')
    .reduce((acc, inv) => acc + inv.amountMru, 0);

  const publicArticles = useMemo(() => {
    const q = kbQuery.trim().toLowerCase();
    return state.articles.filter((a) => {
      if (a.audience !== 'both') return false;
      if (!q) return true;
      return (
        a.title.ar.toLowerCase().includes(q) ||
        a.title.fr.toLowerCase().includes(q) ||
        a.title.en.toLowerCase().includes(q) ||
        a.summary.ar.toLowerCase().includes(q) ||
        a.tags.some((tg) => tg.toLowerCase().includes(q))
      );
    });
  }, [state.articles, kbQuery]);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = createTicketSchema.safeParse({
      subject: newSubject,
      description: newDesc,
      category: newCategory,
      serviceType: newService,
      city: newCity,
      attachmentName: newAttachment || undefined,
    });
    if (!parsed.success) {
      setFormError(
        state.lang === 'ar'
          ? 'يرجى إدخال عنوان (5 أحرف على الأقل) ووصف واضح للشكوى (12 حرفاً على الأقل).'
          : 'Please enter a subject (5+ chars) and clear description (12+ chars).'
      );
      return;
    }
    setFormError('');
    const created = createTicket(parsed.data);
    setSelectedTicketId(created.id);
    setJustCreated(created.ticketNumber);
    setCreateOpen(false);
    setTab('tickets');
    setNewSubject('');
    setNewDesc('');
    setNewAttachment('');
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    const parsed = messageSchema.safeParse({ body: replyBody });
    if (!parsed.success) return;
    addMessage(selectedTicket.id, parsed.data.body, 'customer', {
      attachmentName: attachmentName || undefined,
    });
    setReplyBody('');
    setAttachmentName('');
  };

  const tabs = [
    { id: 'overview' as const, label: state.lang === 'ar' ? 'نظرة عامة' : state.lang === 'fr' ? 'Aperçu' : 'Overview' },
    {
      id: 'tickets' as const,
      label: `${state.lang === 'ar' ? 'تذاكري' : state.lang === 'fr' ? 'Mes tickets' : 'My Tickets'} (${myTickets.length})`,
    },
    {
      id: 'kb' as const,
      label: state.lang === 'ar' ? 'قاعدة المعرفة' : state.lang === 'fr' ? 'Base de connaissances' : 'Knowledge Base',
    },
    {
      id: 'status' as const,
      label: state.lang === 'ar' ? 'حالة الخدمة' : state.lang === 'fr' ? 'État du service' : 'Service Status',
    },
  ];

  return (
    <PortalShell
      title={
        state.lang === 'ar'
          ? `مرحباً، ${customer.name}`
          : state.lang === 'fr'
            ? `Bienvenue, ${customer.name}`
            : `Welcome, ${customer.name}`
      }
      subtitle={`${customer.accountCode} · ${CITY_LABELS[customer.city][state.lang]} — ${customer.neighborhood}`}
    >
      {justCreated && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              {state.lang === 'ar'
                ? `تم تسجيل طلبك بنجاح برقم: ${justCreated} وتحديث لوحة فريق الدعم فوراً.`
                : `Ticket ${justCreated} created and routed to Support immediately.`}
            </span>
          </div>
          <button type="button" onClick={() => setJustCreated(null)} className="text-xs font-bold underline">
            {t(COMMON_UI.actions.close, state.lang)}
          </button>
        </div>
      )}

      {/* Top Action Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
          {tabs.map((tb) => (
            <button
              key={tb.id}
              type="button"
              onClick={() => setTab(tb.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === tb.id
                  ? 'bg-[#155DFB] text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#155DFB] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          <span>
            {state.lang === 'ar'
              ? 'إنشاء طلب / شكوى جديدة'
              : state.lang === 'fr'
                ? 'Nouvelle demande'
                : 'New Support Request'}
          </span>
        </button>
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              label={state.lang === 'ar' ? 'الاشتراكات النشطة' : state.lang === 'fr' ? 'Abonnements actifs' : 'Active Subscriptions'}
              value={customer.subscriptions.length}
              icon={<Wifi className="h-4 w-4" />}
              tone="blue"
            />
            <KpiCard
              label={state.lang === 'ar' ? 'التذاكر المفتوحة' : state.lang === 'fr' ? 'Tickets ouverts' : 'Open Tickets'}
              value={myTickets.filter((tk) => tk.status !== 'resolved' && tk.status !== 'closed').length}
              icon={<MessageSquare className="h-4 w-4" />}
              tone="cyan"
            />
            <KpiCard
              label={state.lang === 'ar' ? 'الفواتير المستحقة (افتراضية)' : state.lang === 'fr' ? 'Factures en attente' : 'Outstanding Invoices'}
              value={formatMru(outstandingAmount, state.lang)}
              icon={<CreditCard className="h-4 w-4" />}
              tone={outstandingAmount > 0 ? 'amber' : 'emerald'}
            />
            <KpiCard
              label={state.lang === 'ar' ? 'حالة الشبكة بالمدينة' : state.lang === 'fr' ? 'État du réseau' : 'City Network Status'}
              value={
                state.incidents.some((i) => i.city === customer.city && i.status !== 'resolved')
                  ? state.lang === 'ar'
                    ? 'متابعة'
                    : state.lang === 'fr'
                      ? 'Suivi'
                      : 'Advisory'
                  : state.lang === 'ar'
                    ? 'مستقرة'
                    : state.lang === 'fr'
                      ? 'Stable'
                      : 'Normal'
              }
              icon={<AlertCircle className="h-4 w-4" />}
              tone="amber"
            />
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                {state.lang === 'ar' ? 'الاشتراكات والخدمات' : state.lang === 'fr' ? 'Services actifs' : 'Active Services'}
              </h2>
              <div className="space-y-3">
                {customer.subscriptions.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                  >
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {t(sub.planName, state.lang)}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500" dir="ltr">
                        {sub.msisdnOrCircuit} · {SERVICE_LABELS[sub.serviceType][state.lang]}
                      </p>
                    </div>
                    <div className="text-end">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          sub.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                        }`}
                      >
                        {SUBSCRIPTION_STATUS_LABELS[sub.status][state.lang]}
                      </span>
                      <p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {formatMru(sub.monthlyFeeMru, state.lang)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
                {state.lang === 'ar' ? 'الفواتير الافتراضية' : state.lang === 'fr' ? 'Factures fictives' : 'Fictional Invoices'}
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2 text-start font-semibold">#</th>
                      <th className="py-2 text-start font-semibold">{state.lang === 'ar' ? 'الشهر' : state.lang === 'fr' ? 'Mois' : 'Month'}</th>
                      <th className="py-2 text-start font-semibold">{state.lang === 'ar' ? 'المبلغ' : state.lang === 'fr' ? 'Montant' : 'Amount'}</th>
                      <th className="py-2 text-start font-semibold">{state.lang === 'ar' ? 'الحالة' : state.lang === 'fr' ? 'Statut' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customer.invoices.map((inv) => (
                      <tr key={inv.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800/70">
                        <td className="py-2.5 font-mono text-[11px]" dir="ltr">{inv.number}</td>
                        <td className="py-2.5" dir="ltr">{inv.month}</td>
                        <td className="py-2.5 font-semibold">{formatMru(inv.amountMru, state.lang)}</td>
                        <td className="py-2.5">
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              inv.status === 'paid'
                                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                            }`}
                          >
                            {INVOICE_STATUS_LABELS[inv.status][state.lang]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TICKETS TAB */}
      {tab === 'tickets' && (
        <div className="grid gap-4 lg:grid-cols-12">
          <Card className="p-3 lg:col-span-4">
            <h2 className="mb-3 px-1 text-sm font-bold text-slate-900 dark:text-white">
              {state.lang === 'ar' ? 'سجل التذاكر' : 'Ticket History'}
            </h2>
            {myTickets.length === 0 ? (
              <EmptyState title={state.lang === 'ar' ? 'لا توجد تذاكر بعد' : 'No tickets yet'} />
            ) : (
              <div className="max-h-[600px] space-y-2 overflow-y-auto pe-1">
                {myTickets.map((tk) => {
                  const active = selectedTicket?.id === tk.id;
                  return (
                    <button
                      key={tk.id}
                      type="button"
                      onClick={() => setSelectedTicketId(tk.id)}
                      className={`w-full rounded-xl border p-3 text-start transition-colors ${
                        active
                          ? 'border-[#155DFB] bg-blue-50/70 dark:border-cyan-500/60 dark:bg-blue-500/10'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#155DFB] dark:text-cyan-400">
                          {tk.ticketNumber}
                        </span>
                        <StatusBadge status={tk.status} lang={state.lang} />
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-xs font-bold text-slate-900 dark:text-white">
                        {tk.subject}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-slate-500">
                          {CATEGORY_LABELS[tk.category][state.lang]}
                        </span>
                        <PriorityBadge priority={tk.priority} lang={state.lang} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="flex flex-col p-4 lg:col-span-8">
            {!selectedTicket ? (
              <EmptyState title={state.lang === 'ar' ? 'اختر تذكرة لعرض المحادثة' : 'Select a ticket to inspect'} />
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#155DFB] dark:text-cyan-400">
                        {selectedTicket.ticketNumber}
                      </span>
                      <StatusBadge status={selectedTicket.status} lang={state.lang} />
                      <PriorityBadge priority={selectedTicket.priority} lang={state.lang} />
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900 dark:text-white">
                      {selectedTicket.subject}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {DEPT_LABELS[selectedTicket.departmentId][state.lang]} ·{' '}
                      {CITY_LABELS[selectedTicket.city][state.lang]}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <SlaBadge
                      ticket={selectedTicket}
                      nowIso={state.simulatedNowIso}
                      policies={state.slaPolicies}
                      lang={state.lang}
                    />
                    {(selectedTicket.status === 'resolved' || selectedTicket.status === 'closed') && (
                      <button
                        type="button"
                        onClick={() => reopenTicket(selectedTicket.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-orange-300 bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700 hover:bg-orange-100 dark:border-orange-500/40 dark:bg-orange-500/15 dark:text-orange-300"
                      >
                        <RotateCcw className="h-3 w-3" />
                        {t(COMMON_UI.actions.reopen, state.lang)}
                      </button>
                    )}
                  </div>
                </div>

                {/* Conversation Thread */}
                <div className="my-4 max-h-[340px] space-y-3 overflow-y-auto pe-1">
                  {selectedTicket.messages.map((msg) => {
                    const isCustomer = msg.authorType === 'customer';
                    const isSystem = msg.authorType === 'system';
                    if (isSystem) {
                      return (
                        <div key={msg.id} className="rounded-lg bg-slate-100 px-3 py-2 text-center text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {msg.body}
                        </div>
                      );
                    }
                    return (
                      <div key={msg.id} className={`flex ${isCustomer ? 'justify-end' : 'justify-start'}`}>
                        <div
                          className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                            isCustomer
                              ? 'bg-[#155DFB] text-white'
                              : 'border border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between gap-3 text-[10px] opacity-80">
                            <span className="font-bold">{msg.authorName}</span>
                            <span>{formatDateTime(msg.createdAt, state.lang)}</span>
                          </div>
                          <p className="leading-relaxed">{msg.body}</p>
                          {msg.attachments && msg.attachments.length > 0 && (
                            <div className="mt-2 inline-flex items-center gap-1 rounded-md bg-black/10 px-2 py-1 text-[10px]">
                              <Paperclip className="h-3 w-3" />
                              {msg.attachments[0].name}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Satisfaction Survey (when resolved & not yet submitted) */}
                {(selectedTicket.status === 'resolved' || selectedTicket.status === 'closed') && (
                  <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                    {selectedTicket.survey ? (
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-emerald-800 dark:text-emerald-200">
                          {state.lang === 'ar' ? 'شكراً لتقييمك الخدمة!' : 'Thank you for your feedback!'}
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                          <Star className="h-4 w-4 fill-amber-400" />
                          {selectedTicket.survey.rating}/5
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200">
                          {state.lang === 'ar'
                            ? 'قيّم جودة حل التذكرة (استبيان رضا العملاء CSAT)'
                            : 'Rate your support experience (CSAT Survey)'}
                        </p>
                        <div className="flex items-center gap-1.5">
                          {([1, 2, 3, 4, 5] as const).map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => setSurveyRating(r)}
                              className="rounded-lg p-1 hover:bg-white/70 dark:hover:bg-slate-800"
                              aria-label={`Rate ${r} stars`}
                            >
                              <Star
                                className={`h-5 w-5 ${
                                  r <= surveyRating ? 'fill-amber-400 text-amber-400' : 'text-slate-400'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <input
                            type="text"
                            value={surveyComment}
                            onChange={(e) => setSurveyComment(e.target.value)}
                            placeholder={state.lang === 'ar' ? 'ملاحظتك الاختيارية...' : 'Optional feedback...'}
                            className="flex-1 rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              submitSurvey(selectedTicket.id, surveyRating, surveyComment);
                              setSurveyComment('');
                            }}
                            className="rounded-lg bg-[#10B981] px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                          >
                            {t(COMMON_UI.actions.submit, state.lang)}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Reply Box */}
                <form onSubmit={handleSendReply} className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder={state.lang === 'ar' ? 'اكتب ردك أو تحديثك...' : 'Type your reply...'}
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-[#155DFB] dark:border-slate-700 dark:bg-slate-800"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#155DFB] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{t(COMMON_UI.actions.submit, state.lang)}</span>
                    </button>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <Paperclip className="h-3 w-3" />
                    <input
                      type="text"
                      value={attachmentName}
                      onChange={(e) => setAttachmentName(e.target.value)}
                      placeholder={state.lang === 'ar' ? 'اسم مرفق تجريبي (اختياري، مثل: router-photo.png)' : 'Demo attachment name (optional)'}
                      className="w-full max-w-xs rounded-md border border-dashed border-slate-300 bg-transparent px-2 py-1 text-[11px] outline-none dark:border-slate-700"
                    />
                  </div>
                </form>
              </>
            )}
          </Card>
        </div>
      )}

      {/* KB TAB */}
      {tab === 'kb' && (
        <div className="space-y-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={kbQuery}
              onChange={(e) => setKbQuery(e.target.value)}
              placeholder={t(COMMON_UI.actions.search, state.lang)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pe-4 ps-9 text-sm outline-none focus:border-[#155DFB] dark:border-slate-700 dark:bg-slate-900"
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {publicArticles.map((art) => (
              <Card key={art.id} className="p-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 font-mono font-bold text-[#155DFB] dark:text-cyan-400">
                    <BookOpen className="h-3.5 w-3.5" />
                    {art.code}
                  </span>
                  <span className="text-slate-400">v{art.version}</span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                  {t(art.title, state.lang)}
                </h3>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {t(art.summary, state.lang)}
                </p>
                <ol className="mt-3 list-inside list-decimal space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
                  {art.steps[state.lang].map((st, idx) => (
                    <li key={idx}>{st}</li>
                  ))}
                </ol>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* SERVICE STATUS TAB */}
      {tab === 'status' && (
        <div className="grid gap-4 md:grid-cols-2">
          {state.incidents.map((inc) => (
            <Card key={inc.id} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-slate-500">{inc.code}</span>
                <PriorityBadge priority={inc.severity} lang={state.lang} />
              </div>
              <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                {CITY_LABELS[inc.city][state.lang]} — {t(inc.title, state.lang)}
              </h3>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{t(inc.summary, state.lang)}</p>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                <span>{SERVICE_LABELS[inc.affectedService][state.lang]}</span>
                <span className="font-bold uppercase text-[#155DFB] dark:text-cyan-400">
                  {INCIDENT_STATUS_LABELS[inc.status][state.lang]}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* CREATE TICKET MODAL */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={state.lang === 'ar' ? 'إنشاء طلب دعم / شكوى جديدة' : 'Create Support Request'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {formError}
            </div>
          )}
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-200">
              {state.lang === 'ar' ? 'عنوان الطلب' : 'Subject'}
            </label>
            <input
              type="text"
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
              placeholder={state.lang === 'ar' ? 'مثال: الإنترنت مقطوع عندي منذ يومين' : 'e.g. Internet outage for two days'}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#155DFB] dark:border-slate-700 dark:bg-slate-800"
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">{state.lang === 'ar' ? 'الفئة' : 'Category'}</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as TicketCategory)}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                {(Object.keys(CATEGORY_LABELS) as TicketCategory[]).map((cat) => (
                  <option key={cat} value={cat}>{CATEGORY_LABELS[cat][state.lang]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">{state.lang === 'ar' ? 'الخدمة' : 'Service'}</label>
              <select
                value={newService}
                onChange={(e) => setNewService(e.target.value as ServiceType)}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                {(Object.keys(SERVICE_LABELS) as ServiceType[]).map((srv) => (
                  <option key={srv} value={srv}>{SERVICE_LABELS[srv][state.lang]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">{state.lang === 'ar' ? 'المدينة' : 'City'}</label>
              <select
                value={newCity}
                onChange={(e) => setNewCity(e.target.value as CityId)}
                className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2.5 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                {(Object.keys(CITY_LABELS) as CityId[]).map((c) => (
                  <option key={c} value={c}>{CITY_LABELS[c][state.lang]}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">{state.lang === 'ar' ? 'تفاصيل الشكوى' : 'Description'}</label>
            <textarea
              rows={4}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder={
                state.lang === 'ar'
                  ? 'الإنترنت مقطوع عندي منذ يومين واتصلت أكثر من مرة ولم يتم حل المشكلة.'
                  : 'Describe your issue in detail...'
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#155DFB] dark:border-slate-700 dark:bg-slate-800"
              required
            />
          </div>
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold">
              <FileText className="h-3.5 w-3.5 text-slate-400" />
              {state.lang === 'ar' ? 'مرفق تجريبي (اختياري)' : 'Demo attachment filename (optional)'}
            </label>
            <input
              type="text"
              value={newAttachment}
              onChange={(e) => setNewAttachment(e.target.value)}
              placeholder="ont-los-light.jpg"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
            >
              {t(COMMON_UI.actions.cancel, state.lang)}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#155DFB] px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              {t(COMMON_UI.actions.submit, state.lang)}
            </button>
          </div>
        </form>
      </Modal>
    </PortalShell>
  );
}
