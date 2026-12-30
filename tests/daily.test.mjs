// Daily history: readYesterday walks back up to LOOKBACK_DAYS days and returns the real
// dated record; changeView only says "yesterday" when the record is from yesterday.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readYesterday, readHistory, changeView, previousDateKeys, dayKey, LOOKBACK_DAYS, CHANGE_LABELS,
  rangeEnabled, defaultRange, historyTableView, RANGE_MIN_RECORDS,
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

test('22K / 18K hero rows: stored value preferred, else purity basis 24K x karat/24', () => {
  const full = {
    spot_usd_oz: 3610,
    rates: { '21K': { gram_buy: 381 }, '24K': { gram_buy: 435 }, '22K': { gram_buy: 399 }, '18K': { gram_buy: 325 } },
  };
  // Old record (before 2026-12-30): no 22K / 18K -> still valid, and both rows are
  // derived from its stored 24K gram_buy (434) on the site's purity basis:
  // 22K = 434 x 22/24 = 397.8333..., 18K = 434 x 18/24 = 325.50.
  const old = changeView(full, rec('2026-12-28'), 'ar', NOW);
  assert.ok(old.rows['21K.gram_buy'] && old.rows['24K.gram_buy'] && old.rows.ounce_buy);
  assert.deepEqual(old.rows['22K.gram_buy'], { dir: 'up', yday: '397.83', abs: '+1.17', pct: '+0.29%' });
  assert.deepEqual(old.rows['18K.gram_buy'], { dir: 'down', yday: '325.50', abs: '−0.50', pct: '−0.15%' });
  // Every hero row id has a row whenever a previous record exists -> no empty pill.
  for (const id of ['24K.gram_buy', '22K.gram_buy', '21K.gram_buy', '18K.gram_buy']) assert.ok(old.rows[id], id);
  // A non-positive stored 22K falls back to the purity basis too (KV is untrusted).
  const bad = rec('2026-12-28');
  bad.values['22K.gram_buy'] = 0;
  assert.equal(changeView(full, bad, 'ar', NOW).rows['22K.gram_buy'].yday, '397.83');
  // New record carries them -> the stored values win over the derived basis.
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

test('readHistory: stored records only, ascending, gaps absent (round-11 chart)', async () => {
  const kv = fakeKv({
    [dayKey('2026-12-29')]: rec('2026-12-29'),
    [dayKey('2026-12-27')]: rec('2026-12-27'),
    [dayKey('2026-12-26')]: { date: '2026-12-26', observedAt: 'bad', values: {} },
  });
  const h = await readHistory(kv, 7, NOW);
  assert.deepEqual(h.map((r) => r.date), ['2026-12-27', '2026-12-29']);
  assert.deepEqual(await readHistory(null, 7, NOW), []);
});

test('round-13: close flag at/after 23:45 Riyadh, intraday points recorded + read', async () => {
  const { isCloseTime, recordDay, readIntraday, intraKey } = await import('../src/lib/daily.js');
  assert.equal(isCloseTime(new Date('2026-12-30T20:44:00Z')), false); // 23:44 Riyadh
  assert.equal(isCloseTime(new Date('2026-12-30T20:50:00Z')), true);  // 23:50 Riyadh
  const store = {};
  const kv = {
    async get(key) { return store[key] ?? null; },
    async put(key, val) { store[key] = JSON.parse(val); },
  };
  const full = { spot_usd_oz: 3610, rates: { '21K': { gram_buy: 381 }, '24K': { gram_buy: 435 }, '22K': { gram_buy: 399 }, '18K': { gram_buy: 325 } } };
  await recordDay(kv, full, new Date('2026-12-30T20:50:00Z'));
  assert.equal(store[dayKey('2026-12-30')].close, true, 'nightly record marked close');
  const intra = await readIntraday(kv, new Date('2026-12-30T20:55:00Z'));
  assert.equal(intra.length, 1);
  assert.equal(intra[0].values['21K.gram_buy'], 381);
  // Same 15-minute slot again -> no duplicate day/intraday write.
  await recordDay(kv, full, new Date('2026-12-30T20:52:00Z'));
  assert.equal((await readIntraday(kv, new Date('2026-12-30T20:55:00Z'))).length, 1);
  // Malformed intraday content is filtered, never thrown.
  store[intraKey('2026-12-29')] = [{ t: 'bad', values: {} }, null];
  assert.equal((await readIntraday(kv, new Date('2026-12-30T20:55:00Z'))).length, 1);
  const h = await readHistory(kv, 365, new Date('2026-12-30T20:55:00Z'));
  assert.equal(h[0].close, true, 'close flag passes through history');
});

test('round-14 range gating: 30D at 20 recorded days, 1Y at 180', () => {
  assert.deepEqual(RANGE_MIN_RECORDS, { 1: 0, 7: 0, 30: 20, 365: 180 });
  assert.equal(rangeEnabled(30, 3), false);
  assert.equal(rangeEnabled(30, 19), false);
  assert.equal(rangeEnabled(30, 20), true);
  assert.equal(rangeEnabled(365, 179), false);
  assert.equal(rangeEnabled(365, 180), true);
  assert.equal(rangeEnabled(7, 0), true);
  assert.equal(defaultRange(3), 7);
  assert.equal(defaultRange(20), 30);
  assert.equal(defaultRange(180), 365);
});

test('round-14 historyTableView: stored closes + today live, SSR rows newest first', () => {
  const hist = [
    { date: '2026-12-28', observedAt: '2026-12-28T20:50:00.000Z', close: true, values: { '21K.gram_buy': 375, '24K.gram_buy': 429, spot_usd_oz: 3600 } },
    { date: '2026-12-29', observedAt: '2026-12-29T15:00:00.000Z', values: { '21K.gram_buy': 377, '24K.gram_buy': 431, spot_usd_oz: 3610 } },
    { date: '2026-11-01', observedAt: '2026-11-01T20:50:00.000Z', values: { '21K.gram_buy': 300, '24K.gram_buy': 343, spot_usd_oz: 3300 } },
  ];
  const v = historyTableView(hist, 'en', NOW, 21, 378.5);
  assert.equal(v.recorded, 2, 'only last-30-days stored records count');
  assert.equal(v.rows.length, 2, 'today live row replaces today stored record');
  assert.deepEqual(v.rows[0], { label: 'Today (live)', sub: '2026-12-29', value: '378.50', now: true });
  assert.match(v.rows[1].sub, /recorded 23:50 · close/);
  assert.match(v.summary, /Period high: 378\.50 SAR\/g \(Today \(live\)\)/);
  assert.match(v.summary, /2 of the last 30 days recorded/);
  assert.equal(historyTableView([], 'en', NOW, 21, null), null);
  assert.equal(historyTableView(null, 'en', NOW), null);
});
