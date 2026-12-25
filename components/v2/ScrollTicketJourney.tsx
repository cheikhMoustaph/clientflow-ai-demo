'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Headphones,
  ShieldCheck,
  UserCircle2,
} from 'lucide-react';
import { RevealText, StatusPulse } from '@/components/motion/MotionPrimitives';
import { computeKpis } from '@/lib/analytics';
import { useClientFlow } from '@/lib/store';

const STAGES = [
  {
    id: 0,
    num: '01',
    href: '/customer',
    icon: UserCircle2,
    accent: '#22D3EE',
    title: { ar: 'بوابة العميل', fr: 'Portail Client', en: 'Customer Portal' },
    desc: {
      ar: 'يبدأ العميل الشكوى ويحصل فوراً على الرقم المرجعي NVT-2026-2500 مع الوقت المتوقع للاستجابة (30 دقيقة) دون انتظار مكالمات متكررة.',
      fr: 'Le client ouvre le ticket NVT-2026-2500 avec un délai SLA annoncé immédiatement.',
      en: 'Customer opens NVT-2026-2500 and receives immediate tracking and SLA visibility.',
    },
    meta: { ar: 'الحالة: جديدة · تفرغ زينه', fr: 'Statut : Nouveau', en: 'Status: New · Tevragh Zeina' },
  },
  {
    id: 1,
    num: '02',
    href: '/agent',
    icon: Headphones,
    accent: '#2563EB',
    title: { ar: 'مكتب موظف الدعم', fr: 'Espace Agent', en: 'Support Agent Workspace' },
    desc: {
      ar: 'تنتقل التذكرة نفسها فوراً إلى صندوق الوارد الثلاثي مع سياق العميل وتحليل Flow AI والرد المقترح الجاهز للمراجعة والاعتماد.',
      fr: 'Le même ticket arrive dans la boîte unifiée avec contexte client et réponse Flow AI.',
      en: 'The exact same ticket lands in the 3-panel inbox with context and AI draft ready.',
    },
    meta: { ar: 'الحالة: قيد المعالجة · عمليات الشبكة', fr: 'Statut : En cours', en: 'Status: In Progress · NOC' },
  },
  {
    id: 2,
    num: '03',
    href: '/supervisor',
    icon: ShieldCheck,
    accent: '#8B5CF6',
    title: { ar: 'لوحة المشرف وضبط الجودة', fr: 'Supervision', en: 'Supervisor Console' },
    desc: {
      ar: 'إذا اقتربت مهلة SLA أو تكررت الشكوى في الحي نفسه، يظهر تنبيه فوري للمشرف لاعتماد التصعيد أو إعادة الإسناد أو ربط الحادثة.',
      fr: 'En cas de risque SLA, le superviseur reçoit une alerte pour escalader ou réassigner.',
      en: 'At SLA warning or repeat outage, the supervisor approves escalation or reassignment.',
    },
    meta: { ar: 'مراقبة SLA · ربط INC-2026-081', fr: 'Alerte SLA · INC-2026-081', en: 'SLA Watch · INC-2026-081' },
  },
  {
    id: 3,
    num: '04',
    href: '/admin',
    icon: BarChart3,
    accent: '#10B981',
    title: { ar: 'لوحة الإدارة التنفيذية', fr: 'Administration Exécutive', en: 'Executive Dashboard' },
    desc: {
      ar: 'بمجرد حل التذكرة وإرسال تقييم العميل، تتحدث مؤشرات SLA ورضا العملاء وتوزيع الأقسام لحظياً من نفس السجل.',
      fr: 'Dès résolution et CSAT, tous les KPIs exécutifs se mettent à jour en direct.',
      en: 'Once resolved and rated, every executive KPI and chart reconciles live.',
    },
    meta: { ar: 'تم الحل · تحديث KPIs لحظياً', fr: 'Résolu · KPIs à jour', en: 'Resolved · KPIs Reconciled' },
  },
];

export function ScrollTicketJourney() {
  const { state } = useClientFlow();
  const isRtl = state.lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const kpis = computeKpis(state.tickets, state);

  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observers = refs.current.map((el, idx) => {
      if (!el) return null;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(idx);
        },
        { rootMargin: '-35% 0px -35% 0px', threshold: 0.1 }
      );
      obs.observe(el);
      return obs;
    });
    return () => observers.forEach((o) => o?.disconnect());
  }, []);

  const currentStage = STAGES[active];

  return (
    <section
      id="journey"
      className="relative border-b border-slate-800/80 bg-[#070C18] py-20 text-[#F8FAFC] lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <RevealText className="mb-12 max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#8B5CF6]">
            Unified Ticket Telemetry
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {state.lang === 'ar'
              ? 'رحلة واحدة، أربع واجهات مترابطة.'
              : state.lang === 'fr'
                ? 'Un seul ticket, quatre interfaces connectées.'
                : 'One ticket journey, four synchronized interfaces.'}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            {state.lang === 'ar'
              ? 'مرّر للأسفل لمتابعة نفس التذكرة (NVT-2026-2500) وهي تنتقل من العميل إلى الموظف إلى المشرف حتى تظهر في تقارير الإدارة.'
              : 'Scroll to follow the exact same ticket (NVT-2026-2500) travelling across every operational role.'}
          </p>
        </RevealText>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Scrolling Narrative Steps */}
          <div className="space-y-5 lg:col-span-5">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const selected = active === idx;
              return (
                <div
                  key={stage.id}
                  ref={(el) => {
                    refs.current[idx] = el;
                  }}
                  onClick={() => setActive(idx)}
                  className={`cursor-pointer rounded-2xl border p-5 transition-all duration-300 lg:min-h-[190px] ${
                    selected
                      ? 'border-slate-600 bg-[#0B1120] shadow-[0_12px_40px_rgba(0,0,0,0.45)]'
                      : 'border-slate-800/70 bg-[#050816]/60 opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono text-xs font-bold"
                      style={{ color: stage.accent }}
                    >
                      {stage.num}
                    </span>
                    <Icon className="h-4 w-4" style={{ color: stage.accent }} />
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-white">
                    {stage.title[state.lang]}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {stage.desc[state.lang]}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="text-slate-500">{stage.meta[state.lang]}</span>
                    <Link
                      href={stage.href}
                      className="inline-flex items-center gap-1 font-bold text-[#22D3EE] hover:underline"
                    >
                      <span>{state.lang === 'ar' ? 'افتح الواجهة' : 'Open'}</span>
                      <ArrowIcon className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sticky Live Synchronized Stage */}
          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-24 rounded-3xl border border-slate-800 bg-[#0B1120] p-6 shadow-[0_28px_80px_rgba(0,0,0,0.55)]">
              {/* Breadcrumb path showing the SAME ticket travelling */}
              <div className="mb-5 flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <StatusPulse color="emerald" />
                  <span className="font-mono text-xs font-bold text-[#22D3EE]">NVT-2026-2500</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {STAGES.map((s) => (
                    <span
                      key={s.id}
                      className={`h-1.5 w-8 rounded-full transition-all duration-300 ${
                        s.id <= active ? 'bg-[#22D3EE]' : 'bg-slate-800'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="min-h-[340px]"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h4 className="text-base font-bold text-white">
                      {currentStage.num} — {currentStage.title[state.lang]}
                    </h4>
                    <span
                      className="rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
                      style={{
                        borderColor: `${currentStage.accent}55`,
                        color: currentStage.accent,
                        backgroundColor: `${currentStage.accent}18`,
                      }}
                    >
                      {currentStage.meta[state.lang]}
                    </span>
                  </div>

                  {active === 0 && (
                    <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#050816] p-5">
                      <p className="text-xs text-slate-400">العميل: محمد ولد المختار · تفرغ زينه</p>
                      <p className="text-base font-bold text-white">الإنترنت مقطوع عندي منذ يومين</p>
                      <p className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 text-xs text-slate-200">
                        تم تسجيل طلبك بنجاح وتوجيهه تلقائياً إلى قسم عمليات الشبكة.
                      </p>
                      <div className="flex items-center gap-2 text-xs text-[#10B981]">
                        <Clock className="h-4 w-4" />
                        <span>أول استجابة مستهدفة: خلال 30 دقيقة</span>
                      </div>
                    </div>
                  )}

                  {active === 1 && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-slate-800 bg-[#050816] p-4">
                        <p className="text-[11px] font-bold text-[#22D3EE]">Flow AI Draft</p>
                        <p className="mt-2 text-xs leading-relaxed text-slate-200">
                          نعتذر عن انقطاع الإنترنت. تم التحقق من قطاع تفرغ زينه وإحالة التذكرة لفريق الشبكة بأولوية عالية.
                        </p>
                      </div>
                      <div className="rounded-2xl border border-slate-800 bg-[#050816] p-4 text-xs">
                        <p className="font-bold text-white">سياق العميل</p>
                        <p className="mt-2 text-slate-400">الباقة: Fiber Plus 50Mbps</p>
                        <p className="mt-1 text-slate-400">شكاوى سابقة: 2 خلال 6 أشهر</p>
                        <p className="mt-1 text-rose-300">المشاعر: محبط (عالية الأولوية)</p>
                      </div>
                    </div>
                  )}

                  {active === 2 && (
                    <div className="space-y-3 rounded-2xl border border-violet-500/30 bg-[#050816] p-5 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">مراقبة التصعيد والمخاطر</span>
                        <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                          SLA Watch
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#8B5CF6] to-amber-400" />
                      </div>
                      <p className="text-slate-300">
                        مرتبطة بالحادثة الإقليمية <strong className="text-[#22D3EE]">INC-2026-081</strong> في نواكشوط لمتابعة الأثر الجماعي وتوحيد الرد.
                      </p>
                    </div>
                  )}

                  {active === 3 && (
                    <div className="space-y-3">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="rounded-xl border border-slate-800 bg-[#050816] p-3.5 text-center">
                          <p className="text-[10px] text-slate-400">التذاكر</p>
                          <p className="mt-1 text-xl font-bold text-white tabular-nums">{kpis.totalTickets}</p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-[#050816] p-3.5 text-center">
                          <p className="text-[10px] text-slate-400">SLA %</p>
                          <p className="mt-1 text-xl font-bold text-[#10B981] tabular-nums">{kpis.slaComplianceRate}%</p>
                        </div>
                        <div className="rounded-xl border border-slate-800 bg-[#050816] p-3.5 text-center">
                          <p className="text-[10px] text-slate-400">CSAT</p>
                          <p className="mt-1 text-xl font-bold text-amber-400 tabular-nums">{kpis.csatAverage}/5</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-[#10B981]">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>جميع المؤشرات محسوبة ديناميكياً من نفس سجل البيانات التفاعلية.</span>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
