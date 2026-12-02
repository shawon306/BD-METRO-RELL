export type FareGatePhase = 'locked' | 'verifying_ad' | 'ready_for_fare' | 'unlocked';

export const AD_VIEW_DURATION_MS = 10_000;
export const AD_VIEW_DURATION_SEC = AD_VIEW_DURATION_MS / 1000;

export function startAdStep(current: FareGatePhase): FareGatePhase {
  if (current === 'locked' || current === 'unlocked') {
    return 'verifying_ad';
  }
  return current;
}

export function completeAdVerification(current: FareGatePhase): FareGatePhase {
  if (current === 'verifying_ad') {
    return 'ready_for_fare';
  }
  return current;
}

export function revealFareStep(current: FareGatePhase): FareGatePhase {
  if (current === 'ready_for_fare') {
    return 'unlocked';
  }
  return current;
}

export function resetFareGate(): FareGatePhase {
  return 'locked';
}

export function isFareVisible(phase: FareGatePhase): boolean {
  return phase === 'unlocked';
}

export function isPairFareVisible(
  phase: FareGatePhase,
  selectedFromId: string,
  selectedToId: string,
  rowId: string,
  colId: string
): boolean {
  if (phase !== 'unlocked') return false;
  if (!selectedFromId || !selectedToId || selectedFromId === selectedToId) return false;
  return rowId === selectedFromId && colId === selectedToId;
}

export function shouldTriggerAdOnClick(phase: FareGatePhase): boolean {
  return phase === 'locked' || phase === 'unlocked';
}

export function getRemainingSeconds(
  startedAtMs: number,
  nowMs: number,
  durationMs: number = AD_VIEW_DURATION_MS
): number {
  const remainingMs = Math.max(0, startedAtMs + durationMs - nowMs);
  return Math.ceil(remainingMs / 1000);
}

export function isAdTimerComplete(
  startedAtMs: number,
  nowMs: number,
  durationMs: number = AD_VIEW_DURATION_MS
): boolean {
  return nowMs - startedAtMs >= durationMs;
}
