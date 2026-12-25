'use client';

import React from 'react';
import { PRIORITY_LABELS, SENTIMENT_LABELS, STATUS_LABELS } from '@/lib/i18n';
import type { Language, Sentiment, TicketPriority, TicketStatus } from '@/lib/types';

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)] dark:border-slate-800/90 dark:bg-[#0B1120] ${className}`}
    >
      {children}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  sublabel,
  icon,
  tone = 'blue',
}: {
  label: string;
  value: string | number;
  sublabel?: string;
  icon?: React.ReactNode;
  tone?: 'blue' | 'emerald' | 'cyan' | 'amber' | 'rose' | 'slate';
}) {
  const toneMap = {
    blue: 'bg-blue-50 text-[#155DFB] dark:bg-blue-500/15 dark:text-blue-400',
    emerald: 'bg-emerald-50 text-[#10B981] dark:bg-emerald-500/15 dark:text-emerald-400',
    cyan: 'bg-cyan-50 text-[#06B6D4] dark:bg-cyan-500/15 dark:text-cyan-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  };

  return (
    <Card className="p-4 transition-colors hover:border-blue-200 dark:hover:border-slate-700">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums">
            {value}
          </p>
          {sublabel && (
            <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">{sublabel}</p>
          )}
        </div>
        {icon && (
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${toneMap[tone]}`}>
            {icon}
          </div>
        )}
      </div>
    </Card>
  );
}

export function StatusBadge({ status, lang }: { status: TicketStatus; lang: Language }) {
  const styles: Record<TicketStatus, string> = {
    new: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    open: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
    in_progress: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
    waiting_customer: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    escalated: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    closed: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    reopened: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
  };

  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${styles[status]}`}>
      {STATUS_LABELS[status][lang]}
    </span>
  );
}

export function PriorityBadge({ priority, lang }: { priority: TicketPriority; lang: Language }) {
  const styles: Record<TicketPriority, string> = {
    critical: 'bg-rose-600 text-white dark:bg-rose-500',
    high: 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-300',
    medium: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-500/20 dark:text-cyan-300',
    low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  };

  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-semibold ${styles[priority]}`}>
      {PRIORITY_LABELS[priority][lang]}
    </span>
  );
}

export function SentimentBadge({ sentiment, lang }: { sentiment: Sentiment; lang: Language }) {
  const styles: Record<Sentiment, string> = {
    frustrated: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
    negative: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    neutral: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    positive: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  };
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${styles[sentiment]}`}>
      {SENTIMENT_LABELS[sentiment][lang]}
    </span>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon,
}: {
  title: string;
  description?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-6 py-12 text-center dark:border-slate-700">
      {icon && <div className="mb-3 text-slate-400">{icon}</div>}
      <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</p>
      {description && <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">{description}</p>}
    </div>
  );
}
