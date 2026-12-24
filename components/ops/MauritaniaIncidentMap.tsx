'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Radio, Users } from 'lucide-react';
import { CITY_LABELS, SERVICE_LABELS, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { CityId } from '@/lib/types';
import { Card, PriorityBadge, StatusBadge } from '@/components/ui/primitives';

const CITY_COORDS: Record<CityId, { x: number; y: number }> = {
  nouadhibou: { x: 88, y: 120 },
  zouerate: { x: 242, y: 108 },
  atar: { x: 205, y: 185 },
  nouakchott: { x: 96, y: 245 },
  rosso: { x: 108, y: 318 },
  kiffa: { x: 222, y: 300 },
  kaedi: { x: 170, y: 332 },
};

export function MauritaniaIncidentMap() {
  const { state } = useClientFlow();
  const [selectedCity, setSelectedCity] = useState<CityId>('nouakchott');

  const cityIncidents = state.incidents.filter((i) => i.city === selectedCity);
  const cityTickets = state.tickets.filter(
    (tk) => tk.city === selectedCity && tk.status !== 'closed'
  );

  const severityColor = {
    critical: '#EF4444',
    high: '#F97316',
    medium: '#06B6D4',
    low: '#10B981',
  };

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <Card className="p-4 lg:col-span-6">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {state.lang === 'ar'
                ? 'خريطة الأعطال الإقليمية — موريتانيا (افتراضية للعرض)'
                : state.lang === 'fr'
                  ? 'Carte des incidents régionaux — Mauritanie (Démo)'
                  : 'Regional Incident Map — Mauritania (Demo)'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {state.lang === 'ar'
                ? 'انقر على أي مدينة لاستعراض الحوادث وتجميع التذاكر المرتبطة.'
                : 'Click a city pin to inspect incidents and grouped tickets.'}
            </p>
          </div>
          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            {state.lang === 'ar' ? 'محاكاة غير حقيقية' : 'Fictional Events'}
          </span>
        </div>

        <div className="relative mx-auto aspect-[4/4.2] w-full max-w-[420px] rounded-2xl border border-slate-200 bg-gradient-to-b from-[#0B1220] via-[#0F1B33] to-[#0B1220] p-3">
          <svg viewBox="0 0 380 390" className="h-full w-full" role="img" aria-label="Stylized map of Mauritania">
            {/* Subtle radar rings */}
            <circle cx="170" cy="215" r="145" fill="none" stroke="#1E3A8A" strokeOpacity="0.25" strokeDasharray="4 6" />
            <circle cx="170" cy="215" r="95" fill="none" stroke="#06B6D4" strokeOpacity="0.2" strokeDasharray="3 5" />

            {/* Original stylized Mauritania polygon */}
            <path
              d="M84 96 L112 72 L248 56 L305 64 L318 118 L328 192 L310 250 L278 296 L242 328 L184 352 L134 342 L98 326 L86 284 L82 224 L74 166 Z"
              fill="#13223D"
              stroke="#38BDF8"
              strokeOpacity="0.55"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Backbone fiber lines */}
            <g stroke="#06B6D4" strokeOpacity="0.32" strokeWidth="1.5" strokeDasharray="4 4">
              <line x1="88" y1="120" x2="96" y2="245" />
              <line x1="88" y1="120" x2="242" y2="108" />
              <line x1="242" y1="108" x2="205" y2="185" />
              <line x1="205" y1="185" x2="96" y2="245" />
              <line x1="96" y1="245" x2="108" y2="318" />
              <line x1="96" y1="245" x2="170" y2="332" />
              <line x1="170" y1="332" x2="222" y2="300" />
            </g>

            {/* City markers */}
            {(Object.keys(CITY_COORDS) as CityId[]).map((cityId) => {
              const pt = CITY_COORDS[cityId];
              const inc = state.incidents.find((i) => i.city === cityId);
              const col = inc ? severityColor[inc.severity] : '#10B981';
              const isSelected = cityId === selectedCity;
              return (
                <g
                  key={cityId}
                  onClick={() => setSelectedCity(cityId)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <circle cx={pt.x} cy={pt.y} r="18" fill={col} fillOpacity="0.22" stroke={col} strokeWidth="1.5" />
                  )}
                  <circle cx={pt.x} cy={pt.y} r={inc?.status !== 'resolved' ? 8 : 6} fill={col} stroke="#FFFFFF" strokeWidth="2" />
                  <rect
                    x={pt.x + 12}
                    y={pt.y - 10}
                    width={78}
                    height={20}
                    rx="6"
                    fill="#0B1220"
                    fillOpacity="0.88"
                    stroke={isSelected ? col : '#334155'}
                    strokeWidth="1"
                  />
                  <text
                    x={pt.x + 51}
                    y={pt.y + 4}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {CITY_LABELS[cityId][state.lang]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(CITY_COORDS) as CityId[]).map((cityId) => (
            <button
              key={cityId}
              type="button"
              onClick={() => setSelectedCity(cityId)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                selectedCity === cityId
                  ? 'border-[#155DFB] bg-[#155DFB] text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              {CITY_LABELS[cityId][state.lang]}
            </button>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-4 p-4 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              {CITY_LABELS[selectedCity][state.lang]}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {cityTickets.length}{' '}
              {state.lang === 'ar' ? 'تذاكر مفتوحة في هذه المدينة' : 'open tickets in this city'}
            </p>
          </div>
          <Radio className="h-5 w-5 text-[#06B6D4]" />
        </div>

        {cityIncidents.map((inc) => (
          <div
            key={inc.id}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {inc.status === 'resolved' ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                )}
                <span className="font-mono text-xs font-bold text-slate-500">{inc.code}</span>
                <PriorityBadge priority={inc.severity} lang={state.lang} />
              </div>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold uppercase text-slate-700 dark:bg-slate-900 dark:text-slate-300">
                {inc.status}
              </span>
            </div>
            <h4 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
              {t(inc.title, state.lang)}
            </h4>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {t(inc.summary, state.lang)}
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-lg bg-white p-2 dark:bg-slate-900">
                <p className="text-slate-500">{state.lang === 'ar' ? 'الخدمة' : 'Service'}</p>
                <p className="mt-0.5 font-bold text-slate-900 dark:text-white">
                  {SERVICE_LABELS[inc.affectedService][state.lang]}
                </p>
              </div>
              <div className="rounded-lg bg-white p-2 dark:bg-slate-900">
                <p className="flex items-center justify-center gap-1 text-slate-500">
                  <Users className="h-3 w-3" />
                  {state.lang === 'ar' ? 'متأثرون' : 'Affected'}
                </p>
                <p className="mt-0.5 font-bold text-slate-900 dark:text-white tabular-nums">
                  {inc.affectedCustomers}
                </p>
              </div>
              <div className="rounded-lg bg-white p-2 dark:bg-slate-900">
                <p className="text-slate-500">{state.lang === 'ar' ? 'مجمّعة' : 'Grouped'}</p>
                <p className="mt-0.5 font-bold text-[#155DFB] dark:text-cyan-400 tabular-nums">
                  {inc.linkedTicketIds.length}
                </p>
              </div>
            </div>
          </div>
        ))}

        <div>
          <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            {state.lang === 'ar' ? 'أحدث التذاكر المرتبطة بالمدينة' : 'Recent City Tickets'}
          </h4>
          <div className="max-h-60 space-y-2 overflow-y-auto pe-1">
            {cityTickets.slice(0, 8).map((tk) => (
              <div
                key={tk.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-800"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900 dark:text-white">{tk.subject}</p>
                  <p className="font-mono text-[10px] text-slate-500">{tk.ticketNumber}</p>
                </div>
                <StatusBadge status={tk.status} lang={state.lang} />
              </div>
            ))}
          </div>
        </div>
      </Card>
    </div>
  );
}
