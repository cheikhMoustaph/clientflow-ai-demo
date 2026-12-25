'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Bell,
  Clock,
  Headphones,
  LayoutDashboard,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCircle2,
} from 'lucide-react';
import { ClientFlowLogo } from '@/components/brand/ClientFlowLogo';
import { DemoDisclosureBanner } from '@/components/layout/DemoDisclosureBanner';
import { Modal } from '@/components/ui/primitives';
import { COMMON_UI, formatDateTime, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { Language } from '@/lib/types';

export function PortalShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const {
    state,
    setLang,
    setTheme,
    advanceSimulatedTime,
    resetSimulatedTime,
    resetDemo,
    markAllNotificationsRead,
    markNotificationRead,
  } = useClientFlow();
  const pathname = usePathname();
  const [notifOpen, setNotifOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const portalNav = [
    { href: '/demo', label: t(COMMON_UI.nav.demo, state.lang), icon: Sparkles },
    { href: '/customer', label: t(COMMON_UI.nav.customer, state.lang), icon: UserCircle2 },
    { href: '/agent', label: t(COMMON_UI.nav.agent, state.lang), icon: Headphones },
    { href: '/supervisor', label: t(COMMON_UI.nav.supervisor, state.lang), icon: ShieldCheck },
    { href: '/admin', label: t(COMMON_UI.nav.admin, state.lang), icon: LayoutDashboard },
  ];

  const langOptions: { code: Language; label: string }[] = [
    { code: 'ar', label: 'ع' },
    { code: 'fr', label: 'FR' },
    { code: 'en', label: 'EN' },
  ];

  return (
    <div className="min-h-screen bg-[var(--cf-bg)] text-[var(--cf-text)] pb-20 lg:pb-0">
      <DemoDisclosureBanner compact />

      <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl dark:border-slate-800/90 dark:bg-[#050816]/92">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-2 px-3 sm:px-5">
          <div className="flex items-center gap-3 min-w-0">
            <Link href="/" className="shrink-0" aria-label="ClientFlow AI Home">
              <ClientFlowLogo compact />
            </Link>
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Portals">
              {portalNav.map((item) => {
                const active = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#155DFB] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Simulated Time Badge */}
            <div className="hidden items-center gap-1 rounded-lg border border-cyan-200 bg-cyan-50/80 px-2 py-1 text-[11px] font-medium text-cyan-900 md:flex dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-200">
              <Clock className="h-3 w-3 shrink-0" />
              <span className="tabular-nums">
                {formatDateTime(state.simulatedNowIso, state.lang)}
              </span>
              <button
                type="button"
                onClick={() => advanceSimulatedTime(30)}
                className="ms-1 rounded bg-cyan-600 px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-cyan-700"
                title={t(COMMON_UI.actions.advanceTime, state.lang)}
              >
                +30m
              </button>
              <button
                type="button"
                onClick={() => advanceSimulatedTime(120)}
                className="rounded bg-[#155DFB] px-1.5 py-0.5 text-[10px] font-bold text-white hover:bg-blue-700"
                title={t(COMMON_UI.actions.advanceTime, state.lang)}
              >
                +2h
              </button>
              {state.simulatedOffsetMinutes > 0 && (
                <button
                  type="button"
                  onClick={resetSimulatedTime}
                  className="rounded border border-cyan-400 px-1 py-0.5 text-[10px] hover:bg-cyan-100 dark:hover:bg-cyan-900"
                >
                  ↺
                </button>
              )}
            </div>

            {/* Language switch */}
            <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-900">
              {langOptions.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLang(opt.code)}
                  className={`rounded-md px-1.5 py-1 text-[11px] font-bold transition-colors sm:px-2 ${
                    state.lang === opt.code
                      ? 'bg-white text-[#155DFB] shadow-sm dark:bg-slate-800 dark:text-cyan-300'
                      : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setTheme(state.theme === 'dark' ? 'light' : 'dark')}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle theme"
            >
              {state.theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label={t(COMMON_UI.actions.notifications, state.lang)}
            >
              <Bell className="h-3.5 w-3.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -end-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 px-2 text-[11px] font-semibold text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-rose-500/10 dark:hover:text-rose-300"
              title={t(COMMON_UI.actions.resetDemo, state.lang)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t(COMMON_UI.actions.resetDemo, state.lang)}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-3 py-4 sm:px-5 sm:py-5">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl dark:text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                {subtitle}
              </p>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
            NOVA TELECOM · {state.lang === 'ar' ? 'بيئة عرض' : 'Demo Workspace'}
          </span>
        </div>

        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="no-print fixed bottom-0 inset-x-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden dark:border-slate-800 dark:bg-[#0B1220]/95"
        aria-label="Mobile portals"
      >
        {portalNav.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[10px] font-semibold ${
                active
                  ? 'text-[#155DFB] dark:text-cyan-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Notifications Modal */}
      <Modal
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        title={t(COMMON_UI.actions.notifications, state.lang)}
      >
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="text-xs font-semibold text-[#155DFB] hover:underline"
          >
            {t(COMMON_UI.actions.markAllRead, state.lang)}
          </button>
        </div>
        <div className="space-y-2">
          {state.notifications.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">—</p>
          ) : (
            state.notifications.slice(0, 15).map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => markNotificationRead(n.id)}
                className={`w-full rounded-xl border p-3 text-start transition-colors ${
                  n.read
                    ? 'border-slate-200 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-900'
                    : 'border-blue-200 bg-blue-50/60 dark:border-blue-500/40 dark:bg-blue-500/10'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {t(n.title, state.lang)}
                  </p>
                  <span className="shrink-0 text-[10px] text-slate-500">
                    {formatDateTime(n.createdAt, state.lang)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {t(n.body, state.lang)}
                </p>
              </button>
            ))
          )}
        </div>
      </Modal>

      {/* Reset Demo Confirmation */}
      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={t(COMMON_UI.actions.resetDemo, state.lang)}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {state.lang === 'ar'
            ? 'سيتم إعادة ضبط جميع التذاكر التجريبية والرسائل والتعديلات وإعدادات الوقت المحاكى إلى الحالة الافتراضية.'
            : state.lang === 'fr'
              ? 'Tous les tickets de démo, messages et réglages simulés seront restaurés à leur état initial.'
              : 'All demo tickets, messages, edits, and simulated clock changes will be restored to initial seed state.'}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setResetOpen(false)}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
          >
            {t(COMMON_UI.actions.cancel, state.lang)}
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemo();
              setResetOpen(false);
            }}
            className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
          >
            {t(COMMON_UI.actions.confirm, state.lang)}
          </button>
        </div>
      </Modal>
    </div>
  );
}
