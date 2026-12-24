'use client';

import Link from 'next/link';
import { ClientFlowLogo } from '@/components/brand/ClientFlowLogo';
import { COMMON_UI, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';

export function SiteFooter() {
  const { state } = useClientFlow();

  return (
    <footer className="no-print border-t border-slate-200 bg-[#0B1220] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <ClientFlowLogo variant="dark" showTagline />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              {t(COMMON_UI.brandSubheadline, state.lang)}
            </p>
            <p className="mt-4 rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs leading-relaxed text-slate-400">
              {t(COMMON_UI.disclosure, state.lang)}
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              {state.lang === 'ar' ? 'البوابات التفاعلية' : state.lang === 'fr' ? 'Portails démo' : 'Interactive Portals'}
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/demo" className="hover:text-cyan-400">{t(COMMON_UI.nav.demo, state.lang)}</Link></li>
              <li><Link href="/customer" className="hover:text-cyan-400">{t(COMMON_UI.nav.customer, state.lang)}</Link></li>
              <li><Link href="/agent" className="hover:text-cyan-400">{t(COMMON_UI.nav.agent, state.lang)}</Link></li>
              <li><Link href="/supervisor" className="hover:text-cyan-400">{t(COMMON_UI.nav.supervisor, state.lang)}</Link></li>
              <li><Link href="/admin" className="hover:text-cyan-400">{t(COMMON_UI.nav.admin, state.lang)}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              {state.lang === 'ar' ? 'المنصة' : state.lang === 'fr' ? 'Plateforme' : 'Platform'}
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/features" className="hover:text-cyan-400">{t(COMMON_UI.nav.features, state.lang)}</Link></li>
              <li><Link href="/solutions" className="hover:text-cyan-400">{t(COMMON_UI.nav.solutions, state.lang)}</Link></li>
              <li><Link href="/how-it-works" className="hover:text-cyan-400">{t(COMMON_UI.nav.howItWorks, state.lang)}</Link></li>
              <li>
                <a
                  href="https://cheikhmoustaph.com/ar#contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:text-cyan-300"
                >
                  {t(COMMON_UI.ctaCommercial, state.lang)} ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <span>© 2026 ClientFlow AI · NOVA TELECOM (Fictional Demo Environment — Mauritania)</span>
          <span>{t(COMMON_UI.attribution, state.lang)}</span>
        </div>
      </div>
    </footer>
  );
}
