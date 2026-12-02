import {
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  Loader2,
  LocateFixed,
  Lock,
  MapPin,
  Navigation,
  RefreshCw,
  Ticket,
} from 'lucide-react';
import { MRT_LINE_6_STATIONS } from '../data/metroData';
import { COPY, type Language } from '../data/i18n';
import {
  formatTaka,
  toBengaliNumber,
  type FareCalculationResult,
  type NearestStationResult,
} from '../utils/metroLogic';
import { buildAdFrameUrl } from '../utils/adConfig';
import { AD_VIEW_DURATION_SEC, type FareGatePhase } from '../utils/fareGate';

interface FarePlannerProps {
  lang: Language;
  fromId: string;
  toId: string;
  journey: FareCalculationResult | null;
  fareGatePhase: FareGatePhase;
  adCountdownSec: number;
  adRunCount: number;
  nearestInfo: NearestStationResult | null;
  gpsStatus: 'idle' | 'locating' | 'found' | 'denied' | 'unsupported';
  validationError: string | null;
  onChangeFrom: (id: string) => void;
  onChangeTo: (id: string) => void;
  onSwap: () => void;
  onDetectLocation: () => void;
  onStartAdStep: () => void;
  onRunExtraAd: () => void;
  onRevealFareStep: () => void;
}

export function FarePlanner({
  lang,
  fromId,
  toId,
  journey,
  fareGatePhase,
  adCountdownSec,
  adRunCount,
  nearestInfo,
  gpsStatus,
  validationError,
  onChangeFrom,
  onChangeTo,
  onSwap,
  onDetectLocation,
  onStartAdStep,
  onRunExtraAd,
  onRevealFareStep,
}: FarePlannerProps) {
  const t = COPY[lang];
  const isUnlocked = fareGatePhase === 'unlocked';

  return (
    <section
      id="calculator"
      aria-labelledby="fare-planner-heading"
      className="scroll-mt-24 rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Station & Location Inputs */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <h2
                id="fare-planner-heading"
                className="font-display text-lg font-extrabold text-[#004D38]"
              >
                {t.navFare}
              </h2>
              <button
                type="button"
                onClick={onDetectLocation}
                disabled={gpsStatus === 'locating'}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#006A4E] transition-colors hover:bg-emerald-100 disabled:opacity-60 whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
              >
                <LocateFixed className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{gpsStatus === 'locating' ? t.locating : t.useGps}</span>
              </button>
            </div>

            {nearestInfo && (
              <p className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs font-medium text-[#005840]">
                {t.nearestBadgePrefix}{' '}
                <span className="font-bold">
                  {lang === 'bn' ? nearestInfo.station.nameBn : nearestInfo.station.nameEn}
                </span>{' '}
                ·{' '}
                <span className="font-mono tabular-nums">
                  {toBengaliNumber(nearestInfo.distanceKm, lang)} {t.kmAway}
                </span>
                {!nearestInfo.isWithinDhaka && (
                  <span className="block text-slate-600 mt-0.5">{t.outsideDhakaNote}</span>
                )}
              </p>
            )}

            {gpsStatus === 'denied' && (
              <p role="alert" className="text-xs font-medium text-[#BE123C]">
                {t.gpsDeniedError}
              </p>
            )}

            {gpsStatus === 'unsupported' && (
              <p role="alert" className="text-xs font-medium text-[#BE123C]">
                {t.gpsUnsupportedError}
              </p>
            )}

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="from-station-select"
                  className="mb-1.5 block text-sm font-semibold text-[#004D38]"
                >
                  {t.fromLabel}
                </label>
                <div className="relative">
                  <MapPin
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#006A4E]"
                    aria-hidden="true"
                  />
                  <select
                    id="from-station-select"
                    value={fromId}
                    onChange={(e) => onChangeFrom(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-emerald-200 bg-emerald-50/40 py-3 pl-10 pr-8 text-sm font-semibold text-slate-900 transition-colors hover:border-emerald-400 focus:border-[#006A4E] focus:bg-white focus:outline-none min-h-[46px]"
                  >
                    {MRT_LINE_6_STATIONS.map((station) => (
                      <option key={station.id} value={station.id}>
                        {station.code} · {lang === 'bn' ? station.nameBn : station.nameEn}
                        {lang === 'en' ? ` (${station.nameBn})` : ` (${station.nameEn})`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={onSwap}
                  aria-label={t.swapStations}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 min-h-[38px] cursor-pointer"
                >
                  <ArrowUpDown className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
                  <span>{t.swapStations}</span>
                </button>
              </div>

              <div>
                <label
                  htmlFor="to-station-select"
                  className="mb-1.5 block text-sm font-semibold text-[#9F1239]"
                >
                  {t.toLabel}
                </label>
                <div className="relative">
                  <Navigation
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E11D48]"
                    aria-hidden="true"
                  />
                  <select
                    id="to-station-select"
                    value={toId}
                    onChange={(e) => onChangeTo(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-rose-200 bg-rose-50/40 py-3 pl-10 pr-8 text-sm font-semibold text-slate-900 transition-colors hover:border-rose-400 focus:border-[#E11D48] focus:bg-white focus:outline-none min-h-[46px]"
                  >
                    {MRT_LINE_6_STATIONS.map((station) => (
                      <option key={station.id} value={station.id}>
                        {station.code} · {lang === 'bn' ? station.nameBn : station.nameEn}
                        {lang === 'en' ? ` (${station.nameBn})` : ` (${station.nameEn})`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {validationError && (
              <p role="alert" className="text-sm font-semibold text-[#BE123C]">
                {validationError}
              </p>
            )}
          </div>

          {/* 2-Step Alternating Action Button — Always Keeps Visitor on Same Page */}
          <div className="pt-2 space-y-2.5">
            {(fareGatePhase === 'locked' || fareGatePhase === 'unlocked') && (
              <button
                type="button"
                onClick={onStartAdStep}
                data-testid="check-fare-cta"
                data-phase={fareGatePhase}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#006A4E] to-[#0F766E] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:from-[#005840] hover:to-[#0D625B] min-h-[50px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#006A4E]"
              >
                <Ticket className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>
                  {fareGatePhase === 'unlocked' ? t.recheckFareCta : t.checkFareCta}
                </span>
              </button>
            )}

            {fareGatePhase === 'verifying_ad' && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  disabled
                  data-testid="check-fare-cta"
                  data-phase={fareGatePhase}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#004D38] px-6 py-3.5 text-sm font-bold text-white opacity-95 min-h-[50px] cursor-wait"
                >
                  <Loader2 className="h-4 w-4 animate-spin text-amber-300 shrink-0" aria-hidden="true" />
                  <span>
                    {t.verifyingAdCta} ({toBengaliNumber(adCountdownSec, lang)}s)
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onRunExtraAd}
                  data-testid="run-extra-ad-btn"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-950 transition-colors hover:bg-amber-100 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                  <span>
                    {t.openMoreAdsCta} ({toBengaliNumber(adRunCount, lang)})
                  </span>
                </button>
              </div>
            )}

            {fareGatePhase === 'ready_for_fare' && (
              <button
                type="button"
                onClick={onRevealFareStep}
                data-testid="check-fare-cta"
                data-phase={fareGatePhase}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E11D48] to-[#BE123C] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:from-[#BE123C] hover:to-[#9F1239] min-h-[50px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48]"
              >
                <CheckCircle2 className="h-4 w-4 text-amber-200 shrink-0" aria-hidden="true" />
                <span>{t.revealFareCta}</span>
              </button>
            )}
          </div>
        </div>

        {/* Right: Ticket Fare Summary + Stop-by-Stop Breakdown (Gated until Step 2 complete) */}
        <div className="lg:col-span-7 border-t border-emerald-100 pt-6 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
          {!journey ? (
            <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-rose-300 bg-rose-50/40 p-8 text-center">
              <p className="font-display text-base font-bold text-slate-900">
                {t.sameStationWarn}
              </p>
              <p className="mt-1 text-sm text-slate-600">{t.stopsSubtitle}</p>
            </div>
          ) : !isUnlocked ? (
            <div
              className="flex h-full flex-col justify-between gap-6"
              data-testid="fare-locked-panel"
            >
              {/* Route preview without revealing ticket price */}
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-emerald-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#0F766E]">
                    {t.directionLabel} ·{' '}
                    {journey.direction === 'southbound' ? t.southbound : t.northbound}
                  </p>
                  <h3 className="mt-1 flex flex-wrap items-center gap-2 font-display text-xl font-extrabold text-slate-900">
                    <span className="text-[#006A4E]">
                      {lang === 'bn' ? journey.from.nameBn : journey.from.nameEn}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#E11D48] shrink-0" aria-hidden="true" />
                    <span className="text-[#BE123C]">
                      {lang === 'bn' ? journey.to.nameBn : journey.to.nameEn}
                    </span>
                  </h3>
                </div>
                <div className="text-right">
                  <p className="text-xs font-medium text-slate-500">{t.singleJourney}</p>
                  <p className="font-mono text-3xl font-bold text-slate-300 tabular-nums">
                    ৳••
                  </p>
                </div>
              </div>

              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-amber-50/70 p-6 sm:p-8 text-center">
                {fareGatePhase === 'verifying_ad' ? (
                  <div className="w-full max-w-lg space-y-4">
                    <div className="flex items-center justify-center gap-2.5 text-[#006A4E]">
                      <Loader2 className="h-7 w-7 animate-spin text-[#E11D48]" aria-hidden="true" />
                      <span
                        className="font-mono text-3xl font-extrabold tabular-nums text-[#004D38]"
                        data-testid="panel-countdown"
                      >
                        {toBengaliNumber(adCountdownSec, lang)}s
                      </span>
                    </div>
                    <h4 className="font-display text-lg font-extrabold text-slate-900">
                      {t.verifyingTitle}
                    </h4>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
                      <div
                        className="h-full origin-left bg-gradient-to-r from-[#006A4E] via-amber-500 to-[#E11D48] transition-transform duration-300"
                        style={{
                          transform: `scaleX(${Math.min(
                            1,
                            Math.max(0.05, (AD_VIEW_DURATION_SEC - adCountdownSec) / AD_VIEW_DURATION_SEC)
                          )})`,
                        }}
                      />
                    </div>
                    <p className="text-sm text-slate-700">{t.verifyingDesc}</p>

                    {/* Sandboxed Background Partner Frame (cannot redirect parent tab) */}
                    {adRunCount > 0 && (
                      <div className="mt-3 overflow-hidden rounded-lg border border-emerald-200 bg-white text-left">
                        <div className="flex items-center justify-between border-b border-emerald-100 bg-emerald-50/70 px-3 py-1.5 text-[11px] font-semibold text-[#005840]">
                          <span>
                            {lang === 'bn'
                              ? 'ব্যাকগ্রাউন্ড পার্টনার বিজ্ঞাপন সক্রিয়'
                              : 'Background Partner Ad Active'}
                          </span>
                          <span className="font-mono tabular-nums text-amber-800">
                            #{toBengaliNumber(adRunCount, lang)}
                          </span>
                        </div>
                        <iframe
                          key={adRunCount}
                          src={buildAdFrameUrl(adRunCount)}
                          title="Partner Advertisement"
                          sandbox="allow-scripts allow-same-origin allow-forms"
                          referrerPolicy="no-referrer"
                          data-testid="background-ad-frame"
                          className="h-28 w-full border-0 bg-slate-50"
                        />
                      </div>
                    )}
                  </div>
                ) : fareGatePhase === 'ready_for_fare' ? (
                  <>
                    <CheckCircle2
                      className="h-9 w-9 text-[#006A4E]"
                      aria-hidden="true"
                    />
                    <h4 className="mt-4 font-display text-lg font-extrabold text-[#004D38]">
                      {t.readyTitle}
                    </h4>
                    <p className="mt-2 max-w-md text-sm text-slate-700">{t.readyDesc}</p>
                  </>
                ) : (
                  <>
                    <Lock className="h-7 w-7 text-[#E11D48]" aria-hidden="true" />
                    <p className="mt-3 text-xs font-bold text-[#006A4E]">
                      {t.lockedBadge}
                    </p>
                    <h4 className="mt-1 font-display text-lg font-extrabold text-slate-900">
                      {t.lockedTitle}
                    </h4>
                    <p className="mt-2 max-w-md text-sm text-slate-600">{t.lockedDesc}</p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6" data-testid="fare-result-panel">
              {/* Route header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-emerald-100 pb-4">
                <div>
                  <p className="text-xs font-semibold text-[#0F766E]">
                    {t.directionLabel} ·{' '}
                    {journey.direction === 'southbound' ? t.southbound : t.northbound}
                  </p>
                  <h3 className="mt-1 flex flex-wrap items-center gap-2 font-display text-xl font-extrabold text-slate-900">
                    <span className="text-[#006A4E]">
                      {lang === 'bn' ? journey.from.nameBn : journey.from.nameEn}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#E11D48] shrink-0" aria-hidden="true" />
                    <span className="text-[#BE123C]">
                      {lang === 'bn' ? journey.to.nameBn : journey.to.nameEn}
                    </span>
                  </h3>
                </div>
                <div className="rounded-xl bg-gradient-to-br from-[#006A4E] to-[#0F766E] px-4 py-2.5 text-right text-white shadow-xs">
                  <p className="text-[11px] font-medium text-emerald-100">{t.singleJourney}</p>
                  <p
                    className="font-mono text-2xl sm:text-3xl font-extrabold text-amber-300 tabular-nums"
                    data-testid="single-journey-fare"
                  >
                    {formatTaka(journey.singleJourneyFare, lang)}
                  </p>
                </div>
              </div>

              {/* Metrics row */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-b border-emerald-100 pb-5">
                <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                  <p className="text-xs font-medium text-amber-900">{t.mrtPassFare}</p>
                  <p
                    className="mt-1 font-mono text-lg font-extrabold text-amber-950 tabular-nums"
                    data-testid="mrt-pass-fare"
                  >
                    {formatTaka(journey.mrtPassFare, lang)}
                  </p>
                </div>
                <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-3">
                  <p className="text-xs font-medium text-rose-900">{t.concessionFare}</p>
                  <p className="mt-1 font-mono text-lg font-bold text-[#BE123C] tabular-nums">
                    {formatTaka(journey.concessionFare, lang)}
                  </p>
                </div>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3">
                  <p className="text-xs font-medium text-[#005840]">{t.stationsCount}</p>
                  <p
                    className="mt-1 font-mono text-lg font-extrabold text-[#004D38] tabular-nums"
                    data-testid="stations-crossed"
                  >
                    {toBengaliNumber(journey.stationCount, lang)}
                  </p>
                </div>
                <div className="rounded-lg border border-teal-200 bg-teal-50/70 p-3">
                  <p className="text-xs font-medium text-teal-900">{t.estTime}</p>
                  <p className="mt-1 flex items-center gap-1 font-mono text-lg font-extrabold text-teal-950 tabular-nums">
                    <Clock className="h-4 w-4 text-teal-700" aria-hidden="true" />
                    <span>
                      {toBengaliNumber(journey.estimatedMinutes, lang)} {t.minUnit}
                    </span>
                  </p>
                </div>
              </div>

              {/* Stop-by-stop timeline */}
              <div>
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-display text-sm font-bold text-[#004D38]">
                    {t.stopsTitle}
                  </h4>
                  <span className="text-xs font-semibold text-[#0F766E] font-mono tabular-nums">
                    {t.distanceLabel}: {toBengaliNumber(journey.distanceKm, lang)} km
                  </span>
                </div>

                <ol
                  className="max-h-[280px] overflow-y-auto divide-y divide-emerald-100 border border-emerald-200 rounded-xl bg-emerald-50/25 px-3.5"
                  data-testid="journey-stops-list"
                >
                  {journey.stops.map((stop) => {
                    const isEnd = stop.role === 'origin' || stop.role === 'destination';
                    return (
                      <li
                        key={stop.station.id}
                        className="flex items-center justify-between gap-4 py-2.5 text-sm"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs font-bold text-[#006A4E] w-6 shrink-0 tabular-nums">
                            {String(stop.stopNumber).padStart(2, '0')}
                          </span>
                          <span
                            className={`truncate ${
                              isEnd ? 'font-bold text-slate-900' : 'font-medium text-slate-700'
                            }`}
                          >
                            {lang === 'bn' ? stop.station.nameBn : stop.station.nameEn}
                          </span>
                          <span className="hidden sm:inline text-xs text-slate-400 truncate">
                            {lang === 'bn' ? stop.station.nameEn : stop.station.nameBn}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 text-xs">
                          <span
                            className={
                              stop.role === 'origin'
                                ? 'font-bold text-[#006A4E]'
                                : stop.role === 'destination'
                                  ? 'font-bold text-[#E11D48]'
                                  : 'text-slate-500'
                            }
                          >
                            {stop.role === 'origin'
                              ? t.originTag
                              : stop.role === 'destination'
                                ? t.destTag
                                : t.intermediateTag}
                          </span>
                          <span className="font-mono text-slate-500 tabular-nums w-14 text-right">
                            +{toBengaliNumber(stop.elapsedMinutes, lang)}m
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

