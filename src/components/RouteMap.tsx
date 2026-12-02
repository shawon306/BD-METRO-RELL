import { useState } from 'react';
import { MRT_LINE_6_STATIONS } from '../data/metroData';
import { COPY, type Language } from '../data/i18n';

interface RouteMapProps {
  lang: Language;
  fromId: string;
  toId: string;
  onSelectFrom: (stationId: string) => void;
  onSelectTo: (stationId: string) => void;
}

export function RouteMap({
  lang,
  fromId,
  toId,
  onSelectFrom,
  onSelectTo,
}: RouteMapProps) {
  const t = COPY[lang];
  const [clickTarget, setClickTarget] = useState<'from' | 'to'>('to');

  const fromIdx = MRT_LINE_6_STATIONS.findIndex((s) => s.id === fromId);
  const toIdx = MRT_LINE_6_STATIONS.findIndex((s) => s.id === toId);
  const minIdx = Math.min(fromIdx, toIdx);
  const maxIdx = Math.max(fromIdx, toIdx);

  const handleStationClick = (stationId: string) => {
    if (clickTarget === 'from') {
      onSelectFrom(stationId);
      setClickTarget('to');
    } else {
      onSelectTo(stationId);
    }
  };

  return (
    <section id="route-map" aria-labelledby="route-map-heading" className="scroll-mt-24 space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="route-map-heading" className="font-display text-2xl font-extrabold text-[#004D38]">
            {t.mapTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600">{t.mapSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="inline-flex items-center rounded-lg bg-emerald-100/70 p-1">
            <button
              type="button"
              onClick={() => setClickTarget('from')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                clickTarget === 'from'
                  ? 'bg-[#006A4E] text-white shadow-xs'
                  : 'text-slate-700 hover:text-[#006A4E]'
              }`}
            >
              {lang === 'bn' ? 'শুরু নির্বাচন' : 'Pick Origin'}
            </button>
            <button
              type="button"
              onClick={() => setClickTarget('to')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                clickTarget === 'to'
                  ? 'bg-[#E11D48] text-white shadow-xs'
                  : 'text-slate-700 hover:text-[#E11D48]'
              }`}
            >
              {lang === 'bn' ? 'গন্তব্য নির্বাচন' : 'Pick Destination'}
            </button>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium text-slate-700">
            <span>
              <strong className="text-[#006A4E]">{t.originTag}</strong> ·{' '}
              {MRT_LINE_6_STATIONS[fromIdx]
                ? lang === 'bn'
                  ? MRT_LINE_6_STATIONS[fromIdx].nameBn
                  : MRT_LINE_6_STATIONS[fromIdx].nameEn
                : ''}
            </span>
            <span aria-hidden="true" className="text-amber-600">
              /
            </span>
            <span>
              <strong className="text-[#E11D48]">{t.destTag}</strong> ·{' '}
              {MRT_LINE_6_STATIONS[toIdx]
                ? lang === 'bn'
                  ? MRT_LINE_6_STATIONS[toIdx].nameBn
                  : MRT_LINE_6_STATIONS[toIdx].nameEn
                : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Responsive Interactive Corridor Map */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-white via-emerald-50/35 to-amber-50/40 p-5 sm:p-6 shadow-xs overflow-x-auto">
        <div className="min-w-[820px]">
          <div className="relative flex items-start justify-between pt-6 pb-2">
            {/* Base track line */}
            <div
              aria-hidden="true"
              className="absolute left-6 right-6 top-[34px] h-2 rounded-full bg-slate-200"
            />
            {/* Highlighted active corridor */}
            {fromIdx >= 0 && toIdx >= 0 && minIdx !== maxIdx && (
              <div
                aria-hidden="true"
                className="absolute top-[34px] h-2 rounded-full bg-gradient-to-r from-[#006A4E] via-[#0F766E] to-[#E11D48] transition-all duration-200"
                style={{
                  left: `calc(${minIdx} / ${MRT_LINE_6_STATIONS.length - 1} * (100% - 48px) + 24px)`,
                  width: `calc(${maxIdx - minIdx} / ${MRT_LINE_6_STATIONS.length - 1} * (100% - 48px))`,
                }}
              />
            )}

            {MRT_LINE_6_STATIONS.map((station, index) => {
              const isOrigin = station.id === fromId;
              const isDest = station.id === toId;
              const isInRoute =
                fromIdx >= 0 && toIdx >= 0 && index >= minIdx && index <= maxIdx;

              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => handleStationClick(station.id)}
                  aria-label={`${lang === 'bn' ? station.nameBn : station.nameEn} (${station.code})`}
                  className="group relative z-10 flex w-12 flex-col items-center text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#006A4E]"
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full border-2 transition-transform duration-150 group-hover:scale-125 ${
                      isOrigin
                        ? 'border-[#004D38] bg-[#006A4E] ring-4 ring-emerald-200'
                        : isDest
                          ? 'border-[#9F1239] bg-[#E11D48] ring-4 ring-rose-200'
                          : isInRoute
                            ? 'border-amber-600 bg-amber-100'
                            : 'border-slate-400 bg-white group-hover:border-[#006A4E]'
                    }`}
                  />
                  <span className="mt-3 font-mono text-[10px] font-bold text-[#0F766E] tabular-nums">
                    {station.code}
                  </span>
                  <span
                    className={`mt-1 text-[11px] leading-tight px-0.5 ${
                      isOrigin
                        ? 'font-extrabold text-[#006A4E]'
                        : isDest
                          ? 'font-extrabold text-[#E11D48]'
                          : isInRoute
                            ? 'font-bold text-slate-900'
                            : 'font-medium text-slate-600'
                    }`}
                  >
                    {lang === 'bn' ? station.nameBn : station.nameEn}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
