'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Globe, Menu, Moon, Sun, X } from 'lucide-react';
import { ClientFlowLogo } from '@/components/brand/ClientFlowLogo';
import { COMMON_UI, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { Language } from '@/lib/types';

export function SiteHeader() {
  const { state, setLang, setTheme } = useClientFlow();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: '/', label: t(COMMON_UI.nav.home, state.lang) },
    { href: '/features', label: t(COMMON_UI.nav.features, state.lang) },
    { href: '/solutions', label: t(COMMON_UI.nav.solutions, state.lang) },
    { href: '/how-it-works', label: t(COMMON_UI.nav.howItWorks, state.lang) },
    { href: '/contact', label: t(COMMON_UI.nav.contact, state.lang) },
  ];

  const langOptions: { code: Language; label: string }[] = [
    { code: 'ar', label: 'ع' },
    { code: 'fr', label: 'FR' },
    { code: 'en', label: 'EN' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#050816]/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="shrink-0" aria-label="ClientFlow AI Home">
          <ClientFlowLogo variant="dark" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-white/10 text-[#22D3EE]'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-lg border border-slate-800 bg-[#0B1120] p-0.5 sm:flex">
            <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-500" />
            {langOptions.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLang(opt.code)}
                className={`rounded-md px-2 py-1 text-[11px] font-bold transition-colors ${
                  state.lang === opt.code
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
                aria-label={`Switch language to ${opt.code}`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setTheme(state.theme === 'dark' ? 'light' : 'dark')}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-600 hover:text-white"
            aria-label="Toggle theme"
          >
            {state.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/demo"
            className="hidden rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-blue-500 sm:inline-flex"
          >
            {state.lang === 'ar' ? 'جرّب النظام' : t(COMMON_UI.ctaTryNow, state.lang)}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#0B1120] text-slate-200 lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800 bg-[#050816] px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-800 pt-3">
              <Link href="/customer" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2.5 text-center text-xs font-semibold text-slate-200">
                {t(COMMON_UI.nav.customer, state.lang)}
              </Link>
              <Link href="/agent" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2.5 text-center text-xs font-semibold text-slate-200">
                {t(COMMON_UI.nav.agent, state.lang)}
              </Link>
              <Link href="/supervisor" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2.5 text-center text-xs font-semibold text-slate-200">
                {t(COMMON_UI.nav.supervisor, state.lang)}
              </Link>
              <Link href="/admin" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-800 bg-[#0B1120] px-3 py-2.5 text-center text-xs font-semibold text-slate-200">
                {t(COMMON_UI.nav.admin, state.lang)}
              </Link>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center rounded-lg border border-slate-800 bg-[#0B1120] p-0.5">
                {langOptions.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLang(opt.code)}
                    className={`rounded-md px-3 py-1.5 text-xs font-bold ${
                      state.lang === opt.code ? 'bg-[#2563EB] text-white' : 'text-slate-400'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <Link
                href="/demo"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-[#2563EB] px-4 py-2.5 text-center text-xs font-bold text-white"
              >
                {t(COMMON_UI.ctaTryNow, state.lang)}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
