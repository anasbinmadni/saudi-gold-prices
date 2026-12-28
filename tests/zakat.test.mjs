// Zakat nisab boundary test. Run: npm test   (node --test, no dependencies)
// Guards the P0 from the 2026-12-28 audit: the calculator and the page text must use
// one basis, and every published per-karat equivalent must actually reach the nisab.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  NISAB_PURE_G, ZAKAT_RATE, ZAKAT_KARATS, purity, nisabGramsFor, pureGrams, assessZakat,
} from '../src/lib/zakat.js';

test('basis is pure gold, purity = karat/24', () => {
  assert.equal(NISAB_PURE_G, 85);
  assert.equal(ZAKAT_RATE, 0.025);
  assert.equal(purity(24), 1);
  assert.equal(purity(21), 0.875);
  assert.equal(purity(18), 0.75);
  assert.equal(purity(22), 22 / 24);
});

test('published per-karat nisab weights', () => {
  assert.equal(nisabGramsFor(24), 85);
  assert.equal(nisabGramsFor(22), 92.73);
  assert.equal(nisabGramsFor(21), 97.15);
  assert.equal(nisabGramsFor(18), 113.34);
});

test('boundary: each published weight reaches the nisab, 0.01 g less does not', () => {
  for (const k of ZAKAT_KARATS) {
    const at = nisabGramsFor(k);
    assert.equal(assessZakat({ [k]: at }, 400).reached, true, `${k}k at ${at} g`);
    const below = Math.round((at - 0.01) * 100) / 100;
    assert.equal(assessZakat({ [k]: below }, 400).reached, false, `${k}k at ${below} g`);
  }
});

test('the old homepage figure (97.14 g of 21k) is short of the nisab', () => {
  // 97.14 x 0.875 = 84.9975 g pure < 85: why the page now says 97.15 g.
  assert.equal(assessZakat({ 21: 97.14 }, 400).reached, false);
});

test('100 g of 21k = 87.50 g pure (the figure the audit saw) -> reached', () => {
  const r = assessZakat({ 21: 100 }, 400);
  assert.equal(r.pure.toFixed(2), '87.50');
  assert.equal(r.reached, true);
  assert.equal(r.due.toFixed(2), (87.5 * 400 * 0.025).toFixed(2));
});

test('mixed karats add up in pure grams; below nisab -> nothing due', () => {
  assert.equal(pureGrams({ 24: 10, 21: 40, 18: 20 }), 10 + 35 + 15);
  const r = assessZakat({ 24: 10, 21: 40, 18: 20 }, 400);
  assert.equal(r.reached, false);
  assert.equal(r.due, 0);
  assert.equal(r.value, 60 * 400);
});

test('bad input and missing price never produce a number', () => {
  assert.equal(pureGrams({ 21: -5, 24: 'x' }), 0);
  assert.equal(assessZakat({}, 400).reached, false);
  const noRate = assessZakat({ 24: 100 }, 0);
  assert.equal(noRate.value, null);
  assert.equal(noRate.due, 0);
});
