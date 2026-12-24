'use client';

import Link from 'next/link';
import { DemoDisclosureBanner } from '@/components/layout/DemoDisclosureBanner';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Card } from '@/components/ui/primitives';
import { COMMON_UI, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';

export default function HowItWorksPage() {
  const { state } = useClientFlow();

  const steps = [
    { n: '01', title: { ar: 'استقبال الطلب من بوابة العميل', fr: 'Réception via le portail client', en: 'Customer Portal Intake' }, desc: { ar: 'يختار العميل الفئة ويرسل الشكوى، فيحصل فوراً على رقم تذكرة فريد ومهلة استجابة متوقعة.', fr: 'Création d’un ticket unique avec délai SLA estimé.', en: 'Customer submits a ticket and receives a unique number plus expected SLA response time.' } },
    { n: '02', title: { ar: 'تحليل Flow AI وتوجيه القسم', fr: 'Analyse Flow AI et routage', en: 'Flow AI Analysis & Routing' }, desc: { ar: 'يحسب المحرك المحلي الأولوية والمشاعر ويكشف التكرار ويقترح القسم والإجراء الأنسب من قاعدة المعرفة.', fr: 'Priorité, sentiment, récurrence et suggestion de réponse locale.', en: 'Local deterministic engine scores priority, sentiment, repeat complaints, and KB procedures.' } },
    { n: '03', title: { ar: 'معالجة موظف الدعم', fr: 'Traitement par l’agent', en: 'Agent Workspace Action' }, desc: { ar: 'يراجع الموظف سجل العميل والرد المقترح ويوافق عليه أو يعدله قبل إرساله داخل المحاكاة.', fr: 'L’agent valide, édite ou rejette la réponse suggérée.', en: 'Agent inspects customer context and accepts, edits, or rejects Flow AI’s suggested draft.' } },
    { n: '04', title: { ar: 'مراقبة SLA والتصعيد للمشرف', fr: 'Suivi SLA et escalade', en: 'SLA Watch & Escalation' }, desc: { ar: 'إذا اقتربت المهلة أو تجاوزت الحد، يتلقى المشرف إشعاراً ويمكنه اعتماد التصعيد أو إعادة الإسناد.', fr: 'Alerte automatique et validation d’escalade par le superviseur.', en: 'When thresholds approach or breach, supervisors receive alerts to escalate or reassign.' } },
    { n: '05', title: { ar: 'الحل واستبيان الرضا والتحليلات', fr: 'Résolution, CSAT et KPIs', en: 'Resolution, CSAT & KPIs' }, desc: { ar: 'فور الحل يقيّم العميل التجربة، وتُحدّث مؤشرات لوحة الإدارة التنفيذية والتقارير تلقائياً.', fr: 'L’enquête client met à jour instantanément les KPIs exécutifs.', en: 'Resolving triggers CSAT survey; ratings immediately reconcile into executive analytics.' } },
  ];

  return (
    <div className="min-h-screen bg-[var(--cf-bg)]">
      <DemoDisclosureBanner />
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#155DFB]">
          {t(COMMON_UI.nav.howItWorks, state.lang)}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
          {state.lang === 'ar'
            ? 'كيف تتكامل رحلة التذكرة في ClientFlow AI'
            : 'How the End-to-End Ticket Lifecycle Works'}
        </h1>
        <div className="mt-8 space-y-4">
          {steps.map((s) => (
            <Card key={s.n} className="flex flex-col gap-3 p-6 sm:flex-row sm:items-start">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0B1220] text-sm font-extrabold text-[#06B6D4]">
                {s.n}
              </span>
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {t(s.title, state.lang)}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {t(s.desc, state.lang)}
                </p>
              </div>
            </Card>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link href="/demo" className="inline-flex rounded-xl bg-[#155DFB] px-6 py-3 text-sm font-bold text-white hover:bg-blue-700">
            {t(COMMON_UI.ctaTryNow, state.lang)}
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
