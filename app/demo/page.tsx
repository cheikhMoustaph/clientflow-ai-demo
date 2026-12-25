'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Headphones,
  LayoutDashboard,
  Play,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Star,
  UserCircle2,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { SlaBadge } from '@/components/ops/SlaBadge';
import { Card, Modal, PriorityBadge, SentimentBadge, StatusBadge } from '@/components/ui/primitives';
import { computeKpis } from '@/lib/analytics';
import { analyzeTextWithFlowAi } from '@/lib/flow-ai';
import { COMMON_UI, DEPT_LABELS, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';

interface DemoScenario {
  step: number;
  title: { ar: string; fr: string; en: string };
  desc: { ar: string; fr: string; en: string };
  actionLabel: { ar: string; fr: string; en: string };
}

const SCENARIOS: DemoScenario[] = [
  {
    step: 1,
    title: { ar: 'السيناريو 1: العميل يبلّغ عن انقطاع الإنترنت', fr: 'Scénario 1 : Signalement de panne', en: 'Scenario 1: Customer reports internet outage' },
    desc: { ar: 'يفتح العميل في تفرغ زينه (نواكشوط) تذكرة انقطاع إنترنت منذ يومين من هاتفه.', fr: 'Un client à Tevragh Zeina signale une panne fibre depuis 2 jours.', en: 'A customer in Tevragh Zeina submits a 2-day fiber outage ticket from mobile.' },
    actionLabel: { ar: 'إرسال شكوى الانقطاع', fr: 'Envoyer la réclamation', en: 'Submit Outage Ticket' },
  },
  {
    step: 2,
    title: { ar: 'السيناريو 2: تحليل Flow AI وتحديد القسم والأولوية', fr: 'Scénario 2 : Analyse Flow AI', en: 'Scenario 2: Flow AI analyzes complaint' },
    desc: { ar: 'يصنف المحرك المحلي الشكوى فوراً: عمليات الشبكة، أولوية عالية، مشاعر محبطة.', fr: 'Le moteur local détecte : Opérations Réseau, priorité Haute, Frustré.', en: 'Local AI recommends Network Operations, High priority, and Frustrated sentiment.' },
    actionLabel: { ar: 'تشغيل تحليل Flow AI', fr: 'Lancer Flow AI', en: 'Run Flow AI Analysis' },
  },
  {
    step: 3,
    title: { ar: 'السيناريو 3: الموظف يعتمد الرد المقترح', fr: 'Scénario 3 : Approbation réponse IA', en: 'Scenario 3: Agent approves suggested reply' },
    desc: { ar: 'يراجع الموظف سجل العميل ويعتمد الرد المقترح فيظهر فوراً في شاشة هاتف العميل.', fr: 'L’agent approuve la réponse qui s’affiche immédiatement côté client.', en: 'Agent approves the draft reply and it syncs live to the customer phone.' },
    actionLabel: { ar: 'اعتماد وإرسال الرد', fr: 'Approuver et envoyer', en: 'Approve & Send Reply' },
  },
  {
    step: 4,
    title: { ar: 'السيناريو 4: اقتراب مهلة SLA وتصعيد المشرف', fr: 'Scénario 4 : Escalade SLA simulée', en: 'Scenario 4: SLA deadline triggers escalation' },
    desc: { ar: 'نقدّم الوقت المحاكى (+60 دقيقة) لتظهر حالة التصعيد وتنبيه المشرف دون انتظار ساعات.', fr: 'On avance l’horloge simulée (+60 min) pour déclencher l’escalade.', en: 'Advance simulated clock (+60 min) to trigger live SLA escalation immediately.' },
    actionLabel: { ar: 'تقديم الوقت (+60 د) وتصعيد', fr: 'Avancer (+60 min) et escalader', en: 'Advance Clock (+60m)' },
  },
  {
    step: 5,
    title: { ar: 'السيناريو 5: تجميع الشكاوى في حادثة شبكة', fr: 'Scénario 5 : Regroupement incident', en: 'Scenario 5: Group into network incident' },
    desc: { ar: 'تُربط التذكرة بحادثة تفرغ زينه النشطة (INC-2026-081) لمعالجة الأثر الجماعي.', fr: 'Liaison automatique à l’incident actif INC-2026-081.', en: 'Link this ticket to active incident INC-2026-081 in Nouakchott.' },
    actionLabel: { ar: 'ربط بالحادثة INC-2026-081', fr: 'Lier à l’incident', en: 'Link to Incident' },
  },
  {
    step: 6,
    title: { ar: 'السيناريو 6: حل التذكرة وإظهار استبيان الرضا', fr: 'Scénario 6 : Résolution et CSAT', en: 'Scenario 6: Resolve ticket & trigger CSAT' },
    desc: { ar: 'يغلق الموظف المشكلة كمحلولة ليظهر استبيان التقييم تلقائياً للعميل.', fr: 'La résolution déclenche l’enquête de satisfaction côté client.', en: 'Agent resolves ticket and the satisfaction survey unlocks for the customer.' },
    actionLabel: { ar: 'تحديد كمحلولة', fr: 'Marquer résolue', en: 'Mark Resolved' },
  },
  {
    step: 7,
    title: { ar: 'السيناريو 7: العميل يرسل تقييم 5 نجوم', fr: 'Scénario 7 : Évaluation client', en: 'Scenario 7: Customer submits rating' },
    desc: { ar: 'يُرسل تقييم الرضا فيُحدّث مؤشر CSAT في لوحة الإدارة التنفيذية.', fr: 'La note met à jour les KPIs en temps réel.', en: 'Submitting a 5-star rating reconciles live into executive KPIs.' },
    actionLabel: { ar: 'إرسال تقييم 5 نجوم', fr: 'Noter 5 étoiles', en: 'Submit 5-Star Rating' },
  },
  {
    step: 8,
    title: { ar: 'السيناريو 8: تحديث مؤشرات لوحة الإدارة التنفيذية', fr: 'Scénario 8 : Mise à jour des KPIs', en: 'Scenario 8: Executive dashboard updates' },
    desc: { ar: 'تتحقق من انعكاس جميع التغييرات على الأرقام والمخططات في الوقت الفعلي.', fr: 'Vérification des chiffres actualisés dans le tableau de bord.', en: 'Verify every scenario action reflected live inside executive KPIs.' },
    actionLabel: { ar: 'استعراض لوحة الإدارة', fr: 'Ouvrir l’admin', en: 'Open Executive Admin' },
  },
];

export default function InteractiveDemoCenterPage() {
  const {
    state,
    setActiveRole,
    createTicket,
    addMessage,
    advanceSimulatedTime,
    escalateTicket,
    linkTicketToIncident,
    updateTicketStatus,
    submitSurvey,
    resetDemo,
  } = useClientFlow();

  const [stepIndex, setStepIndex] = useState(0);
  const [activeTicketId, setActiveTicketId] = useState('tkt-1500');
  const [demoTicketCreated, setDemoTicketCreated] = useState(false);
  const [aiRevealed, setAiRevealed] = useState(false);
  const [incidentRevealed, setIncidentRevealed] = useState(false);
  const [mobileView, setMobileView] = useState<'customer' | 'agent'>('customer');
  const [resetConfirm, setResetConfirm] = useState(false);
  const [lastEvent, setLastEvent] = useState<string | null>(null);

  const currentScenario = SCENARIOS[stepIndex];
  const ticket = useMemo(
    () => state.tickets.find((tk) => tk.id === activeTicketId) ?? state.tickets[0],
    [state.tickets, activeTicketId]
  );

  const ai = useMemo(
    () =>
      analyzeTextWithFlowAi({
        text: `${ticket.subject} ${ticket.description}`,
        customerSegment: 'consumer',
        explicitCategory: ticket.category,
        existingTickets: state.tickets.filter((tk) => tk.id !== ticket.id),
        customerId: ticket.customerId,
        city: ticket.city,
        articles: state.articles,
      }),
    [ticket, state.tickets, state.articles]
  );

  const kpis = useMemo(() => computeKpis(state.tickets, state), [state]);

  const executeStepAction = () => {
    switch (stepIndex) {
      case 0: {
        // Prevent duplicate ticket creation on repeated tour runs
        if (!demoTicketCreated) {
          const created = createTicket({
            subject: 'الإنترنت مقطوع عندي منذ يومين',
            description: 'الإنترنت مقطوع عندي منذ يومين واتصلت أكثر من مرة ولم يتم حل المشكلة.',
            category: 'internet_outage',
            serviceType: 'fiber',
            city: 'nouakchott',
          });
          setActiveTicketId(created.id);
          setDemoTicketCreated(true);
          setLastEvent(
            state.lang === 'ar'
              ? `تم إنشاء التذكرة ${created.ticketNumber} بنجاح دون تكرار.`
              : `Ticket ${created.ticketNumber} created cleanly.`
          );
        } else {
          setLastEvent(
            state.lang === 'ar'
              ? `تمت إعادة استخدام تذكرة الجولة ${ticket.ticketNumber} لمنع التكرار.`
              : `Reusing tour ticket ${ticket.ticketNumber} to avoid duplicates.`
          );
        }
        setStepIndex(1);
        break;
      }
      case 1:
        setAiRevealed(true);
        setLastEvent(state.lang === 'ar' ? 'تم تشغيل تحليل Flow AI وإظهار النتائج.' : 'Flow AI analysis executed.');
        setStepIndex(2);
        break;
      case 2: {
        const res = addMessage(ticket.id, ai.suggestedReply[state.lang], 'agent', { isAiAssisted: true });
        setLastEvent(
          res.duplicate
            ? state.lang === 'ar' ? 'تم منع إرسال رد مكرر.' : 'Duplicate reply prevented.'
            : state.lang === 'ar' ? 'تم اعتماد وإرسال الرد المقترح إلى هاتف العميل.' : 'Approved reply sent to customer.'
        );
        setStepIndex(3);
        break;
      }
      case 3:
        advanceSimulatedTime(60);
        escalateTicket(ticket.id, 'تصعيد تلقائي من مركز العرض بعد تقديم الوقت المحاكى (+60 دقيقة).');
        setLastEvent(state.lang === 'ar' ? 'تم تقديم الوقت المحاكى (+60 د) وتصعيد التذكرة.' : 'Clock advanced +60m and escalated.');
        setStepIndex(4);
        break;
      case 4:
        linkTicketToIncident(ticket.id, 'inc-nkc-01');
        setIncidentRevealed(true);
        setLastEvent(state.lang === 'ar' ? 'تم ربط التذكرة بالحادثة INC-2026-081 وتوثيقها في Audit Log.' : 'Linked to INC-2026-081.');
        setStepIndex(5);
        break;
      case 5:
        updateTicketStatus(ticket.id, 'resolved', 'agent');
        setLastEvent(state.lang === 'ar' ? 'تم حل التذكرة وإتاحة استبيان الرضا.' : 'Ticket resolved; CSAT unlocked.');
        setStepIndex(6);
        break;
      case 6:
        submitSurvey(ticket.id, 5, 'حل سريع ومتابعة واضحة خلال العرض التفاعلي.');
        setLastEvent(state.lang === 'ar' ? 'تم إرسال تقييم 5/5 وتحديث مؤشرات CSAT.' : '5-star CSAT submitted.');
        setStepIndex(7);
        break;
      default:
        break;
    }
  };

  const roles = [
    { id: 'customer' as const, href: '/customer', icon: UserCircle2, label: { ar: 'أنا عميل', fr: 'Je suis Client', en: 'I am a Customer' } },
    { id: 'agent' as const, href: '/agent', icon: Headphones, label: { ar: 'أنا موظف دعم', fr: 'Je suis Agent', en: 'I am an Agent' } },
    { id: 'supervisor' as const, href: '/supervisor', icon: ShieldCheck, label: { ar: 'أنا مشرف فريق', fr: 'Je suis Superviseur', en: 'I am a Supervisor' } },
    { id: 'admin' as const, href: '/admin', icon: LayoutDashboard, label: { ar: 'أنا مدير الشركة', fr: 'Je suis Directeur', en: 'I am an Executive' } },
  ];

  const isRtl = state.lang === 'ar';
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;
  const NextIcon = isRtl ? ChevronLeft : ChevronRight;

  return (
    <PortalShell
      title={state.lang === 'ar' ? 'مركز العرض التفاعلي الموحّد' : 'Interactive Guided Demo Center'}
      subtitle={
        state.lang === 'ar'
          ? 'جولة تفاعلية موجهة (~90 ثانية) تربط هاتف العميل بمكتب الدعم والمشرف والإدارة.'
          : 'A synchronized ~90-second guided tour connecting customer phone, agent desk, supervisor, and executive KPIs.'
      }
    >
      {/* Role Selector */}
      <div className="mb-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {roles.map((r) => {
          const Icon = r.icon;
          const active = state.activeRole === r.id;
          return (
            <Link
              key={r.id}
              href={r.href}
              onClick={() => setActiveRole(r.id)}
              className={`flex items-center gap-2.5 rounded-xl border p-3 text-xs font-bold transition-all ${
                active
                  ? 'border-[#155DFB] bg-[#155DFB] text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-800 hover:border-blue-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{t(r.label, state.lang)}</span>
            </Link>
          );
        })}
      </div>

      {/* Guided Tour Control Bar */}
      <Card className="mb-4 border-blue-200 bg-gradient-to-r from-[#0B1220] to-[#112240] p-4 text-white dark:border-cyan-500/30">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-cyan-300">
              <span>
                {state.lang === 'ar'
                  ? `الخطوة ${stepIndex + 1} من ${SCENARIOS.length}`
                  : `Step ${stepIndex + 1} of ${SCENARIOS.length}`}
              </span>
              <span className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-700">
                <span
                  className="block h-full bg-[#10B981] transition-all"
                  style={{ width: `${((stepIndex + 1) / SCENARIOS.length) * 100}%` }}
                />
              </span>
            </div>
            <h2 className="mt-1 text-base font-bold">{t(currentScenario.title, state.lang)}</h2>
            <p className="mt-0.5 text-xs text-slate-300">{t(currentScenario.desc, state.lang)}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStepIndex((s) => Math.max(0, s - 1))}
              disabled={stepIndex === 0}
              className="rounded-lg border border-slate-600 p-2 text-slate-200 disabled:opacity-40"
              aria-label="Previous step"
            >
              <PrevIcon className="h-4 w-4" />
            </button>

            {stepIndex < 7 ? (
              <button
                type="button"
                onClick={executeStepAction}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
              >
                <Play className="h-3.5 w-3.5" />
                {t(currentScenario.actionLabel, state.lang)}
              </button>
            ) : (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#06B6D4] px-4 py-2 text-xs font-bold text-slate-950"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                {t(currentScenario.actionLabel, state.lang)}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setStepIndex((s) => Math.min(SCENARIOS.length - 1, s + 1))}
              disabled={stepIndex === SCENARIOS.length - 1}
              className="rounded-lg border border-slate-600 p-2 text-slate-200 disabled:opacity-40"
              aria-label="Next step"
            >
              <NextIcon className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setStepIndex(0)}
              className="rounded-lg border border-slate-600 px-3 py-2 text-[11px] font-semibold text-slate-200 hover:bg-slate-800"
            >
              {state.lang === 'ar' ? 'إعادة الجولة' : 'Restart'}
            </button>
            <button
              type="button"
              onClick={() => setResetConfirm(true)}
              className="inline-flex items-center gap-1 rounded-lg border border-rose-500/50 px-3 py-2 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/15"
            >
              <RotateCcw className="h-3 w-3" />
              {t(COMMON_UI.actions.resetDemo, state.lang)}
            </button>
          </div>
        </div>
      </Card>

      {/* Mobile View Switcher */}
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1 lg:hidden dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          onClick={() => setMobileView('customer')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold ${
            mobileView === 'customer' ? 'bg-[#155DFB] text-white' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Smartphone className="h-3.5 w-3.5" />
          {state.lang === 'ar' ? 'هاتف العميل' : 'Customer Phone'}
        </button>
        <button
          type="button"
          onClick={() => setMobileView('agent')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold ${
            mobileView === 'agent' ? 'bg-[#155DFB] text-white' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Headphones className="h-3.5 w-3.5" />
          {state.lang === 'ar' ? 'مكتب الدعم' : 'Agent Desk'}
        </button>
      </div>

      {/* Synchronized Split Screen */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT: Customer Smartphone Simulation */}
        <div className={`lg:col-span-5 ${mobileView === 'customer' ? 'block' : 'hidden lg:block'}`}>
          <div className="mx-auto max-w-[390px] rounded-[36px] border-[6px] border-[#0B1220] bg-white p-4 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto mb-3 h-1.5 w-20 rounded-full bg-slate-200 dark:bg-slate-700" />
            <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2 dark:border-slate-800">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#155DFB]">NOVA TELECOM</p>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  {state.lang === 'ar' ? 'تطبيق خدمة العملاء' : 'Customer Self-Service'}
                </p>
              </div>
              <StatusBadge status={ticket.status} lang={state.lang} />
            </div>

            <div className="mb-2 rounded-xl bg-slate-50 p-2.5 text-[11px] dark:bg-slate-800">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[#155DFB] dark:text-cyan-400">
                  {ticket.ticketNumber}
                </span>
                <PriorityBadge priority={ticket.priority} lang={state.lang} />
              </div>
              <p className="mt-1 font-bold text-slate-900 dark:text-white">{ticket.subject}</p>
            </div>

            <div className="max-h-72 space-y-2 overflow-y-auto py-2">
              {ticket.messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl px-3 py-2 text-[11px] leading-relaxed ${
                    m.authorType === 'customer'
                      ? 'ms-6 bg-[#155DFB] text-white'
                      : m.authorType === 'system'
                        ? 'bg-slate-100 text-center text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        : 'me-6 border border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                  }`}
                >
                  <p className="mb-0.5 text-[9px] font-bold opacity-80">{m.authorName}</p>
                  {m.body}
                </div>
              ))}
            </div>

            {ticket.survey && (
              <div className="mt-2 flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200">
                <span className="font-bold">CSAT Submitted</span>
                <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  {ticket.survey.rating}/5
                </span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Connected Employee Workspace & Live KPI Snapshot */}
        <div className={`space-y-4 lg:col-span-7 ${mobileView === 'agent' ? 'block' : 'hidden lg:block'}`}>
          <Card className="p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Headphones className="h-4 w-4 text-[#155DFB]" />
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {state.lang === 'ar' ? 'مكتب الدعم المتصل مباشرة' : 'Synchronized Agent Workspace'}
                </span>
              </div>
              <SlaBadge
                ticket={ticket}
                nowIso={state.simulatedNowIso}
                policies={state.slaPolicies}
                lang={state.lang}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-cyan-200 bg-cyan-50/40 p-3 dark:border-cyan-500/30 dark:bg-cyan-500/5">
                <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#155DFB] dark:text-cyan-300">
                  <Bot className="h-4 w-4" />
                  Flow AI Analysis
                </p>
                {aiRevealed ? (
                  <>
                    <div className="mt-2 space-y-1 text-xs">
                      <p><strong>{state.lang === 'ar' ? 'القسم:' : 'Dept:'}</strong> {DEPT_LABELS[ai.departmentId][state.lang]}</p>
                      <p><strong>{state.lang === 'ar' ? 'المشاعر:' : 'Sentiment:'}</strong> <SentimentBadge sentiment={ai.sentiment} lang={state.lang} /></p>
                      <p><strong>{state.lang === 'ar' ? 'مؤشر محاكاة:' : 'Simulated fit:'}</strong> {ai.confidence}%</p>
                    </div>
                    {ai.repeatedComplaintDetected && (
                      <p className="mt-2 flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        {state.lang === 'ar' ? 'شكوى متكررة مرصودة' : 'Repeated complaint detected'}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                    {state.lang === 'ar'
                      ? 'بانتظار تنفيذ الخطوة 2 لعرض نتيجة تحليل Flow AI.'
                      : 'Pending Step 2 execution to reveal Flow AI results.'}
                  </p>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 dark:border-slate-800 dark:bg-slate-800/40">
                <p className="mb-1 text-xs font-bold text-slate-900 dark:text-white">
                  {state.lang === 'ar' ? 'الوقت المحاكى والحادثة' : 'Simulated Clock & Incident'}
                </p>
                <p className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300" dir="ltr">
                  <Clock className="h-3.5 w-3.5 text-[#06B6D4]" />
                  +{state.simulatedOffsetMinutes} min
                </p>
                <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-300">
                  {incidentRevealed ? (
                    <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {state.lang === 'ar' ? 'مرتبطة بالحادثة: INC-2026-081' : 'Linked: INC-2026-081'}
                    </span>
                  ) : (
                    state.lang === 'ar' ? 'غير مرتبطة بحادثة بعد (الخطوة 5)' : 'Not linked yet (Step 5)'
                  )}
                </p>
              </div>
            </div>
            {stepIndex === 7 && (
              <div className="mt-3 rounded-xl border border-cyan-400/40 bg-cyan-500/10 p-3.5 text-xs">
                <p className="font-bold text-[#22D3EE]">
                  {state.lang === 'ar' ? 'اكتملت الجولة التفاعلية بنجاح' : 'Guided Tour Completed'}
                </p>
                <p className="mt-1 text-slate-200">
                  {state.lang === 'ar'
                    ? `الحالة النهائية: ${ticket.status} · التقييم: ${ticket.survey?.rating ?? 5}/5 · تم تحديث مؤشرات الإدارة وسجل التدقيق.`
                    : `Final status: ${ticket.status} · CSAT: ${ticket.survey?.rating ?? 5}/5 · KPIs and Audit Log updated.`}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setStepIndex(0)}
                    className="rounded-lg border border-slate-500 px-3 py-1.5 font-semibold text-white"
                  >
                    {state.lang === 'ar' ? 'العودة للجولة' : 'Restart Tour'}
                  </button>
                  <a
                    href="https://cheikhmoustaph.com/ar#contact"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-[#2563EB] px-3 py-1.5 font-bold text-white"
                  >
                    {state.lang === 'ar' ? 'اطلب نظاماً مشابهاً' : 'Request Similar System'} ↗
                  </a>
                </div>
              </div>
            )}
            {lastEvent && (
              <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-[11px] font-semibold text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200">
                {lastEvent}
              </div>
            )}

            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 p-2.5 text-center dark:border-slate-800">
                <p className="text-[10px] text-slate-500">{state.lang === 'ar' ? 'التذاكر' : 'Total'}</p>
                <p className="text-lg font-bold tabular-nums">{kpis.totalTickets}</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-2.5 text-center dark:border-slate-800">
                <p className="text-[10px] text-slate-500">{state.lang === 'ar' ? 'مصعّدة' : 'Escalated'}</p>
                <p className="text-lg font-bold text-rose-600 tabular-nums">{kpis.escalatedTickets}</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-2.5 text-center dark:border-slate-800">
                <p className="text-[10px] text-slate-500">SLA %</p>
                <p className="text-lg font-bold text-emerald-600 tabular-nums">{kpis.slaComplianceRate}%</p>
              </div>
              <div className="rounded-xl border border-slate-200 p-2.5 text-center dark:border-slate-800">
                <p className="text-[10px] text-slate-500">CSAT</p>
                <p className="text-lg font-bold text-amber-500 tabular-nums">{kpis.csatAverage}/5</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={resetConfirm}
        onClose={() => setResetConfirm(false)}
        title={t(COMMON_UI.actions.resetDemo, state.lang)}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {state.lang === 'ar'
            ? 'هل تريد إعادة ضبط بيئة العرض التفاعلية والعودة للسيناريو الأول؟'
            : 'Reset the demo environment and return to Scenario 1?'}
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setResetConfirm(false)}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
          >
            {t(COMMON_UI.actions.cancel, state.lang)}
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemo();
              setStepIndex(0);
              setActiveTicketId('tkt-1500');
              setResetConfirm(false);
            }}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white"
          >
            {t(COMMON_UI.actions.confirm, state.lang)}
          </button>
        </div>
      </Modal>
    </PortalShell>
  );
}
