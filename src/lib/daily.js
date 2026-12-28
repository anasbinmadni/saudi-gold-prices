// Daily price record for the homepage "today vs yesterday" block.
//
// Route (all in this repo, no Worker change): the Pages middleware already fetches the
// Worker on every price-page request. When a KV namespace is bound to the Pages project
// as GOLD_HISTORY, it also stores the latest observed values under the Riyadh date:
//   key   day:YYYY-MM-DD   (Asia/Riyadh calendar date)
//   value { date, observedAt (ISO), values: { '21K.gram_buy': n, ... } }
// Overwritten at most once per 15-minute slot, so the record left at the end of a day
// is that day's last observed price (its observedAt is shown on the page).
// "Yesterday" = the record for the previous Riyadh date. If it does not exist (KV not
// bound, first day after setup, no traffic yesterday) the page says so; nothing is
// estimated or back-filled.
//
// Plain JS, no Node APIs: imported by functions/ (edge) and src/scripts (browser).
import {
  CHANGE_KEYS, readPrice, riyadhDateKey, previousDateKey, computeChange, formatChange,
  formatAmount, formatRiyadhDay, formatRiyadhTime,
} from './prices.js';

export const DAILY_BINDING = 'GOLD_HISTORY';
export const DAILY_ENDPOINT = '/api/gold-daily';
const SLOT_MS = 15 * 60 * 1000;

export const dayKey = (date) => `day:${date}`;

/** The values we keep per day, or null if the payload lacks any of them. */
export function valuesFromPayload(data) {
  const values = {};
  for (const k of CHANGE_KEYS) {
    const n = readPrice(data, k);
    if (n === null) return null;
    values[k] = n;
  }
  return values;
}

/** Shape check for a stored record (KV content is treated as untrusted input). */
export function isValidRecord(rec) {
  return !!rec && typeof rec.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rec.date)
    && !Number.isNaN(Date.parse(rec.observedAt))
    && !!rec.values && CHANGE_KEYS.every((k) => Number.isFinite(rec.values[k]) && rec.values[k] > 0);
}

/** Store today's values (at most one write per 15-minute slot). Never throws. */
export async function recordDay(kv, data, now = new Date()) {
  try {
    const values = valuesFromPayload(data);
    if (!kv || !values) return;
    const date = riyadhDateKey(now);
    const key = dayKey(date);
    const existing = await kv.get(key, { type: 'json', cacheTtl: 60 });
    if (isValidRecord(existing)) {
      const slot = (t) => Math.floor(t / SLOT_MS);
      if (slot(Date.parse(existing.observedAt)) === slot(now.getTime())) return;
    }
    await kv.put(key, JSON.stringify({ date, observedAt: now.toISOString(), values }));
  } catch (err) {
    console.error('gold daily: record skipped', err);
  }
}

/** Yesterday's record (previous Riyadh date), or null. Never throws. */
export async function readYesterday(kv, now = new Date()) {
  try {
    if (!kv) return null;
    const date = previousDateKey(riyadhDateKey(now));
    const rec = await kv.get(dayKey(date), { type: 'json', cacheTtl: 600 });
    return isValidRecord(rec) && rec.date === date ? rec : null;
  } catch (err) {
    console.error('gold daily: read failed', err);
    return null;
  }
}

/**
 * Everything the change block shows, as text. Shared by the edge rewriter and the
 * browser so both render identical wording. Returns null if a comparison is impossible.
 */
export function changeView(data, yesterday) {
  if (!isValidRecord(yesterday)) return null;
  const rows = {};
  for (const k of CHANGE_KEYS) {
    const c = computeChange(readPrice(data, k), yesterday.values[k]);
    if (!c) return null;
    const f = formatChange(c);
    rows[k] = { dir: c.dir, yday: formatAmount(yesterday.values[k]), abs: f.abs, pct: f.pct };
  }
  const observed = new Date(yesterday.observedAt);
  return {
    rows,
    ydate: yesterday.date,
    ydateText: formatRiyadhDay(new Date(`${yesterday.date}T12:00:00+03:00`)),
    yclock: formatRiyadhTime(observed),
  };
}
