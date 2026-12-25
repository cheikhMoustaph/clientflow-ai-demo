'use client';

import { useMemo, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  BookOpen,
  Bot,
  Building2,
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  History,
  KeyRound,
  LayoutDashboard,
  MapPin,
  MessageSquare,
  Printer,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Star,
  Ticket as TicketIcon,
  UserCheck,
  Users,
  Workflow,
} from 'lucide-react';
import {
  HorizontalCountBar,
  SentimentPieChart,
  SlaCsatLineChart,
  VolumeTrendChart,
} from '@/components/charts/AnalyticsCharts';
import { PortalShell } from '@/components/layout/PortalShell';
import { MauritaniaIncidentMap } from '@/components/ops/MauritaniaIncidentMap';
import { Card, KpiCard, PriorityBadge, SentimentBadge, StatusBadge } from '@/components/ui/primitives';
import {
  computeAgentPerformance,
  computeByCategory,
  computeByDepartment,
  computeBySentiment,
  computeKpis,
  computeMonthlyTrends,
} from '@/lib/analytics';
import { exportTicketsCsv, exportTicketsExcel } from '@/lib/exports';
import { analyzeTextWithFlowAi } from '@/lib/flow-ai';
import {
  AGENT_STATUS_LABELS,
  AUDIT_ACTION_LABELS,
  CATEGORY_LABELS,
  CITY_LABELS,
  COMMON_UI,
  DEPT_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
  formatDateTime,
  t,
} from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { DepartmentId, TicketCategory, TicketPriority } from '@/lib/types';

type AdminModule =
  | 'overview'
  | 'map'
  | 'customers'
  | 'tickets'
  | 'conversations'
  | 'departments'
  | 'employees'
  | 'supervisors'
  | 'sla'
  | 'escalations'
  | 'kb'
  | 'ai'
  | 'automations'
  | 'csat'
  | 'qa'
  | 'analytics'
  | 'reports'
  | 'notifications'
  | 'roles'
  | 'audit'
  | 'settings';

export default function AdminDashboardPage() {
  const {
    state,
    toggleAutomation,
    updateSlaPolicy,
    updateCompanySettings,
    approveEscalation,
    advanceSimulatedTime,
    markAllNotificationsRead,
    updateArticle,
  } = useClientFlow();

  const [module, setModule] = useState<AdminModule>('overview');
  const [customerPage, setCustomerPage] = useState(1);
  const [ticketPage, setTicketPage] = useState(1);
  const [ticketSearch, setTicketSearch] = useState('');
  const [auditSearch, setAuditSearch] = useState('');
  const [auditActionFilter, setAuditActionFilter] = useState('all');
  const [reportDept, setReportDept] = useState<DepartmentId | 'all'>('all');
  const [reportCat, setReportCat] = useState<TicketCategory | 'all'>('all');
  const [aiPlaygroundText, setAiPlaygroundText] = useState(
    'الإنترنت مقطوع عندي منذ يومين واتصلت أكثر من مرة ولم يتم حل المشكلة.'
  );
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const kpis = useMemo(() => computeKpis(state.tickets, state), [state]);
  const trends = useMemo(() => computeMonthlyTrends(state.tickets, state.lang), [state.tickets, state.lang]);
  const byCategory = useMemo(() => computeByCategory(state.tickets, state.lang), [state.tickets, state.lang]);
  const byDepartment = useMemo(() => computeByDepartment(state.tickets, state.lang), [state.tickets, state.lang]);
  const bySentiment = useMemo(() => computeBySentiment(state.tickets, state.lang), [state.tickets, state.lang]);
  const agentPerf = useMemo(() => computeAgentPerformance(state.tickets, state), [state]);

  const aiTestResult = useMemo(
    () =>
      analyzeTextWithFlowAi({
        text: aiPlaygroundText,
        existingTickets: state.tickets.slice(0, 80),
        city: 'nouakchott',
        articles: state.articles,
      }),
    [aiPlaygroundText, state.tickets, state.articles]
  );

  const filteredTickets = useMemo(() => {
    const q = ticketSearch.trim().toLowerCase();
    return state.tickets.filter(
      (tk) =>
        !q ||
        tk.ticketNumber.toLowerCase().includes(q) ||
        tk.subject.toLowerCase().includes(q)
    );
  }, [state.tickets, ticketSearch]);

  const reportTickets = useMemo(
    () =>
      state.tickets.filter(
        (tk) =>
          (reportDept === 'all' || tk.departmentId === reportDept) &&
          (reportCat === 'all' || tk.category === reportCat)
      ),
    [state.tickets, reportDept, reportCat]
  );

  const pageSize = 15;
  const pagedCustomers = state.customers.slice((customerPage - 1) * pageSize, customerPage * pageSize);
  const pagedTickets = filteredTickets.slice((ticketPage - 1) * pageSize, ticketPage * pageSize);

  const navItems: { id: AdminModule; icon: React.ComponentType<{ className?: string }>; label: { ar: string; fr: string; en: string } }[] = [
    { id: 'overview', icon: LayoutDashboard, label: { ar: 'نظرة تنفيذية', fr: 'Vue exécutive', en: 'Overview' } },
    { id: 'map', icon: MapPin, label: { ar: 'خريطة الأعطال', fr: 'Carte incidents', en: 'Operations Map' } },
    { id: 'customers', icon: Users, label: { ar: 'العملاء', fr: 'Clients', en: 'Customers' } },
    { id: 'tickets', icon: TicketIcon, label: { ar: 'التذاكر', fr: 'Tickets', en: 'Tickets' } },
    { id: 'conversations', icon: MessageSquare, label: { ar: 'المحادثات', fr: 'Conversations', en: 'Conversations' } },
    { id: 'departments', icon: Building2, label: { ar: 'الأقسام', fr: 'Départements', en: 'Departments' } },
    { id: 'employees', icon: UserCheck, label: { ar: 'الموظفون', fr: 'Agents', en: 'Employees' } },
    { id: 'supervisors', icon: ShieldCheck, label: { ar: 'المشرفون', fr: 'Superviseurs', en: 'Supervisors' } },
    { id: 'sla', icon: Clock, label: { ar: 'سياسات SLA', fr: 'Politiques SLA', en: 'SLA Policies' } },
    { id: 'escalations', icon: ShieldAlert, label: { ar: 'التصعيدات', fr: 'Escalades', en: 'Escalations' } },
    { id: 'kb', icon: BookOpen, label: { ar: 'قاعدة المعرفة', fr: 'Base KB', en: 'Knowledge Base' } },
    { id: 'ai', icon: Bot, label: { ar: 'مساعد Flow AI', fr: 'Flow AI', en: 'AI Assistant' } },
    { id: 'automations', icon: Workflow, label: { ar: 'الأتمتة', fr: 'Automatisations', en: 'Automations' } },
    { id: 'csat', icon: Star, label: { ar: 'رضا العملاء', fr: 'CSAT', en: 'Satisfaction' } },
    { id: 'qa', icon: CheckCircle2, label: { ar: 'ضبط الجودة', fr: 'Qualité QA', en: 'Quality Control' } },
    { id: 'analytics', icon: BarChart3, label: { ar: 'التحليلات', fr: 'Analytique', en: 'Analytics' } },
    { id: 'reports', icon: FileSpreadsheet, label: { ar: 'التقارير', fr: 'Rapports', en: 'Reports' } },
    { id: 'notifications', icon: Bell, label: { ar: 'الإشعارات', fr: 'Notifications', en: 'Notifications' } },
    { id: 'roles', icon: KeyRound, label: { ar: 'الصلاحيات', fr: 'Rôles & Droits', en: 'Roles & Perms' } },
    { id: 'audit', icon: History, label: { ar: 'سجل التدقيق', fr: 'Journal audit', en: 'Audit Log' } },
    { id: 'settings', icon: Settings, label: { ar: 'إعدادات الشركة', fr: 'Paramètres', en: 'Settings' } },
  ];

  return (
    <PortalShell
      title={state.lang === 'ar' ? 'الإدارة التنفيذية — ClientFlow AI' : 'Executive Administration Console'}
      subtitle={
        state.lang === 'ar'
          ? 'جميع الوحدات الـ 20 ومؤشرات الأداء محسوبة مباشرة من 1,000 عميل و1,500 تذكرة افتراضية.'
          : 'All 20 administrative modules reconciled directly from 1,000 fictional customers and 1,500 tickets.'
      }
    >
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Sidebar / Mobile horizontal scroll */}
        <aside className="no-print lg:col-span-3 xl:col-span-2">
          <div className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:rounded-2xl lg:border lg:border-slate-200 lg:bg-white lg:p-2 dark:lg:border-slate-800 dark:lg:bg-slate-900">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = module === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setModule(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#155DFB] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="whitespace-nowrap">{t(item.label, state.lang)}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 space-y-5 lg:col-span-9 xl:col-span-10">
          {/* 01 OVERVIEW */}
          {module === 'overview' && (
            <>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard label={state.lang === 'ar' ? 'إجمالي التذاكر' : state.lang === 'fr' ? 'Total tickets' : 'Total Tickets'} value={kpis.totalTickets} tone="blue" icon={<TicketIcon className="h-4 w-4" />} />
                <KpiCard label={state.lang === 'ar' ? 'التذاكر النشطة (الكل)' : state.lang === 'fr' ? 'Tickets actifs' : 'Active Tickets'} value={kpis.activeTickets} sublabel={`${kpis.openTickets} + ${kpis.escalatedTickets} ${state.lang === 'ar' ? 'مصعّدة' : 'esc.'}`} tone="cyan" icon={<MessageSquare className="h-4 w-4" />} />
                <KpiCard label={state.lang === 'ar' ? 'تم حلها / مغلقة' : state.lang === 'fr' ? 'Résolus / fermés' : 'Resolved'} value={kpis.resolvedTickets} tone="emerald" icon={<CheckCircle2 className="h-4 w-4" />} />
                <KpiCard label={state.lang === 'ar' ? 'مصعّدة' : state.lang === 'fr' ? 'Escaladés' : 'Escalated'} value={kpis.escalatedTickets} tone="rose" icon={<ShieldAlert className="h-4 w-4" />} />
                <KpiCard label={state.lang === 'ar' ? 'متوسط أول استجابة' : 'Avg FRT'} value={`${kpis.avgFirstResponseMin}m`} tone="cyan" icon={<Clock className="h-4 w-4" />} />
                <KpiCard label={state.lang === 'ar' ? 'متوسط الحل' : 'Avg Resolution'} value={`${kpis.avgResolutionHours}h`} tone="blue" icon={<Activity className="h-4 w-4" />} />
                <KpiCard label={state.lang === 'ar' ? 'الالتزام بـ SLA' : 'SLA Compliance'} value={`${kpis.slaComplianceRate}%`} tone="emerald" icon={<ShieldCheck className="h-4 w-4" />} />
                <KpiCard label={state.lang === 'ar' ? 'رضا العملاء (CSAT)' : 'CSAT Score'} value={`${kpis.csatAverage}/5`} sublabel={`${kpis.csatResponses} ${state.lang === 'ar' ? 'تقييم' : 'ratings'}`} tone="amber" icon={<Star className="h-4 w-4" />} />
                <KpiCard label={state.lang === 'ar' ? 'الحل من أول تواصل' : 'FCR Rate'} value={`${kpis.fcrRate}%`} tone="emerald" />
                <KpiCard label={state.lang === 'ar' ? 'معدل إعادة الفتح' : 'Reopen Rate'} value={`${kpis.reopenRate}%`} tone="amber" />
                <KpiCard label={state.lang === 'ar' ? 'متوسط العبء / موظف' : 'Avg Workload'} value={kpis.avgWorkloadPerAgent} tone="slate" />
                <KpiCard label={state.lang === 'ar' ? 'مساعدة Flow AI' : 'AI-Assisted'} value={`${kpis.aiAssistedRate}%`} tone="blue" icon={<Bot className="h-4 w-4" />} />
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <Card className="p-4">
                  <h3 className="mb-3 text-sm font-bold">{state.lang === 'ar' ? 'حجم التذاكر خلال 6 أشهر' : 'Ticket Volume (6 Months)'}</h3>
                  <VolumeTrendChart data={trends} volumeLabel={state.lang === 'ar' ? 'الواردة' : 'Volume'} resolvedLabel={state.lang === 'ar' ? 'المحلولة' : 'Resolved'} />
                </Card>
                <Card className="p-4">
                  <h3 className="mb-3 text-sm font-bold">{state.lang === 'ar' ? 'التذاكر حسب الفئة' : 'Issues by Category'}</h3>
                  <HorizontalCountBar data={byCategory} color="#155DFB" />
                </Card>
                <Card className="p-4">
                  <h3 className="mb-3 text-sm font-bold">{state.lang === 'ar' ? 'الالتزام بـ SLA ورضا العملاء' : 'SLA & CSAT Trends'}</h3>
                  <SlaCsatLineChart data={trends} slaLabel="SLA %" csatLabel="CSAT" />
                </Card>
                <Card className="p-4">
                  <h3 className="mb-3 text-sm font-bold">{state.lang === 'ar' ? 'تحليل مشاعر العملاء' : 'Customer Sentiment'}</h3>
                  <SentimentPieChart data={bySentiment} />
                  <div className="mt-2 flex flex-wrap justify-center gap-3 text-[11px]">
                    {bySentiment.map((s) => (
                      <span key={s.sentiment} className="inline-flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                        {s.name}: <strong>{s.count}</strong>
                      </span>
                    ))}
                  </div>
                </Card>
              </div>
            </>
          )}

          {/* OPERATIONS MAP */}
          {module === 'map' && <MauritaniaIncidentMap />}

          {/* 02 CUSTOMERS */}
          {module === 'customers' && (
            <Card className="p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold">{state.lang === 'ar' ? `العملاء الافتراضيون (${state.customers.length})` : `Customers (${state.customers.length})`}</h3>
                <div className="flex items-center gap-2 text-xs">
                  <button type="button" onClick={() => setCustomerPage((p) => Math.max(1, p - 1))} className="rounded border px-2 py-1 dark:border-slate-700">‹</button>
                  <span>{customerPage} / {Math.ceil(state.customers.length / pageSize)}</span>
                  <button type="button" onClick={() => setCustomerPage((p) => Math.min(Math.ceil(state.customers.length / pageSize), p + 1))} className="rounded border px-2 py-1 dark:border-slate-700">›</button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2 text-start">Code</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'الاسم' : 'Name'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'الفئة' : 'Segment'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'المدينة' : 'City'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'الاشتراكات' : 'Plans'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedCustomers.map((c) => (
                      <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800/70">
                        <td className="py-2 font-mono text-[11px] text-[#155DFB]">{c.accountCode}</td>
                        <td className="py-2 font-bold">{c.name}</td>
                        <td className="py-2 uppercase text-[10px] font-bold">{c.segment}</td>
                        <td className="py-2">{CITY_LABELS[c.city][state.lang]}</td>
                        <td className="py-2">{c.subscriptions.length}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* 03 TICKETS */}
          {module === 'tickets' && (
            <Card className="p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <input
                  type="text"
                  value={ticketSearch}
                  onChange={(e) => { setTicketSearch(e.target.value); setTicketPage(1); }}
                  placeholder={t(COMMON_UI.actions.search, state.lang)}
                  className="w-full max-w-xs rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                />
                <div className="flex items-center gap-2 text-xs">
                  <button type="button" onClick={() => setTicketPage((p) => Math.max(1, p - 1))} className="rounded border px-2 py-1 dark:border-slate-700">‹</button>
                  <span>{ticketPage} / {Math.max(1, Math.ceil(filteredTickets.length / pageSize))}</span>
                  <button type="button" onClick={() => setTicketPage((p) => Math.min(Math.ceil(filteredTickets.length / pageSize), p + 1))} className="rounded border px-2 py-1 dark:border-slate-700">›</button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[740px] text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2 text-start">#</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'العنوان' : 'Subject'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'القسم' : 'Dept'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'الأولوية' : 'Priority'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'الحالة' : 'Status'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'المدينة' : 'City'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedTickets.map((tk) => (
                      <tr key={tk.id} className="border-b border-slate-100 dark:border-slate-800/70">
                        <td className="py-2 font-mono text-[11px] font-bold text-[#155DFB]">{tk.ticketNumber}</td>
                        <td className="py-2 font-semibold">{tk.subject}</td>
                        <td className="py-2">{DEPT_LABELS[tk.departmentId][state.lang]}</td>
                        <td className="py-2"><PriorityBadge priority={tk.priority} lang={state.lang} /></td>
                        <td className="py-2"><StatusBadge status={tk.status} lang={state.lang} /></td>
                        <td className="py-2">{CITY_LABELS[tk.city][state.lang]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* 04 CONVERSATIONS */}
          {module === 'conversations' && (
            <div className="grid gap-3 md:grid-cols-2">
              {state.tickets.slice(0, 8).map((tk) => (
                <Card key={tk.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#155DFB]">{tk.ticketNumber}</span>
                    <SentimentBadge sentiment={tk.sentiment} lang={state.lang} />
                  </div>
                  <p className="mt-1 text-xs font-bold">{tk.subject}</p>
                  <p className="mt-2 rounded-lg bg-slate-50 p-2 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {tk.messages[tk.messages.length - 1]?.body}
                  </p>
                </Card>
              ))}
            </div>
          )}

          {/* 05 DEPARTMENTS */}
          {module === 'departments' && (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {state.departments.map((d) => {
                const stat = byDepartment.find((b) => b.departmentId === d.id);
                return (
                  <Card key={d.id} className="p-4">
                    <h3 className="text-sm font-bold">{t(d.name, state.lang)}</h3>
                    <p className="mt-1 text-xs text-slate-500">{t(d.description, state.lang)}</p>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800"><span className="text-slate-400">Tickets</span><p className="font-bold">{stat?.count ?? 0}</p></div>
                      <div className="rounded-lg bg-slate-50 p-2 dark:bg-slate-800"><span className="text-slate-400">SLA %</span><p className="font-bold text-emerald-600">{stat?.sla ?? 100}%</p></div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {/* 06 EMPLOYEES / 07 SUPERVISORS */}
          {(module === 'employees' || module === 'supervisors') && (
            <Card className="p-4">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'الاسم' : 'Name'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'القسم' : 'Department'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'الحالة' : 'Status'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'المناوبة' : 'Shift'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.staff
                      .filter((s) => (module === 'employees' ? s.role === 'agent' : s.role === 'supervisor'))
                      .map((s) => (
                        <tr key={s.id} className="border-b border-slate-100 dark:border-slate-800/70">
                          <td className="py-2.5 font-bold">{s.name}</td>
                          <td className="py-2.5">{DEPT_LABELS[s.departmentId][state.lang]}</td>
                          <td className="py-2.5 text-[10px] font-bold">{AGENT_STATUS_LABELS[s.status][state.lang]}</td>
                          <td className="py-2.5">{s.shiftLabel}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* 08 SLA POLICIES */}
          {module === 'sla' && (
            <Card className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold">{state.lang === 'ar' ? 'سياسات SLA القابلة للتعديل (بيانات عرض)' : 'Configurable SLA Policies (Demo)'}</h3>
                  <p className="text-xs text-slate-500">{state.lang === 'ar' ? 'عدّل أوقات الاستجابة والحل أو قدّم الوقت المحاكى لاختبار التصعيد.' : 'Edit response/resolution targets or jump simulated clock.'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => advanceSimulatedTime(60)}
                  className="rounded-lg bg-[#06B6D4] px-3 py-1.5 text-xs font-bold text-slate-950"
                >
                  +60m {t(COMMON_UI.actions.simulatedTime, state.lang)}
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {(['critical', 'high', 'medium', 'low'] as TicketPriority[]).map((p) => {
                  const pol = state.slaPolicies[p];
                  return (
                    <div key={p} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                      <PriorityBadge priority={p} lang={state.lang} />
                      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
                        <label>
                          <span className="text-slate-500">{state.lang === 'ar' ? 'أول استجابة (د)' : 'First Response (m)'}</span>
                          <input
                            type="number"
                            value={pol.firstResponseMinutes}
                            onChange={(e) => updateSlaPolicy(p, { firstResponseMinutes: Math.max(5, Number(e.target.value)) })}
                            className="mt-1 w-full rounded-lg border px-2 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                          />
                        </label>
                        <label>
                          <span className="text-slate-500">{state.lang === 'ar' ? 'الحل (د)' : 'Resolution (m)'}</span>
                          <input
                            type="number"
                            value={pol.resolutionMinutes}
                            onChange={(e) => updateSlaPolicy(p, { resolutionMinutes: Math.max(15, Number(e.target.value)) })}
                            className="mt-1 w-full rounded-lg border px-2 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* 09 ESCALATIONS */}
          {module === 'escalations' && (
            <div className="space-y-3">
              {state.tickets.filter((tk) => tk.status === 'escalated').slice(0, 12).map((tk) => (
                <Card key={tk.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <span className="font-mono text-xs font-bold text-rose-600">{tk.ticketNumber}</span>
                    <p className="text-sm font-bold">{tk.subject}</p>
                    <p className="text-xs text-slate-500">{DEPT_LABELS[tk.departmentId][state.lang]}</p>
                  </div>
                  <button type="button" onClick={() => approveEscalation(tk.id)} className="rounded-lg bg-[#155DFB] px-3 py-1.5 text-xs font-bold text-white">
                    {t(COMMON_UI.actions.approve, state.lang)}
                  </button>
                </Card>
              ))}
            </div>
          )}

          {/* 10 KNOWLEDGE BASE */}
          {module === 'kb' && (
            <div className="space-y-3">
              <div className="grid gap-3 md:grid-cols-2">
                {state.articles.map((art) => (
                  <Card key={art.id} className="p-4">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono font-bold text-[#155DFB]">{art.code} · v{art.version}</span>
                      <button
                        type="button"
                        onClick={() => { setEditingArticleId(art.id); setEditTitle(art.title.ar); }}
                        className="font-semibold text-slate-500 hover:text-[#155DFB]"
                      >
                        {t(COMMON_UI.actions.edit, state.lang)}
                      </button>
                    </div>
                    {editingArticleId === art.id ? (
                      <div className="mt-2 flex gap-2">
                        <input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="flex-1 rounded border px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800" />
                        <button
                          type="button"
                          onClick={() => { updateArticle(art.id, { titleAr: editTitle }); setEditingArticleId(null); }}
                          className="rounded bg-[#10B981] px-2.5 py-1 text-xs font-bold text-white"
                        >
                          {t(COMMON_UI.actions.save, state.lang)}
                        </button>
                      </div>
                    ) : (
                      <h4 className="mt-1.5 text-sm font-bold">{t(art.title, state.lang)}</h4>
                    )}
                    <p className="mt-1 text-xs text-slate-500">{t(art.summary, state.lang)}</p>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 11 AI ASSISTANT PLAYGROUND */}
          {module === 'ai' && (
            <Card className="space-y-4 p-5">
              <div>
                <h3 className="text-sm font-bold">Flow AI — {state.lang === 'ar' ? 'مختبر التصنيف المحلي (محاكاة)' : 'Local Simulation Playground'}</h3>
                <p className="text-xs text-slate-500">{t(COMMON_UI.disclosure, state.lang)}</p>
              </div>
              <textarea
                rows={3}
                value={aiPlaygroundText}
                onChange={(e) => setAiPlaygroundText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700 dark:bg-slate-800"
              />
              <div className="grid gap-3 sm:grid-cols-4 text-xs">
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><span className="text-slate-400">Category</span><p className="font-bold">{aiTestResult.categoryLabel[state.lang]}</p></div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><span className="text-slate-400">Priority</span><p className="font-bold">{PRIORITY_LABELS[aiTestResult.priority][state.lang]}</p></div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><span className="text-slate-400">Sentiment</span><div className="mt-1"><SentimentBadge sentiment={aiTestResult.sentiment} lang={state.lang} /></div></div>
                <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800"><span className="text-slate-400">Department</span><p className="font-bold">{DEPT_LABELS[aiTestResult.departmentId][state.lang]}</p></div>
              </div>
              <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 text-xs dark:border-cyan-500/30 dark:bg-cyan-500/5">
                <p className="font-bold text-[#155DFB] dark:text-cyan-300">{state.lang === 'ar' ? 'الرد المقترح' : 'Suggested Response'}</p>
                <p className="mt-1.5 leading-relaxed">{aiTestResult.suggestedReply[state.lang]}</p>
              </div>
            </Card>
          )}

          {/* 12 AUTOMATIONS */}
          {module === 'automations' && (
            <div className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2">
                {state.automations.map((rule) => (
                  <Card key={rule.id} className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-bold">{t(rule.name, state.lang)}</h4>
                        <p className="mt-1 text-xs text-slate-500">{t(rule.description, state.lang)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleAutomation(rule.id)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${rule.enabled ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}
                      >
                        {rule.enabled ? 'ON' : 'OFF'}
                      </button>
                    </div>
                    <div className="mt-3 space-y-1 rounded-lg bg-slate-50 p-2.5 text-[11px] dark:bg-slate-800">
                      <p><strong>Trigger:</strong> {t(rule.trigger, state.lang)}</p>
                      <p><strong>Condition:</strong> {t(rule.conditions, state.lang)}</p>
                      <p><strong>Action:</strong> {t(rule.actions, state.lang)}</p>
                      <p className="text-slate-400">Runs: {rule.runCount}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* 13 CSAT / 14 QA */}
          {module === 'csat' && (
            <Card className="p-4">
              <h3 className="mb-3 text-sm font-bold">{state.lang === 'ar' ? 'نتائج استبيان رضا العملاء' : 'CSAT Feedback'}</h3>
              <p className="mb-3 text-xs text-slate-500">{kpis.csatAverage}/5 · {kpis.csatResponses} responses</p>
              <div className="space-y-2">
                {state.tickets.filter((tk) => tk.survey).slice(0, 12).map((tk) => (
                  <div key={tk.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3 text-xs dark:border-slate-800">
                    <div>
                      <span className="font-mono font-bold text-[#155DFB]">{tk.ticketNumber}</span>
                      <p className="text-slate-600 dark:text-slate-300">{tk.survey?.comment}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400" /> {tk.survey?.rating}/5
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {module === 'qa' && (
            <Card className="p-4">
              <h3 className="mb-3 text-sm font-bold">{state.lang === 'ar' ? 'مراقبة جودة الدعم (QA)' : 'Quality Control'}</h3>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {agentPerf.slice(0, 12).map((row) => (
                  <div key={row.agent.id} className="rounded-xl border p-3 text-xs dark:border-slate-800">
                    <p className="font-bold">{row.agent.name}</p>
                    <p className="text-slate-500">{DEPT_LABELS[row.agent.departmentId][state.lang]}</p>
                    <p className="mt-2 font-bold text-[#10B981]">QA: {row.avgQuality || 88}/100 · SLA: {row.slaRate}%</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* 15 ANALYTICS */}
          {module === 'analytics' && (
            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="p-4"><h3 className="mb-3 text-sm font-bold">{state.lang === 'ar' ? 'التذاكر حسب القسم' : 'By Department'}</h3><HorizontalCountBar data={byDepartment} color="#06B6D4" /></Card>
              <Card className="p-4"><h3 className="mb-3 text-sm font-bold">{state.lang === 'ar' ? 'التذاكر حسب الفئة' : 'By Category'}</h3><HorizontalCountBar data={byCategory} color="#155DFB" /></Card>
            </div>
          )}

          {/* 16 REPORTS & EXPORTS */}
          {module === 'reports' && (
            <Card className="print-watermark space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold">{state.lang === 'ar' ? 'التقارير والتصدير (بعلامة العرض المائية)' : 'Reports & Exports (Demo Watermark)'}</h3>
                  <p className="text-xs text-slate-500">{reportTickets.length} records match current filters.</p>
                </div>
                <div className="no-print flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => exportTicketsCsv(reportTickets, state.lang, 'ClientFlow Operations')}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700"
                  >
                    <Download className="h-3.5 w-3.5" /> {t(COMMON_UI.actions.exportCsv, state.lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => exportTicketsExcel(reportTickets, state.lang, 'ClientFlow Operations')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" /> {t(COMMON_UI.actions.exportExcel, state.lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#155DFB] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    <Printer className="h-3.5 w-3.5" /> {t(COMMON_UI.actions.print, state.lang)}
                  </button>
                </div>
              </div>

              <div className="no-print flex flex-wrap gap-3">
                <select value={reportDept} onChange={(e) => setReportDept(e.target.value as DepartmentId | 'all')} className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                  <option value="all">{state.lang === 'ar' ? 'جميع الأقسام' : 'All Departments'}</option>
                  {(Object.keys(DEPT_LABELS) as DepartmentId[]).map((d) => <option key={d} value={d}>{DEPT_LABELS[d][state.lang]}</option>)}
                </select>
                <select value={reportCat} onChange={(e) => setReportCat(e.target.value as TicketCategory | 'all')} className="rounded-lg border px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                  <option value="all">{state.lang === 'ar' ? 'جميع الفئات' : 'All Categories'}</option>
                  {(Object.keys(CATEGORY_LABELS) as TicketCategory[]).map((c) => <option key={c} value={c}>{CATEGORY_LABELS[c][state.lang]}</option>)}
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2 text-start">#</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'العنوان' : 'Subject'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'القسم' : 'Dept'}</th>
                      <th className="py-2 text-start">{state.lang === 'ar' ? 'الحالة' : 'Status'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportTickets.slice(0, 12).map((tk) => (
                      <tr key={tk.id} className="border-b border-slate-100 dark:border-slate-800/70">
                        <td className="py-2 font-mono text-[11px]">{tk.ticketNumber}</td>
                        <td className="py-2">{tk.subject}</td>
                        <td className="py-2">{DEPT_LABELS[tk.departmentId][state.lang]}</td>
                        <td className="py-2">{STATUS_LABELS[tk.status][state.lang]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* 17 NOTIFICATIONS */}
          {module === 'notifications' && (
            <Card className="p-4">
              <div className="mb-3 flex justify-between">
                <h3 className="text-sm font-bold">{t(COMMON_UI.actions.notifications, state.lang)}</h3>
                <button type="button" onClick={markAllNotificationsRead} className="text-xs font-semibold text-[#155DFB]">{t(COMMON_UI.actions.markAllRead, state.lang)}</button>
              </div>
              <div className="space-y-2">
                {state.notifications.map((n) => (
                  <div key={n.id} className="rounded-xl border p-3 text-xs dark:border-slate-800">
                    <p className="font-bold">{t(n.title, state.lang)}</p>
                    <p className="mt-0.5 text-slate-500">{t(n.body, state.lang)}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* 18 ROLES & PERMISSIONS */}
          {module === 'roles' && (
            <Card className="p-4">
              <h3 className="mb-3 text-sm font-bold">{state.lang === 'ar' ? 'مصفوفة الأدوار والصلاحيات (محاكاة)' : 'Roles & Permissions Matrix (Demo)'}</h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                      <th className="py-2 text-start">Role</th>
                      <th className="py-2 text-center">Create</th>
                      <th className="py-2 text-center">Reply</th>
                      <th className="py-2 text-center">Escalate</th>
                      <th className="py-2 text-center">SLA Edit</th>
                      <th className="py-2 text-center">Reports</th>
                      <th className="py-2 text-center">Audit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {state.permissions.map((r) => (
                      <tr key={r.role} className="border-b border-slate-100 dark:border-slate-800/70">
                        <td className="py-2 font-bold">{t(r.label, state.lang)}</td>
                        <td className="py-2 text-center">{r.permissions.createTicket ? '✓' : '—'}</td>
                        <td className="py-2 text-center">{r.permissions.replyToCustomer ? '✓' : '—'}</td>
                        <td className="py-2 text-center">{r.permissions.escalateTicket ? '✓' : '—'}</td>
                        <td className="py-2 text-center">{r.permissions.editSlaPolicies ? '✓' : '—'}</td>
                        <td className="py-2 text-center">{r.permissions.exportReports ? '✓' : '—'}</td>
                        <td className="py-2 text-center">{r.permissions.viewAuditLog ? '✓' : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {/* 19 AUDIT LOG */}
          {module === 'audit' && (
            <Card className="space-y-3 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold">
                  {state.lang === 'ar' ? 'سجل التدقيق الداخلي (Audit Log)' : state.lang === 'fr' ? 'Journal d’audit interne' : 'Internal Audit Log'}
                </h3>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder={t(COMMON_UI.actions.search, state.lang)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <select
                    value={auditActionFilter}
                    onChange={(e) => setAuditActionFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="all">{state.lang === 'ar' ? 'جميع الأحداث' : state.lang === 'fr' ? 'Toutes actions' : 'All Actions'}</option>
                    {Array.from(new Set(state.auditLogs.map((l) => l.action))).map((act) => (
                      <option key={act} value={act}>
                        {AUDIT_ACTION_LABELS[act]?.[state.lang] ?? act}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                {state.auditLogs
                  .filter((log) => {
                    if (auditActionFilter !== 'all' && log.action !== auditActionFilter) return false;
                    const q = auditSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      log.action.toLowerCase().includes(q) ||
                      log.entityRef.toLowerCase().includes(q) ||
                      log.actorName.toLowerCase().includes(q) ||
                      log.detail.toLowerCase().includes(q)
                    );
                  })
                  .slice(0, 60)
                  .map((log) => (
                    <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-2.5 text-xs dark:border-slate-800">
                      <div>
                        <span className="font-bold text-[#155DFB] dark:text-[#22D3EE]">
                          {AUDIT_ACTION_LABELS[log.action]?.[state.lang] ?? log.action}
                        </span>
                        <span className="ms-1.5 font-mono text-[10px] text-slate-400" dir="ltr">({log.action})</span>
                        {' · '}
                        <strong dir="ltr">{log.entityRef}</strong>
                        <span className="ms-2 text-[10px] text-slate-400">({log.actorName})</span>
                        <p className="text-slate-500 dark:text-slate-300">{log.detail}</p>
                        {(log.oldValue || log.newValue) && (
                          <p className="mt-0.5 font-mono text-[10px] text-cyan-600 dark:text-[#22D3EE]" dir="ltr">
                            {log.oldValue ?? '—'} → {log.newValue ?? '—'}
                          </p>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400" dir="ltr">{formatDateTime(log.timestamp, state.lang)}</span>
                    </div>
                  ))}
              </div>
            </Card>
          )}

          {/* 20 COMPANY SETTINGS */}
          {module === 'settings' && (
            <Card className="space-y-4 p-5">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#155DFB]" />
                <h3 className="text-sm font-bold">{state.lang === 'ar' ? 'إعدادات شركة العرض (NOVA TELECOM)' : 'Company Settings (Demo)'}</h3>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <label>
                  <span className="text-slate-500">Company Name</span>
                  <input value={state.settings.companyName} onChange={(e) => updateCompanySettings({ companyName: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-slate-700 dark:bg-slate-800" />
                </label>
                <label>
                  <span className="text-slate-500">Timezone</span>
                  <input value={state.settings.timezone} onChange={(e) => updateCompanySettings({ timezone: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-slate-700 dark:bg-slate-800" />
                </label>
                <label>
                  <span className="text-slate-500">Business Hours Start</span>
                  <input value={state.settings.businessHoursStart} onChange={(e) => updateCompanySettings({ businessHoursStart: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-slate-700 dark:bg-slate-800" />
                </label>
                <label>
                  <span className="text-slate-500">Business Hours End</span>
                  <input value={state.settings.businessHoursEnd} onChange={(e) => updateCompanySettings({ businessHoursEnd: e.target.value })} className="mt-1 w-full rounded-lg border px-3 py-2 dark:border-slate-700 dark:bg-slate-800" />
                </label>
              </div>
            </Card>
          )}
        </div>
      </div>
    </PortalShell>
  );
}
