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
