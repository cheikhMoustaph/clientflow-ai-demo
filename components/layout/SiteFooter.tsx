'use client';

import Link from 'next/link';
import { ClientFlowLogo } from '@/components/brand/ClientFlowLogo';
import { COMMON_UI, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';

export function SiteFooter() {
  const { state } = useClientFlow();

  return (
    <footer className="no-print border-t border-slate-800/80 bg-[#050816] text-slate-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <ClientFlowLogo variant="dark" showTagline />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              {t(COMMON_UI.brandSubheadline, state.lang)}
            </p>
            <p className="mt-4 rounded-xl border border-slate-800 bg-[#0B1120] p-3 text-xs leading-relaxed text-slate-400">
              {t(COMMON_UI.disclosure, state.lang)}
            </p>
          </div>

          <div>
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-300">
              {state.lang === 'ar' ? 'البوابات التفاعلية' : 'Interactive Portals'}
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/demo" className="hover:text-[#22D3EE]">{t(COMMON_UI.nav.demo, state.lang)}</Link></li>
              <li><Link href="/customer" className="hover:text-[#22D3EE]">{t(COMMON_UI.nav.customer, state.lang)}</Link></li>
              <li><Link href="/agent" className="hover:text-[#22D3EE]">{t(COMMON_UI.nav.agent, state.lang)}</Link></li>
              <li><Link href="/supervisor" className="hover:text-[#22D3EE]">{t(COMMON_UI.nav.supervisor, state.lang)}</Link></li>
              <li><Link href="/admin" className="hover:text-[#22D3EE]">{t(COMMON_UI.nav.admin, state.lang)}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-300">
              {state.lang === 'ar' ? 'المنصة' : 'Platform'}
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/features" className="hover:text-[#22D3EE]">{t(COMMON_UI.nav.features, state.lang)}</Link></li>
              <li><Link href="/solutions" className="hover:text-[#22D3EE]">{t(COMMON_UI.nav.solutions, state.lang)}</Link></li>
              <li><Link href="/how-it-works" className="hover:text-[#22D3EE]">{t(COMMON_UI.nav.howItWorks, state.lang)}</Link></li>
              <li>
                <a
                  href="https://cheikhmoustaph.com/ar#contact"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#22D3EE] hover:text-cyan-300"
                >
                  {t(COMMON_UI.ctaCommercial, state.lang)} ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row">
          <span>© 2026 ClientFlow AI · NOVA TELECOM (Fictional Demo — Mauritania)</span>
          <span className="text-slate-400">{t(COMMON_UI.attribution, state.lang)}</span>
        </div>
      </div>
    </footer>
  );
}
