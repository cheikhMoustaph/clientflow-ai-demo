'use client';

import Link from 'next/link';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Headphones,
  Layers,
  ShieldCheck,
  Sparkles,
  UserCircle2,
  Workflow,
} from 'lucide-react';
import { DemoDisclosureBanner } from '@/components/layout/DemoDisclosureBanner';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Card } from '@/components/ui/primitives';
import { computeKpis } from '@/lib/analytics';
import { COMMON_UI, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';

export default function HomePage() {
  const { state } = useClientFlow();
  const isRtl = state.lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const kpis = computeKpis(state.tickets, state);

  const pillars = [
    {
      icon: Headphones,
      title: { ar: 'مكتب دعم موحد', fr: 'Espace agent unifié', en: 'Unified Agent Desk' },
      desc: {
        ar: 'صندوق وارد ثلاثي اللوحات يجمع المحادثة وسياق العميل ومؤشر SLA ومساعد Flow AI.',
        fr: 'Interface 3 colonnes réunissant conversation, contexte client, SLA et Flow AI.',
        en: 'Three-panel workspace uniting live conversation, customer context, SLA, and Flow AI.',
      },
    },
    {
      icon: Bot,
      title: { ar: 'ذكاء تشغيلي محلي (Flow AI)', fr: 'Intelligence Flow AI', en: 'Flow AI Simulation' },
      desc: {
        ar: 'تصنيف التذاكر، كشف المشاعر، اقتراح الردود، ورصد الشكاوى المتكررة بدون APIs مدفوعة.',
        fr: 'Classification, sentiment, réponses suggérées et détection de récurrence en local.',
        en: 'Local deterministic classification, sentiment, reply drafts, and repeat-issue detection.',
      },
    },
    {
      icon: Clock,
      title: { ar: 'إدارة اتفاقيات SLA', fr: 'Moteur SLA avancé', en: 'SLA Management Engine' },
      desc: {
        ar: 'سياسات مرنة مع عد تنازلي مباشر، إيقاف مؤقت، وتصعيد آلي مع تحكم بالوقت المحاكى.',
        fr: 'Politiques configurables, décompte direct, pause/reprise et escalade simulée.',
        en: 'Configurable policies with live countdown, pause/resume, and simulated time-jump escalation.',
      },
    },
    {
      icon: ShieldCheck,
      title: { ar: 'لوحة المشرف والجودة', fr: 'Supervision & Qualité', en: 'Supervisor & QA' },
      desc: {
        ar: 'متابعة أعباء الفريق، اعتماد التصعيدات، إعادة الإسناد، وملاحظات التدريب الداخلي.',
        fr: 'Charge équipe, validation d’escalades, réassignation et coaching interne.',
        en: 'Monitor workload, approve escalations, reassign tickets, and add coaching notes.',
      },
    },
    {
      icon: BarChart3,
      title: { ar: 'تحليلات تنفيذية حقيقية', fr: 'Analytique exécutive', en: 'Executive Analytics' },
      desc: {
        ar: 'جميع المؤشرات والرسوم البيانية تُحسب ديناميكياً من 1,500 تذكرة افتراضية مترابطة.',
        fr: 'Tous les KPIs sont calculés dynamiquement à partir de 1 500 tickets fictifs.',
        en: 'Every KPI and chart reconciles dynamically from 1,500 interconnected demo tickets.',
      },
    },
    {
      icon: Activity,
      title: { ar: 'خريطة الأعطال الإقليمية', fr: 'Carte des incidents', en: 'Regional Incident Map' },
      desc: {
        ar: 'مراقبة حوادث افتراضية في 7 مدن موريتانية وتجميع الشكاوى المتشابهة في حادثة واحدة.',
        fr: 'Suivi fictif sur 7 villes mauritaniennes et regroupement de réclamations.',
        en: 'Monitor fictional outages across 7 Mauritanian cities and group correlated tickets.',
      },
    },
  ];

  const lifecycle = [
    { ar: 'جديدة', fr: 'Nouveau', en: 'New' },
    { ar: 'مفتوحة', fr: 'Ouvert', en: 'Open' },
    { ar: 'قيد المعالجة', fr: 'En cours', en: 'In Progress' },
    { ar: 'بانتظار العميل', fr: 'En attente', en: 'Waiting' },
    { ar: 'مصعّدة', fr: 'Escaladé', en: 'Escalated' },
    { ar: 'تم الحل', fr: 'Résolu', en: 'Resolved' },
    { ar: 'مغلقة', fr: 'Fermé', en: 'Closed' },
    { ar: 'أُعيد فتحها', fr: 'Réouvert', en: 'Reopened' },
  ];

  const faqs = [
    {
      q: {
        ar: 'هل هذه البيانات والرسائل حقيقية؟',
        fr: 'Ces données et messages sont-ils réels ?',
        en: 'Are these records or messages real?',
      },
      a: {
        ar: 'لا. جميع العملاء والتذاكر والأعطال والمحادثات في شركة Nova Telecom بيانات افتراضية بالكامل لأغراض العرض التفاعلي في ملف الأعمال.',
        fr: 'Non. Toutes les données Nova Telecom sont strictement fictives et isolées dans le navigateur.',
        en: 'No. All Nova Telecom customers, tickets, incidents, and messages are strictly fictional and isolated inside your browser.',
      },
    },
    {
      q: {
        ar: 'كيف يعمل مساعد Flow AI بدون APIs خارجية؟',
        fr: 'Comment fonctionne Flow AI sans API payante ?',
        en: 'How does Flow AI work without paid APIs?',
      },
      a: {
        ar: 'يعتمد على محرك قواعد محلي حتمي يحلل النص بالعربية والفرنسية والإنجليزية ويسترجع إجراءات قاعدة المعرفة المدمجة دون إرسال أي بيانات خارج المتصفح.',
        fr: 'Il repose sur un moteur déterministe local multilingue connecté à la base de connaissances interne.',
        en: 'It uses a deterministic local multilingual engine grounded in the built-in 25-article knowledge base with zero external calls.',
      },
    },
    {
      q: {
        ar: 'هل يمكن تخصيص المنصة لشركة حقيقية؟',
        fr: 'La plateforme est-elle adaptable en production ?',
        en: 'Can this architecture be customized for a real company?',
      },
      a: {
        ar: 'نعم، يمكن ربطها بقاعدة بيانات مؤسسية، قنوات تواصل رسمية، أنظمة ERP/CRM، ونماذج ذكاء اصطناعي آمنة حسب متطلبات شركتك.',
        fr: 'Oui, elle peut être intégrée à vos bases de données, CRM et canaux officiels selon vos besoins.',
        en: 'Yes. It is architected to connect to enterprise databases, CRMs, official messaging channels, and secure AI providers.',
      },
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--cf-bg)]">
      <DemoDisclosureBanner />
      <SiteHeader />

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-[#0B1220] text-white dark:border-slate-800">
        <div className="cf-subtle-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-28 start-1/4 h-80 w-80 rounded-full bg-[#155DFB]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 end-1/4 h-72 w-72 rounded-full bg-[#06B6D4]/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ClientFlow AI · NOVA TELECOM (Mauritania Demo)</span>
              </div>

              <h1 className="mt-5 text-3xl font-extrabold leading-[1.2] tracking-tight text-white sm:text-5xl lg:text-[54px]">
                {t(COMMON_UI.brandHeadline, state.lang)}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {t(COMMON_UI.brandSubheadline, state.lang)}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#155DFB] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-900/40 transition-colors hover:bg-blue-600"
                >
                  <span>{t(COMMON_UI.ctaTryNow, state.lang)}</span>
                  <ArrowIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/customer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-900/70 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:border-cyan-400 hover:bg-slate-800"
                >
                  <span>{t(COMMON_UI.ctaExploreJourney, state.lang)}</span>
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  {state.customers.length.toLocaleString()} {state.lang === 'ar' ? 'عميل افتراضي' : 'Demo Customers'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  {state.tickets.length.toLocaleString()} {state.lang === 'ar' ? 'تذكرة دعم مترابطة' : 'Interconnected Tickets'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  {state.articles.length} {state.lang === 'ar' ? 'مقالة معرفة' : 'KB Articles'}
                </span>
              </div>
            </div>

            {/* Live interactive system preview card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-700/80 bg-slate-900/90 p-5 shadow-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                      {state.lang === 'ar' ? 'معاينة حية من بيانات العرض' : 'Live Demo Telemetry'}
                    </p>
                    <p className="text-sm font-bold text-white">NOVA TELECOM — Command Center</p>
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-400">
                    SLA {kpis.slaComplianceRate}%
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-slate-800 bg-[#0B1220] p-3">
                    <p className="text-[11px] text-slate-400">{state.lang === 'ar' ? 'إجمالي التذاكر' : 'Total Tickets'}</p>
                    <p className="mt-1 text-2xl font-bold text-white tabular-nums">{kpis.totalTickets}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#0B1220] p-3">
                    <p className="text-[11px] text-slate-400">{state.lang === 'ar' ? 'قيد المتابعة' : 'Open Queue'}</p>
                    <p className="mt-1 text-2xl font-bold text-cyan-400 tabular-nums">{kpis.openTickets}</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#0B1220] p-3">
                    <p className="text-[11px] text-slate-400">{state.lang === 'ar' ? 'متوسط الرضا' : 'Avg CSAT'}</p>
                    <p className="mt-1 text-2xl font-bold text-emerald-400 tabular-nums">{kpis.csatAverage}/5</p>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-[#0B1220] p-3">
                    <p className="text-[11px] text-slate-400">{state.lang === 'ar' ? 'مدعومة بـ Flow AI' : 'AI-Assisted'}</p>
                    <p className="mt-1 text-2xl font-bold text-blue-400 tabular-nums">{kpis.aiAssistedRate}%</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link href="/customer" className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 py-2.5 text-xs font-semibold text-white hover:border-cyan-400">
                    <UserCircle2 className="h-4 w-4 text-cyan-400" />
                    {t(COMMON_UI.nav.customer, state.lang)}
                  </Link>
                  <Link href="/agent" className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 py-2.5 text-xs font-semibold text-white hover:border-cyan-400">
                    <Headphones className="h-4 w-4 text-blue-400" />
                    {t(COMMON_UI.nav.agent, state.lang)}
                  </Link>
                  <Link href="/supervisor" className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 py-2.5 text-xs font-semibold text-white hover:border-cyan-400">
                    <ShieldCheck className="h-4 w-4 text-amber-400" />
                    {t(COMMON_UI.nav.supervisor, state.lang)}
                  </Link>
                  <Link href="/admin" className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/70 py-2.5 text-xs font-semibold text-white hover:border-cyan-400">
                    <Layers className="h-4 w-4 text-emerald-400" />
                    {t(COMMON_UI.nav.admin, state.lang)}
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CAPABILITIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#155DFB]">
            {state.lang === 'ar' ? 'قدرات المنصة المؤسسية' : 'Enterprise Capabilities'}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
            {state.lang === 'ar'
              ? 'منظومة متكاملة من بوابة العميل حتى التحليلات التنفيذية'
              : 'One cohesive workflow from customer intake to executive oversight'}
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <Card key={idx} className="p-6 transition-all hover:-translate-y-0.5 hover:border-blue-300 dark:hover:border-cyan-500/40">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#155DFB] dark:bg-blue-500/15 dark:text-cyan-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {t(p.title, state.lang)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {t(p.desc, state.lang)}
                </p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* LIFECYCLE */}
      <section className="border-y border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#06B6D4]">
                {state.lang === 'ar' ? 'دورة حياة التذكرة' : 'Ticket Lifecycle'}
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                {state.lang === 'ar'
                  ? 'كل انتقال حالة يحدّث جميع البوابات فوراً'
                  : 'Every status transition updates all connected portals'}
              </h2>
            </div>
            <Link href="/demo" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#155DFB] hover:underline">
              <Workflow className="h-4 w-4" />
              {state.lang === 'ar' ? 'جرّب السيناريو التفاعلي' : 'Try Interactive Tour'}
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {lifecycle.map((step, i) => (
              <div
                key={i}
                className="flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-4 text-center dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#155DFB] text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="mt-2.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                  {t(step, state.lang)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TARGET INDUSTRIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#10B981] dark:bg-emerald-500/15">
              <Building2 className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
              {state.lang === 'ar' ? 'مصممة لقطاعات الخدمة عالية الاعتمادية' : 'Built for High-Reliability Service Industries'}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {state.lang === 'ar'
                ? 'تركز ClientFlow AI على إدارة الشكاوى، التصعيد، اتفاقيات مستوى الخدمة وجودة الدعم المؤسسي في القطاعات التي لا تحتمل ضياع طلبات العملاء.'
                : 'ClientFlow AI focuses strictly on enterprise support operations, SLA accountability, escalations, and service quality.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {(state.lang === 'ar'
                ? ['الاتصالات', 'البنوك', 'التأمين', 'اللوجستيات', 'مزودو الإنترنت', 'مراكز خدمة العملاء']
                : ['Telecom', 'Banking', 'Insurance', 'Logistics', 'ISPs', 'Service Centers']
              ).map((ind) => (
                <span key={ind} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                  {ind}
                </span>
              ))}
            </div>
          </div>

          <div className="grid gap-3 lg:col-span-7">
            {faqs.map((item, i) => (
              <details
                key={i}
                className="group rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                open={i === 0}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-slate-900 dark:text-white">
                  <span>{t(item.q, state.lang)}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {t(item.a, state.lang)}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* COMMERCIAL CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="overflow-hidden rounded-3xl bg-[#0B1220] px-6 py-12 text-center text-white sm:px-12">
          <BookOpen className="mx-auto h-8 w-8 text-[#06B6D4]" />
          <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
            {state.lang === 'ar'
              ? 'هل تريد نظام دعم عملاء مخصصاً لشركتك؟'
              : 'Need a Custom Customer Operations Platform?'}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">
            {state.lang === 'ar'
              ? 'يمكن تصميم وبناء نسخة إنتاجية متكاملة مع أنظمتك الداخلية وهوية شركتك.'
              : 'A tailored production deployment can be designed around your teams, SLA rules, and internal systems.'}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://cheikhmoustaph.com/ar#contact"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-[#155DFB] px-6 py-3 text-sm font-bold text-white hover:bg-blue-600"
            >
              {t(COMMON_UI.ctaCommercial, state.lang)} ↗
            </a>
            <Link
              href="/demo"
              className="rounded-xl border border-slate-600 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {t(COMMON_UI.ctaTryNow, state.lang)}
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
