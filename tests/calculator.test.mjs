// Gold price calculator maths (src/lib/calculator.js). Run: npm test (node --test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate, ratesFromPayload, parseRates, round2 } from '../src/lib/calculator.js';
import { formatAmount } from '../src/lib/prices.js';

// Shape of the live Worker payload; values deliberately not on 2 decimals.
const payload = {
  spot_usd_oz: 4123.456,
  rates: {
    '24K': { gram_buy: 499.98765, gram_sell: 495.01234 },
    '22K': { gram_buy: 458.32198, gram_sell: 453.76443 },
    '21K': { gram_buy: 437.48919, gram_sell: 433.13580 },
    '18K': { gram_buy: 374.99074, gram_sell: 371.25926 },
  },
};
const rates = ratesFromPayload(payload);
const cents = (n) => Math.round(n * 100);

test('rate = the DISPLAYED per-karat gram price (2 dp), not 24K x karat/24', () => {
  assert.deepEqual(rates['21'], { buy: 437.49, sell: 433.14 });
  assert.equal(rates['24'].buy, 499.99);
  // 24K x 21/24 unrounded would be 437.4892..., i.e. a different gram rate.
  const r = calculate({ rates, karat: '21', weight: 10, makingPerGram: 0 });
  assert.equal(r.rate, 437.49);
  assert.equal(r.gold, 4374.9);
  assert.notEqual(r.gold, round2(payload.rates['24K'].gram_buy * 21 / 24 * 10));
});

test('rate is the table cell text: formatAmount(rate) equals the rounded displayed price', () => {
  for (const k of ['24', '22', '21', '18']) {
    assert.equal(formatAmount(rates[k].buy), formatAmount(payload.rates[`${k}K`].gram_buy));
    assert.equal(formatAmount(rates[k].sell), formatAmount(payload.rates[`${k}K`].gram_sell));
  }
});

test('buy: components rounded to 2 dp and they add up to the total exactly', () => {
  for (const [karat, weight, making] of [['21', 10, 25], ['24', 3.7, 17.5], ['18', 0.3, 33], ['22', 123.45, 41.2]]) {
    const r = calculate({ rates, karat, weight, makingPerGram: making });
    for (const v of [r.gold, r.making, r.vat, r.total]) assert.equal(v, round2(v));
    assert.equal(cents(r.gold) + cents(r.making) + cents(r.vat), cents(r.total), `${karat}k ${weight} g`);
    assert.equal(r.vat, round2((r.gold + r.making) * 0.15)); // VAT on the full invoice
  }
});

test('buy: worked example 21K, 10 g, 25 SAR/g making', () => {
  const r = calculate({ rates, karat: '21', weight: 10, makingPerGram: 25 });
  assert.deepEqual(
    { gold: r.gold, making: r.making, vat: r.vat, total: r.total },
    { gold: 4374.9, making: 250, vat: 693.74, total: 5318.64 },
  );
  assert.equal(formatAmount(r.total), '5,318.64');
});

test('sell: gram sell price x weight only, no making charge, no VAT', () => {
  const r = calculate({ rates, karat: '21', weight: 10, makingPerGram: 25, mode: 'sell' });
  assert.equal(r.rate, 433.14);
  assert.equal(r.gold, 4331.4);
  assert.equal(r.making, 0);
  assert.equal(r.vat, 0);
  assert.equal(r.total, r.gold);
});

test('no rate -> null (never a made-up number); bad inputs count as 0', () => {
  assert.equal(calculate({ rates: null, karat: '21', weight: 10 }), null);
  assert.equal(ratesFromPayload({ rates: { '24K': { gram_buy: 1 } } }), null);
  const r = calculate({ rates, karat: '21', weight: NaN, makingPerGram: -5 });
  assert.equal(r.total, 0);
});

test('data-gold-rates attribute round-trips and rejects junk', () => {
  assert.deepEqual(parseRates(JSON.stringify(rates)), rates);
  assert.equal(parseRates(''), null);
  assert.equal(parseRates('{"21":{"buy":1}}'), null);
  assert.equal(parseRates('not json'), null);
});
