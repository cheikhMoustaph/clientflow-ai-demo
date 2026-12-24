'use client';

import Link from 'next/link';
import { Building2, Landmark, Radio, Shield, Truck, Wifi } from 'lucide-react';
import { DemoDisclosureBanner } from '@/components/layout/DemoDisclosureBanner';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Card } from '@/components/ui/primitives';
import { COMMON_UI, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';

export default function SolutionsPage() {
  const { state } = useClientFlow();

  const industries = [
    { icon: Radio, title: { ar: 'شركات الاتصالات', fr: 'Télécommunications', en: 'Telecommunications' }, desc: { ar: 'تتبع انقطاعات الشبكة وتجميع شكاوى المدن وSLA حسابات الشركات.', fr: 'Gestion des pannes réseau, clustering par ville et SLA corporate.', en: 'Network outage correlation, city clustering, and corporate SLA oversight.' } },
    { icon: Wifi, title: { ar: 'مزودو خدمة الإنترنت', fr: 'Fournisseurs Internet (ISP)', en: 'Internet Service Providers' }, desc: { ar: 'إدارة طلبات تركيب الألياف، فحص البطء، والتصعيد الميداني.', fr: 'Planification fibre, diagnostics lenteur et escalade terrain.', en: 'Fiber install scheduling, speed diagnostics, and field crew escalation.' } },
    { icon: Landmark, title: { ar: 'البنوك والمؤسسات المالية', fr: 'Banques & Finance', en: 'Banking & Finance' }, desc: { ar: 'حوكمة النزاعات المالية، سجل التدقيق، والالتزام بمهل الاستجابة.', fr: 'Suivi des litiges, journal d’audit et délais réglementaires.', en: 'Dispute governance, audit trails, and strict response accountability.' } },
    { icon: Shield, title: { ar: 'شركات التأمين', fr: 'Assurances', en: 'Insurance' }, desc: { ar: 'متابعة المطالبات المعقدة متعددة الأقسام وقياس رضا المؤمن عليهم.', fr: 'Suivi des dossiers sinistres multi-équipes et mesure CSAT.', en: 'Multi-department claims routing and policyholder satisfaction tracking.' } },
    { icon: Truck, title: { ar: 'اللوجستيات وسلاسل الإمداد', fr: 'Logistique & Transport', en: 'Logistics & Delivery' }, desc: { ar: 'تتبع شكاوى التأخير والاستثناءات التشغيلية والتنبيهات الاستباقية.', fr: 'Gestion des retards, exceptions et alertes proactives.', en: 'Delay exception workflows, proactive alerts, and SLA escalation.' } },
    { icon: Building2, title: { ar: 'الشركات الخدمية الكبرى', fr: 'Grandes entreprises', en: 'Large Service Enterprises' }, desc: { ar: 'توحيد جميع فرق الدعم والمشرفين في لوحة تنفيذية واحدة.', fr: 'Unification des équipes support et supervision exécutive.', en: 'Unify distributed support teams under one executive operations console.' } },
  ];

  return (
    <div className="min-h-screen bg-[var(--cf-bg)]">
      <DemoDisclosureBanner />
      <SiteHeader />
      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-10 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#06B6D4]">
            {t(COMMON_UI.nav.solutions, state.lang)}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold text-slate-900 dark:text-white">
            {state.lang === 'ar'
              ? 'حلول موجهة لقطاعات العمليات والخدمة'
              : 'Solutions Built for High-Volume Service Sectors'}
          </h1>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map((ind, i) => {
            const Icon = ind.icon;
            return (
              <Card key={i} className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-50 text-[#06B6D4] dark:bg-cyan-500/15">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {t(ind.title, state.lang)}
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {t(ind.desc, state.lang)}
                </p>
              </Card>
            );
          })}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/demo" className="rounded-xl bg-[#155DFB] px-6 py-3 text-sm font-bold text-white hover:bg-blue-700">
            {t(COMMON_UI.ctaTryNow, state.lang)}
          </Link>
          <a
            href="https://cheikhmoustaph.com/ar#contact"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:text-white"
          >
            {t(COMMON_UI.ctaCommercial, state.lang)} ↗
          </a>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
