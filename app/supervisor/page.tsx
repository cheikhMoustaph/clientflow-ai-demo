'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react';
import { PortalShell } from '@/components/layout/PortalShell';
import { SlaBadge } from '@/components/ops/SlaBadge';
import {
  Card,
  KpiCard,
  Modal,
  PriorityBadge,
  StatusBadge,
} from '@/components/ui/primitives';
import { computeAgentPerformance, computeKpis } from '@/lib/analytics';
import { AGENT_STATUS_LABELS, COMMON_UI, DEPT_LABELS, PRIORITY_LABELS, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { Ticket, TicketPriority } from '@/lib/types';

export default function SupervisorDashboardPage() {
  const {
    state,
    approveEscalation,
    reassignTicket,
    addInternalNote,
    updateTicketPriority,
  } = useClientFlow();

  const [reviewTicket, setReviewTicket] = useState<Ticket | null>(null);
  const [coachText, setCoachText] = useState('');
  const [reassignAgentId, setReassignAgentId] = useState('agt-02');

  const kpis = useMemo(() => computeKpis(state.tickets, state), [state]);
  const agentStats = useMemo(() => computeAgentPerformance(state.tickets, state), [state]);

  const PRIORITY_RANK: Record<TicketPriority, number> = { critical: 0, high: 1, medium: 2, low: 3 };

  const allEscalatedTickets = useMemo(
    () =>
      state.tickets
        .filter((tk) => tk.status === 'escalated')
        .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]),
    [state.tickets]
  );

  const escalatedTickets = useMemo(() => allEscalatedTickets.slice(0, 20), [allEscalatedTickets]);

  const highRiskTickets = useMemo(
    () =>
      state.tickets
        .filter(
          (tk) =>
            (tk.priority === 'critical' || tk.priority === 'high') &&
            tk.status !== 'resolved' &&
            tk.status !== 'closed'
        )
        .slice(0, 15),
    [state.tickets]
  );

  const agents = state.staff.filter((s) => s.role === 'agent');

  return (
    <PortalShell
      title={state.lang === 'ar' ? 'لوحة المشرف وضبط الجودة' : 'Supervisor & Quality Dashboard'}
      subtitle={
        state.lang === 'ar'
          ? 'مراقبة أعباء الفريق، اعتماد التصعيدات، إعادة الإسناد، وملاحظات التدريب.'
          : 'Team workload balance, escalation approvals, reassignments, and coaching notes.'
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          <KpiCard label={state.lang === 'ar' ? 'الوكلاء المتاحون' : 'Active Agents'} value={`${kpis.activeAgents}/${agents.length}`} icon={<Users className="h-4 w-4" />} tone="blue" />
          <KpiCard label={state.lang === 'ar' ? 'التذاكر المصعّدة' : 'Escalated'} value={kpis.escalatedTickets} icon={<AlertTriangle className="h-4 w-4" />} tone="rose" />
          <KpiCard label={state.lang === 'ar' ? 'أول استجابة' : 'Avg FRT'} value={`${kpis.avgFirstResponseMin}m`} icon={<Clock className="h-4 w-4" />} tone="cyan" />
          <KpiCard label={state.lang === 'ar' ? 'متوسط الحل' : 'Avg Resolution'} value={`${kpis.avgResolutionHours}h`} icon={<CheckCircle2 className="h-4 w-4" />} tone="emerald" />
          <KpiCard label={state.lang === 'ar' ? 'الالتزام بـ SLA' : 'SLA Compliance'} value={`${kpis.slaComplianceRate}%`} icon={<ShieldCheck className="h-4 w-4" />} tone="emerald" />
          <KpiCard label={state.lang === 'ar' ? 'رضا العملاء' : 'CSAT'} value={`${kpis.csatAverage}/5`} icon={<Star className="h-4 w-4" />} tone="amber" />
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Escalated Queue */}
          <Card className="p-4 lg:col-span-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {state.lang === 'ar'
                  ? `قائمة التذاكر المصعّدة (${escalatedTickets.length} من ${allEscalatedTickets.length})`
                  : state.lang === 'fr'
                    ? `Escalades (${escalatedTickets.length} sur ${allEscalatedTickets.length})`
                    : `Escalated Queue (${escalatedTickets.length} of ${allEscalatedTickets.length})`}
              </h2>
              <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
                {state.lang === 'ar' ? 'يتطلب قرار المشرف' : 'Action Required'}
              </span>
            </div>
            <div className="max-h-96 space-y-2.5 overflow-y-auto pe-1">
              {escalatedTickets.map((tk) => (
                <div
                  key={tk.id}
                  className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-rose-600 dark:text-rose-400">
                      {tk.ticketNumber}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <PriorityBadge priority={tk.priority} lang={state.lang} />
                      <StatusBadge status={tk.status} lang={state.lang} />
                    </div>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-slate-900 dark:text-white">{tk.subject}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {DEPT_LABELS[tk.departmentId][state.lang]}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        approveEscalation(
                          tk.id,
                          state.lang === 'ar'
                            ? 'تم اعتماد التصعيد من المشرف وتوجيه الأولوية القصوى.'
                            : 'Escalation approved by supervisor with critical priority.'
                        )
                      }
                      className="rounded-lg bg-[#155DFB] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-blue-700"
                    >
                      {t(COMMON_UI.actions.approve, state.lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReviewTicket(tk);
                        setReassignAgentId(tk.assignedAgentId ?? 'agt-01');
                      }}
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-[11px] font-semibold dark:border-slate-700"
                    >
                      {state.lang === 'ar' ? 'مراجعة وتوجيه' : 'Review & Coach'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* High Risk SLA Watch */}
          <Card className="p-4 lg:col-span-6">
            <h2 className="mb-3 text-sm font-bold text-slate-900 dark:text-white">
              {state.lang === 'ar' ? 'الحالات عالية المخاطر (SLA)' : 'High-Risk SLA Monitor'}
            </h2>
            <div className="max-h-96 space-y-2.5 overflow-y-auto pe-1">
              {highRiskTickets.map((tk) => (
                <div key={tk.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#155DFB] dark:text-cyan-400">
                      {tk.ticketNumber}
                    </span>
                    <PriorityBadge priority={tk.priority} lang={state.lang} />
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs font-semibold text-slate-900 dark:text-white">
                    {tk.subject}
                  </p>
                  <div className="mt-2">
                    <SlaBadge
                      ticket={tk}
                      nowIso={state.simulatedNowIso}
                      policies={state.slaPolicies}
                      lang={state.lang}
                      showBar
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Agent Performance Table */}
        <Card className="p-4">
          <div className="mb-3 flex items-center gap-2">
            <Award className="h-4 w-4 text-[#155DFB]" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              {state.lang === 'ar' ? 'أداء موظفي الدعم وتوزيع الأعباء' : 'Agent Performance & Workload'}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-start text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                  <th className="py-2.5 text-start font-semibold">{state.lang === 'ar' ? 'الموظف' : 'Agent'}</th>
                  <th className="py-2.5 text-start font-semibold">{state.lang === 'ar' ? 'القسم' : 'Department'}</th>
                  <th className="py-2.5 text-start font-semibold">{state.lang === 'ar' ? 'الحالة' : 'Status'}</th>
                  <th className="py-2.5 text-start font-semibold">{state.lang === 'ar' ? 'نشطة' : 'Active'}</th>
                  <th className="py-2.5 text-start font-semibold">{state.lang === 'ar' ? 'تم حلها' : 'Resolved'}</th>
                  <th className="py-2.5 text-start font-semibold">SLA %</th>
                  <th className="py-2.5 text-start font-semibold">CSAT</th>
                  <th className="py-2.5 text-start font-semibold">{state.lang === 'ar' ? 'الجودة' : 'QA Score'}</th>
                </tr>
              </thead>
              <tbody>
                {agentStats.map((row) => (
                  <tr key={row.agent.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800/70">
                    <td className="py-2.5 font-bold text-slate-900 dark:text-white">{row.agent.name}</td>
                    <td className="py-2.5 text-slate-600 dark:text-slate-300">{DEPT_LABELS[row.agent.departmentId][state.lang]}</td>
                    <td className="py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          row.agent.status === 'online'
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : row.agent.status === 'busy'
                              ? 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {AGENT_STATUS_LABELS[row.agent.status][state.lang]}
                      </span>
                    </td>
                    <td className="py-2.5 tabular-nums">{row.active}</td>
                    <td className="py-2.5 tabular-nums">{row.resolved}</td>
                    <td className="py-2.5 font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">{row.slaRate}%</td>
                    <td className="py-2.5 tabular-nums">{row.avgCsat || '—'}</td>
                    <td className="py-2.5 font-semibold tabular-nums">{row.avgQuality ? `${row.avgQuality}/100` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Review & Coaching Modal */}
      <Modal
        open={Boolean(reviewTicket)}
        onClose={() => setReviewTicket(null)}
        title={reviewTicket ? `${reviewTicket.ticketNumber} — ${state.lang === 'ar' ? 'مراجعة المشرف' : 'Supervisor Review'}` : ''}
      >
        {reviewTicket && (
          <div className="space-y-4">
            <p className="text-sm font-bold text-slate-900 dark:text-white">{reviewTicket.subject}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">{t(COMMON_UI.actions.reassign, state.lang)}</label>
                <select
                  value={reassignAgentId}
                  onChange={(e) => setReassignAgentId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                >
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{state.lang === 'ar' ? 'الأولوية' : 'Priority'}</label>
                <select
                  defaultValue={reviewTicket.priority}
                  onChange={(e) => updateTicketPriority(reviewTicket.id, e.target.value as TicketPriority)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                >
                  {(Object.keys(PRIORITY_LABELS) as TicketPriority[]).map((p) => (
                    <option key={p} value={p}>{PRIORITY_LABELS[p][state.lang]}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {state.lang === 'ar' ? 'ملاحظة تدريب داخلية للموظف' : 'Coaching Note for Agent'}
              </label>
              <textarea
                rows={3}
                value={coachText}
                onChange={(e) => setCoachText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                placeholder={state.lang === 'ar' ? 'أضف توجيهاً لتحسين الجودة...' : 'Add coaching feedback...'}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReviewTicket(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold dark:border-slate-700"
              >
                {t(COMMON_UI.actions.cancel, state.lang)}
              </button>
              <button
                type="button"
                onClick={() => {
                  reassignTicket(reviewTicket.id, reassignAgentId);
                  if (coachText.trim()) addInternalNote(reviewTicket.id, coachText.trim(), true);
                  setCoachText('');
                  setReviewTicket(null);
                }}
                className="rounded-lg bg-[#155DFB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                {t(COMMON_UI.actions.save, state.lang)}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </PortalShell>
  );
}
