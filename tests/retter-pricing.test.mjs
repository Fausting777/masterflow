import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimate, parseAgreedPrice } from '../lib/pricing/retter.ts';

import { postcodeDistricts } from '../lib/pricing/retter-areas.ts';
test('closed, aluminium and call-out zones', () => {
  assert.equal(estimate('shut','southwest','day','','',false).total, 85);
  assert.equal(estimate('shut','brandenburg','day','','',false).total, 100);
  assert.equal(estimate('shut','berlin','day','','',false).total, 115);
  assert.equal(estimate('aluminium','southwest','day','','',false).total, 100);
});

test('locked price includes separate call-out and optional items', () => {
  const minimum = estimate('locked','southwest','day','','',false);
  assert.deepEqual(minimum, { base: 95, travel: 35, surcharge: 0, cylinder: 0, total: 130, isMinimum: true });
  assert.equal(estimate('locked','southwest','day','','0',true).total, 195);
});

test('car year boundary, no duplicate call-out, and night/holiday combined', () => {
  assert.equal(estimate('car','southwest','day','older','',false).total, 140);
  assert.equal(estimate('car','southwest','day','newer','',false).total, 190);
  assert.equal(estimate('car','brandenburg','day','newer','',false).total, 205);
  assert.equal(estimate('car','berlin','holidayNight','newer','',false).total, 330);
  assert.equal(estimate('car','southwest','day','','',false), null);
  assert.equal(estimate('manual','southwest','day','','',false), null);
});

test('agreed price requires a positive decimal up to two cents', () => {
  assert.equal(parseAgreedPrice('190,75'), 190.75);
  for (const raw of ['0', 'NaN', '-10', '1e3', '120.123', '1.000,00', '']) assert.equal(parseAgreedPrice(raw), null);
});

test('website postcode lookup distinguishes uniform and mixed tariffs', () => {
  const cases = [
    ['14163', ['southwest'], [85]],
    ['14532', ['brandenburg'], [100]],
    ['10115', ['berlin'], [115]],
    ['14055', ['southwest', 'berlin'], [85, 115]],
  ];
  for (const [plz, zones, totals] of cases) {
    const coverage = [...new Set(postcodeDistricts(plz).map((entry) => entry.zone))];
    assert.deepEqual(coverage, zones);
    assert.deepEqual(coverage.map((zone) => estimate('shut', zone, 'day', '', '', false).total), totals);
  }
  for (const invalid of ['', '1416', '123456', '00000', 'toString', 'D-14163']) assert.deepEqual(postcodeDistricts(invalid), []);
});
