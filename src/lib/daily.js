// Daily price record for the homepage "today vs yesterday" block.
//
// Route (all in this repo, no Worker change): the Pages middleware already fetches the
// Worker on every price-page request. When a KV namespace is bound to the Pages project
// as GOLD_HISTORY, it also stores the latest observed values under the Riyadh date:
//   key   day:YYYY-MM-DD   (Asia/Riyadh calendar date)
//   value { date, observedAt (ISO), values: { '21K.gram_buy': n, ... } }
// Overwritten at most once per 15-minute slot, so the record left at the end of a day
// is that day's last observed price (its observedAt is shown on the page).
// "Yesterday" = the record for the previous Riyadh date; if that day has no record (no
// traffic, outage) the newest record of the previous LOOKBACK_DAYS days is used and the
// block says "previous price" with that record's real date instead of "yesterday".
// If none exists (KV not bound, first day after setup) the page says so; nothing is
// back-filled. The one derived value: 22K / 18K of a record that predates those keys is
// its stored 24K gram_buy x karat/24 (the site's pricing basis, see PURITY_BASIS).
// Records have no TTL (kept indefinitely).
//
// Plain JS, no Node APIs: imported by functions/ (edge) and src/scripts (browser).
import {
  CHANGE_KEYS, CHANGE_ROWS, OPTIONAL_CHANGE_KEYS, OPTIONAL_CHANGE_ROWS, PURITY_BASIS, readPrice, riyadhDateKey, previousDateKey, computeChange, formatChange,
  formatAmount, formatRiyadhDay, formatRiyadhTime,
} from './prices.js';

export const DAILY_BINDING = 'GOLD_HISTORY';
export const DAILY_ENDPOINT = '/api/gold-daily';
const SLOT_MS = 15 * 60 * 1000;

export const dayKey = (date) => `day:${date}`;
export const intraKey = (date) => `intra:${date}`;

// Round 13: a record observed at/after 23:45 Asia/Riyadh is that day's close
// (the daily-close GitHub Actions cron visits at 23:50 Riyadh so a close is
// recorded even on a no-traffic day). Earlier records are intraday observations;
// the last one left at day end is still that day's final recorded price.
export function isCloseTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const h = Number(parts.find((x) => x.type === 'hour').value);
  const m = Number(parts.find((x) => x.type === 'minute').value);
  return h * 60 + m >= 23 * 60 + 45;
}

/**
 * The values we keep per day, or null if the payload lacks any required one.
 * OPTIONAL_CHANGE_KEYS (22K / 18K hero deltas) are added when the payload has them.
 */
export function valuesFromPayload(data) {
  const values = {};
  for (const k of CHANGE_KEYS) {
    const n = readPrice(data, k);
    if (n === null) return null;
    values[k] = n;
  }
  for (const k of OPTIONAL_CHANGE_KEYS) {
    const n = readPrice(data, k);
    if (n !== null) values[k] = n;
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
    const close = isCloseTime(now);
    await kv.put(key, JSON.stringify({ date, observedAt: now.toISOString(), values, ...(close ? { close: true } : {}) }));
    // Intraday points for the chart's 1D range: one per 15-minute slot, real
    // observed 21K/24K gram buy only, capped well above a day of slots (96).
    try {
      const ikey = intraKey(date);
      const arr = await kv.get(ikey, { type: 'json', cacheTtl: 60 });
      const pts = Array.isArray(arr) ? arr.filter(isValidIntraPoint) : [];
      const slot = Math.floor(now.getTime() / SLOT_MS);
      if (!pts.some((pt) => Math.floor(Date.parse(pt.t) / SLOT_MS) === slot)) {
        pts.push({ t: now.toISOString(), values: { '21K.gram_buy': values['21K.gram_buy'], '24K.gram_buy': values['24K.gram_buy'] } });
        await kv.put(ikey, JSON.stringify(pts.slice(-120)));
      }
    } catch (err) { console.error('gold daily: intraday skipped', err); }
  } catch (err) {
    console.error('gold daily: record skipped', err);
  }
}

// How far back readYesterday looks for the latest previous record (days with no
// traffic leave no record: weekends, outages, the first days after setup).
export const LOOKBACK_DAYS = 7;

/** The Riyadh date keys before `now`, newest first: [yesterday, day before, ...]. */
export function previousDateKeys(now = new Date(), days = LOOKBACK_DAYS) {
  const keys = [];
  let key = riyadhDateKey(now);
  for (let i = 0; i < days; i++) {
    key = previousDateKey(key);
    keys.push(key);
  }
  return keys;
}

/**
 * The latest stored record from a previous Riyadh date: yesterday's if it exists,
 * otherwise the newest one within LOOKBACK_DAYS. Returns the actual dated record
 * (rec.date says which day it is) or null. Never invents or interpolates a value.
 * Records are never expired (no TTL), so older days stay readable. Never throws.
 */
export async function readYesterday(kv, now = new Date()) {
  try {
    if (!kv) return null;
    const dates = previousDateKeys(now);
    const recs = await Promise.all(dates.map((date) =>
      kv.get(dayKey(date), { type: 'json', cacheTtl: 600 }).catch(() => null)));
    for (let i = 0; i < dates.length; i++) {
      if (isValidRecord(recs[i]) && recs[i].date === dates[i]) return recs[i];
    }
    return null;
  } catch (err) {
    console.error('gold daily: read failed', err);
    return null;
  }
}

// Wording for the comparison block: "yesterday" only when the record really is from
// yesterday; otherwise the neutral "previous price" (the note always names its date).
export const CHANGE_LABELS = {
// `vs` = the short label after the 21K hero delta.
  yesterday: { heading: 'سعر الذهب اليوم مقارنة بأمس', card: 'أمس', note: 'سعر أمس', vs: 'عن أمس' },
  previous: { heading: 'سعر الذهب اليوم مقارنة بآخر سعر سابق', card: 'السعر السابق', note: 'السعر السابق', vs: 'عن السعر السابق' },
};
export const CHANGE_LABELS_EN = {
  yesterday: { heading: 'Gold price today vs yesterday', card: 'Yesterday', note: "Yesterday's price", vs: 'vs yesterday' },
  previous: { heading: 'Gold price today vs the previous recorded price', card: 'Previous price', note: 'Previous price', vs: 'vs previous price' },
};
export const changeLabels = (lang = 'ar') => (lang === 'en' ? CHANGE_LABELS_EN : CHANGE_LABELS);

/**
 * Everything the change block shows, as text. Shared by the edge rewriter and the
 * browser so both render identical wording. Returns null if a comparison is impossible.
 */
export function changeView(data, yesterday, lang = 'ar', now = new Date()) {
  if (!isValidRecord(yesterday)) return null;
  const isYesterday = yesterday.date === previousDateKey(riyadhDateKey(now));
  const rows = {};
  for (const [id, [k, m]] of Object.entries(CHANGE_ROWS)) {
    // Same key x multiplier on both days (ounce = 24K gram_buy x 31.1035 today AND
    // yesterday), so old records' midpoint ounce value never enters the delta.
    const cur = readPrice(data, k);
    const prev = yesterday.values[k];
    const c = computeChange(cur === null ? NaN : cur * m, prev * m);
    if (!c) return null;
    const f = formatChange(c);
    rows[id] = { dir: c.dir, yday: formatAmount(prev * m), abs: f.abs, pct: f.pct };
  }
  // 22K / 18K (hero cards): the previous record's stored value when it holds one;
  // otherwise (record predates OPTIONAL_CHANGE_KEYS) that record's stored 24K gram_buy x
  // karat/24 — the site's pricing basis (every Worker karat = 24K x karat/24), not a guess.
  // Only today's payload missing that karat leaves the row out (pill stays hidden).
  for (const [id, [k, m]] of Object.entries(OPTIONAL_CHANGE_ROWS)) {
    const cur = readPrice(data, k);
    let prev = yesterday.values[k];
    if (!Number.isFinite(prev) || prev <= 0) {
      const [bk, bm] = PURITY_BASIS[k] || [];
      const base = bk ? yesterday.values[bk] : NaN;
      prev = Number.isFinite(base) && base > 0 ? base * bm : NaN;
    }
    if (cur === null || !Number.isFinite(prev) || prev <= 0) continue;
    const c = computeChange(cur * m, prev * m);
    if (!c) continue;
    const f = formatChange(c);
    rows[id] = { dir: c.dir, yday: formatAmount(prev * m), abs: f.abs, pct: f.pct };
  }
  const observed = new Date(yesterday.observedAt);
  return {
    rows,
    isYesterday,
    labels: changeLabels(lang)[isYesterday ? 'yesterday' : 'previous'],
    ydate: yesterday.date,
    ydateText: formatRiyadhDay(new Date(`${yesterday.date}T12:00:00+03:00`), lang),
    yclock: formatRiyadhTime(observed, lang),
  };
}

/**
 * Stored daily records for the last `days` Riyadh dates INCLUDING today, ascending
 * by date, for the SAR/g chart. Only real stored records (validated); missing days
 * are simply absent — never invented or interpolated. Never throws.
 */
export async function readHistory(kv, days = 90, now = new Date()) {
  try {
    if (!kv) return [];
    const dates = [riyadhDateKey(now), ...previousDateKeys(now, Math.max(0, days - 1))];
    const recs = await Promise.all(dates.map((date) =>
      kv.get(dayKey(date), { type: 'json', cacheTtl: 600 }).catch(() => null)));
    return recs
      .filter((rec, i) => isValidRecord(rec) && rec.date === dates[i])
      .map((rec) => ({ date: rec.date, observedAt: rec.observedAt, values: rec.values, ...(rec.close === true ? { close: true } : {}) }))
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch (err) {
    console.error('gold daily: history read failed', err);
    return [];
  }
}

/** Shape check for one intraday point (KV content is untrusted). */
export function isValidIntraPoint(pt) {
  return !!pt && !Number.isNaN(Date.parse(pt.t)) && !!pt.values
    && ['21K.gram_buy', '24K.gram_buy'].every((k) => Number.isFinite(pt.values[k]) && pt.values[k] > 0);
}

/**
 * Recorded intraday points for today + yesterday (Riyadh), ascending, for the
 * chart's 1D (last 24 hours) range. Only real recorded points; never throws.
 */
export async function readIntraday(kv, now = new Date()) {
  try {
    if (!kv) return [];
    const dates = [riyadhDateKey(now), previousDateKey(riyadhDateKey(now))];
    const arrs = await Promise.all(dates.map((d) =>
      kv.get(intraKey(d), { type: 'json', cacheTtl: 60 }).catch(() => null)));
    return arrs.flatMap((a) => (Array.isArray(a) ? a.filter(isValidIntraPoint) : []))
      .sort((a, b) => Date.parse(a.t) - Date.parse(b.t));
  } catch (err) {
    console.error('gold daily: intraday read failed', err);
    return [];
  }
}

// Round 14: honest chart-range gating. A range pill is only enabled once enough
// real daily closes are stored to draw it without implying history we do not
// have: 30D needs >= 20 recorded days, 1Y needs >= 180. 1D/7D always enabled.
export const RANGE_MIN_RECORDS = { 1: 0, 7: 0, 30: 20, 365: 180 };
export function rangeEnabled(range, recordedDays) {
  const min = RANGE_MIN_RECORDS[range];
  return min === undefined ? false : recordedDays >= min;
}
/** Longest enabled range (the chart default): 365 > 30 > 7. */
export function defaultRange(recordedDays) {
  if (rangeEnabled(365, recordedDays)) return 365;
  if (rangeEnabled(30, recordedDays)) return 30;
  return 7;
}

const HIST_LABELS = {
  en: { today: 'Today (live)', recorded: 'recorded', close: 'close', high: 'Period high', low: 'Period low', unit: 'SAR/g',
    count: (n) => `${n} of the last 30 days recorded` },
  ar: { today: 'اليوم (مباشر)', recorded: 'سُجّل', close: 'إغلاق', high: 'أعلى سعر في الفترة', low: 'أدنى سعر في الفترة', unit: 'ر.س/جرام',
    count: (n) => `سُجّل ${n} من آخر 30 يوماً` },
};

/**
 * Round 14 SSR view of the verified last-30-days closing table (21K default):
 * stored daily records only + today's live value labelled live (never a close).
 * Shared by the edge middleware (rows injected into the served HTML, so the
 * table exists without JS) and unit tests; the browser re-renders the same
 * markup on karat toggle from /api/gold-daily. Returns null when no rows.
 * All values are validated numbers / ISO dates, safe to inject as text.
 */
export function historyTableView(history, lang = 'ar', now = new Date(), karat = 21, liveValue = null) {
  if (!Array.isArray(history)) return null;
  const L = HIST_LABELS[lang === 'en' ? 'en' : 'ar'];
  const cutoff = now.getTime() - 30 * 86400000;
  const pts = [];
  for (const rec of history) {
    if (!isValidRecord(rec)) continue;
    const t = Date.parse(`${rec.date}T12:00:00+03:00`);
    let v = rec.values[`${karat}K.gram_buy`];
    if (!Number.isFinite(v) || v <= 0) {
      const base = rec.values['24K.gram_buy'];
      v = Number.isFinite(base) && base > 0 ? base * karat / 24 : null;
    }
    if (t >= cutoff && v !== null && Number.isFinite(v) && v > 0) {
      pts.push({ date: rec.date, v, observedAt: rec.observedAt, close: rec.close === true });
    }
  }
  pts.sort((a, b) => a.date.localeCompare(b.date));
  const recorded = pts.length;
  const todayKey = riyadhDateKey(now);
  let rows = pts.filter((p) => p.date !== todayKey);
  if (Number.isFinite(liveValue) && liveValue > 0) rows = [...rows, { date: todayKey, v: liveValue, now: true }];
  else rows = pts;
  if (!rows.length) return null;
  const clock = (iso) => new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Riyadh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(new Date(iso));
  const label = (p) => (p.now ? L.today : p.date);
  const hi = rows.reduce((a, p) => (p.v > a.v ? p : a), rows[0]);
  const lo = rows.reduce((a, p) => (p.v < a.v ? p : a), rows[0]);
  return {
    recorded,
    summary: `${L.high}: ${formatAmount(hi.v)} ${L.unit} (${label(hi)}) · ${L.low}: ${formatAmount(lo.v)} ${L.unit} (${label(lo)}) · ${L.count(recorded)}`,
    rows: rows.slice().reverse().map((p) => ({
      label: label(p),
      sub: p.now ? p.date : `${L.recorded} ${clock(p.observedAt)}${p.close ? ` · ${L.close}` : ''}`,
      value: formatAmount(p.v),
      now: p.now === true,
    })),
  };
}
