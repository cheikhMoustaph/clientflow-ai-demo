'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';

export function AnimatedCounter({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  duration = 900,
  className = '',
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const id = window.setTimeout(() => setDisplay(value), 0);
      return () => window.clearTimeout(id);
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toLocaleString('en-US');

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function RevealText({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SpotlightCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      className={`cf-spotlight rounded-2xl border border-slate-800/90 bg-[#0B1120] transition-colors duration-300 hover:border-slate-700 ${className}`}
    >
      {children}
    </div>
  );
}

export function StatusPulse({
  color = 'emerald',
  label,
}: {
  color?: 'emerald' | 'cyan' | 'blue' | 'amber' | 'rose' | 'violet';
  label?: string;
}) {
  const dot = {
    emerald: 'bg-[#10B981]',
    cyan: 'bg-[#22D3EE]',
    blue: 'bg-[#2563EB]',
    amber: 'bg-amber-400',
    rose: 'bg-rose-500',
    violet: 'bg-[#8B5CF6]',
  }[color];

  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative flex h-2.5 w-2.5 shrink-0">
        <span className={`cf-animate-ring absolute inline-flex h-full w-full rounded-full ${dot} opacity-75`} />
        <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${dot}`} />
      </span>
      {label && <span className="text-[11px] font-medium text-slate-300">{label}</span>}
    </span>
  );
}

export function FlowAIOrb({
  active = true,
  size = 'md',
}: {
  active?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim = size === 'sm' ? 'h-12 w-12' : size === 'lg' ? 'h-24 w-24' : 'h-16 w-16';
  return (
    <div className={`relative flex ${dim} items-center justify-center`} aria-hidden="true">
      <svg
        viewBox="0 0 100 100"
        className={`h-full w-full ${active ? 'cf-animate-spin-slow' : ''}`}
      >
        <defs>
          <linearGradient id="orb-ring" x1="0" y1="0" x2="100" y2="100">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="50%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        <circle
          cx="50"
          cy="50"
          r="44"
          fill="none"
          stroke="url(#orb-ring)"
          strokeWidth="1.5"
          strokeOpacity="0.65"
          strokeDasharray="18 10"
        />
        <circle
          cx="50"
          cy="50"
          r="34"
          fill="none"
          stroke="#22D3EE"
          strokeWidth="1"
          strokeOpacity="0.35"
          strokeDasharray="6 8"
        />
      </svg>
      <div className="absolute flex h-[56%] w-[56%] items-center justify-center rounded-full border border-cyan-400/40 bg-[#0B1120] shadow-[0_0_24px_rgba(34,211,238,0.28)]">
        <div
          className={`h-3 w-3 rounded-full bg-gradient-to-br from-[#22D3EE] via-[#2563EB] to-[#8B5CF6] ${
            active ? 'animate-pulse' : ''
          }`}
        />
      </div>
    </div>
  );
}

export function MagneticButton({
  children,
  className = '',
  onClick,
  href,
  external = false,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
  external?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.14;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.14;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const handleLeave = () => {
    if (ref.current) ref.current.style.transform = 'translate3d(0, 0, 0)';
  };

  const inner = href ? (
    external ? (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {children}
      </a>
    ) : (
      <a href={href} className={className}>
        {children}
      </a>
    )
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {children}
    </button>
  );

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="inline-block transition-transform duration-200 ease-out"
    >
      {inner}
    </div>
  );
}

export function DeviceFrame({
  children,
  label = 'NOVA TELECOM · iOS',
  className = '',
}: {
  children: React.ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`mx-auto w-full max-w-[360px] rounded-[34px] border border-slate-700/80 bg-[#070B14] p-2.5 shadow-[0_24px_80px_rgba(0,0,0,0.65)] ${className}`}
    >
      <div className="overflow-hidden rounded-[26px] border border-slate-800/90 bg-[#0B1120]">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-2.5">
          <span className="text-[10px] font-semibold tracking-wider text-slate-400" dir="ltr">
            {label}
          </span>
          <span className="h-1.5 w-12 rounded-full bg-slate-800" />
          <StatusPulse color="emerald" />
        </div>
        {children}
      </div>
    </div>
  );
}
