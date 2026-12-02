import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AD_VIEW_DURATION_MS,
  completeAdVerification,
  getRemainingSeconds,
  isAdTimerComplete,
  isFareVisible,
  isPairFareVisible,
  resetFareGate,
  revealFareStep,
  shouldTriggerAdOnClick,
  startAdStep,
} from './fareGate';

test('fare is hidden initially and only visible when unlocked', () => {
  assert.equal(isFareVisible('locked'), false);
  assert.equal(isFareVisible('verifying_ad'), false);
  assert.equal(isFareVisible('ready_for_fare'), false);
  assert.equal(isFareVisible('unlocked'), true);
});

test('enforces full 10-second ad view window before allowing fare reveal', () => {
  assert.equal(AD_VIEW_DURATION_MS, 10_000);
  const start = 1_000_000;

  assert.equal(getRemainingSeconds(start, start), 10);
  assert.equal(isAdTimerComplete(start, start), false);

  assert.equal(getRemainingSeconds(start, start + 5_000), 5);
  assert.equal(isAdTimerComplete(start, start + 5_000), false);

  assert.equal(getRemainingSeconds(start, start + 9_500), 1);
  assert.equal(isAdTimerComplete(start, start + 9_500), false);

  assert.equal(getRemainingSeconds(start, start + 10_000), 0);
  assert.equal(isAdTimerComplete(start, start + 10_000), true);
});

test('alternating 2-step cycle: 1st click runs ad, 2nd click shows fare, repeats forever', () => {
  let phase = resetFareGate();
  assert.equal(phase, 'locked');
  assert.equal(shouldTriggerAdOnClick(phase), true);

  // 1st click triggers ad
  phase = startAdStep(phase);
  assert.equal(phase, 'verifying_ad');
  assert.equal(isFareVisible(phase), false);

  // Ad verification completes -> ready for 2nd click
  phase = completeAdVerification(phase);
  assert.equal(phase, 'ready_for_fare');
  assert.equal(shouldTriggerAdOnClick(phase), false);
  assert.equal(isFareVisible(phase), false);

  // 2nd click unlocks fare without ad
  phase = revealFareStep(phase);
  assert.equal(phase, 'unlocked');
  assert.equal(isFareVisible(phase), true);

  // Next cycle from unlocked or station change requires ad again
  assert.equal(shouldTriggerAdOnClick(phase), true);
  phase = startAdStep(phase);
  assert.equal(phase, 'verifying_ad');
  assert.equal(isFareVisible(phase), false);

  // Changing station resets to locked
  phase = resetFareGate();
  assert.equal(phase, 'locked');
  assert.equal(isFareVisible(phase), false);
});

test('reveals fare only for the 1 currently unlocked route pair and locks all other routes', () => {
  const fromId = 'uttara-north';
  const toId = 'motijheel';

  // Locked before ad completes
  assert.equal(isPairFareVisible('locked', fromId, toId, fromId, toId), false);
  assert.equal(isPairFareVisible('verifying_ad', fromId, toId, fromId, toId), false);
  assert.equal(isPairFareVisible('ready_for_fare', fromId, toId, fromId, toId), false);

  // Unlocked: ONLY the exact 1 selected route shows its fare
  assert.equal(isPairFareVisible('unlocked', fromId, toId, fromId, toId), true);
  assert.equal(isPairFareVisible('unlocked', fromId, toId, toId, fromId), false);
  assert.equal(isPairFareVisible('unlocked', fromId, toId, 'mirpur-10', 'farmgate'), false);
  assert.equal(isPairFareVisible('unlocked', fromId, toId, fromId, 'agargaon'), false);
});
