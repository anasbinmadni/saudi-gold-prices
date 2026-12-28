// Zakat-on-gold maths. Single implementation shared by the calculator (browser bundle),
// the page text (build time) and the boundary test (tests/zakat.test.mjs).
// Basis constants live in siteFacts.js (NISAB_PURE_G, ZAKAT_RATE).
import { NISAB_PURE_G, ZAKAT_RATE } from './siteFacts.js';

export { NISAB_PURE_G, ZAKAT_RATE };

/** Karats the calculator accepts, highest first. */
export const ZAKAT_KARATS = [24, 22, 21, 18];

/** Purity of a karat as a fraction: karat / 24 (21k = 0.875). Same method as the price table. */
export const purity = (karat) => karat / 24;

// Comparisons allow for binary floating point (97.15 x 0.875 must count as >= 85).
const EPS = 1e-9;

/**
 * Smallest weight of `karat` gold (grams, 2 decimals) that reaches the nisab on its own.
 * Rounded UP so the published figure really reaches it: 21k -> 97.15 g
 * (85 / 0.875 = 97.142857…; 97.14 g x 0.875 = 84.9975 g pure, which is short).
 */
export function nisabGramsFor(karat) {
  return Math.ceil((NISAB_PURE_G / purity(karat)) * 100 - EPS) / 100;
}

/** "97.15" — display form of nisabGramsFor (Latin digits, 2 decimals). */
export function nisabGramsText(karat) {
  return nisabGramsFor(karat).toFixed(2);
}

/** Pure-gold (24k-equivalent) grams of a { 24: g, 22: g, 21: g, 18: g } weight map. */
export function pureGrams(weights) {
  return ZAKAT_KARATS.reduce((sum, k) => {
    const w = Number(weights?.[k]);
    return sum + (Number.isFinite(w) && w > 0 ? w * purity(k) : 0);
  }, 0);
}

/**
 * Full assessment. rate24 = SAR per gram of 24k (pure) gold.
 * reached: pure grams >= NISAB_PURE_G. due = 2.5% of value only when reached.
 */
export function assessZakat(weights, rate24) {
  const pure = pureGrams(weights);
  const reached = pure > 0 && pure >= NISAB_PURE_G - EPS;
  const value = Number.isFinite(rate24) && rate24 > 0 ? pure * rate24 : null;
  const due = reached && value !== null ? value * ZAKAT_RATE : 0;
  return { pure, reached, value, due };
}
