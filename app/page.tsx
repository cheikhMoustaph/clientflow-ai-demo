'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, BarChart3, ShieldCheck } from 'lucide-react';
import { VolumeTrendChart } from '@/components/charts/AnalyticsCharts';
import { DemoDisclosureBanner } from '@/components/layout/DemoDisclosureBanner';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { AnimatedCounter, MagneticButton, RevealText, SpotlightCard } from '@/components/motion/MotionPrimitives';
import { MauritaniaIncidentMap } from '@/components/ops/MauritaniaIncidentMap';
import { CinematicHero } from '@/components/v2/CinematicHero';
import { InteractiveAiPlayground } from '@/components/v2/InteractiveAiPlayground';
import { ScrollTicketJourney } from '@/components/v2/ScrollTicketJourney';
import { computeKpis, computeMonthlyTrends } from '@/lib/analytics';
import { useClientFlow } from '@/lib/store';

export default function HomePage() {
  const { state } = useClientFlow();
  const isRtl = state.lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const kpis = useMemo(() => computeKpis(state.tickets, state), [state]);
  const trends = useMemo(() => computeMonthlyTrends(state.tickets, state.lang), [state.tickets, state.lang]);

  return (
    <div className="min-h-screen bg-[#050816] text-[#F8FAFC]">
      <DemoDisclosureBanner compact />
      <SiteHeader />

      {/* 1. CINEMATIC 18-SECOND 6-SCENE HERO */}
      <CinematicHero />

      {/* 2. INTERACTIVE FLOW AI PLAYGROUND */}
      <InteractiveAiPlayground />

      {/* 3. SCROLL-DRIVEN 4-INTERFACE TICKET JOURNEY */}
      <ScrollTicketJourney />

      {/* 4. SIGNATURE OPERATIONS MAP + LIVE EXECUTIVE TELEMETRY */}
      <section className="relative border-b border-slate-800/80 bg-[#050816] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <RevealText className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#22D3EE]">
                Regional Intelligence · Mauritania Demo
              </p>
              <h2 className="mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                {state.lang === 'ar'
                  ? 'رؤية تشغيلية حية لكل مدينة وكل اتفاقية خدمة.'
                  : state.lang === 'fr'
                    ? 'Visibilité opérationnelle sur chaque ville et SLA.'
                    : 'Live operational visibility across every city and SLA.'}
              </h2>
            </div>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#22D3EE] hover:underline"
            >
              <BarChart3 className="h-4 w-4" />
              <span>{state.lang === 'ar' ? 'فتح لوحة الإدارة التنفيذية' : 'Open Executive Console'}</span>
              <ArrowIcon className="h-4 w-4" />
            </Link>
          </RevealText>

          {/* Animated Telemetry Strip */}
          <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <SpotlightCard className="p-5">
              <p className="text-[11px] font-medium text-slate-400">
                {state.lang === 'ar' ? 'إجمالي التذاكر (بيانات العرض)' : 'Total Demo Tickets'}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-white">
                <AnimatedCounter value={kpis.totalTickets} />
              </p>
            </SpotlightCard>
            <SpotlightCard className="p-5">
              <p className="text-[11px] font-medium text-slate-400">
                {state.lang === 'ar' ? 'نسبة الالتزام بـ SLA' : 'SLA Compliance'}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#10B981]">
                <AnimatedCounter value={kpis.slaComplianceRate} decimals={1} suffix="%" />
              </p>
            </SpotlightCard>
            <SpotlightCard className="p-5">
              <p className="text-[11px] font-medium text-slate-400">
                {state.lang === 'ar' ? 'متوسط رضا العملاء (CSAT)' : 'Average CSAT'}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-amber-400">
                <AnimatedCounter value={kpis.csatAverage} decimals={2} suffix="/5" />
              </p>
            </SpotlightCard>
            <SpotlightCard className="p-5">
              <p className="text-[11px] font-medium text-slate-400">
                {state.lang === 'ar' ? 'تذاكر مدعومة بـ Flow AI' : 'AI-Assisted Rate'}
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#22D3EE]">
                <AnimatedCounter value={kpis.aiAssistedRate} decimals={1} suffix="%" />
              </p>
            </SpotlightCard>
          </div>

          {/* Interactive Mauritania Incident Map */}
          <MauritaniaIncidentMap />

          {/* Live Executive Trend Chart Preview */}
          <SpotlightCard className="mt-6 p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">
                  {state.lang === 'ar'
                    ? 'اتجاه التذاكر خلال 6 أشهر (محسوب مباشرة من سجلات العرض)'
                    : '6-Month Ticket Volume & Resolution Trend'}
                </h3>
                <p className="text-xs text-slate-400">
                  NOVA TELECOM · {state.customers.length.toLocaleString()} {state.lang === 'ar' ? 'عميل افتراضي' : 'demo customers'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-[#10B981]">
                <ShieldCheck className="h-3.5 w-3.5" />
                {state.lang === 'ar' ? 'بيانات مترابطة 100%' : 'Reconciled Demo Data'}
              </span>
            </div>
            <VolumeTrendChart
              data={trends}
              volumeLabel={state.lang === 'ar' ? 'التذاكر الواردة' : 'Incoming'}
              resolvedLabel={state.lang === 'ar' ? 'التذاكر المحلولة' : 'Resolved'}
            />
          </SpotlightCard>
        </div>
      </section>

      {/* 5. PREMIUM COMMERCIAL CONVERSION CTA */}
      <section className="relative overflow-hidden bg-[#070C18] py-24">
        <div className="pointer-events-none absolute inset-x-0 top-1/2 h-[320px] -translate-y-1/2 bg-[radial-gradient(ellipse_55%_55%_at_50%_50%,rgba(37,99,235,0.2),transparent_72%)]" />
        <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
          <RevealText>
            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {state.lang === 'ar'
                ? 'كيف يمكن أن تصبح خدمة عملائك أكثر ذكاءً؟'
                : state.lang === 'fr'
                  ? 'Comment rendre votre support client plus intelligent ?'
                  : 'How could your customer operations become smarter?'}
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-300">
              {state.lang === 'ar'
                ? 'نطوّر أنظمة مخصصة تتناسب مع فريقك وعملياتك واحتياجات عملائك.'
                : state.lang === 'fr'
                  ? 'Nous concevons des plateformes sur mesure adaptées à vos équipes et vos opérations.'
                  : 'We build tailored operational systems designed around your team, workflows, and customers.'}
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <MagneticButton
                href="https://cheikhmoustaph.com/ar#contact"
                external
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-7 py-3.5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(37,99,235,0.35)] transition-colors hover:bg-blue-500"
              >
                <span>
                  {state.lang === 'ar'
                    ? 'اطلب نظاماً مشابهاً'
                    : state.lang === 'fr'
                      ? 'Demander un système similaire'
                      : 'Request a Similar System'}
                </span>
                <ArrowIcon className="h-4 w-4" />
              </MagneticButton>

              <Link
                href="/demo"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0B1120] px-7 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white"
              >
                {state.lang === 'ar'
                  ? 'استكشف التجربة التفاعلية'
                  : state.lang === 'fr'
                    ? 'Explorer la démo interactive'
                    : 'Explore Interactive Demo'}
              </Link>
            </div>
          </RevealText>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
