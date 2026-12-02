import { ExternalLink } from 'lucide-react';
import { COPY, type Language } from '../data/i18n';
import { getAdLinkAttributes, recordAdClick } from '../utils/adConfig';

interface SponsoredAdSlotProps {
  lang: Language;
  variant?: 'compact' | 'wide';
}

export function SponsoredAdSlot({ lang, variant = 'wide' }: SponsoredAdSlotProps) {
  const t = COPY[lang];
  const adAttrs = getAdLinkAttributes();

  return (
    <aside
      aria-label={t.sponsoredLabel}
      className={`rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-rose-50 ${
        variant === 'compact' ? 'p-4' : 'p-5 sm:p-6'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-amber-800">{t.sponsoredLabel}</p>
          <h3 className="font-display text-base font-bold text-slate-900">
            {t.sponsoredTitle}
          </h3>
          <p className="text-sm text-slate-600 max-w-2xl">{t.sponsoredDesc}</p>
        </div>

        <a
          {...adAttrs}
          onClick={() => recordAdClick('sponsored_banner')}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E11D48] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BE123C] whitespace-nowrap shrink-0 min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
        >
          <span>{t.sponsoredAction}</span>
          <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
      </div>
    </aside>
  );
}
