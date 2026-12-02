import { useState } from 'react';
import { Lock, Search } from 'lucide-react';
import { MRT_LINE_6_STATIONS } from '../data/metroData';
import { COPY, type Language } from '../data/i18n';
import {
  calculateMrtPassFare,
  calculateSingleJourneyFare,
  formatTaka,
} from '../utils/metroLogic';
import { isPairFareVisible } from '../utils/fareGate';

interface FareMatrixProps {
  lang: Language;
  selectedFromId: string;
  selectedToId: string;
  isFareUnlocked: boolean;
  onSelectPair: (fromId: string, toId: string) => void;
}

export function FareMatrix({
  lang,
  selectedFromId,
  selectedToId,
  isFareUnlocked,
  onSelectPair,
}: FareMatrixProps) {
  const t = COPY[lang];
  const [fareType, setFareType] = useState<'single' | 'pass'>('single');
  const [viewMode, setViewMode] = useState<'grid' | 'focus'>('grid');
  const [focusStationId, setFocusStationId] = useState<string>(selectedFromId);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStations = MRT_LINE_6_STATIONS.filter((st) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      st.nameEn.toLowerCase().includes(q) ||
      st.nameBn.toLowerCase().includes(q) ||
      st.code.toLowerCase().includes(q)
    );
  });

  const focusStation =
    MRT_LINE_6_STATIONS.find((s) => s.id === focusStationId) ?? MRT_LINE_6_STATIONS[0];

  return (
    <section id="fare-matrix" aria-labelledby="fare-matrix-heading" className="scroll-mt-24 space-y-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 id="fare-matrix-heading" className="font-display text-2xl font-extrabold text-[#004D38]">
              {t.matrixTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{t.matrixSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-amber-300 bg-amber-50/80 px-4 py-3 text-xs font-semibold text-amber-950">
          <Lock className="h-4 w-4 text-[#E11D48] shrink-0" aria-hidden="true" />
          <span>{isFareUnlocked ? t.matrixSingleUnlockedHint : t.matrixLockedHint}</span>
        </div>

        {/* Controls: Fare Type + View Mode + Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center rounded-lg bg-emerald-100/70 p-1">
              <button
                type="button"
                onClick={() => setFareType('single')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  fareType === 'single'
                    ? 'bg-[#006A4E] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#006A4E]'
                }`}
              >
                {t.matrixSingleTab}
              </button>
              <button
                type="button"
                onClick={() => setFareType('pass')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  fareType === 'pass'
                    ? 'bg-[#006A4E] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#006A4E]'
                }`}
              >
                {t.matrixPassTab}
              </button>
            </div>

            <div className="inline-flex items-center rounded-lg bg-rose-100/60 p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#E11D48] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#E11D48]'
                }`}
              >
                {t.matrixGridView}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('focus')}
                className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'focus'
                    ? 'bg-[#E11D48] text-white shadow-xs'
                    : 'text-slate-700 hover:text-[#E11D48]'
                }`}
              >
                {t.matrixFocusView}
              </button>
            </div>
          </div>

          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#006A4E]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.matrixFilterPlaceholder}
              aria-label={t.matrixFilterPlaceholder}
              className="w-56 rounded-lg border border-emerald-200 bg-white py-1.5 pl-8 pr-3 text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#006A4E] focus:outline-none min-h-[36px]"
            />
          </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="rounded-2xl border border-emerald-200 bg-white shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-[11px]" data-testid="fare-matrix-table">
              <thead>
                <tr className="border-b border-emerald-200 bg-emerald-50/90">
                  <th
                    scope="col"
                    className="sticky left-0 z-20 bg-[#006A4E] px-2.5 py-2.5 text-left font-display font-bold text-white border-r border-emerald-700 min-w-[124px]"
                  >
                    {lang === 'bn' ? 'শুরু ↓ / গন্তব্য →' : 'From ↓ / To →'}
                  </th>
                  {MRT_LINE_6_STATIONS.map((col) => (
                    <th
                      key={col.id}
                      scope="col"
                      className="px-1 py-2 text-center font-bold text-[#004D38] min-w-[54px]"
                    >
                      <span className="block font-mono text-[9px] text-[#0F766E]">
                        {col.code}
                      </span>
                      <span className="block truncate max-w-[60px] mx-auto">
                        {lang === 'bn' ? col.nameBn : col.nameEn}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-100/80">
                {filteredStations.map((row) => (
                  <tr key={row.id} className="hover:bg-amber-50/35 transition-colors">
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-emerald-50/60 px-2.5 py-2 text-left font-bold text-[#004D38] border-r border-emerald-200 whitespace-nowrap"
                    >
                      {lang === 'bn' ? row.nameBn : row.nameEn}
                    </th>
                    {MRT_LINE_6_STATIONS.map((col) => {
                      const isSame = row.id === col.id;
                      const single = calculateSingleJourneyFare(row.id, col.id);
                      const displayFare =
                        fareType === 'single' ? single : calculateMrtPassFare(single);
                      const isSelected = row.id === selectedFromId && col.id === selectedToId;
                      const cellUnlocked = isPairFareVisible(
                        isFareUnlocked ? 'unlocked' : 'locked',
                        selectedFromId,
                        selectedToId,
                        row.id,
                        col.id
                      );

                      const tierClass =
                        single <= 30
                          ? 'bg-emerald-50/80 text-[#005840] hover:bg-emerald-100'
                          : single <= 60
                            ? 'bg-amber-50/80 text-amber-900 hover:bg-amber-100'
                            : 'bg-rose-50/80 text-[#9F1239] hover:bg-rose-100';

                      return (
                        <td key={col.id} className="p-0.5 text-center">
                          {isSame ? (
                            <span className="block py-2 text-slate-300 font-mono">—</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onSelectPair(row.id, col.id)}
                              title={
                                cellUnlocked
                                  ? `${row.nameEn} → ${col.nameEn}: ${formatTaka(displayFare, lang)}`
                                  : `${row.nameEn} → ${col.nameEn}`
                              }
                              className={`w-full rounded py-2 font-mono font-bold tabular-nums transition-colors cursor-pointer ${
                                isSelected
                                  ? cellUnlocked
                                    ? 'bg-[#E11D48] text-white shadow-xs'
                                    : 'bg-emerald-100 text-[#004D38] ring-1 ring-[#006A4E]'
                                  : cellUnlocked
                                    ? tierClass
                                    : 'text-slate-400 hover:bg-emerald-50 hover:text-[#006A4E]'
                              }`}
                            >
                              {cellUnlocked ? formatTaka(displayFare, lang) : '৳••'}
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-emerald-200 bg-white p-5 space-y-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label
              htmlFor="focus-station-select"
              className="text-sm font-bold text-[#004D38]"
            >
              {t.fromLabel}:
            </label>
            <select
              id="focus-station-select"
              value={focusStation.id}
              onChange={(e) => setFocusStationId(e.target.value)}
              className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-[#006A4E] focus:outline-none"
            >
              {MRT_LINE_6_STATIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} · {lang === 'bn' ? s.nameBn : s.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {MRT_LINE_6_STATIONS.filter((s) => s.id !== focusStation.id).map((dest) => {
              const single = calculateSingleJourneyFare(focusStation.id, dest.id);
              const pass = calculateMrtPassFare(single);
              const stops = Math.abs(dest.order - focusStation.order);
              const cellUnlocked = isPairFareVisible(
                isFareUnlocked ? 'unlocked' : 'locked',
                selectedFromId,
                selectedToId,
                focusStation.id,
                dest.id
              );
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => onSelectPair(focusStation.id, dest.id)}
                  className="flex items-center justify-between rounded-xl border border-emerald-200/80 bg-gradient-to-r from-white to-emerald-50/40 px-4 py-3 text-left transition-colors hover:border-[#E11D48] hover:to-rose-50/40 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">
                      {lang === 'bn' ? dest.nameBn : dest.nameEn}
                    </p>
                    <p className="text-xs text-[#0F766E] font-mono tabular-nums">
                      {dest.code} · {stops} {lang === 'bn' ? 'স্টেশন' : 'stops'}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className="font-mono text-base font-extrabold text-[#006A4E] tabular-nums">
                      {cellUnlocked
                        ? formatTaka(fareType === 'single' ? single : pass, lang)
                        : '৳••'}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {cellUnlocked
                        ? fareType === 'single'
                          ? `${lang === 'bn' ? 'পাস' : 'Pass'}: ${formatTaka(pass, lang)}`
                          : `${lang === 'bn' ? 'সিঙ্গেল' : 'Single'}: ${formatTaka(single, lang)}`
                        : lang === 'bn'
                          ? 'আনলক করুন'
                          : 'Tap to unlock'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
