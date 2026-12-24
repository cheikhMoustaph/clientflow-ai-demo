'use client';

import Link from 'next/link';
import {
  Activity,
  BarChart3,
  BookOpen,
  Bot,
  Clock,
  FileSpreadsheet,
  Globe,
  Headphones,
  ShieldCheck,
  Workflow,
} from 'lucide-react';
import { DemoDisclosureBanner } from '@/components/layout/DemoDisclosureBanner';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Card } from '@/components/ui/primitives';
import { COMMON_UI, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';

export default function FeaturesPage() {
  const { state } = useClientFlow();

  const items = [
    { icon: Headphones, title: { ar: 'مكتب الدعم ثلاثي اللوحات', fr: 'Espace agent 3 panneaux', en: '3-Panel Agent Workspace' }, desc: { ar: 'صندوق وارد موحد، محادثة العميل، ومعلومات السياق والذكاء الاصطناعي في شاشة واحدة مع بديل محمول.', fr: 'Boîte unifiée, conversation et contexte client/IA sur une vue responsive.', en: 'Unified inbox, conversation thread, and customer/SLA/AI context panel with mobile view.' } },
    { icon: Bot, title: { ar: 'مساعد Flow AI المحلي', fr: 'Assistant Flow AI local', en: 'Local Flow AI Assistant' }, desc: { ar: 'تصنيف آلي، تقييم مشاعر، ردود مقترحة، وكشف الشكاوى المتكررة بدون APIs خارجية.', fr: 'Classification, sentiment, réponses et détection de récurrence sans API payante.', en: 'Deterministic classification, sentiment analysis, drafts, and repeat detection with zero external APIs.' } },
    { icon: Clock, title: { ar: 'محرك اتفاقيات SLA', fr: 'Moteur SLA configurable', en: 'Configurable SLA Engine' }, desc: { ar: 'مهل استجابة وحل قابلة للتخصيص، إيقاف مؤقت، وتقديم الوقت المحاكى لإثبات التصعيد.', fr: 'Délais configurables, pause/reprise et horloge simulée.', en: 'Editable targets, pause/resume rules, and simulated clock to demonstrate escalations live.' } },
    { icon: ShieldCheck, title: { ar: 'إدارة المشرف والجودة', fr: 'Supervision & QA', en: 'Supervisor & Quality Control' }, desc: { ar: 'مراقبة أعباء الوكلاء، اعتماد التصعيدات، وإضافة ملاحظات التدريب.', fr: 'Charge de travail, escalades et coaching.', en: 'Team workload balance, escalation approval, reassignment, and coaching notes.' } },
    { icon: Activity, title: { ar: 'خريطة الأعطال الإقليمية', fr: 'Carte des incidents', en: 'Regional Incident Map' }, desc: { ar: 'ربط التذاكر المتشابهة بحادثة واحدة في 7 مدن موريتانية.', fr: 'Regroupement des tickets par ville sur 7 localités.', en: 'Cluster similar outage tickets into unified incidents across 7 cities.' } },
    { icon: BookOpen, title: { ar: 'قاعدة المعرفة (25 مقالة)', fr: 'Base de connaissances (25 articles)', en: 'Knowledge Base (25 Articles)' }, desc: { ar: 'مقالات عربية وفرنسية وإنجليزية مع سجل إصدارات واسترجاع مباشر في Flow AI.', fr: 'Articles multilingues avec historique et lien Flow AI.', en: 'Multilingual articles with version history directly powering Flow AI procedures.' } },
    { icon: Workflow, title: { ar: 'مركز الأتمتة القابل للتعديل', fr: 'Centre d’automatisation', en: 'Automation Center' }, desc: { ar: '8 مسارات تشغيلية محاكاة لتوجيه التذاكر والتصعيد وإرسال استبيان الرضا.', fr: '8 règles simulées de routage, SLA et CSAT.', en: '8 editable simulated workflows for routing, alerts, escalations, and CSAT.' } },
    { icon: BarChart3, title: { ar: 'تحليلات مترابطة حية', fr: 'Analytique réconciliée', en: 'Live Reconciled Analytics' }, desc: { ar: 'جميع الأرقام في لوحة الإدارة تُحسب مباشرة من سجلات التذاكر الافتراضية.', fr: 'KPIs calculés en direct sur les tickets.', en: 'Every executive KPI is calculated directly from underlying demo records.' } },
    { icon: FileSpreadsheet, title: { ar: 'تقارير وتصدير RTL', fr: 'Rapports & exports', en: 'Reports & RTL Exports' }, desc: { ar: 'تصدير CSV وExcel متوافق مع العربية ومعاينة طباعة PDF بعلامة العرض.', fr: 'Export CSV/Excel/PDF avec filigrane démo.', en: 'Export CSV, RTL-aware Excel, and print-ready PDF preview with demo watermark.' } },
    { icon: Globe, title: { ar: 'ثلاث لغات كاملة', fr: 'Support AR / FR / EN', en: 'Full AR / FR / EN' }, desc: { ar: 'تبديل فوري بين العربية (RTL) والفرنسية والإنجليزية مع حفظ بيانات المستخدم.', fr: 'Changement instantané RTL/LTR sans perte de données.', en: 'Instant RTL/LTR language switching preserving all user-entered data.' } },
  ];

  return (
    <div className="min-h-screen bg-[var(--cf-bg)]">
      <DemoDisclosureBanner />
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-10 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#155DFB]">
            {t(COMMON_UI.nav.features, state.lang)}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {state.lang === 'ar'
              ? 'قدرات كاملة لعمليات خدمة العملاء المؤسسية'
              : 'Complete Enterprise Support Operations Capabilities'}
          </h1>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Card key={idx} className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#155DFB] dark:bg-blue-500/15 dark:text-cyan-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {t(item.title, state.lang)}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {t(item.desc, state.lang)}
                </p>
              </Card>
            );
          })}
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
