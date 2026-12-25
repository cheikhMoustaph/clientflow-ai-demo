'use client';

interface ClientFlowLogoProps {
  variant?: 'light' | 'dark' | 'auto';
  showTagline?: boolean;
  compact?: boolean;
  animated?: boolean;
}

export function ClientFlowLogo({
  variant = 'auto',
  showTagline = false,
  compact = false,
  animated = true,
}: ClientFlowLogoProps) {
  const textColor =
    variant === 'dark'
      ? 'text-[#F8FAFC]'
      : variant === 'light'
        ? 'text-[#050816]'
        : 'text-[#050816] dark:text-[#F8FAFC]';

  const subColor =
    variant === 'dark'
      ? 'text-slate-400'
      : variant === 'light'
        ? 'text-slate-500'
        : 'text-slate-500 dark:text-slate-400';

  const size = compact ? 30 : 34;

  return (
    <span className="inline-flex items-center gap-2.5 select-none" dir="ltr">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        className="shrink-0"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="cf2-logo-grad" x1="10" y1="12" x2="54" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="52%" stopColor="#22D3EE" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="16"
          fill="#050816"
          stroke="#1E293B"
          strokeWidth="1.75"
        />
        <path
          d="M16 24C16 19.58 19.58 16 24 16H36C40.42 16 44 19.58 44 24V26"
          stroke="url(#cf2-logo-grad)"
          strokeWidth="3.8"
          strokeLinecap="round"
        />
        <path
          d="M48 40C48 44.42 44.42 48 40 48H28C23.58 48 20 44.42 20 40V38"
          stroke="#22D3EE"
          strokeWidth="3.8"
          strokeLinecap="round"
          strokeOpacity="0.92"
        />
        <path
          d="M22 32H42"
          stroke="#F8FAFC"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeOpacity="0.26"
        />
        {animated && (
          <>
            <circle r="2.2" fill="#22D3EE">
              <animateMotion
                dur="3s"
                repeatCount="indefinite"
                path="M16 24C16 19.58 19.58 16 24 16H36C40.42 16 44 19.58 44 24V26"
              />
            </circle>
            <circle r="2" fill="#10B981">
              <animateMotion
                dur="3s"
                repeatCount="indefinite"
                path="M48 40C48 44.42 44.42 48 40 48H28C23.58 48 20 44.42 20 40V38"
              />
            </circle>
          </>
        )}
        <circle cx="20" cy="32" r="3.8" fill="#2563EB" />
        <circle cx="32" cy="32" r="4.8" fill="#F8FAFC" />
        <circle cx="32" cy="32" r="2.1" fill="#050816" />
        <circle cx="44" cy="32" r="3.8" fill="#10B981" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`inline-flex items-center gap-1.5 font-extrabold tracking-tight ${
            compact ? 'text-[15px]' : 'text-[17px]'
          } ${textColor}`}
        >
          <span>ClientFlow</span>
          <span className="rounded-md border border-cyan-400/30 bg-cyan-400/10 px-1.5 py-0.5 text-[10px] font-bold text-[#22D3EE]">
            AI
          </span>
        </span>
        {showTagline && (
          <span className={`mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] ${subColor}`}>
            Customer Operations
          </span>
        )}
      </span>
    </span>
  );
}
