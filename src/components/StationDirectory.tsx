import { useState } from 'react';
import { Clock, Search } from 'lucide-react';
import { MRT_LINE_6_STATIONS, UPCOMING_EXTENSIONS } from '../data/metroData';
import { COPY, type Language } from '../data/i18n';

interface StationDirectoryProps {
  lang: Language;
  onUseAsOrigin: (stationId: string) => void;
}

export function StationDirectory({ lang, onUseAsOrigin }: StationDirectoryProps) {
  const t = COPY[lang];
  const [query, setQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState('all');

  const zones = Array.from(
    new Set(MRT_LINE_6_STATIONS.map((s) => (lang === 'bn' ? s.zoneBn : s.zoneEn)))
  );

  const visibleStations = MRT_LINE_6_STATIONS.filter((station) => {
    const zoneName = lang === 'bn' ? station.zoneBn : station.zoneEn;
    if (zoneFilter !== 'all' && zoneName !== zoneFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const landmarks = [...station.landmarksEn, ...station.landmarksBn].join(' ').toLowerCase();
    return (
      station.nameEn.toLowerCase().includes(q) ||
      station.nameBn.toLowerCase().includes(q) ||
      station.code.toLowerCase().includes(q) ||
      landmarks.includes(q)
    );
  });

  const getZoneColors = (zoneEn: string) => {
    if (zoneEn === 'Uttara') {
      return {
        border: 'border-emerald-200 hover:border-[#006A4E]',
        topBg: 'bg-emerald-50/70',
        codeText: 'text-[#006A4E]',
        zoneText: 'text-[#005840]',
      };
    }
    if (zoneEn === 'Mirpur') {
      return {
        border: 'border-teal-200 hover:border-[#0F766E]',
        topBg: 'bg-teal-50/70',
        codeText: 'text-[#0F766E]',
        zoneText: 'text-teal-900',
      };
    }
    if (zoneEn === 'Central Hub') {
      return {
        border: 'border-amber-200 hover:border-amber-600',
        topBg: 'bg-amber-50/70',
        codeText: 'text-amber-800',
        zoneText: 'text-amber-900',
      };
    }
    return {
      border: 'border-rose-200 hover:border-[#E11D48]',
      topBg: 'bg-rose-50/60',
      codeText: 'text-[#E11D48]',
      zoneText: 'text-[#9F1239]',
    };
  };

  return (
    <section id="stations" aria-labelledby="stations-heading" className="scroll-mt-24 space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 id="stations-heading" className="font-display text-2xl font-extrabold text-[#004D38]">
            {t.stationsTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{t.stationsSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-emerald-100/70 p-1">
            <button
              type="button"
              onClick={() => setZoneFilter('all')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                zoneFilter === 'all'
                  ? 'bg-[#006A4E] text-white shadow-xs'
                  : 'text-slate-700 hover:text-[#006A4E]'
              }`}
            >
              {t.allZones}
            </button>
            {zones.map((zone) => (
              <button
                key={zone}
                type="button"
                onClick={() => setZoneFilter(zone)}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  zoneFilter === zone
                    ? 'bg-[#006A4E] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#006A4E]'
                }`}
              >
                {zone}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#006A4E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchStationPlaceholder}
              aria-label={t.searchStationPlaceholder}
              className="rounded-lg border border-emerald-200 bg-white py-1.5 pl-8 pr-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#006A4E] focus:outline-none min-h-[34px]"
            />
          </div>
        </div>
      </div>

      {/* Station Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleStations.map((station) => {
          const landmarks = lang === 'bn' ? station.landmarksBn : station.landmarksEn;
          const zone = lang === 'bn' ? station.zoneBn : station.zoneEn;
          const colors = getZoneColors(station.zoneEn);
          return (
            <article
              key={station.id}
              className={`flex flex-col justify-between rounded-2xl border bg-white p-4 shadow-xs transition-colors ${colors.border}`}
            >
              <div>
                <div
                  className={`-mx-4 -mt-4 mb-3 flex items-center justify-between gap-2 rounded-t-2xl px-4 py-2 text-xs ${colors.topBg}`}
                >
                  <span className={`font-mono font-extrabold tabular-nums ${colors.codeText}`}>
                    {station.code}
                  </span>
                  <span className={`font-semibold ${colors.zoneText}`}>{zone}</span>
                </div>
                <h3 className="font-display text-base font-extrabold text-slate-900">
                  {lang === 'bn' ? station.nameBn : station.nameEn}
                </h3>
                <p className="text-xs text-slate-500">
                  {lang === 'bn' ? station.nameEn : station.nameBn} ·{' '}
                  <span className="font-mono tabular-nums">{station.distanceKm.toFixed(1)} km</span>
                </p>

                <p className="mt-3 text-xs text-slate-600 leading-relaxed">
                  {landmarks.join(' · ')}
                </p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#006A4E]" aria-hidden="true" />
                    {t.toMotijheel}
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-700">
                    {station.firstTrainSouth} – {station.lastTrainSouth}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{t.toUttara}</span>
                  <span className="font-mono font-semibold tabular-nums text-slate-700">
                    {station.firstTrainNorth} – {station.lastTrainNorth}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onUseAsOrigin(station.id)}
                  className="mt-1 w-full rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-bold text-[#006A4E] transition-colors hover:border-[#006A4E] hover:bg-[#006A4E] hover:text-white cursor-pointer"
                >
                  {lang === 'bn' ? 'এখান থেকে ভাড়া দেখুন' : 'Set as Starting Station'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Fare Rules & Upcoming Corridors */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/40 p-6 shadow-xs">
          <h3 className="font-display text-lg font-extrabold text-[#004D38]">
            {t.fareRulesTitle}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700 leading-relaxed">
            <li>
              <strong className="font-mono text-[#006A4E]">01.</strong> {t.rule1}
            </li>
            <li>
              <strong className="font-mono text-[#006A4E]">02.</strong> {t.rule2}
            </li>
            <li>
              <strong className="font-mono text-[#006A4E]">03.</strong> {t.rule3}
            </li>
            <li>
              <strong className="font-mono text-[#006A4E]">04.</strong> {t.rule4}
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50/60 via-white to-amber-50/60 p-6 shadow-xs">
          <h3 className="font-display text-lg font-extrabold text-[#9F1239]">
            {t.futureCorridorsTitle}
          </h3>
          <ul className="mt-4 divide-y divide-rose-100">
            {UPCOMING_EXTENSIONS.map((item) => (
              <li key={item.line} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-sm font-extrabold text-slate-900">
                    {item.line}
                  </span>
                  <span className="text-xs font-bold text-[#E11D48]">
                    {lang === 'bn' ? item.statusBn : item.statusEn}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  {lang === 'bn' ? item.stationsBn : item.stationsEn}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
