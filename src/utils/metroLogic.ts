import { MRT_LINE_6_STATIONS, type MetroStation } from '../data/metroData';

export interface JourneyStop {
  station: MetroStation;
  stopNumber: number;
  elapsedMinutes: number;
  cumulativeKm: number;
  role: 'origin' | 'intermediate' | 'destination';
}

export interface FareCalculationResult {
  from: MetroStation;
  to: MetroStation;
  singleJourneyFare: number;
  mrtPassFare: number;
  concessionFare: number;
  distanceKm: number;
  stationCount: number;
  estimatedMinutes: number;
  direction: 'southbound' | 'northbound';
  stops: JourneyStop[];
}

export interface NearestStationResult {
  station: MetroStation;
  distanceKm: number;
  isWithinDhaka: boolean;
}

export function getStationById(id: string): MetroStation | undefined {
  return MRT_LINE_6_STATIONS.find((s) => s.id === id);
}

/**
 * Official DMTCL MRT Line-6 fare rule:
 * ৳5 per km rounded up to the nearest ৳10 slab, minimum ৳20, maximum ৳100.
 */
export function calculateSingleJourneyFare(fromId: string, toId: string): number {
  if (fromId === toId) return 0;
  const from = getStationById(fromId);
  const to = getStationById(toId);
  if (!from || !to) {
    throw new Error(`Unknown station id: ${fromId} or ${toId}`);
  }
  const distanceKm = Math.abs(to.distanceKm - from.distanceKm);
  const rawFare = distanceKm * 5;
  const slabbed = Math.ceil(rawFare / 10) * 10;
  return Math.min(100, Math.max(20, slabbed));
}

export function calculateMrtPassFare(singleJourneyFare: number): number {
  if (singleJourneyFare <= 0) return 0;
  return Number((singleJourneyFare * 0.9).toFixed(0));
}

export function calculateConcessionFare(singleJourneyFare: number): number {
  if (singleJourneyFare <= 0) return 0;
  return Number((singleJourneyFare * 0.75).toFixed(2));
}

export function calculateJourney(fromId: string, toId: string): FareCalculationResult | null {
  const from = getStationById(fromId);
  const to = getStationById(toId);
  if (!from || !to || from.id === to.id) {
    return null;
  }

  const direction: 'southbound' | 'northbound' =
    to.order > from.order ? 'southbound' : 'northbound';
  const step = direction === 'southbound' ? 1 : -1;
  const stationCount = Math.abs(to.order - from.order);
  const distanceKm = Number(Math.abs(to.distanceKm - from.distanceKm).toFixed(1));
  const singleJourneyFare = calculateSingleJourneyFare(fromId, toId);
  const mrtPassFare = calculateMrtPassFare(singleJourneyFare);
  const concessionFare = calculateConcessionFare(singleJourneyFare);

  // Real MRT-6 end-to-end (19.0 km, 15 hops) takes ~34 minutes (~1.75 min per km + 0.5 min dwell)
  const stops: JourneyStop[] = [];
  for (let i = 0; i <= stationCount; i++) {
    const idx = from.order + i * step;
    const station = MRT_LINE_6_STATIONS[idx];
    const legKm = Number(Math.abs(station.distanceKm - from.distanceKm).toFixed(1));
    const elapsedMinutes = i === 0 ? 0 : Math.max(2, Math.round(legKm * 1.5 + i * 0.4));
    stops.push({
      station,
      stopNumber: i + 1,
      elapsedMinutes,
      cumulativeKm: legKm,
      role: i === 0 ? 'origin' : i === stationCount ? 'destination' : 'intermediate',
    });
  }

  const estimatedMinutes = stops[stops.length - 1]?.elapsedMinutes ?? 0;

  return {
    from,
    to,
    singleJourneyFare,
    mrtPassFare,
    concessionFare,
    distanceKm,
    stationCount,
    estimatedMinutes,
    direction,
    stops,
  };
}

/**
 * Haversine great-circle distance in kilometers between two GPS points.
 */
export function haversineDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function findNearestStation(lat: number, lng: number): NearestStationResult {
  let closest = MRT_LINE_6_STATIONS[0];
  let minDistance = Number.POSITIVE_INFINITY;

  for (const station of MRT_LINE_6_STATIONS) {
    const dist = haversineDistanceKm(lat, lng, station.lat, station.lng);
    if (dist < minDistance) {
      minDistance = dist;
      closest = station;
    }
  }

  const roundedDist = Number(minDistance.toFixed(2));
  return {
    station: closest,
    distanceKm: roundedDist,
    isWithinDhaka: roundedDist <= 35,
  };
}

export function formatTaka(amount: number, lang: 'en' | 'bn'): string {
  const formatted = Number.isInteger(amount) ? String(amount) : amount.toFixed(2);
  if (lang === 'bn') {
    const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const converted = formatted.replace(/\d/g, (d) => bnDigits[Number(d)]);
    return `৳${converted}`;
  }
  return `৳${formatted}`;
}

export function toBengaliNumber(value: number | string, lang: 'en' | 'bn'): string {
  const str = String(value);
  if (lang !== 'bn') return str;
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return str.replace(/\d/g, (d) => bnDigits[Number(d)]);
}
