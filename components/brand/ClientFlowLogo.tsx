'use client';

interface ClientFlowLogoProps {
  variant?: 'light' | 'dark' | 'auto';
  showTagline?: boolean;
  compact?: boolean;
}

export function ClientFlowLogo({
  variant = 'auto',
  showTagline = false,
  compact = false,
}: ClientFlowLogoProps) {
  const textColor =
    variant === 'dark'
      ? 'text-white'
      : variant === 'light'
        ? 'text-[#0B1220]'
        : 'text-[#0B1220] dark:text-white';

  const subColor =
    variant === 'dark'
      ? 'text-slate-400'
      : variant === 'light'
        ? 'text-slate-500'
        : 'text-slate-500 dark:text-slate-400';

  return (
    <span className="inline-flex items-center gap-2.5 select-none" dir="ltr">
      <svg
        width={compact ? 32 : 36}
        height={compact ? 32 : 36}
        viewBox="0 0 64 64"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cf-logo-g" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#155DFB" />
            <stop offset="100%" stopColor="#06B6D4" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="16" fill="#0B1220" />
        <rect
          x="2.75"
          y="2.75"
          width="58.5"
          height="58.5"
          rx="15.25"
          stroke="url(#cf-logo-g)"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <path
          d="M40.5 20.5C38 18.2 34.7 17 31.2 17C22.8 17 16 23.7 16 32C16 40.3 22.8 47 31.2 47C34.7 47 38 45.8 40.5 43.5"
          stroke="url(#cf-logo-g)"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M29 32H46M46 32L40.5 26.5M46 32L40.5 37.5"
          stroke="#10B981"
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="48" cy="18" r="3.5" fill="#06B6D4" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`inline-flex items-center gap-1.5 font-extrabold tracking-tight ${compact ? 'text-base' : 'text-lg'} ${textColor}`}>
          <span>ClientFlow</span>
          <span className="rounded-md bg-[#155DFB]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#155DFB] dark:bg-[#06B6D4]/20 dark:text-[#22D3EE]">
            AI
          </span>
        </span>
        {showTagline && (
          <span className={`mt-1 text-[9px] font-semibold uppercase tracking-[0.14em] ${subColor}`}>
            Enterprise Customer Ops
          </span>
        )}
      </span>
    </span>
  );
}
