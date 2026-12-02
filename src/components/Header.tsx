import { LocateFixed } from 'lucide-react';
import { COPY, type Language } from '../data/i18n';

interface HeaderProps {
  lang: Language;
  isLocating: boolean;
  onDetectLocation: () => void;
}

export function Header({ lang, isLocating, onDetectLocation }: HeaderProps) {
  const t = COPY[lang];

  return (
    <header className="sticky top-0 z-40 border-b border-emerald-950/20 bg-[#006A4E] text-white shadow-xs">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        <a
          href="#top"
          className="font-display text-xl font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
        >
          {t.brand}
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-emerald-50"
        >
          <a
            href="#calculator"
            className="whitespace-nowrap shrink-0 py-1 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
          >
            {t.navFare}
          </a>
          <a
            href="#route-map"
            className="whitespace-nowrap shrink-0 py-1 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
          >
            {t.navMap}
          </a>
          <a
            href="#fare-matrix"
            className="whitespace-nowrap shrink-0 py-1 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
          >
            {t.navMatrix}
          </a>
          <a
            href="#stations"
            className="whitespace-nowrap shrink-0 py-1 hover:text-amber-300 hover:underline underline-offset-4 transition-colors"
          >
            {t.navStations}
          </a>
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onDetectLocation}
            disabled={isLocating}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E11D48] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#BE123C] disabled:opacity-60 whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <LocateFixed className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isLocating ? t.locating : t.headerAction}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
