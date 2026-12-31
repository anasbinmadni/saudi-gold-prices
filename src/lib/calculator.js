// Gold price calculator maths. Pure functions, shared by the calculator component
// (browser bundle), the edge middleware (data-gold-rates attribute) and the tests
// (tests/calculator.test.mjs). No DOM, no Node APIs.
//
// Rates are the DISPLAYED per-karat gram prices (Worker gram_buy / gram_sell for that
// karat, rounded to 2 decimals), so the calculator's gram price is the one in the table.
// Every shown component is rounded to 2 decimals and the total is the sum of the rounded
// components, so the numbers on screen always add up.
import { readPrice, UNIT_KEYS, NO_VALUE } from './prices.js';
import { VAT_RATE, VAT_ON_FULL_INVOICE } from './siteFacts.js';

export const CALC_KARATS = ['24', '22', '21', '18', '14'];

// Where each karat's gram buy / sell rate comes from: [payload key, multiplier].
// 24/22/21/18 = the Worker's own per-karat price. 14K is not in the payload, so it is the
// rates-table 14K row (UNIT_KEYS.k14Buy / k14Sell = 24K x 14/24), i.e. the displayed figure.
const RATE_SOURCE = {
  14: { buy: UNIT_KEYS.k14Buy, sell: UNIT_KEYS.k14Sell },
};
const source = (k) => RATE_SOURCE[k] ?? { buy: [`${k}K.gram_buy`, 1], sell: [`${k}K.gram_sell`, 1] };
const readRate = (data, [key, m]) => {
  const n = readPrice(data, key);
  return n === null ? null : n * m;
};

/**
 * Round half away from zero to 2 decimals (money). The 1e-6-cent nudge absorbs binary
 * float error: 4624.9 x 0.15 is stored as 693.7349999… but is 693.735 -> 693.74.
 */
export function round2(n) {
  if (!Number.isFinite(n)) return NaN;
  const r = Math.round(Math.abs(n) * 100 + 1e-6) / 100;
  return n < 0 ? -r : r;
}

/**
 * { '24': { buy, sell }, ... } from a Worker payload, each rounded to 2 decimals,
 * or null if any karat is missing (never a made-up rate).
 */
export function ratesFromPayload(data) {
  const out = {};
  for (const k of CALC_KARATS) {
    const src = source(k);
    const buy = readRate(data, src.buy);
    const sell = readRate(data, src.sell);
    if (buy === null || sell === null) return null;
    out[k] = { buy: round2(buy), sell: round2(sell) };
  }
  return out;
}

/** Parse a data-gold-rates attribute value; null unless every karat has buy + sell > 0. */
export function parseRates(text) {
  try {
    const r = JSON.parse(text || 'null');
    return r && CALC_KARATS.every((k) => r[k]?.buy > 0 && r[k]?.sell > 0) ? r : null;
  } catch {
    return null;
  }
}

/**
 * mode 'buy':  gold = rate_buy x weight, making = making/g x weight,
 *              VAT = 15% of (gold + making) (or of making only if VAT_ON_FULL_INVOICE is false).
 * mode 'sell': gold = rate_sell x weight only; no making, no VAT (shop pays you).
 * Returns null when no rate is available.
 */
export function calculate({
  rates, karat, weight, makingPerGram = 0, mode = 'buy',
  vatRate = VAT_RATE, vatOnFullInvoice = VAT_ON_FULL_INVOICE,
}) {
  const r = rates?.[karat];
  const rate = mode === 'sell' ? r?.sell : r?.buy;
  if (!(rate > 0)) return null;
  const w = Number.isFinite(weight) && weight > 0 ? weight : 0;
  const gold = round2(round2(rate) * w);
  if (mode === 'sell') return { mode, rate: round2(rate), gold, making: 0, vat: 0, total: gold };
  const mk = Number.isFinite(makingPerGram) && makingPerGram > 0 ? makingPerGram : 0;
  const making = round2(mk * w);
  const vat = round2((vatOnFullInvoice ? gold + making : making) * vatRate);
  const total = round2(gold + making + vat);
  return { mode, rate: round2(rate), gold, making, vat, total };
}

/** The calculator form's defaults (GoldCalculator.astro): Buy, 21K, 10 g, 25 SAR/g making. */
export const CALC_DEFAULTS = Object.freeze({ mode: 'buy', karat: '21', weight: 10, makingPerGram: 25 });

/**
 * Formatted no-JS default results { gold, making, tax, total } for CALC_DEFAULTS, keyed
 * like the [data-calc] result cells. Used at build time (GoldCalculator.astro) and by the
 * edge rewrite (functions/_middleware.js); NO_VALUE everywhere when no rate is available.
 */
export function defaultCalcText(rates, format) {
  const r = calculate({ rates, ...CALC_DEFAULTS });
  if (!r) return { gold: NO_VALUE, making: NO_VALUE, tax: NO_VALUE, total: NO_VALUE };
  return { gold: format(r.gold), making: format(r.making), tax: format(r.vat), total: format(r.total) };
}
