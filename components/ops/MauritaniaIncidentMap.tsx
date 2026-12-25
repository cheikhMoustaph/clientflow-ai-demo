'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Layers, Radio, Users } from 'lucide-react';
import { isTicketActive } from '@/lib/analytics';
import { MAURITANIA_WILAYAS, projectMauritaniaGps } from '@/lib/geo/mauritania-adm1-data';
import { CITY_LABELS, INCIDENT_STATUS_LABELS, SERVICE_LABELS, t } from '@/lib/i18n';
import { useClientFlow } from '@/lib/store';
import type { CityId } from '@/lib/types';
import { PriorityBadge, StatusBadge } from '@/components/ui/primitives';

// Real GPS coordinates [lon, lat] for the 7 Nova Telecom demo cities
const CITY_GEO: Record<
  CityId,
  { lon: number; lat: number; anchor: 'start' | 'end' | 'middle'; dx: number; dy: number }
> = {
  zouerate: { lon: -12.473, lat: 22.735, anchor: 'start', dx: 11, dy: 4 },
  nouadhibou: { lon: -17.035, lat: 20.931, anchor: 'start', dx: 10, dy: -12 },
  atar: { lon: -13.05, lat: 20.518, anchor: 'start', dx: 11, dy: 4 },
  nouakchott: { lon: -15.978, lat: 18.074, anchor: 'start', dx: 11, dy: 4 },
  rosso: { lon: -15.805, lat: 16.514, anchor: 'end', dx: -10, dy: 14 },
  kaedi: { lon: -13.505, lat: 16.147, anchor: 'middle', dx: 0, dy: 18 },
  kiffa: { lon: -11.405, lat: 16.617, anchor: 'start', dx: 11, dy: 4 },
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

const WILAYA_SHADES: Record<string, string> = {
  'Tiris Zemmour': '#122649',
  Adrar: '#152F59',
  'Hodh ech Chargui': '#0E203E',
  'Dakhlet Nouadhibou': '#193766',
  Inchiri: '#112545',
  Trarza: '#173461',
  Tagant: '#11284C',
  Brakna: '#142E56',
  Assaba: '#183766',
  'Hodh el Gharbi': '#102342',
  Gorgol: '#15325E',
  Guidimaka: '#1B3C6F',
  Nouakchott: '#1D4ED8',
};

const WILAYA_AR: Record<string, string> = {
  'Tiris Zemmour': 'تيرس زمور',
  Adrar: 'آدرار',
  'Hodh ech Chargui': 'الحوض الشرقي',
  'Dakhlet Nouadhibou': 'داخلة نواذيبو',
  Inchiri: 'إنشيري',
  Trarza: 'اترارزه',
  Tagant: 'تكانت',
  Brakna: 'لبراكنه',
  Assaba: 'لعصابه',
  'Hodh el Gharbi': 'الحوض الغربي',
  Gorgol: 'كوركول',
  Guidimaka: 'كيديماغا',
  Nouakchott: 'نواكشوط',
};

export function MauritaniaIncidentMap() {
  const { state } = useClientFlow();
  const [selectedCity, setSelectedCity] = useState<CityId>('nouakchott');
  const [hoveredWilaya, setHoveredWilaya] = useState<string | null>(null);
  const [groupedDemo, setGroupedDemo] = useState(true);

  const cityPixels = useMemo(() => {
    const out = {} as Record<CityId, { x: number; y: number }>;
    (Object.keys(CITY_GEO) as CityId[]).forEach((id) => {
      out[id] = projectMauritaniaGps(CITY_GEO[id].lon, CITY_GEO[id].lat);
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
      {/* Authoritative GeoJSON Map Panel */}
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
              {hoveredWilaya
                ? state.lang === 'ar'
                  ? `الولاية: ${WILAYA_AR[hoveredWilaya] ?? hoveredWilaya}`
                  : hoveredWilaya
                : state.lang === 'ar'
                  ? 'حدود رسمية (13 ولاية) · أحداث عرض افتراضية'
                  : state.lang === 'fr'
                    ? 'Limites officielles (13 wilayas) · données fictives'
                    : 'Official 13-wilaya boundaries · fictional demo events'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setGroupedDemo((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              groupedDemo
                ? 'border-cyan-400/45 bg-cyan-400/10 text-[#22D3EE]'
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

        <div className="relative mx-auto aspect-[460/440] w-full max-w-[460px] overflow-hidden rounded-2xl border border-slate-800/90 bg-[#050816]">
          <svg
            viewBox="0 0 460 440"
            className="h-full w-full"
            role="img"
            aria-label={
              state.lang === 'ar'
                ? 'خريطة موريتانيا الجغرافية الرسمية'
                : 'Official GeoJSON map of Mauritania'
            }
          >
            <defs>
              <pattern id="noc-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#1E293B" strokeWidth="0.55" strokeOpacity="0.5" />
              </pattern>
            </defs>

            {/* Restrained NOC Grid Background */}
            <rect width="460" height="440" fill="url(#noc-grid)" />

            {/* Official 13 Wilayas from geoBoundaries MRT ADM1 */}
            <g>
              {MAURITANIA_WILAYAS.map((wilaya) => {
                const isHovered = hoveredWilaya === wilaya.name;
                return (
                  <path
                    key={wilaya.name}
                    d={wilaya.d}
                    fill={isHovered ? '#1E40AF' : (WILAYA_SHADES[wilaya.name] ?? '#122649')}
                    fillOpacity={isHovered ? 0.92 : 0.95}
                    stroke="#38BDF8"
                    strokeOpacity={isHovered ? 0.75 : 0.28}
                    strokeWidth={isHovered ? 1.2 : 0.75}
                    strokeLinejoin="round"
                    onMouseEnter={() => setHoveredWilaya(wilaya.name)}
                    onMouseLeave={() => setHoveredWilaya(null)}
                    className="transition-colors duration-200"
                  />
                );
              })}
            </g>

            {/* Animated Fiber Backbone Links */}
            <g stroke="#22D3EE" strokeOpacity="0.5" strokeWidth="1.35" className="cf-animate-dash">
              {BACKBONE_LINKS.map(([a, b]) => {
                const pa = cityPixels[a];
                const pb = cityPixels[b];
                return <line key={`${a}-${b}`} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} />;
              })}
            </g>

            {/* Subtle Ocean Label */}
            <text
              x="26"
              y="265"
              fill="#64748B"
              fillOpacity="0.65"
              fontSize="8.5"
              fontWeight="600"
              letterSpacing="0.1em"
              transform="rotate(-90 26 265)"
            >
              {state.lang === 'ar' ? 'المحيط الأطلسي' : 'ATLANTIC OCEAN'}
            </text>

            {/* Compass Rose */}
            <g transform="translate(422, 34)" opacity="0.65">
              <circle cx="0" cy="0" r="11" fill="#0B1120" stroke="#334155" strokeWidth="1" />
              <text x="0" y="3.5" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontWeight="700">
                N
              </text>
            </g>

            {/* City Incident Pins & Non-Overlapping Labels */}
            {(Object.keys(CITY_GEO) as CityId[]).map((cityId) => {
              const pt = cityPixels[cityId];
              const cfg = CITY_GEO[cityId];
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
                      r={isSelected ? 15 : 11}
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
                    r={isSelected ? 6 : 4.6}
                    fill={col}
                    stroke="#050816"
                    strokeWidth="1.8"
                  />
                  <text
                    x={pt.x + cfg.dx}
                    y={pt.y + cfg.dy}
                    textAnchor={cfg.anchor}
                    fontSize={isSelected ? '11.5' : '10'}
                    fontWeight="700"
                    fill="#F8FAFC"
                    stroke="#050816"
                    strokeWidth="3.6"
                    paintOrder="stroke"
                  >
                    {CITY_LABELS[cityId][state.lang]}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Severity Legend + Source Credit */}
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
            geoBoundaries ADM1 · EPSG:4326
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
