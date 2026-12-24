'use client';

import Link from 'next/link';
import { ExternalLink, Mail, ShieldCheck } from 'lucide-react';
import { DemoDisclosureBanner } from '@/components/layout/DemoDisclosureBanner';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Card } from '@/components/ui/primitives';
import { COMMON_UI, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';

export default function ContactPage() {
  const { state } = useClientFlow();

  return (
    <div className="min-h-screen bg-[var(--cf-bg)]">
      <DemoDisclosureBanner />
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <Card className="p-8 text-center sm:p-12">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#155DFB] dark:bg-blue-500/15 dark:text-cyan-400">
            <Mail className="h-6 w-6" />
          </div>
          <h1 className="mt-5 text-3xl font-extrabold text-slate-900 dark:text-white">
            {t(COMMON_UI.ctaCommercial, state.lang)}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {state.lang === 'ar'
              ? 'هل تبحث عن نظام مؤسسي لإدارة طلبات العملاء وفرق الدعم واتفاقيات SLA مخصص لشركتك؟ تواصل مباشرة مع الشيخ المصطفى لمناقشة متطلباتك.'
              : state.lang === 'fr'
                ? 'Vous souhaitez une plateforme sur mesure pour vos équipes support et vos SLA ? Contactez directement Cheikh Moustaph.'
                : 'Looking for a tailored enterprise customer operations and SLA platform for your organization? Connect directly with Cheikh Moustaph.'}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="https://cheikhmoustaph.com/ar#contact"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#155DFB] px-6 py-3.5 text-sm font-bold text-white hover:bg-blue-700"
            >
              <span>cheikhmoustaph.com</span>
              <ExternalLink className="h-4 w-4" />
            </a>
            <Link
              href="/demo"
              className="rounded-xl border border-slate-300 px-6 py-3.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {t(COMMON_UI.ctaTryNow, state.lang)}
            </Link>
          </div>

          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            {state.lang === 'ar'
              ? 'لا تجمع هذه الصفحة أي بيانات شخصية أو رسائل خارجية.'
              : 'This demo page does not collect personal data or transmit external emails.'}
          </div>
        </Card>
      </main>
      <SiteFooter />
    </div>
  );
}
