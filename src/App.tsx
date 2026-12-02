import { useEffect, useMemo, useState } from 'react';
import { TrainFront } from 'lucide-react';
import { COPY, type Language } from './data/i18n';
import {
  calculateJourney,
  findNearestStation,
  toBengaliNumber,
  type NearestStationResult,
} from './utils/metroLogic';
import { recordAdClick, triggerBackgroundAdPing } from './utils/adConfig';
import {
  AD_VIEW_DURATION_MS,
  AD_VIEW_DURATION_SEC,
  completeAdVerification,
  getRemainingSeconds,
  isAdTimerComplete,
  isFareVisible,
  resetFareGate,
  revealFareStep,
  startAdStep,
  type FareGatePhase,
} from './utils/fareGate';
import { Header } from './components/Header';
import { BanglaNoticeBanner } from './components/BanglaNoticeBanner';
import { FarePlanner } from './components/FarePlanner';
import { SponsoredAdSlot } from './components/SponsoredAdSlot';
import { RouteMap } from './components/RouteMap';
import { FareMatrix } from './components/FareMatrix';
import { StationDirectory } from './components/StationDirectory';

const POPULAR_ROUTES = [
  { fromId: 'uttara-north', toId: 'motijheel', en: 'Uttara North → Motijheel', bn: 'উত্তরা উত্তর → মতিঝিল' },
  { fromId: 'mirpur-10', toId: 'farmgate', en: 'Mirpur 10 → Farmgate', bn: 'মিরপুর ১০ → ফার্মগেট' },
  { fromId: 'agargaon', toId: 'shahbagh', en: 'Agargaon → Shahbagh', bn: 'আগারগাঁও → শাহবাগ' },
];

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [fromId, setFromId] = useState<string>('uttara-north');
  const [toId, setToId] = useState<string>('motijheel');
  const [fareGatePhase, setFareGatePhase] = useState<FareGatePhase>('locked');
  const [adCountdownSec, setAdCountdownSec] = useState<number>(AD_VIEW_DURATION_SEC);
  const [adStartedAtMs, setAdStartedAtMs] = useState<number | null>(null);
  const [adRunCount, setAdRunCount] = useState<number>(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<
    'idle' | 'locating' | 'found' | 'denied' | 'unsupported'
  >('idle');
  const [nearestInfo, setNearestInfo] = useState<NearestStationResult | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const t = COPY[lang];

  const journey = useMemo(() => calculateJourney(fromId, toId), [fromId, toId]);
  const fareUnlocked = isFareVisible(fareGatePhase);

  useEffect(() => {
    if (fareGatePhase !== 'verifying_ad' || adStartedAtMs === null) return;

    const updateTick = () => {
      const now = Date.now();
      const remaining = getRemainingSeconds(adStartedAtMs, now, AD_VIEW_DURATION_MS);
      setAdCountdownSec(remaining);
      if (isAdTimerComplete(adStartedAtMs, now, AD_VIEW_DURATION_MS)) {
        setFareGatePhase((prev) => completeAdVerification(prev));
      }
    };

    updateTick();
    const intervalId = window.setInterval(updateTick, 250);
    window.addEventListener('focus', updateTick);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', updateTick);
    };
  }, [fareGatePhase, adStartedAtMs]);

  const handleChangeFrom = (id: string) => {
    setFromId(id);
    setValidationError(null);
    setFareGatePhase(resetFareGate());
  };

  const handleChangeTo = (id: string) => {
    setToId(id);
    setValidationError(null);
    setFareGatePhase(resetFareGate());
  };

  const handleSwap = () => {
    setFromId(toId);
    setToId(fromId);
    setValidationError(null);
    setFareGatePhase(resetFareGate());
  };

  const handleStartAdStep = () => {
    if (fromId === toId) {
      setValidationError(t.sameStationWarn);
      return;
    }
    const nextRun = adRunCount + 1;
    setAdRunCount(nextRun);
    recordAdClick('fare_cta');
    triggerBackgroundAdPing(nextRun);
    setValidationError(null);
    setAdStartedAtMs(Date.now());
    setAdCountdownSec(AD_VIEW_DURATION_SEC);
    setFareGatePhase((prev) => startAdStep(prev));
  };

  const handleRunExtraAd = () => {
    const nextRun = adRunCount + 1;
    setAdRunCount(nextRun);
    recordAdClick('fare_cta');
    triggerBackgroundAdPing(nextRun);
  };

  const handleRevealFareStep = () => {
    if (fromId === toId) {
      setValidationError(t.sameStationWarn);
      setFareGatePhase(resetFareGate());
      return;
    }
    setValidationError(null);
    setFareGatePhase((prev) => revealFareStep(prev));
  };

  const handleSelectPair = (nextFrom: string, nextTo: string) => {
    setFromId(nextFrom);
    setToId(nextTo);
    setValidationError(null);
    setFareGatePhase(resetFareGate());
    document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDetectLocation = () => {
    if (!('geolocation' in navigator)) {
      setGpsStatus('unsupported');
      return;
    }

    setGpsStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const result = findNearestStation(
          position.coords.latitude,
          position.coords.longitude
        );
        setNearestInfo(result);
        setGpsStatus('found');
        setFromId(result.station.id);
        setValidationError(null);
        if (result.station.id === toId) {
          setToId(result.station.id === 'motijheel' ? 'uttara-north' : 'motijheel');
        }
        setFareGatePhase(resetFareGate());
        document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
      },
      () => {
        setGpsStatus('denied');
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  return (
    <div
      id="top"
      className="min-h-screen flex flex-col bg-gradient-to-b from-emerald-50/75 via-[#FAFCFB] to-amber-50/40 text-slate-900"
    >
      <Header
        lang={lang}
        isLocating={gpsStatus === 'locating'}
        onDetectLocation={handleDetectLocation}
      />

      {/* Crisp Bangladesh Flag Ribbon Accent */}
      <div
        aria-hidden="true"
        className="h-1 w-full bg-gradient-to-r from-[#006A4E] via-[#E11D48] to-amber-500"
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-10">
        {/* Hero Split */}
        <section aria-labelledby="hero-heading" className="space-y-5">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <p className="text-xs font-extrabold text-[#006A4E]">{t.heroKicker}</p>

                  {/* Workspace Language Toggle */}
                  <div
                    role="group"
                    aria-label="Language switch"
                    className="inline-flex items-center rounded-lg bg-emerald-100/80 p-1"
                  >
                    <button
                      type="button"
                      onClick={() => setLang('en')}
                      className={`rounded-md px-3 py-1 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        lang === 'en'
                          ? 'bg-[#006A4E] text-white shadow-xs'
                          : 'text-slate-700 hover:text-[#006A4E]'
                      }`}
                    >
                      {t.langEnglish}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLang('bn')}
                      className={`rounded-md px-3 py-1 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        lang === 'bn'
                          ? 'bg-[#E11D48] text-white shadow-xs'
                          : 'text-slate-700 hover:text-[#E11D48]'
                      }`}
                    >
                      {t.langBengali}
                    </button>
                  </div>
                </div>

                <h1
                  id="hero-heading"
                  className="font-display font-extrabold tracking-tight text-[#003D2D] text-balance leading-[1.12]"
                  style={{ fontSize: 'clamp(1.9rem, 3.2vw, 2.85rem)' }}
                >
                  {t.heroTitle}
                </h1>

                <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600">
                  {t.heroSubtitle}
                </p>
              </div>

              {/* Quick Popular Routes */}
              <div className="space-y-1.5 pt-1">
                <p className="text-xs font-bold text-[#0F766E]">
                  {lang === 'bn' ? 'জনপ্রিয় রুটসমূহ' : 'Popular Routes'}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {POPULAR_ROUTES.map((route) => (
                    <button
                      key={`${route.fromId}-${route.toId}`}
                      type="button"
                      onClick={() => handleSelectPair(route.fromId, route.toId)}
                      className="rounded-lg border border-emerald-200 bg-white px-3.5 py-2 text-xs font-bold text-[#004D38] transition-colors hover:border-[#E11D48] hover:bg-rose-50/60 hover:text-[#BE123C] whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
                    >
                      {lang === 'bn' ? route.bn : route.en}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-56 sm:h-64 lg:h-full min-h-[220px] w-full overflow-hidden rounded-2xl border border-emerald-200 bg-[#004D38] shadow-sm">
                {!heroImgFailed ? (
                  <img
                    src="/src/assets/images/hero_dhaka_metro_1796245997638.jpg"
                    alt="Dhaka Metro Rail elevated train along MRT Line-6 viaduct"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#005840] via-[#006A4E] to-[#0F4C5C] p-6 text-white">
                    <TrainFront className="h-12 w-12 text-amber-300" aria-hidden="true" />
                    <p className="mt-3 font-display text-lg font-bold">Dhaka MRT Line-6</p>
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#003D2D]/90 via-[#003D2D]/25 to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-xs font-bold text-amber-300">
                      {lang === 'bn' ? 'এমআরটি লাইন-৬' : 'MRT Line-6'}
                    </p>
                    <p className="font-display text-base font-extrabold">
                      {lang === 'bn'
                        ? 'উত্তরা উত্তর ↔ মতিঝিল'
                        : 'Uttara North ↔ Motijheel'}
                    </p>
                  </div>
                  <p className="font-mono text-sm font-bold tabular-nums text-emerald-100">
                    {lang === 'bn' ? '১৬ স্টেশন' : '16 Stations'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Vibrant BD KPI Strip */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-emerald-200 bg-white p-3 sm:grid-cols-4 shadow-xs">
            <div className="rounded-xl bg-emerald-50/75 px-3.5 py-2.5">
              <p className="text-xs font-semibold text-[#005840]">{t.kpiTotalStations}</p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-[#006A4E] tabular-nums">
                {toBengaliNumber(16, lang)}
              </p>
            </div>
            <div className="rounded-xl bg-rose-50/75 px-3.5 py-2.5">
              <p className="text-xs font-semibold text-[#9F1239]">{t.kpiFareRange}</p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-[#E11D48] tabular-nums">
                {lang === 'bn' ? '৳২০ – ৳১০০' : '৳20 – ৳100'}
              </p>
            </div>
            <div className="rounded-xl bg-teal-50/75 px-3.5 py-2.5">
              <p className="text-xs font-semibold text-teal-900">{t.kpiCorridorLength}</p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-[#0F766E] tabular-nums">
                {lang === 'bn' ? '১৯.০ কিমি' : '19.0 km'}
              </p>
            </div>
            <div className="rounded-xl bg-amber-50/85 px-3.5 py-2.5">
              <p className="text-xs font-semibold text-amber-900">{t.kpiHeadway}</p>
              <p className="mt-0.5 font-mono text-lg font-extrabold text-amber-800 tabular-nums">
                {lang === 'bn' ? '৮–১০ মিনিট' : '8–10 min'}
              </p>
            </div>
          </div>
        </section>

        {/* Prominent Bangla Notice Banner */}
        <BanglaNoticeBanner
          fareGatePhase={fareGatePhase}
          adCountdownSec={adCountdownSec}
        />

        {/* Interactive Fare & Journey Planner */}
        <FarePlanner
          lang={lang}
          fromId={fromId}
          toId={toId}
          journey={journey}
          fareGatePhase={fareGatePhase}
          adCountdownSec={adCountdownSec}
          adRunCount={adRunCount}
          nearestInfo={nearestInfo}
          gpsStatus={gpsStatus}
          validationError={validationError}
          onChangeFrom={handleChangeFrom}
          onChangeTo={handleChangeTo}
          onSwap={handleSwap}
          onDetectLocation={handleDetectLocation}
          onStartAdStep={handleStartAdStep}
          onRunExtraAd={handleRunExtraAd}
          onRevealFareStep={handleRevealFareStep}
        />

        {/* Sponsored Partner Ad Slot */}
        <SponsoredAdSlot lang={lang} />

        {/* Interactive Route Map */}
        <RouteMap
          lang={lang}
          fromId={fromId}
          toId={toId}
          onSelectFrom={handleChangeFrom}
          onSelectTo={handleChangeTo}
        />

        {/* Complete 16x16 All-Station Fare Matrix */}
        <FareMatrix
          lang={lang}
          selectedFromId={fromId}
          selectedToId={toId}
          isFareUnlocked={fareUnlocked}
          onSelectPair={handleSelectPair}
        />

        {/* Station Directory & Rules */}
        <StationDirectory
          lang={lang}
          onUseAsOrigin={(stationId) => {
            handleChangeFrom(stationId);
            document.getElementById('calculator')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      </main>

      <footer className="mt-16 border-t-4 border-[#E11D48] bg-[#004D38] text-emerald-50">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="space-y-1">
            <p className="font-display text-base font-extrabold text-amber-300">{t.brand}</p>
            <p className="text-xs text-emerald-100/90 max-w-xl">{t.footerNotice}</p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-emerald-100">
            <a href="#calculator" className="hover:text-amber-300 transition-colors">
              {t.navFare}
            </a>
            <a href="#route-map" className="hover:text-amber-300 transition-colors">
              {t.navMap}
            </a>
            <a href="#fare-matrix" className="hover:text-amber-300 transition-colors">
              {t.navMatrix}
            </a>
            <a href="#stations" className="hover:text-amber-300 transition-colors">
              {t.navStations}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
