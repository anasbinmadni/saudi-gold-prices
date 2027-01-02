// Every canonical route of the site + the legacy / guessed aliases of public/_redirects,
// and the edge's redirect decision (functions/_middleware.js). Plain JS, no Node APIs.
//
// Why the middleware knows the _redirects rules: public/_routes.json now sends every path
// (except static assets) through the middleware so mixed-case URLs (/EN/, /About/,
// /en/Gold-Price-In-Riyadh/) can be 301'd to their lowercase canonical — _redirects is
// case-sensitive. Requests served by a Pages Function may not get _redirects applied, so
// the middleware answers those rules itself, from LEGACY_ALIASES below.
// tests/routes.test.mjs proves every public/_redirects line resolves here to the same
// target (exact and upper-cased), so the two lists can never drift apart.
import { CITY_PATHS } from './cities.js';

// Pages with an English and an Arabic version under the same slug (hreflang pairs, both
// directions). City pages + homepages are paired in Layout via CITY_LANGUAGE_VERSIONS.
export const PAIRED_SLUGS = ['about', 'contact', 'privacy-policy', 'disclaimer', 'bullion',
  // Round 14: English karat + used-gold pages paired with their Arabic versions.
  '21-karat', '22-karat', '18-karat', '24-karat', 'used-gold', 'gold-calculator',
  // 2026-12-30: Arabic methodology page added (parity with /en/methodology/).
  'methodology',
  // 2027-01-02: terms of use pair (trust pack: terms + corrections note).
  'terms'];
export const PAGE_LANGUAGE_VERSIONS = Object.fromEntries([
  ...PAIRED_SLUGS.flatMap((s) => {
    const v = { ar: `/${s}/`, en: `/en/${s}/` };
    return [[v.ar, v], [v.en, v]];
  }),
  // Zakat pair with different slugs (round 12): AR /zakat-calculator/ <-> EN /en/zakat/.
  ...(() => { const v = { ar: '/zakat-calculator/', en: '/en/zakat/' }; return [[v.ar, v], [v.en, v]]; })(),
]);

export const AR_PAGES = [
  '/', '/21-karat/', '/22-karat/', '/18-karat/', '/24-karat/', '/bullion/', '/used-gold/', '/zakat-calculator/',
  '/gold-calculator/', '/about/', '/contact/', '/privacy-policy/', '/disclaimer/', '/methodology/', '/terms/',
];
// 14K is English-only (no Arabic counterpart): per-gram URL matching its query.
export const EN_PAGES = ['/en/', ...PAIRED_SLUGS.map((s) => `/en/${s}/`), '/en/zakat/',
  '/en/14k-gold-price-per-gram/'];
/** Every canonical HTML route (lowercase, trailing slash). */
export const KNOWN_ROUTES = new Set([...AR_PAGES, ...EN_PAGES, ...CITY_PATHS]);

// Pages whose HTML the middleware rewrites with live prices (data-p, time, change hooks,
// calculator). Exactly the old _routes.json include list + the new /en/bullion/ price page;
// trust pages, the 404 page and every asset pass through untouched.
export const PRICE_PATHS = new Set([
  '/', '/21-karat/', '/22-karat/', '/18-karat/', '/24-karat/', '/bullion/', '/used-gold/', '/zakat-calculator/',
  '/gold-calculator/', '/en/', '/en/bullion/', '/en/zakat/', '/en/gold-calculator/',
  '/en/21-karat/', '/en/22-karat/', '/en/18-karat/', '/en/24-karat/', '/en/used-gold/',
  '/en/14k-gold-price-per-gram/', ...CITY_PATHS,
]);

// public/_redirects aliases, keyed WITHOUT a trailing slash (both forms redirect the same).
// Target = final canonical (no chains).
const alias = (target, ...keys) => keys.map((k) => [k, target]);
export const LEGACY_ALIASES = new Map([
  ['/sitemap.xml', '/sitemap-index.xml'],
  ...alias('/', '/gold-price', '/gold-rates', '/prices', '/gold-price-today', '/gold-price-in-saudi-arabia',
    '/saudi-gold-price', '/saudi-gold-rates', '/asaar-aldhahab', '/saar-aldhahab-alyawm'),
  ...alias('/en/', '/en/gold-price', '/en/gold-rates', '/en/gold-price-today', '/en/gold-price-in-saudi-arabia',
    '/en/saudi-gold-price'),
  ...alias('/21-karat/', '/21k', '/gold-21', '/21-karat-gold-price'),
  ...alias('/22-karat/', '/22k', '/gold-22'),
  ...alias('/18-karat/', '/18k', '/gold-18'),
  ...alias('/24-karat/', '/24k', '/gold-24'),
  ...alias('/en/21-karat/', '/en/21k'),
  ...alias('/en/22-karat/', '/en/22k'),
  ...alias('/en/18-karat/', '/en/18k'),
  ...alias('/en/24-karat/', '/en/24k'),
  ...alias('/en/used-gold/', '/en/used-gold-price', '/en/scrap-gold'),
  // Calculator + 14K per-gram page (short / guessed forms). The per-gram slug for
  // 18/21/22/24K lands on the round-14 English karat page for that karat.
  ...alias('/en/14k-gold-price-per-gram/', '/14k', '/14-karat', '/en/14k', '/en/14k-gold-price'),
  ...[18, 21, 22, 24].flatMap((k) => alias(`/en/${k}-karat/`, `/en/${k}k-gold-price-per-gram`, `/en/${k}k-gold-price`)),
  ...alias('/gold-calculator/', '/gold-price-calculator'),
  ...alias('/en/gold-calculator/', '/en/gold-price-calculator', '/en/calculator'),
  ...alias('/bullion/', '/gold-bullion', '/gold-bars', '/gold-pound'),
  ...alias('/used-gold/', '/used-gold-price', '/scrap-gold'),
  ...alias('/zakat-calculator/', '/zakat', '/gold-zakat-calculator'),
  ...['', '/en'].flatMap((p) => [
    ...alias(`${p}/gold-price-in-riyadh/`, `${p}/riyadh`),
    ...alias(`${p}/gold-price-in-jeddah/`, `${p}/jeddah`),
    ...alias(`${p}/gold-price-in-dammam/`, `${p}/dammam`),
    ...alias(`${p}/gold-price-in-makkah/`, `${p}/makkah`, `${p}/mecca`, `${p}/gold-price-in-mecca`),
    ...alias(`${p}/gold-price-in-madinah/`, `${p}/madinah`, `${p}/medina`, `${p}/gold-price-in-medina`),
  ]),
]);

/**
 * Where a request path should be 301'd, or null to serve it as is.
 *  - canonical path (lowercase, trailing slash)          -> null (never a loop)
 *  - any case / slash variant of a canonical route       -> that route
 *  - any case / slash variant of a _redirects alias      -> the alias's final target
 *  - anything else (unknown path, assets, /api/*)        -> null (a real 404 stays 404)
 * `search` (e.g. "?a=1") is appended unchanged.
 */
export function redirectTarget(pathname, search = '') {
  if (typeof pathname !== 'string' || !pathname.startsWith('/')) return null;
  const lower = pathname.toLowerCase();
  const bare = lower.length > 1 ? lower.replace(/\/+$/, '') : lower;
  let target = null;
  if (KNOWN_ROUTES.has(lower)) target = lower;
  else if (KNOWN_ROUTES.has(`${bare}/`)) target = `${bare}/`;
  else if (LEGACY_ALIASES.has(bare)) target = LEGACY_ALIASES.get(bare);
  if (!target || target === pathname) return null;
  return target + (search || '');
}
