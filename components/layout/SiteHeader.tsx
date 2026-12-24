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
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0B1220]/90">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="shrink-0" aria-label="ClientFlow AI Home">
          <ClientFlowLogo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-blue-50 text-[#155DFB] dark:bg-blue-500/15 dark:text-cyan-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 sm:flex dark:border-slate-700 dark:bg-slate-900">
            <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" />
            {langOptions.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLang(opt.code)}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors ${
                  state.lang === opt.code
                    ? 'bg-white text-[#155DFB] shadow-sm dark:bg-slate-800 dark:text-cyan-300'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white'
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
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            aria-label={state.theme === 'dark' ? t(COMMON_UI.actions.lightMode, state.lang) : t(COMMON_UI.actions.darkMode, state.lang)}
          >
            {state.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/demo"
            className="hidden rounded-lg bg-[#155DFB] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 sm:inline-flex"
          >
            {t(COMMON_UI.ctaTryNow, state.lang)}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-4 pt-2 lg:hidden dark:border-slate-800 dark:bg-[#0B1220]">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              <Link href="/customer" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-semibold dark:border-slate-700">
                {t(COMMON_UI.nav.customer, state.lang)}
              </Link>
              <Link href="/agent" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-semibold dark:border-slate-700">
                {t(COMMON_UI.nav.agent, state.lang)}
              </Link>
              <Link href="/supervisor" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-semibold dark:border-slate-700">
                {t(COMMON_UI.nav.supervisor, state.lang)}
              </Link>
              <Link href="/admin" onClick={() => setMobileOpen(false)} className="rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-semibold dark:border-slate-700">
                {t(COMMON_UI.nav.admin, state.lang)}
              </Link>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex items-center rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
                {langOptions.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLang(opt.code)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                      state.lang === opt.code
                        ? 'bg-[#155DFB] text-white'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <Link
                href="/demo"
                onClick={() => setMobileOpen(false)}
                className="flex-1 rounded-lg bg-[#155DFB] px-4 py-2 text-center text-sm font-semibold text-white"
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
