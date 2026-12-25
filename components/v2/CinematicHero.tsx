'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  User,
} from 'lucide-react';
import { DeviceFrame, FlowAIOrb, MagneticButton, StatusPulse } from '@/components/motion/MotionPrimitives';
import { computeKpis } from '@/lib/analytics';
import { useClientFlow } from '@/lib/store';

const SCENE_DURATION_MS = 3000; // 6 scenes * 3s = 18s continuous storytelling loop

const SCENE_META = [
  { id: 0, label: { ar: 'رسالة العميل', fr: 'Message client', en: 'Customer Message' } },
  { id: 1, label: { ar: 'معالجة Flow AI', fr: 'Analyse Flow AI', en: 'AI Processing' } },
  { id: 2, label: { ar: 'التصنيف الذكي', fr: 'Classification', en: 'Classification' } },
  { id: 3, label: { ar: 'مكتب الدعم', fr: 'Espace agent', en: 'Agent Workspace' } },
  { id: 4, label: { ar: 'الحل والتقييم', fr: 'Résolution', en: 'Resolution' } },
  { id: 5, label: { ar: 'الأثر التنفيذي', fr: 'Impact exécutif', en: 'Executive Impact' } },
];

const SUGGESTED_AR_REPLY =
  'نعتذر عن انقطاع الإنترنت. تم تصنيف طلبك بأولوية عالية وإحالته إلى قسم عمليات الشبكة الآن — سنتواصل معك بالتحديث الفني خلال 30 دقيقة.';

export function CinematicHero() {
  const { state } = useClientFlow();
  const isRtl = state.lang === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const kpis = useMemo(() => computeKpis(state.tickets, state), [state]);

  const containerRef = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [typedLen, setTypedLen] = useState(0);
  const [inViewport, setInViewport] = useState(true);

  // Observe viewport visibility so animation pauses off-screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      ([entry]) => setInViewport(entry.isIntersecting),
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Pause when browser tab is hidden
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      const id = window.setTimeout(() => setPlaying(false), 0);
      return () => window.clearTimeout(id);
    }
  }, []);

  // Main continuous 18s timeline driver
  useEffect(() => {
    if (!playing || !inViewport) return;
    const stepMs = 60;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + (stepMs / SCENE_DURATION_MS) * 100;
        if (next >= 100) {
          setScene((s) => (s + 1) % SCENE_META.length);
          return 0;
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [playing, inViewport]);

  // Controlled typing animation during Scene 4 (Employee Workspace)
  useEffect(() => {
    if (scene !== 3) {
      const resetId = window.setTimeout(() => setTypedLen(0), 0);
      return () => window.clearTimeout(resetId);
    }
    let idx = 0;
    const typer = window.setInterval(() => {
      idx += 3;
      setTypedLen(Math.min(SUGGESTED_AR_REPLY.length, idx));
      if (idx >= SUGGESTED_AR_REPLY.length) window.clearInterval(typer);
    }, 36);
    return () => window.clearInterval(typer);
  }, [scene]);

  const jumpTo = (target: number) => {
    setScene(target);
    setProgress(0);
  };

  const replay = () => {
    setScene(0);
    setProgress(0);
    setPlaying(true);
  };

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden border-b border-slate-800/80 bg-[#050816] text-[#F8FAFC]"
    >
      {/* Restrained atmospheric depth — no noisy blobs */}
      <div className="cf-v2-grid pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(37,99,235,0.22),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#050816] to-transparent" />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:pb-24 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Editorial Copy Column */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-700/80 bg-[#0B1120] px-3 py-1.5 text-[11px] font-semibold text-slate-200"
            >
              <StatusPulse color="cyan" />
              <span>ClientFlow AI · {state.lang === 'ar' ? 'تجربة محاكاة حية' : 'Live Interactive Simulation'}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-4xl font-extrabold leading-[1.18] tracking-tight text-[#F8FAFC] sm:text-5xl xl:text-[54px]"
            >
              {state.lang === 'ar'
                ? 'خدمة عملاء تفهم، تتصرف، وتتطور.'
                : state.lang === 'fr'
                  ? 'Un support client qui comprend, agit et évolue.'
                  : 'Customer support that understands, acts, and evolves.'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-[17px]"
            >
              {state.lang === 'ar'
                ? 'من أول رسالة إلى حل المشكلة، يجمع ClientFlow AI فريقك وبيانات عملائك والذكاء الاصطناعي في تجربة تشغيلية واحدة.'
                : state.lang === 'fr'
                  ? 'Du premier message à la résolution, ClientFlow AI réunit vos équipes, données clients et IA dans un seul flux.'
                  : 'From the very first message to verified resolution, ClientFlow AI unifies your team, customer context, and AI in one operational workflow.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <MagneticButton>
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(37,99,235,0.35)] transition-colors hover:bg-blue-500"
                >
                  <span>
                    {state.lang === 'ar'
                      ? 'جرّب النظام بنفسك'
                      : state.lang === 'fr'
                        ? 'Essayer le système'
                        : 'Try the System'}
                  </span>
                  <ArrowIcon className="h-4 w-4" />
                </Link>
              </MagneticButton>

              <a
                href="#journey"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-[#0B1120] px-6 py-3.5 text-sm font-semibold text-slate-200 transition-colors hover:border-cyan-400/60 hover:text-white"
              >
                <span>
                  {state.lang === 'ar'
                    ? 'شاهد كيف يعمل'
                    : state.lang === 'fr'
                      ? 'Voir comment ça marche'
                      : 'See How It Works'}
                </span>
              </a>
            </motion.div>

            {/* Playback & Scene Stepper */}
            <div className="mt-8 border-t border-slate-800/90 pt-5">
              <div className="mb-3 flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-semibold text-slate-300">
                  {String(scene + 1).padStart(2, '0')} / 06 · {SCENE_META[scene].label[state.lang]}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B1120] px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:border-cyan-400/60"
                    aria-label={playing ? 'Pause animation' : 'Play animation'}
                  >
                    {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                    <span>{playing ? (state.lang === 'ar' ? 'إيقاف' : 'Pause') : (state.lang === 'ar' ? 'تشغيل' : 'Play')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={replay}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-[#0B1120] p-1.5 text-slate-300 hover:border-cyan-400/60 hover:text-white"
                    aria-label="Replay sequence"
                  >
                    <RotateCcw className="h-3 w-3" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-6 gap-1.5">
                {SCENE_META.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => jumpTo(s.id)}
                    className="group relative h-1.5 overflow-hidden rounded-full bg-slate-800"
                    aria-label={s.label[state.lang]}
                  >
                    <span
                      className={`block h-full rounded-full transition-all duration-150 ${
                        s.id < scene
                          ? 'w-full bg-[#22D3EE]'
                          : s.id === scene
                            ? 'bg-gradient-to-r from-[#2563EB] to-[#22D3EE]'
                            : 'w-0'
                      }`}
                      style={s.id === scene ? { width: `${progress}%` } : undefined}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cinematic 6-Scene Live Stage */}
          <div className="lg:col-span-7">
            <div className="relative min-h-[430px] rounded-3xl border border-slate-800 bg-[#0B1120]/90 p-4 shadow-[0_32px_100px_rgba(0,0,0,0.65)] sm:min-h-[460px] sm:p-6">
              {/* Top Stage Bar */}
              <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#10B981]/70" />
                  <span className="ms-2 font-mono text-[10px] text-slate-400" dir="ltr">
                    clientflow-engine · NVT-2026-2500
                  </span>
                </div>
                <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 text-[10px] font-semibold text-[#22D3EE]">
                  {state.lang === 'ar' ? 'محاكاة عرض' : 'SIMULATION'}
                </span>
              </div>

              <AnimatePresence mode="wait">
                {/* SCENE 01: CUSTOMER MESSAGE */}
                {scene === 0 && (
                  <motion.div
                    key="s1"
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -14, scale: 0.98 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="flex min-h-[340px] items-center justify-center"
                  >
                    <DeviceFrame label="NOVA TELECOM · Customer">
                      <div className="space-y-4 p-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-blue-500/40 bg-blue-500/15 text-[#22D3EE]">
                            <User className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-white">محمد ولد المختار</p>
                            <p className="text-[10px] text-slate-400">تفرغ زينه · نواكشوط</p>
                          </div>
                          <span className="ms-auto rounded-full bg-amber-500/15 px-2 py-0.5 text-[9px] font-bold text-amber-300">
                            الآن
                          </span>
                        </div>

                        <motion.div
                          initial={{ opacity: 0, y: 14, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          transition={{ delay: 0.25, duration: 0.4 }}
                          className="rounded-2xl rounded-ts-sm border border-blue-500/40 bg-[#2563EB]/15 p-3.5 text-sm leading-relaxed text-[#F8FAFC]"
                        >
                          الإنترنت مقطوع عندي منذ يومين ولم يتم حل المشكلة.
                          <div className="mt-2 flex items-center justify-between text-[10px] text-cyan-300">
                            <span>Fiber Plus 50Mbps</span>
                            <span dir="ltr">14:30</span>
                          </div>
                        </motion.div>

                        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-[#050816] px-3 py-2 text-[11px] text-slate-400">
                          <StatusPulse color="cyan" />
                          <span>تم الاستلام وإرسال الرسالة إلى محرك Flow AI...</span>
                        </div>
                      </div>
                    </DeviceFrame>
                  </motion.div>
                )}

                {/* SCENE 02: AI PROCESSING */}
                {scene === 1 && (
                  <motion.div
                    key="s2"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.45 }}
                    className="flex min-h-[340px] flex-col items-center justify-center gap-6"
                  >
                    <div className="flex flex-col items-center gap-3">
                      <FlowAIOrb size="lg" active={playing} />
                      <p className="text-sm font-bold tracking-wide text-[#22D3EE]">
                        Flow AI — {state.lang === 'ar' ? 'جاري التحليل المحلي' : 'Processing Locally'}
                      </p>
                    </div>

                    <div className="grid w-full max-w-lg grid-cols-2 gap-2.5 sm:gap-3">
                      {[
                        { label: 'فهم المشكلة', sub: 'انقطاع خدمة الألياف', color: 'border-blue-500/40' },
                        { label: 'تحليل المشاعر', sub: 'محبط / عاجل', color: 'border-rose-500/40' },
                        { label: 'تحديد الأولوية', sub: 'أولوية عالية', color: 'border-amber-500/40' },
                        { label: 'اختيار القسم المسؤول', sub: 'عمليات الشبكة', color: 'border-cyan-400/40' },
                      ].map((item, idx) => (
                        <motion.div
                          key={item.label}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.18 * idx, duration: 0.35 }}
                          className={`flex items-center justify-between rounded-xl border ${item.color} bg-[#050816] px-3 py-2.5`}
                        >
                          <div>
                            <p className="text-xs font-bold text-white">{item.label}</p>
                            <p className="text-[10px] text-slate-400">{item.sub}</p>
                          </div>
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* SCENE 03: INTELLIGENT CLASSIFICATION */}
                {scene === 2 && (
                  <motion.div
                    key="s3"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.4 }}
                    className="flex min-h-[340px] flex-col justify-center gap-3"
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
                        <Sparkles className="h-4 w-4 text-[#22D3EE]" />
                        مخرجات التصنيف المهيكلة
                      </span>
                      <span className="font-mono text-[11px] text-[#10B981]">93% confidence</span>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {[
                        { k: 'Category', v: 'Technical Support · انقطاع إنترنت', accent: 'text-[#22D3EE]' },
                        { k: 'Priority', v: 'High Priority · عالية', accent: 'text-amber-300' },
                        { k: 'Sentiment', v: 'Frustrated Customer · محبط', accent: 'text-rose-300' },
                        { k: 'Department', v: 'Network Department · عمليات الشبكة', accent: 'text-[#8B5CF6]' },
                      ].map((row, idx) => (
                        <motion.div
                          key={row.k}
                          initial={{ opacity: 0, x: isRtl ? 14 : -14 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.14, duration: 0.35 }}
                          className="rounded-xl border border-slate-800 bg-[#050816] p-3.5"
                        >
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500" dir="ltr">
                            {row.k}
                          </p>
                          <p className={`mt-1 text-sm font-bold ${row.accent}`}>{row.v}</p>
                        </motion.div>
                      ))}
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-4 py-3 text-xs"
                    >
                      <span className="inline-flex items-center gap-2 font-bold text-[#10B981]">
                        <Clock className="h-4 w-4" />
                        SLA Target: 30 minutes
                      </span>
                      <span className="text-slate-300">ربط مقترح بالحادثة INC-2026-081</span>
                    </motion.div>
                  </motion.div>
                )}

                {/* SCENE 04: EMPLOYEE WORKSPACE */}
                {scene === 3 && (
                  <motion.div
                    key="s4"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.4 }}
                    className="grid min-h-[340px] gap-3 sm:grid-cols-12"
                  >
                    <div className="space-y-2 rounded-2xl border border-slate-800 bg-[#050816] p-3 sm:col-span-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Inbox · عمليات الشبكة
                      </p>
                      <div className="rounded-xl border border-[#2563EB]/60 bg-[#2563EB]/15 p-2.5 text-[11px]">
                        <p className="font-mono text-[10px] font-bold text-[#22D3EE]">NVT-2026-2500</p>
                        <p className="mt-0.5 font-bold text-white">انقطاع الألياف — تفرغ زينه</p>
                        <span className="mt-1 inline-block rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold text-amber-300">
                          HIGH
                        </span>
                      </div>
                      <div className="rounded-xl border border-slate-800 p-2.5 text-[11px] opacity-60">
                        <p className="font-mono text-[10px] text-slate-400">NVT-2026-2498</p>
                        <p className="mt-0.5 text-slate-300">بطء سرعة — نواذيبو</p>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#050816] p-3.5 sm:col-span-8">
                      <div>
                        <div className="flex items-center justify-between border-b border-slate-800 pb-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-bold text-white">
                            <Headphones className="h-3.5 w-3.5 text-[#22D3EE]" />
                            رد Flow AI المقترح
                          </span>
                          <span className="text-[10px] text-slate-400">قيد المراجعة</span>
                        </div>
                        <p className="mt-3 min-h-[84px] text-xs leading-relaxed text-slate-200">
                          {SUGGESTED_AR_REPLY.slice(0, typedLen)}
                          <span className="inline-block h-3.5 w-1 animate-pulse bg-[#22D3EE] align-middle" />
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-800 pt-2.5">
                        <span className="text-[10px] text-slate-500">لا يُرسل تلقائياً قبل اعتماد الموظف</span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#10B981] px-3 py-1.5 text-[11px] font-bold text-[#050816]">
                          <Check className="h-3 w-3" />
                          اعتماد وإرسال
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* SCENE 05: RESOLUTION */}
                {scene === 4 && (
                  <motion.div
                    key="s5"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.45 }}
                    className="flex min-h-[340px] flex-col items-center justify-center gap-4 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                      className="flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-[#10B981]"
                    >
                      <CheckCircle2 className="h-8 w-8" />
                    </motion.div>
                    <div>
                      <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[11px] font-bold text-[#10B981]">
                        NVT-2026-2500 · RESOLVED
                      </span>
                      <h3 className="mt-3 text-xl font-bold text-white">
                        تم حل المشكلة وإشعار العميل فوراً
                      </h3>
                      <p className="mt-1 text-xs text-slate-400">
                        وصل الرد إلى بوابة العميل وتم فتح استبيان رضا العملاء (CSAT)
                      </p>
                    </div>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.35 }}
                      className="flex items-center gap-1 rounded-2xl border border-slate-800 bg-[#050816] px-5 py-3"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} className="h-5 w-5 fill-amber-400 text-amber-400" />
                      ))}
                      <span className="ms-2 text-xs font-bold text-white">5.0 / 5</span>
                    </motion.div>
                  </motion.div>
                )}

                {/* SCENE 06: EXECUTIVE IMPACT */}
                {scene === 5 && (
                  <motion.div
                    key="s6"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.4 }}
                    className="flex min-h-[340px] flex-col justify-center gap-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-white">
                        <BarChart3 className="h-4 w-4 text-[#22D3EE]" />
                        تحديث فوري في لوحة الإدارة التنفيذية
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] text-[#10B981]">
                        <ShieldCheck className="h-3.5 w-3.5" /> Live Demo Data
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl border border-slate-800 bg-[#050816] p-3">
                        <p className="text-[10px] text-slate-400">إجمالي التذاكر</p>
                        <p className="mt-1 text-xl font-extrabold text-white tabular-nums">{kpis.totalTickets}</p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-[#050816] p-3">
                        <p className="text-[10px] text-slate-400">التزام SLA</p>
                        <p className="mt-1 text-xl font-extrabold text-[#10B981] tabular-nums">{kpis.slaComplianceRate}%</p>
                      </div>
                      <div className="rounded-xl border border-slate-800 bg-[#050816] p-3">
                        <p className="text-[10px] text-slate-400">متوسط الرضا</p>
                        <p className="mt-1 text-xl font-extrabold text-amber-400 tabular-nums">{kpis.csatAverage}/5</p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-[#050816] p-4">
                      <div className="flex h-24 items-end gap-2">
                        {[42, 58, 52, 74, 68, 91].map((h, i) => (
                          <motion.div
                            key={i}
                            initial={{ height: 0 }}
                            animate={{ height: `${h}%` }}
                            transition={{ delay: i * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                            className={`flex-1 rounded-t-md ${
                              i === 5
                                ? 'bg-gradient-to-t from-[#2563EB] to-[#22D3EE]'
                                : 'bg-slate-700/80'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
