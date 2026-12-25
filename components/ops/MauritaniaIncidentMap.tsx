'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Layers, Radio, Users } from 'lucide-react';
import { isTicketActive } from '@/lib/analytics';
import { CITY_LABELS, INCIDENT_STATUS_LABELS, SERVICE_LABELS, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { CityId } from '@/lib/types';
import { PriorityBadge, StatusBadge } from '@/components/ui/primitives';

/**
 * Real-world [longitude, latitude] outline of Mauritania (simplified high-fidelity GeoJSON ring).
 * Projected mathematically with cos(meanLat) aspect correction so every border and city matches reality.
 */
const MAURITANIA_GEO: [number, number][] = [
  [-17.06, 20.77], // Cap Blanc peninsula tip (Nouadhibou)
  [-16.95, 21.34],
  [-13.0, 21.34],  // Straight Western Sahara southern border (21°20'N)
  [-13.0, 22.8],
  [-12.0, 23.45],
  [-12.0, 26.0],   // Straight vertical Western Sahara border (12°W)
  [-8.67, 26.0],   // Straight horizontal border north toward Tindouf
  [-8.67, 27.3],   // Algeria tripoint corner (8°40'W, 27°18'N)
  [-4.83, 25.0],   // Diagonal Algeria-Mali border
  [-5.5, 22.0],
  [-6.2, 18.6],
  [-5.5, 16.5],
  [-5.35, 15.5],   // Hodh ech Chargui southeast corner (Néma region)
  [-8.2, 15.5],
  [-9.5, 15.48],
  [-11.2, 15.32],
  [-11.8, 15.1],
  [-12.2, 14.72],  // Guidimaka southern tip (Sélibaby)
  [-12.6, 15.1],
  [-13.0, 15.65],
  [-13.5, 16.12],  // Kaédi on Senegal River
  [-14.1, 16.55],
  [-14.9, 16.65],
  [-15.45, 16.6],
  [-15.82, 16.48], // Rosso on Senegal River
  [-16.5, 16.05],  // Atlantic coast south (Ndiago / Saint-Louis)
  [-16.38, 16.9],
  [-16.1, 17.65],
  [-16.02, 18.08], // Nouakchott Atlantic coast
  [-16.25, 19.0],
  [-16.42, 19.85], // Banc d'Arguin
  [-16.65, 20.4],
  [-16.82, 20.8],
  [-17.06, 20.77],
];

// Real GPS coordinates [lon, lat] for the 7 Nova Telecom demo cities
const CITY_GEO: Record<
  CityId,
  { lon: number; lat: number; anchor: 'start' | 'end' | 'middle'; dx: number; dy: number }
> = {
  zouerate: { lon: -12.473, lat: 22.735, anchor: 'start', dx: 12, dy: 4 },
  nouadhibou: { lon: -17.035, lat: 20.931, anchor: 'start', dx: 10, dy: -14 },
  atar: { lon: -13.05, lat: 20.518, anchor: 'start', dx: 12, dy: 4 },
  nouakchott: { lon: -15.978, lat: 18.074, anchor: 'start', dx: 12, dy: 4 },
  rosso: { lon: -15.805, lat: 16.514, anchor: 'middle', dx: 0, dy: 20 },
  kaedi: { lon: -13.505, lat: 16.147, anchor: 'middle', dx: 0, dy: 20 },
  kiffa: { lon: -11.405, lat: 16.617, anchor: 'start', dx: 12, dy: 4 },
};

const BACKBONE_LINKS: [CityId, CityId][] = [
  ['nouadhibou', 'nouakchott'],
  ['nouadhibou', 'zouerate'],
  ['zouerate', 'atar'],
  ['atar', 'nouakchott'],
  ['nouakchott', 'rosso'],
  ['nouakchott', 'kiffa'],
  ['rosso', 'kaedi'],
  ['kaedi', 'kiffa'],
];

// Geometric regional fills (lon/lat polygons) evoking Mauritania's iconic wilaya silhouette
const WILAYA_REGIONS: { id: string; fill: string; coords: [number, number][] }[] = [
  {
    id: 'tiris',
    fill: '#13284D',
    coords: [
      [-12.0, 26.0], [-8.67, 26.0], [-8.67, 27.3], [-4.83, 25.0],
      [-6.5, 23.6], [-13.0, 21.34], [-13.0, 22.8], [-12.0, 23.45],
    ],
  },
  {
    id: 'adrar',
    fill: '#17325C',
    coords: [
      [-14.5, 21.34], [-13.0, 21.34], [-6.5, 23.6], [-6.1, 21.5],
      [-9.8, 19.3], [-13.8, 19.3], [-14.5, 20.1],
    ],
  },
  {
    id: 'hodh-chargui',
    fill: '#0F2242',
    coords: [
      [-6.1, 21.5], [-5.5, 16.5], [-5.35, 15.5], [-8.4, 15.5],
      [-8.7, 17.6], [-7.6, 19.8],
    ],
  },
  {
    id: 'dakhlet',
    fill: '#1B3A6B',
    coords: [
      [-17.06, 20.77], [-16.95, 21.34], [-15.9, 21.34], [-15.9, 20.1],
      [-16.42, 19.85], [-16.65, 20.4], [-16.82, 20.8],
    ],
  },
  {
    id: 'inchiri',
    fill: '#112547',
    coords: [
      [-15.9, 21.34], [-14.5, 21.34], [-14.5, 19.3], [-16.25, 19.0],
      [-16.42, 19.85], [-15.9, 20.1],
    ],
  },
  {
    id: 'trarza',
    fill: '#183666',
    coords: [
      [-16.25, 19.0], [-14.5, 19.3], [-13.9, 17.8], [-15.82, 16.48],
      [-16.5, 16.05], [-16.38, 16.9], [-16.1, 17.65], [-16.02, 18.08],
    ],
  },
  {
    id: 'tagant',
    fill: '#12294F',
    coords: [
      [-13.8, 19.3], [-9.8, 19.3], [-9.5, 17.4], [-12.3, 17.3], [-13.9, 17.8],
    ],
  },
  {
    id: 'brakna',
    fill: '#142F59',
    coords: [
      [-13.9, 17.8], [-12.3, 17.3], [-12.9, 16.2], [-14.9, 16.65], [-15.82, 16.48],
    ],
  },
  {
    id: 'assaba',
    fill: '#1A3B6E',
    coords: [
      [-12.3, 17.3], [-10.5, 17.4], [-10.5, 15.6], [-11.8, 15.1], [-12.9, 16.2],
    ],
  },
  {
    id: 'hodh-gharbi',
    fill: '#102445',
    coords: [
      [-10.5, 17.4], [-8.7, 17.6], [-8.4, 15.5], [-10.5, 15.6],
    ],
  },
  {
    id: 'gorgol',
    fill: '#163563',
    coords: [
      [-14.1, 16.55], [-12.9, 16.2], [-12.4, 15.4], [-13.5, 16.12],
    ],
  },
  {
    id: 'guidimaka',
    fill: '#1C3F75',
    coords: [
      [-13.0, 15.65], [-12.4, 15.4], [-11.8, 15.1], [-12.2, 14.72], [-12.6, 15.1],
    ],
  },
];

const SVG_W = 460;
const SVG_H = 440;
const PAD = 34;

function project([lon, lat]: [number, number]): [number, number] {
  const minLon = -17.5;
  const maxLon = -4.5;
  const minLat = 14.3;
  const maxLat = 27.7;

  // Cos-adjusted horizontal scale at Mauritania's mean latitude (~21°N)
  const cosLat = Math.cos((21 * Math.PI) / 180);
  const geoW = (maxLon - minLon) * cosLat;
  const geoH = maxLat - minLat;

  const scale = Math.min((SVG_W - PAD * 2) / geoW, (SVG_H - PAD * 2) / geoH);
  const offsetX = (SVG_W - geoW * scale) / 2;
  const offsetY = (SVG_H - geoH * scale) / 2;

  const x = offsetX + (lon - minLon) * cosLat * scale;
  const y = offsetY + (maxLat - lat) * scale;
  return [x, y];
}

export function MauritaniaIncidentMap() {
  const { state } = useClientFlow();
  const [selectedCity, setSelectedCity] = useState<CityId>('nouakchott');
  const [groupedDemo, setGroupedDemo] = useState(true);

  const countryPath = useMemo(() => {
    return MAURITANIA_GEO.map((pt, idx) => {
      const [x, y] = project(pt);
      return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ') + ' Z';
  }, []);

  const wilayaPaths = useMemo(() => {
    return WILAYA_REGIONS.map((reg) => ({
      id: reg.id,
      fill: reg.fill,
      d:
        reg.coords
          .map((pt, idx) => {
            const [x, y] = project(pt);
            return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
          })
          .join(' ') + ' Z',
    }));
  }, []);

  const cityPixels = useMemo(() => {
    const out = {} as Record<CityId, { x: number; y: number }>;
    (Object.keys(CITY_GEO) as CityId[]).forEach((id) => {
      const [x, y] = project([CITY_GEO[id].lon, CITY_GEO[id].lat]);
      out[id] = { x, y };
    });
    return out;
  }, []);

  const cityIncidents = state.incidents.filter((i) => i.city === selectedCity);
  const allCityTickets = state.tickets.filter((tk) => tk.city === selectedCity);
  const cityTickets = allCityTickets.filter(isTicketActive);

  const severityColor = {
    critical: '#EF4444',
    high: '#F97316',
    medium: '#22D3EE',
    low: '#10B981',
  };

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Map Panel */}
      <div className="rounded-2xl border border-slate-800 bg-[#0B1120] p-4 text-slate-100 shadow-xl lg:col-span-6">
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
                ? 'إحداثيات جغرافية حقيقية · أحداث عرض افتراضية'
                : state.lang === 'fr'
                  ? 'Coordonnées réelles · incidents fictifs de démo'
                  : 'True GeoJSON coordinates · fictional demo incidents'}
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

        <div className="relative mx-auto aspect-[460/440] w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-800 bg-[#050816]">
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="h-full w-full"
            role="img"
            aria-label={
              state.lang === 'ar'
                ? 'خريطة موريتانيا الدقيقة'
                : 'Accurate map of Mauritania'
            }
          >
            <defs>
              <radialGradient id="mr-ocean" cx="25%" cy="55%" r="75%">
                <stop offset="0%" stopColor="#0D213F" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#050816" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="mr-fill" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#132544" />
                <stop offset="55%" stopColor="#0E1C35" />
                <stop offset="100%" stopColor="#091326" />
              </linearGradient>
              <filter id="mr-glow" x="-15%" y="-15%" width="130%" height="130%">
                <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#2563EB" floodOpacity="0.35" />
              </filter>
              <pattern id="mr-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1E293B" strokeWidth="0.6" strokeOpacity="0.55" />
              </pattern>
            </defs>

            {/* Subtle lat/lon radar grid & ocean glow */}
            <rect width={SVG_W} height={SVG_H} fill="url(#mr-grid)" />
            <rect width={SVG_W} height={SVG_H} fill="url(#mr-ocean)" />

            {/* Accurate Mauritania outer silhouette shadow + regional wilaya fills */}
            <path
              d={countryPath}
              fill="url(#mr-fill)"
              stroke="#38BDF8"
              strokeWidth="2"
              strokeLinejoin="round"
              filter="url(#mr-glow)"
            />

            <g>
              {wilayaPaths.map((w) => (
                <path
                  key={w.id}
                  d={w.d}
                  fill={w.fill}
                  fillOpacity="0.88"
                  stroke="#22D3EE"
                  strokeOpacity="0.28"
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                  className="transition-opacity duration-200 hover:fill-opacity-100"
                />
              ))}
            </g>

            {/* Crisp outer border overlay */}
            <path
              d={countryPath}
              fill="none"
              stroke="#38BDF8"
              strokeOpacity="0.85"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Animated fiber backbone links between real GPS coordinates */}
            <g stroke="#22D3EE" strokeOpacity="0.55" strokeWidth="1.4" className="cf-animate-dash">
              {BACKBONE_LINKS.map(([a, b]) => {
                const pa = cityPixels[a];
                const pb = cityPixels[b];
                return <line key={`${a}-${b}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} />;
              })}
            </g>

            {/* Ocean label */}
            <text
              x="28"
              y="265"
              fill="#38BDF8"
              fillOpacity="0.45"
              fontSize="9"
              fontWeight="600"
              letterSpacing="0.08em"
              transform="rotate(-90 28 265)"
            >
              {state.lang === 'ar' ? 'المحيط الأطلسي' : 'ATLANTIC OCEAN'}
            </text>

            {/* Compass mark (top-right) */}
            <g transform="translate(418, 36)" opacity="0.55">
              <circle cx="0" cy="0" r="12" fill="#0B1120" stroke="#334155" strokeWidth="1" />
              <text x="0" y="3.5" textAnchor="middle" fill="#94A3B8" fontSize="9" fontWeight="700">N</text>
            </g>

            {/* City markers + crisp non-overlapping labels */}
            {(Object.keys(CITY_GEO) as CityId[]).map((cityId) => {
              const pt = cityPixels[cityId];
              const cfg = CITY_GEO[cityId];
              const inc = state.incidents.find((i) => i.city === cityId);
              const col = inc ? severityColor[inc.severity] : '#10B981';
              const isSelected = cityId === selectedCity;
              const isActive = inc && inc.status !== 'resolved';
              const labelText = CITY_LABELS[cityId][state.lang];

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
                      r={isSelected ? 17 : 12}
                      fill={col}
                      fillOpacity="0.18"
                      stroke={col}
                      strokeOpacity="0.65"
                      strokeWidth="1"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isSelected ? 6.5 : 5}
                    fill={col}
                    stroke="#050816"
                    strokeWidth="2"
                  />
                  {/* Text halo for ultra-crisp legibility without bulky colliding boxes */}
                  <text
                    x={pt.x + cfg.dx}
                    y={pt.y + cfg.dy}
                    textAnchor={cfg.anchor}
                    fontSize={isSelected ? '12' : '10.5'}
                    fontWeight="700"
                    fill="#F8FAFC"
                    stroke="#050816"
                    strokeWidth="4"
                    paintOrder="stroke"
                  >
                    {labelText}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Severity Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-[10px] text-slate-300">
          <div className="flex flex-wrap items-center gap-3">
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
              {state.lang === 'ar' ? 'مستقر' : state.lang === 'fr' ? 'Résolu' : 'Resolved'}
            </span>
          </div>
          <span className="font-mono text-[9px] text-slate-500" dir="ltr">
            GeoJSON · EPSG:4326
          </span>
        </div>

        {/* City Selector Pills */}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {(Object.keys(CITY_GEO) as CityId[]).map((cityId) => (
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
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#0B1120] p-4 text-slate-100 shadow-xl lg:col-span-6">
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
