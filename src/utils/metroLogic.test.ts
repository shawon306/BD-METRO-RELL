import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateSingleJourneyFare,
  calculateMrtPassFare,
  calculateJourney,
  findNearestStation,
  formatTaka,
} from './metroLogic';
import { MRT_LINE_6_STATIONS } from '../data/metroData';

test('dataset contains all 16 operational MRT Line-6 stations in sequence', () => {
  assert.equal(MRT_LINE_6_STATIONS.length, 16);
  assert.equal(MRT_LINE_6_STATIONS[0].id, 'uttara-north');
  assert.equal(MRT_LINE_6_STATIONS[15].id, 'motijheel');
});

test('official DMTCL fare pairs match published ticket prices', () => {
  assert.equal(calculateSingleJourneyFare('uttara-north', 'uttara-north'), 0);
  assert.equal(calculateSingleJourneyFare('uttara-north', 'uttara-center'), 20);
  assert.equal(calculateSingleJourneyFare('uttara-north', 'uttara-south'), 20);
  assert.equal(calculateSingleJourneyFare('uttara-north', 'pallabi'), 30);
  assert.equal(calculateSingleJourneyFare('uttara-north', 'mirpur-10'), 40);
  assert.equal(calculateSingleJourneyFare('uttara-north', 'agargaon'), 60);
  assert.equal(calculateSingleJourneyFare('uttara-north', 'farmgate'), 70);
  assert.equal(calculateSingleJourneyFare('uttara-north', 'shahbagh'), 80);
  assert.equal(calculateSingleJourneyFare('uttara-north', 'dhaka-university'), 90);
  assert.equal(calculateSingleJourneyFare('uttara-north', 'motijheel'), 100);

  // Cross-corridor spot checks
  assert.equal(calculateSingleJourneyFare('agargaon', 'shahbagh'), 30);
  assert.equal(calculateSingleJourneyFare('agargaon', 'motijheel'), 50);
  assert.equal(calculateSingleJourneyFare('pallabi', 'farmgate'), 50);
  assert.equal(calculateSingleJourneyFare('farmgate', 'motijheel'), 30);
  assert.equal(calculateSingleJourneyFare('shahbagh', 'motijheel'), 20);
  assert.equal(calculateSingleJourneyFare('kazipara', 'bijoy-sarani'), 20);
});

test('fares are symmetric in both northbound and southbound directions', () => {
  for (const a of MRT_LINE_6_STATIONS) {
    for (const b of MRT_LINE_6_STATIONS) {
      assert.equal(
        calculateSingleJourneyFare(a.id, b.id),
        calculateSingleJourneyFare(b.id, a.id)
      );
    }
  }
});

test('MRT Pass applies 10% discount correctly', () => {
  assert.equal(calculateMrtPassFare(100), 90);
  assert.equal(calculateMrtPassFare(70), 63);
  assert.equal(calculateMrtPassFare(20), 18);
});

test('calculateJourney builds ordered stops and direction accurately', () => {
  const south = calculateJourney('agargaon', 'shahbagh');
  assert.ok(south);
  assert.equal(south.direction, 'southbound');
  assert.equal(south.stationCount, 4);
  assert.deepEqual(
    south.stops.map((s) => s.station.id),
    ['agargaon', 'bijoy-sarani', 'farmgate', 'karwan-bazar', 'shahbagh']
  );

  const north = calculateJourney('motijheel', 'dhaka-university');
  assert.ok(north);
  assert.equal(north.direction, 'northbound');
  assert.equal(north.stationCount, 2);
  assert.deepEqual(
    north.stops.map((s) => s.station.id),
    ['motijheel', 'bangladesh-secretariat', 'dhaka-university']
  );

  assert.equal(calculateJourney('farmgate', 'farmgate'), null);
});

test('findNearestStation detects closest MRT Line-6 station via coordinates', () => {
  const nearFarmgate = findNearestStation(23.7579, 90.3901);
  assert.equal(nearFarmgate.station.id, 'farmgate');
  assert.equal(nearFarmgate.isWithinDhaka, true);

  const nearMirpur10 = findNearestStation(23.8071, 90.3688);
  assert.equal(nearMirpur10.station.id, 'mirpur-10');
  assert.equal(nearMirpur10.isWithinDhaka, true);

  const farAway = findNearestStation(51.5072, -0.1276);
  assert.equal(farAway.isWithinDhaka, false);
});

test('formatTaka formats English and Bengali currency cleanly', () => {
  assert.equal(formatTaka(70, 'en'), '৳70');
  assert.equal(formatTaka(70, 'bn'), '৳৭০');
});
