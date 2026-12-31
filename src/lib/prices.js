// Shared by build-time rendering (Astro frontmatter) and the browser refresher.
// Plain JS on purpose: no Node-only APIs, so it bundles for the client too.

import { TROY_OUNCE_G, TOLA_G, POUND_21K_G, USD_SAR_PEG } from './siteFacts.js';

export const GOLD_API_URL = 'https://saudi-gold-api.2019ag138.workers.dev';

// Neutral "no value" glyph for a price, date or result cell when nothing could be loaded.
// An en dash (U+2013): the site's content rules ban the em dash in anything visible.
export const NO_VALUE = '\u2013';

// ONE pricing basis. Every ounce / tola / pound / bar / USD figure is a [key, multiplier]
// pair on the displayed gram buy or sell price (data-p + data-m), so the build snapshot,
// the edge rewrite and the browser refresh all compute it the same way. The Worker's
// units.* and per-karat .usd values are midpoint-based (no +/-0.5% margin) and are
// deliberately not used anywhere on the site.
export const SAR_TO_USD = 1 / USD_SAR_PEG;
export const UNIT_KEYS = {
  ounceBuy: ['24K.gram_buy', TROY_OUNCE_G],
  ounceSell: ['24K.gram_sell', TROY_OUNCE_G],
  tolaBuy: ['24K.gram_buy', TOLA_G],
  tolaSell: ['24K.gram_sell', TOLA_G],
  poundBuy: ['21K.gram_buy', POUND_21K_G],
  poundSell: ['21K.gram_sell', POUND_21K_G],
  // 14K is not in the Worker payload. Every karat the Worker returns is 24K x (karat/24),
  // so 14K uses the same purity method on the 24K gram price: 24K x 14/24 (58.3%).
  // ONE definition, used by the rates table row AND the calculator rate (same figure).
  k14Buy: ['24K.gram_buy', 14 / 24],
  k14Sell: ['24K.gram_sell', 14 / 24],
};
/** [key, multiplier] of a buy price in USD: `${karat}.gram_buy` x mult / 3.75. */
export const usdBuy = (karat, mult = 1) => [`${karat}.gram_buy`, mult * SAR_TO_USD];

/**
 * Read one numeric value from the Worker payload.
 * key forms: '21K.gram_buy' (rates), 'spot_usd_oz' (top level). 'units.<name>' is still
 * readable, but no page shows those midpoint values (see UNIT_KEYS).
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

// Riyadh date/time formats per page language. Arabic: Arabic month names with Latin
// digits (matches the price digits). English: en-US ("December 29, 2026, 4:06 PM").
const RIYADH_LOCALE = 'ar-SA-u-ca-gregory-nu-latn';
const LOCALES = { ar: RIYADH_LOCALE, en: 'en-US' };
const localeFor = (lang) => LOCALES[lang] ?? RIYADH_LOCALE;

/** Gregorian date + time in Riyadh. lang: 'ar' (default) | 'en'. */
export function formatRiyadh(date, lang = 'ar') {
  return new Intl.DateTimeFormat(localeFor(lang), {
    timeZone: 'Asia/Riyadh',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/** "الاثنين، 28 ديسمبر 2026" / "Monday, December 28, 2026" — weekday + Gregorian date in Riyadh. */
export function formatRiyadhDay(date, lang = 'ar') {
  return new Intl.DateTimeFormat(localeFor(lang), {
    timeZone: 'Asia/Riyadh', weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  }).format(date);
}

/** "4:06 م" / "4:06 PM" — time only, Riyadh. */
export function formatRiyadhTime(date, lang = 'ar') {
  return new Intl.DateTimeFormat(localeFor(lang), {
    timeZone: 'Asia/Riyadh', hour: 'numeric', minute: '2-digit',
  }).format(date);
}

/** Page language from a URL path: '/en/...' -> 'en', everything else -> 'ar'. */
export function langForPath(pathname) {
  return /^\/en(\/|$)/.test(pathname || '') ? 'en' : 'ar';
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

// Values kept per day by the daily-history record (src/lib/daily.js); readPrice() keys.
// Records stored before 2026-12-29 also carry a midpoint ounce value; it is ignored, and
// those records still validate (they hold every key below).
export const CHANGE_KEYS = ['21K.gram_buy', '24K.gram_buy', 'spot_usd_oz'];
// Rows compared today vs yesterday: row id -> [stored key, multiplier]. The ounce row is
// 24K gram_buy x 31.1035 on BOTH days, so its delta stays on the buy basis.
export const CHANGE_ROWS = {
  '21K.gram_buy': ['21K.gram_buy', 1],
  '24K.gram_buy': ['24K.gram_buy', 1],
  ounce_buy: UNIT_KEYS.ounceBuy,
};
// Extra keys stored per day for the 22K / 18K hero-card deltas (added 2026-12-30).
// OPTIONAL: records written before then do not carry them and still validate (only
// CHANGE_KEYS are required). The stored 22K / 18K value is used when present. When the
// previous record predates these keys, its 22K / 18K price is derived from that record's
// stored 24K gram_buy x karat/24 (PURITY_BASIS below) — the site's own pricing basis:
// every karat the Worker returns is 24K x karat/24 (tests/prices-basis.test.mjs), the
// same method 14K uses (UNIT_KEYS.k14Buy). So no hero delta pill is left empty whenever
// any previous record exists.
export const OPTIONAL_CHANGE_KEYS = ['22K.gram_buy', '18K.gram_buy'];
export const OPTIONAL_CHANGE_ROWS = {
  '22K.gram_buy': ['22K.gram_buy', 1],
  '18K.gram_buy': ['18K.gram_buy', 1],
};
// Previous-day fallback for OPTIONAL_CHANGE_ROWS: stored key -> [24K key, karat/24].
export const PURITY_BASIS = {
  '22K.gram_buy': ['24K.gram_buy', 22 / 24],
  '18K.gram_buy': ['24K.gram_buy', 18 / 24],
};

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
