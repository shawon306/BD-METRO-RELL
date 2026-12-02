export const AD_DIRECT_LINK = 'https://asiafilm.org/4/54f143ce23b6c526f7bc88b3200ffcd3';

export interface AdEngagementEvent {
  source: 'fare_cta' | 'sponsored_banner' | 'matrix_cell';
  timestamp: number;
}

const AD_COUNT_KEY = 'dhaka_metro_ad_clicks';

export function recordAdClick(_source: AdEngagementEvent['source']): number {
  try {
    const prev = Number(window.localStorage.getItem(AD_COUNT_KEY) || '0');
    const next = Number.isFinite(prev) ? prev + 1 : 1;
    window.localStorage.setItem(AD_COUNT_KEY, String(next));
    return next;
  } catch {
    return 1;
  }
}

export function buildAdFrameUrl(runIndex: number): string {
  const separator = AD_DIRECT_LINK.includes('?') ? '&' : '?';
  return `${AD_DIRECT_LINK}${separator}view=${runIndex}`;
}

export function triggerBackgroundAdPing(runIndex: number): void {
  try {
    const url = buildAdFrameUrl(runIndex);
    fetch(url, {
      method: 'GET',
      mode: 'no-cors',
      credentials: 'omit',
      cache: 'no-store',
    }).catch(() => {});
  } catch {
    // Non-blocking background ad ping
  }
}

export function getAdLinkAttributes() {
  return {
    href: AD_DIRECT_LINK,
    target: '_blank' as const,
    rel: 'noopener noreferrer sponsored' as const,
  };
}
