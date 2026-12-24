'use client';

import { ShieldAlert } from 'lucide-react';
import { COMMON_UI, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';

export function DemoDisclosureBanner({ compact = false }: { compact?: boolean }) {
  const { state } = useClientFlow();
  return (
    <div className="no-print border-b border-blue-200/70 bg-[#0B1220] text-slate-200">
      <div
        className={`mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 text-center ${
          compact ? 'py-1.5 text-[11px]' : 'py-2 text-xs'
        }`}
      >
        <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#06B6D4]" />
        <span className="leading-snug">{t(COMMON_UI.disclosure, state.lang)}</span>
      </div>
    </div>
  );
}
