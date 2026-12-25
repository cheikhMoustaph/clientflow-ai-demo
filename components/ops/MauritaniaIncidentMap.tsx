'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Layers, Radio, Users } from 'lucide-react';
import { isTicketActive } from '@/lib/analytics';
import { CITY_LABELS, SERVICE_LABELS, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { CityId } from '@/lib/types';
import { Card, PriorityBadge, StatusBadge } from '@/components/ui/primitives';

// More geographically accurate stylized proportions of Mauritania
const CITY_COORDS: Record<CityId, { x: number; y: number }> = {
  nouadhibou: { x: 82, y: 128 },
  zouerate: { x: 220, y: 108 },
  atar: { x: 186, y: 182 },
  nouakchott: { x: 96, y: 242 },
  rosso: { x: 106, y: 318 },
  kaedi: { x: 162, y: 326 },
  kiffa: { x: 218, y: 294 },
};

export function MauritaniaIncidentMap() {
  const { state } = useClientFlow();
  const [selectedCity, setSelectedCity] = useState<CityId>('nouakchott');
  const [groupedDemo, setGroupedDemo] = useState(true);

  const cityIncidents = state.incidents.filter((i) => i.city === selectedCity);
  const allCityTickets = state.tickets.filter((tk) => tk.city === selectedCity);
  // Canonical definition identical to Executive Dashboard KPI `activeTickets`
  const cityTickets = allCityTickets.filter(isTicketActive);

  const severityColor = {
    critical: '#EF4444',
    high: '#F97316',
    medium: '#22D3EE',
    low: '#10B981',
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <Card className="border-slate-800 bg-[#0B1120] p-4 text-white lg:col-span-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white">
              {state.lang === 'ar'
                ? 'خريطة العمليات الحية — موريتانيا'
                : state.lang === 'fr'
                  ? 'Carte des opérations — Mauritanie'
                  : 'Live Operations Map — Mauritania'}
            </h3>
            <p className="text-xs text-slate-400">
              {state.lang === 'ar'
                ? 'أحداث افتراضية للعرض فقط — اضغط على المدينة للتفاصيل.'
                : 'Fictional demo events — tap any city to inspect.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setGroupedDemo((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              groupedDemo
                ? 'border-cyan-400/50 bg-cyan-400/10 text-[#22D3EE]'
                : 'border-slate-700 text-slate-300'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {groupedDemo
              ? state.lang === 'ar' ? 'تجميع الحوادث: مفعّل' : 'Clusters: ON'
              : state.lang === 'ar' ? 'عرض فردي' : 'Individual'}
          </button>
        </div>

        <div className="relative mx-auto aspect-[4/4.1] w-full max-w-[430px] rounded-2xl border border-slate-800 bg-[#050816] p-3">
          <svg viewBox="0 0 380 390" className="h-full w-full" role="img" aria-label="Animated map of Mauritania">
            {/* Subtle orbital radar grid */}
            <circle cx="170" cy="215" r="150" fill="none" stroke="#1E293B" strokeDasharray="3 7" />
            <circle cx="170" cy="215" r="95" fill="none" stroke="#1E293B" strokeDasharray="3 7" />

            {/* Refined Mauritania outline */}
            <path
              d="M78 106 L96 84 L126 78 L168 62 L248 52 L286 58 L302 82 L318 118 L326 168 L314 218 L298 258 L280 288 L260 318 L226 336 L186 350 L146 340 L114 330 L96 318 L86 286 L82 246 L76 196 L70 148 Z"
              fill="#0B1120"
              stroke="#2563EB"
              strokeOpacity="0.65"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Animated fiber backbone links */}
            <g stroke="#22D3EE" strokeOpacity="0.45" strokeWidth="1.4" className="cf-animate-dash">
              <line x1="82" y1="128" x2="96" y2="242" />
              <line x1="82" y1="128" x2="220" y2="108" />
              <line x1="220" y1="108" x2="186" y2="182" />
              <line x1="186" y1="182" x2="96" y2="242" />
              <line x1="96" y1="242" x2="106" y2="318" />
              <line x1="96" y1="242" x2="162" y2="326" />
              <line x1="162" y1="326" x2="218" y2="294" />
            </g>

            {/* City markers with pulsing incident rings */}
            {(Object.keys(CITY_COORDS) as CityId[]).map((cityId) => {
              const pt = CITY_COORDS[cityId];
              const inc = state.incidents.find((i) => i.city === cityId);
              const col = inc ? severityColor[inc.severity] : '#10B981';
              const isSelected = cityId === selectedCity;
              const isActive = inc && inc.status !== 'resolved';
              return (
                <g
                  key={cityId}
                  onClick={() => setSelectedCity(cityId)}
                  className="cursor-pointer"
                >
                  {isActive && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 22 : 15}
                      fill={col}
                      fillOpacity="0.16"
                      stroke={col}
                      strokeOpacity="0.5"
                      strokeWidth="1"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 8 : 6}
                    fill={col}
                    stroke="#050816"
                    strokeWidth="2"
                  />
                  <rect
                    x={pt.x + 11}
                    y={pt.y - 10}
                    width={78}
                    height={20}
                    rx="6"
                    fill="#0B1120"
                    fillOpacity="0.92"
                    stroke={isSelected ? col : '#334155'}
                    strokeWidth="1"
                  />
                  <text
                    x={pt.x + 50}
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

        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-3 text-[10px] text-slate-400">
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-rose-500" /> {state.lang === 'ar' ? 'حرج' : state.lang === 'fr' ? 'Critique' : 'Critical'}</span>
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-orange-500" /> {state.lang === 'ar' ? 'عالٍ' : state.lang === 'fr' ? 'Élevé' : 'High'}</span>
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#22D3EE]" /> {state.lang === 'ar' ? 'متوسط' : state.lang === 'fr' ? 'Moyen' : 'Medium'}</span>
          <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#10B981]" /> {state.lang === 'ar' ? 'منخفض / مستقر' : state.lang === 'fr' ? 'Bas / Résolu' : 'Low / Resolved'}</span>
        </div>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {(Object.keys(CITY_COORDS) as CityId[]).map((cityId) => (
            <button
              key={cityId}
              type="button"
              onClick={() => setSelectedCity(cityId)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                selectedCity === cityId
                  ? 'border-[#2563EB] bg-[#2563EB] text-white'
                  : 'border-slate-800 bg-[#050816] text-slate-300 hover:border-slate-600'
              }`}
            >
              {CITY_LABELS[cityId][state.lang]}
            </button>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-4 border-slate-800 bg-[#0B1120] p-4 text-white lg:col-span-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white">
              {CITY_LABELS[selectedCity][state.lang]}
            </h3>
            <p className="text-xs text-slate-400">
              {cityTickets.length}{' '}
              {state.lang === 'ar'
                ? 'نشطة'
                : state.lang === 'fr'
                  ? 'actifs'
                  : 'active'}{' '}
              · {allCityTickets.length}{' '}
              {state.lang === 'ar'
                ? 'إجمالي تذاكر المدينة'
                : state.lang === 'fr'
                  ? 'total ville'
                  : 'total city'}
            </p>
          </div>
          <Radio className="h-5 w-5 text-[#22D3EE]" />
        </div>

        {groupedDemo && cityIncidents.map((inc) => (
          <div
            key={inc.id}
            className="rounded-xl border border-slate-800 bg-[#050816] p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {inc.status === 'resolved' ? (
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                ) : (
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                )}
                <span className="font-mono text-xs font-bold text-slate-400">{inc.code}</span>
                <PriorityBadge priority={inc.severity} lang={state.lang} />
              </div>
              <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold uppercase text-cyan-300">
                {inc.status}
              </span>
            </div>
            <h4 className="mt-2 text-sm font-bold text-white">{t(inc.title, state.lang)}</h4>
            <p className="mt-1 text-xs text-slate-400">{t(inc.summary, state.lang)}</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-2">
                <p className="text-slate-500">{state.lang === 'ar' ? 'الخدمة' : 'Service'}</p>
                <p className="mt-0.5 font-bold text-white">{SERVICE_LABELS[inc.affectedService][state.lang]}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-2">
                <p className="flex items-center justify-center gap-1 text-slate-500">
                  <Users className="h-3 w-3" />
                  {state.lang === 'ar' ? 'متأثرون' : 'Affected'}
                </p>
                <p className="mt-0.5 font-bold text-white tabular-nums">{inc.affectedCustomers}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-2">
                <p className="text-slate-500">{state.lang === 'ar' ? 'مجمّعة' : 'Grouped'}</p>
                <p className="mt-0.5 font-bold text-[#22D3EE] tabular-nums">{inc.linkedTicketIds.length}</p>
              </div>
            </div>
          </div>
        ))}

        <div>
          <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {state.lang === 'ar' ? 'أحدث التذاكر المرتبطة بالمدينة' : 'Recent City Tickets'}
          </h4>
          <div className="max-h-56 space-y-2 overflow-y-auto pe-1">
            {cityTickets.slice(0, 7).map((tk) => (
              <div
                key={tk.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#050816] px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{tk.subject}</p>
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
