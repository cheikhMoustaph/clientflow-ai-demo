'use client';

import { AlertTriangle, CheckCircle2, Clock, PauseCircle } from 'lucide-react';
import { evaluateTicketSla, formatRemainingDuration } from '@/lib/sla';
import type { Language, SlaPolicy, Ticket, TicketPriority } from '@/lib/types';

export function SlaBadge({
  ticket,
  nowIso,
  policies,
  lang,
  showBar = false,
}: {
  ticket: Ticket;
  nowIso: string;
  policies: Record<TicketPriority, SlaPolicy>;
  lang: Language;
  showBar?: boolean;
}) {
  const ev = evaluateTicketSla(ticket, nowIso, policies);

  const tone =
    ev.status === 'breached'
      ? {
          text: 'text-rose-700 dark:text-rose-300',
          bg: 'bg-rose-50 dark:bg-rose-500/15',
          bar: 'bg-rose-500',
          Icon: AlertTriangle,
        }
      : ev.status === 'warning'
        ? {
            text: 'text-amber-700 dark:text-amber-300',
            bg: 'bg-amber-50 dark:bg-amber-500/15',
            bar: 'bg-amber-500',
            Icon: Clock,
          }
        : ev.status === 'paused'
          ? {
              text: 'text-slate-600 dark:text-slate-300',
              bg: 'bg-slate-100 dark:bg-slate-800',
              bar: 'bg-slate-400',
              Icon: PauseCircle,
            }
          : {
              text: 'text-emerald-700 dark:text-emerald-300',
              bg: 'bg-emerald-50 dark:bg-emerald-500/15',
              bar: 'bg-[#10B981]',
              Icon: CheckCircle2,
            };

  const phaseLabel =
    ev.phase === 'first_response'
      ? lang === 'ar' ? 'أول استجابة' : lang === 'fr' ? '1ère rép.' : 'FRT'
      : ev.phase === 'resolution'
        ? lang === 'ar' ? 'مهلة الحل' : lang === 'fr' ? 'Résolution' : 'Resolution'
        : ev.phase === 'paused'
          ? lang === 'ar' ? 'متوقف' : lang === 'fr' ? 'En pause' : 'Paused'
          : lang === 'ar' ? 'مكتمل' : lang === 'fr' ? 'Clôturé' : 'Done';

  const label =
    ev.status === 'paused'
      ? lang === 'ar'
        ? 'متوقف مؤقتاً (بانتظار العميل)'
        : lang === 'fr'
          ? 'En pause (client)'
          : 'Paused (customer)'
      : ev.status === 'met'
        ? lang === 'ar'
          ? 'مطابق لـ SLA'
          : lang === 'fr'
            ? 'SLA respecté'
            : 'SLA Met'
        : `${phaseLabel}: ${formatRemainingDuration(ev.remainingMinutes, lang)}`;

  return (
    <div className={showBar ? 'w-full space-y-1.5' : 'inline-block'}>
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${tone.bg} ${tone.text}`}
      >
        <tone.Icon className="h-3 w-3 shrink-0" />
        <span>{label}</span>
      </span>
      {showBar && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${tone.bar}`}
            style={{ width: `${Math.min(100, Math.max(4, ev.elapsedPercent))}%` }}
          />
        </div>
      )}
    </div>
  );
}
