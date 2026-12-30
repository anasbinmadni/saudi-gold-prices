// Daily history: readYesterday walks back up to LOOKBACK_DAYS days and returns the real
// dated record; changeView only says "yesterday" when the record is from yesterday.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readYesterday, changeView, previousDateKeys, dayKey, LOOKBACK_DAYS, CHANGE_LABELS,
} from '../src/lib/daily.js';

// 2026-12-29 12:00 Riyadh (09:00 UTC)
const NOW = new Date('2026-12-29T09:00:00Z');

const rec = (date) => ({
  date,
  observedAt: `${date}T20:00:00.000Z`,
  values: { '21K.gram_buy': 380, '24K.gram_buy': 434, 'units.ounce_sar': 13500, spot_usd_oz: 3600 },
});
const fakeKv = (records) => ({
  async get(key) { return records[key] ?? null; },
});
const payload = {
  spot_usd_oz: 3610,
  rates: { '21K': { gram_buy: 381 }, '24K': { gram_buy: 435 } },
  units: { ounce_sar: 13540 },
};

test('previousDateKeys: newest first, LOOKBACK_DAYS long', () => {
  const keys = previousDateKeys(NOW);
  assert.equal(keys.length, LOOKBACK_DAYS);
  assert.equal(keys[0], '2026-12-28');
  assert.equal(keys[6], '2026-12-22');
});

test('yesterday record is returned when present', async () => {
  const kv = fakeKv({ [dayKey('2026-12-28')]: rec('2026-12-28'), [dayKey('2026-12-26')]: rec('2026-12-26') });
  const r = await readYesterday(kv, NOW);
  assert.equal(r.date, '2026-12-28');
  const v = changeView(payload, r, 'ar', NOW);
  assert.equal(v.isYesterday, true);
  assert.deepEqual(v.labels, CHANGE_LABELS.yesterday);
});

test('walks back to the newest earlier record when yesterday is missing', async () => {
  const kv = fakeKv({ [dayKey('2026-12-25')]: rec('2026-12-25'), [dayKey('2026-12-23')]: rec('2026-12-23') });
  const r = await readYesterday(kv, NOW);
  assert.equal(r.date, '2026-12-25');
  const v = changeView(payload, r, 'ar', NOW);
  assert.equal(v.isYesterday, false);
  assert.deepEqual(v.labels, CHANGE_LABELS.previous);
  assert.equal(changeView(payload, r, 'en', NOW).labels.card, 'Previous price');
  assert.equal(v.ydate, '2026-12-25');
});

test('nothing within the lookback window -> null', async () => {
  const kv = fakeKv({ [dayKey('2026-12-21')]: rec('2026-12-21') });
  assert.equal(await readYesterday(kv, NOW), null);
  assert.equal(await readYesterday(null, NOW), null);
});

test('a record stored under the wrong key or malformed is skipped', async () => {
  const kv = fakeKv({
    [dayKey('2026-12-28')]: rec('2026-12-20'),
    [dayKey('2026-12-27')]: { date: '2026-12-27', observedAt: 'x', values: {} },
    [dayKey('2026-12-26')]: rec('2026-12-26'),
  });
  assert.equal((await readYesterday(kv, NOW)).date, '2026-12-26');
});

test('22K / 18K hero rows: compared only when the previous record stores them', () => {
  const full = {
    spot_usd_oz: 3610,
    rates: { '21K': { gram_buy: 381 }, '24K': { gram_buy: 435 }, '22K': { gram_buy: 399 }, '18K': { gram_buy: 325 } },
  };
  // Old record (before 2026-12-30): no 22K / 18K -> still valid, required rows only.
  const old = changeView(full, rec('2026-12-28'), 'ar', NOW);
  assert.ok(old.rows['21K.gram_buy'] && old.rows['24K.gram_buy'] && old.rows.ounce_buy);
  assert.equal(old.rows['22K.gram_buy'], undefined, 'never estimated from another karat');
  assert.equal(old.rows['18K.gram_buy'], undefined);
  // New record carries them -> real deltas on the same gram-buy basis.
  const r = rec('2026-12-28');
  r.values['22K.gram_buy'] = 400;
  r.values['18K.gram_buy'] = 325;
  const v = changeView(full, r, 'en', NOW);
  assert.deepEqual(v.rows['22K.gram_buy'], { dir: 'down', yday: '400.00', abs: '−1.00', pct: '−0.25%' });
  assert.equal(v.rows['18K.gram_buy'].dir, 'flat');
  // Payload missing 18K today -> that row only is skipped; the rest still compare.
  const partial = { ...full, rates: { ...full.rates, '18K': {} } };
  const p = changeView(partial, r, 'en', NOW);
  assert.equal(p.rows['18K.gram_buy'], undefined);
  assert.ok(p.rows['22K.gram_buy']);
});

test('recorded values include 22K / 18K when the payload has them, and stay valid without', async () => {
  const { valuesFromPayload, isValidRecord } = await import('../src/lib/daily.js');
  const full = { spot_usd_oz: 3610, rates: { '21K': { gram_buy: 381 }, '24K': { gram_buy: 435 }, '22K': { gram_buy: 399 }, '18K': { gram_buy: 325 } } };
  assert.equal(valuesFromPayload(full)['22K.gram_buy'], 399);
  assert.equal(valuesFromPayload(full)['18K.gram_buy'], 325);
  const noExtra = valuesFromPayload(payload);
  assert.equal('22K.gram_buy' in noExtra, false);
  assert.equal(isValidRecord({ date: '2026-12-28', observedAt: '2026-12-28T20:00:00Z', values: noExtra }), true);
});

test('a failing KV read never throws', async () => {
  const kv = { async get() { throw new Error('kv down'); } };
  assert.equal(await readYesterday(kv, NOW), null);
});
