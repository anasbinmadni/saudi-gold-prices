// One pricing basis: every ounce / tola / pound / bar / USD figure is derived from the
// displayed gram buy/sell price, never from the Worker's midpoint units.* / .usd values.
// Run: npm test (node --test).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { UNIT_KEYS, usdBuy, priceText, CHANGE_KEYS, OPTIONAL_CHANGE_KEYS } from '../src/lib/prices.js';
import { changeView, isValidRecord, valuesFromPayload } from '../src/lib/daily.js';

const raw24 = 500, raw21 = raw24 * 21 / 24;
const midpointOunce = raw24 * 31.1035;
// Same structure as the live Worker: gram_buy = raw x 1.005, gram_sell = raw x 0.995,
// units.* and .usd on the midpoint.
const payload = {
  spot_usd_oz: midpointOunce / 3.75,
  rates: {
    '24K': { gram_buy: raw24 * 1.005, gram_sell: raw24 * 0.995, usd: raw24 / 3.75 },
    '22K': { gram_buy: raw24 * 22 / 24 * 1.005, gram_sell: raw24 * 22 / 24 * 0.995 },
    '21K': { gram_buy: raw21 * 1.005, gram_sell: raw21 * 0.995, usd: raw21 / 3.75 },
    '18K': { gram_buy: raw24 * 0.75 * 1.005, gram_sell: raw24 * 0.75 * 0.995 },
  },
  units: { ounce_sar: midpointOunce, tola_sar: raw24 * 11.6638, pound_21k_sar: raw21 * 8, kilo_sar: raw24 * 1000 },
};
const cell = ([k, m]) => priceText(payload, k, m);
const money = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

test('ounce / tola / pound buy and sell derive from the gram buy / sell price', () => {
  assert.deepEqual(UNIT_KEYS.ounceBuy, ['24K.gram_buy', 31.1035]);
  assert.deepEqual(UNIT_KEYS.ounceSell, ['24K.gram_sell', 31.1035]);
  assert.deepEqual(UNIT_KEYS.tolaBuy, ['24K.gram_buy', 11.6638]);
  assert.deepEqual(UNIT_KEYS.tolaSell, ['24K.gram_sell', 11.6638]);
  assert.deepEqual(UNIT_KEYS.poundBuy, ['21K.gram_buy', 8]);
  assert.deepEqual(UNIT_KEYS.poundSell, ['21K.gram_sell', 8]);
  assert.equal(cell(UNIT_KEYS.ounceBuy), money(raw24 * 1.005 * 31.1035));
  assert.equal(cell(UNIT_KEYS.ounceSell), money(raw24 * 0.995 * 31.1035));
  assert.equal(cell(UNIT_KEYS.tolaBuy), money(raw24 * 1.005 * 11.6638));
  assert.equal(cell(UNIT_KEYS.poundBuy), money(raw21 * 1.005 * 8));
  assert.equal(cell(UNIT_KEYS.poundSell), money(raw21 * 0.995 * 8));
});

test('buy-basis ounce is +0.5% over the midpoint value the Worker returns', () => {
  const buy = payload.rates['24K'].gram_buy * 31.1035;
  assert.ok(Math.abs(buy / payload.units.ounce_sar - 1.005) < 1e-12);
  assert.notEqual(cell(UNIT_KEYS.ounceBuy), priceText(payload, 'units.ounce_sar'));
});

test('USD column = gram BUY price / 3.75 (14K and ounce from the 24K gram buy)', () => {
  assert.equal(cell(usdBuy('21K')), money(raw21 * 1.005 / 3.75));
  assert.equal(cell(usdBuy('24K', 14 / 24)), money(raw24 * 1.005 * 14 / 24 / 3.75));
  assert.equal(cell(usdBuy('24K', 31.1035)), money(raw24 * 1.005 * 31.1035 / 3.75));
  assert.notEqual(cell(usdBuy('21K')), priceText(payload, '21K.usd')); // not the midpoint
});

test('data-m round-trip: the multiplier survives String() -> parseFloat() (edge + browser path)', () => {
  for (const [k, m] of [...Object.values(UNIT_KEYS), usdBuy('24K'), usdBuy('24K', 14 / 24), usdBuy('24K', 11.6638)]) {
    assert.equal(priceText(payload, k, parseFloat(String(m))), priceText(payload, k, m));
  }
});

test('change block ounce = 24K gram buy x 31.1035 on BOTH days; old KV records still validate', () => {
  const oldRecord = {
    date: '2026-12-28', observedAt: '2026-12-28T20:55:00.000Z',
    // stored before 2026-12-29: also carries the midpoint ounce
    values: { '21K.gram_buy': raw21 * 1.005, '24K.gram_buy': raw24 * 1.005, 'units.ounce_sar': midpointOunce, spot_usd_oz: 4144.67 },
  };
  assert.equal(isValidRecord(oldRecord), true);
  assert.ok(!CHANGE_KEYS.some((k) => k.startsWith('units.')));
  // Required keys + the optional 22K / 18K hero-delta keys (present in this payload).
  assert.deepEqual(Object.keys(valuesFromPayload(payload)).sort(), [...CHANGE_KEYS, ...OPTIONAL_CHANGE_KEYS].sort());

  // Same prices today as yesterday -> ounce change is exactly flat (no basis jump of +0.5%).
  const v = changeView(payload, oldRecord, 'en');
  assert.equal(v.rows.ounce_buy.dir, 'flat');
  assert.equal(v.rows.ounce_buy.yday, money(raw24 * 1.005 * 31.1035));
  assert.equal(v.rows['21K.gram_buy'].dir, 'flat');
  assert.match(v.ydateText, /December 28, 2026/);
});

// Source scan: no page/component/function reads the Worker's midpoint values.
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
function* files(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(astro|js|mjs|ts)$/.test(name)) yield p;
  }
}
const isComment = (line) => /^\s*(\/\/|\*|\/\*)/.test(line);

test('src/ and functions/ never use units.ounce_sar / tola_sar / pound_21k_sar / kilo_sar or per-karat .usd', () => {
  const bad = [];
  for (const dir of ['src', 'functions']) {
    for (const f of files(join(root, dir))) {
      readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
        if (isComment(line)) return;
        if (/units\.(ounce_sar|tola_sar|pound_21k_sar|kilo_sar)|K\.usd\b|\}\.usd\b/.test(line)) bad.push(`${f}:${i + 1}`);
      });
    }
  }
  assert.deepEqual(bad, []);
});

test('spot_usd_oz is shown only where labelled as the raw spot price', () => {
  const bad = [];
  for (const f of files(join(root, 'src'))) {
    if (!f.endsWith('.astro')) continue;
    readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
      if (line.includes('k="spot_usd_oz"') && !/spot|الفوري/.test(line)) bad.push(`${f}:${i + 1}`);
    });
  }
  assert.deepEqual(bad, []);
});
