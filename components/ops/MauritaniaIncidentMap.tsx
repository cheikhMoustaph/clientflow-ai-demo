'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Layers, Radio, Users } from 'lucide-react';
import { isTicketActive } from '@/lib/analytics';
import { CITY_LABELS, INCIDENT_STATUS_LABELS, SERVICE_LABELS, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { CityId } from '@/lib/types';
import { PriorityBadge, StatusBadge } from '@/components/ui/primitives';

/**
 * Accurate stylized silhouette of Mauritania (viewBox 0 0 420 430):
 * - Top-right corner: Tiris Zemmour (Algeria border)
 * - Diagonal east border along Mali (southeast toward Hodh ech Chargui)
 * - Southern border curving along the Senegal River (Guidimaka -> Gorgol -> Trarza)
 * - Atlantic coast with the unmistakable Cap Blanc / Nouadhibou peninsula
 */
const MAURITANIA_PATH = `
  M 272 22
  L 292 24
  L 304 54
  L 322 72
  L 360 76
  L 366 92
  L 334 96
  L 326 112
  L 346 184
  L 360 278
  L 368 350
  L 354 358
  L 306 360
  L 254 364
  L 216 376
  L 196 392
  L 180 398
  L 164 388
  L 148 370
  L 124 360
  L 96 364
  L 74 374
  L 58 378
  L 52 364
  L 58 338
  L 64 294
  L 68 256
  L 60 230
  L 54 202
  L 62 198
  L 62 214
  L 74 202
  L 72 190
  L 50 188
  L 48 182
  L 106 182
  L 106 196
  L 128 196
  L 164 196
  L 172 184
  L 176 118
  L 180 100
  L 198 100
  L 202 82
  L 214 68
  L 262 66
  L 268 42
  Z
`;

// Subtle internal wilaya divider lines matching the reference map
const WILAYA_LINES = [
  'M 176 174 L 228 196 L 266 172 L 328 124', // Tiris Zemmour / Adrar
  'M 106 196 L 116 254 L 110 296',           // Dakhlet Nouadhibou / Inchiri
  'M 68 256 L 124 256 L 160 282 L 154 316',  // Trarza / Brakna / Inchiri
  'M 154 274 L 224 244 L 268 254',           // Tagant north
  'M 224 244 L 246 286 L 222 332 L 204 352', // Assaba / Tagant
  'M 246 286 L 288 294 L 298 358',           // Hodh el Gharbi / Hodh ech Chargui
  'M 148 370 L 176 346 L 204 352',           // Gorgol / Brakna / Guidimaka
];

const CITY_META: Record<
  CityId,
  { x: number; y: number; labelDx: number; labelDy: number; width: number }
> = {
  nouadhibou: { x: 58, y: 204, labelDx: 12, labelDy: -18, width: 68 },
  zouerate: { x: 196, y: 126, labelDx: 14, labelDy: -10, width: 70 },
  atar: { x: 162, y: 202, labelDx: 14, labelDy: -10, width: 58 },
  nouakchott: { x: 70, y: 300, labelDx: 14, labelDy: -10, width: 76 },
  rosso: { x: 78, y: 364, labelDx: -14, labelDy: 16, width: 58 },
  kaedi: { x: 148, y: 366, labelDx: 8, labelDy: 18, width: 64 },
  kiffa: { x: 214, y: 334, labelDx: 14, labelDy: -10, width: 58 },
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
      {/* Map Panel — explicit dark colors so contrast is sharp in both themes */}
      <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4 text-slate-100 shadow-lg lg:col-span-6">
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
                : state.lang === 'fr'
                  ? 'Événements fictifs — cliquez sur une ville.'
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
              ? state.lang === 'ar'
                ? 'تجميع الحوادث: مفعّل'
                : state.lang === 'fr'
                  ? 'Groupement : ON'
                  : 'Clusters: ON'
              : state.lang === 'ar'
                ? 'عرض فردي'
                : state.lang === 'fr'
                  ? 'Individuel'
                  : 'Individual'}
          </button>
        </div>

        <div className="relative mx-auto aspect-[420/430] w-full max-w-[440px] rounded-2xl border border-slate-800 bg-[#050816] p-2">
          <svg
            viewBox="0 0 420 430"
            className="h-full w-full"
            role="img"
            aria-label={
              state.lang === 'ar'
                ? 'خريطة موريتانيا الجغرافية'
                : 'Geographical map of Mauritania'
            }
          >
            <defs>
              <linearGradient id="mr-land" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0F1B33" />
                <stop offset="100%" stopColor="#091326" />
              </linearGradient>
            </defs>

            {/* Mauritania realistic silhouette */}
            <path
              d={MAURITANIA_PATH}
              fill="url(#mr-land)"
              stroke="#2563EB"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Internal regional boundaries */}
            <g
              stroke="#38BDF8"
              strokeOpacity="0.18"
              strokeWidth="1"
              strokeDasharray="3 4"
              fill="none"
            >
              {WILAYA_LINES.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </g>

            {/* Animated fiber backbone links */}
            <g
              stroke="#22D3EE"
              strokeOpacity="0.52"
              strokeWidth="1.5"
              className="cf-animate-dash"
            >
              <line x1={CITY_META.nouadhibou.x} y1={CITY_META.nouadhibou.y} x2={CITY_META.nouakchott.x} y2={CITY_META.nouakchott.y} />
              <line x1={CITY_META.nouadhibou.x} y1={CITY_META.nouadhibou.y} x2={CITY_META.zouerate.x} y2={CITY_META.zouerate.y} />
              <line x1={CITY_META.zouerate.x} y1={CITY_META.zouerate.y} x2={CITY_META.atar.x} y2={CITY_META.atar.y} />
              <line x1={CITY_META.atar.x} y1={CITY_META.atar.y} x2={CITY_META.nouakchott.x} y2={CITY_META.nouakchott.y} />
              <line x1={CITY_META.nouakchott.x} y1={CITY_META.nouakchott.y} x2={CITY_META.rosso.x} y2={CITY_META.rosso.y} />
              <line x1={CITY_META.nouakchott.x} y1={CITY_META.nouakchott.y} x2={CITY_META.kiffa.x} y2={CITY_META.kiffa.y} />
              <line x1={CITY_META.rosso.x} y1={CITY_META.rosso.y} x2={CITY_META.kaedi.x} y2={CITY_META.kaedi.y} />
              <line x1={CITY_META.kaedi.x} y1={CITY_META.kaedi.y} x2={CITY_META.kiffa.x} y2={CITY_META.kiffa.y} />
            </g>

            {/* City markers & guaranteed non-overlapping labels */}
            {(Object.keys(CITY_META) as CityId[]).map((cityId) => {
              const pt = CITY_META[cityId];
              const inc = state.incidents.find((i) => i.city === cityId);
              const col = inc ? severityColor[inc.severity] : '#10B981';
              const isSelected = cityId === selectedCity;
              const isActive = inc && inc.status !== 'resolved';
              const labelX = pt.x + pt.labelDx;
              const labelY = pt.y + pt.labelDy;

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
                      r={isSelected ? 19 : 13}
                      fill={col}
                      fillOpacity="0.16"
                      stroke={col}
                      strokeOpacity="0.55"
                      strokeWidth="1"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 7.5 : 5.5}
                    fill={col}
                    stroke="#050816"
                    strokeWidth="2"
                  />
                  <rect
                    x={labelX}
                    y={labelY - 10}
                    width={pt.width}
                    height={20}
                    rx="6"
                    fill="#0B1120"
                    fillOpacity="0.95"
                    stroke={isSelected ? col : '#334155'}
                    strokeWidth={isSelected ? 1.5 : 1}
                  />
                  <text
                    x={labelX + pt.width / 2}
                    y={labelY + 4}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    {CITY_LABELS[cityId][state.lang]}
                  </text>
                </g>
              );
            })}

            {/* Atlantic Ocean subtle label */}
            <text
              x="24"
              y="280"
              fill="#38BDF8"
              fillOpacity="0.45"
              fontSize="9"
              fontWeight="600"
              transform="rotate(-82 24 280)"
            >
              {state.lang === 'ar' ? 'المحيط الأطلسي' : 'ATLANTIC'}
            </text>
          </svg>
        </div>

        {/* Severity Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-3 text-[10px] text-slate-300">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            {state.lang === 'ar' ? 'حرج' : state.lang === 'fr' ? 'Critique' : 'Critical'}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            {state.lang === 'ar' ? 'عالٍ' : state.lang === 'fr' ? 'Élevé' : 'High'}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#22D3EE]" />
            {state.lang === 'ar' ? 'متوسط' : state.lang === 'fr' ? 'Moyen' : 'Medium'}
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            {state.lang === 'ar' ? 'منخفض / مستقر' : state.lang === 'fr' ? 'Bas / Résolu' : 'Low / Resolved'}
          </span>
        </div>

        {/* City Selector Pills */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {(Object.keys(CITY_META) as CityId[]).map((cityId) => (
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
      </div>

      {/* City Details Panel */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0B1120] p-4 text-slate-100 shadow-lg lg:col-span-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="text-base font-bold text-white">
              {CITY_LABELS[selectedCity][state.lang]}
            </h3>
            <p className="text-xs text-slate-400">
              <span className="font-bold text-[#22D3EE] tabular-nums">{cityTickets.length}</span>{' '}
              {state.lang === 'ar' ? 'نشطة' : state.lang === 'fr' ? 'actifs' : 'active'}
              {' · '}
              <span className="tabular-nums">{allCityTickets.length}</span>{' '}
              {state.lang === 'ar' ? 'إجمالي تذاكر المدينة' : state.lang === 'fr' ? 'total ville' : 'total city'}
            </p>
          </div>
          <Radio className="h-5 w-5 text-[#22D3EE]" />
        </div>

        {groupedDemo &&
          cityIncidents.map((inc) => (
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
                  <span className="font-mono text-xs font-bold text-slate-400" dir="ltr">
                    {inc.code}
                  </span>
                  <PriorityBadge priority={inc.severity} lang={state.lang} />
                </div>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300">
                  {INCIDENT_STATUS_LABELS[inc.status][state.lang]}
                </span>
              </div>
              <h4 className="mt-2 text-sm font-bold text-white">
                {t(inc.title, state.lang)}
              </h4>
              <p className="mt-1 text-xs text-slate-400">
                {t(inc.summary, state.lang)}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-2">
                  <p className="text-slate-500">
                    {state.lang === 'ar' ? 'الخدمة' : state.lang === 'fr' ? 'Service' : 'Service'}
                  </p>
                  <p className="mt-0.5 font-bold text-white">
                    {SERVICE_LABELS[inc.affectedService][state.lang]}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-2">
                  <p className="flex items-center justify-center gap-1 text-slate-500">
                    <Users className="h-3 w-3" />
                    {state.lang === 'ar' ? 'متأثرون' : state.lang === 'fr' ? 'Impactés' : 'Affected'}
                  </p>
                  <p className="mt-0.5 font-bold text-white tabular-nums">
                    {inc.affectedCustomers}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#0B1120] p-2">
                  <p className="text-slate-500">
                    {state.lang === 'ar' ? 'مجمّعة' : state.lang === 'fr' ? 'Groupés' : 'Grouped'}
                  </p>
                  <p className="mt-0.5 font-bold text-[#22D3EE] tabular-nums">
                    {inc.linkedTicketIds.length}
                  </p>
                </div>
              </div>
            </div>
          ))}

        <div>
          <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {state.lang === 'ar'
              ? 'أحدث التذاكر المرتبطة بالمدينة'
              : state.lang === 'fr'
                ? 'Tickets récents de la ville'
                : 'Recent City Tickets'}
          </h4>
          <div className="max-h-56 space-y-2 overflow-y-auto pe-1">
            {cityTickets.slice(0, 7).map((tk) => (
              <div
                key={tk.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#050816] px-3 py-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{tk.subject}</p>
                  <p className="font-mono text-[10px] text-slate-500" dir="ltr">
                    {tk.ticketNumber}
                  </p>
                </div>
                <StatusBadge status={tk.status} lang={state.lang} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
