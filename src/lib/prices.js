// Shared by build-time rendering (Astro frontmatter) and the browser refresher.
// Plain JS on purpose: no Node-only APIs, so it bundles for the client too.

export const GOLD_API_URL = 'https://saudi-gold-api.2019ag138.workers.dev';

/**
 * Read one numeric value from the Worker payload.
 * key forms: '21K.gram_buy' (rates), 'units.ounce_sar' (units), 'spot_usd_oz' (top level).
 * Returns null for anything missing / non-numeric / non-positive (never a made-up number).
 */
export function readPrice(data, key) {
  if (!data || !key) return null;
  const [a, b] = key.split('.');
  let raw;
  if (b === undefined) raw = data[a];
  else if (a === 'units') raw = data.units?.[b];
  else raw = data.rates?.[a]?.[b];
  const n = typeof raw === 'number' ? raw : parseFloat(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function formatAmount(n) {
  return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Formatted value of key × mult, or null if the value is unavailable. */
export function priceText(data, key, mult = 1) {
  const n = readPrice(data, key);
  return n === null ? null : formatAmount(n * mult);
}

/** Minimal shape check so a broken/empty API reply is treated as "no data". */
export function isValidPayload(data) {
  return ['24K', '22K', '21K', '18K'].every(
    (k) => readPrice(data, `${k}.gram_buy`) !== null && readPrice(data, `${k}.gram_sell`) !== null
  ) && readPrice(data, 'spot_usd_oz') !== null;
}

/** Gregorian date + time in Riyadh, Arabic month names, Latin digits (matches the price digits). */
export function formatRiyadh(date) {
  return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn', {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

const RIYADH_LOCALE = 'ar-SA-u-ca-gregory-nu-latn';

/** "الاثنين، 28 ديسمبر 2026" — weekday + Gregorian date in Riyadh. */
export function formatRiyadhDay(date) {
  return new Intl.DateTimeFormat(RIYADH_LOCALE, {
    timeZone: 'Asia/Riyadh', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  }).format(date);
}

/** "4:06 م" — time only, Riyadh. */
export function formatRiyadhTime(date) {
  return new Intl.DateTimeFormat(RIYADH_LOCALE, {
    timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit',
  }).format(date);
}

/** "2026-12-28" — the Riyadh calendar date, used as the daily-history key. */
export function riyadhDateKey(date) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(date);
}

/** The Riyadh date key of the day before `key` ("2026-12-28" -> "2026-12-27"). */
export function previousDateKey(key) {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

// Values kept per day by the daily-history function (functions/lib/daily.js) and
// compared today-vs-yesterday on the homepage. Keys are readPrice() keys.
export const CHANGE_KEYS = ['21K.gram_buy', '24K.gram_buy', 'units.ounce_sar', 'spot_usd_oz'];

/**
 * Change of one value vs a stored previous value. Returns null when either side is
 * missing (the page then shows its "unavailable" state, never a guessed number).
 */
export function computeChange(now, prev) {
  if (!Number.isFinite(now) || !Number.isFinite(prev) || prev <= 0) return null;
  const abs = now - prev;
  const pct = (abs / prev) * 100;
  const dir = Math.abs(abs) < 0.005 ? 'flat' : abs > 0 ? 'up' : 'down';
  return { abs, pct, dir };
}

/** "+3.21 ر.س (+0.84%)" style parts, Latin digits, explicit sign. */
export function formatChange(c) {
  const sign = c.dir === 'up' ? '+' : c.dir === 'down' ? '−' : '';
  return {
    abs: `${sign}${formatAmount(Math.abs(c.abs))}`,
    pct: `${sign}${Math.abs(c.pct).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`,
  };
}
