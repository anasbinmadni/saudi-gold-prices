// Cloudflare Pages Function (optional edge layer).
// 1. Every path (public/_routes.json: /* minus static assets): mixed-case / slash variants
//    of known routes and the public/_redirects aliases get ONE 301 to the lowercase
//    canonical (redirectTarget, src/lib/routes.js; query string kept). Unknown paths pass
//    through, so a real 404 stays a 404.
// 2. For the price pages only (PRICE_PATHS), rewrite the [data-p] price cells and the
//    freshness <time> in the static HTML with the Worker's current values, so crawlers /
//    AI fetchers that do not run JS still read today's prices between builds. Every other
//    path (trust pages, 404, /api/*) is returned exactly as the asset server sent it.
// Fail-safe: any error, non-HTML response or bad API payload -> the static page is
// returned untouched (which already carries the honestly-labelled build snapshot).
// Optional KV binding GOLD_HISTORY (Pages project setting): records the daily price
// and fills the today-vs-yesterday hooks (homepages + city pages, CHANGE_PATHS). Without it, nothing changes.
import {
  GOLD_API_URL, isValidPayload, priceText, readPrice, formatRiyadh, formatRiyadhDay, formatRiyadhTime, riyadhDateKey, langForPath,
  formatAmount,
} from '../src/lib/prices.js';
import { DAILY_BINDING, recordDay, readYesterday, changeView, readHistory, historyTableView } from '../src/lib/daily.js';
import { ratesFromPayload, defaultCalcText } from '../src/lib/calculator.js';
// Pages that carry the today-vs-yesterday hooks (change block and/or the 4 hero-card deltas;
// row ids 21K/24K/22K/18K.gram_buy, filled generically from changeView().rows below):
// '/', '/en/' and every AR + EN city page, derived from src/lib/cities.js.
import { CHANGE_PATHS } from '../src/lib/changePaths.js';
import { PRICE_PATHS, redirectTarget } from '../src/lib/routes.js';

export async function onRequest(context) {
  // Case / alias redirect first, for any path. Fail-safe: on error, carry on normally.
  try {
    const url = new URL(context.request.url);
    const target = redirectTarget(url.pathname, url.search);
    if (target) return new Response(null, { status: 301, headers: { Location: target } });
    // Not a price page: serve the asset response untouched (no rewrite, no header change).
    if (!PRICE_PATHS.has(url.pathname)) return context.next();
  } catch (err) {
    console.error('gold middleware: redirect check skipped', err);
  }
  // The rewritten HTML differs from the static asset, so its ETag must never be used to
  // answer a revalidation with 304 (that would hand the browser its old rewritten copy).
  // Drop conditional headers on GET so the asset server always returns the full 200 page.
  let next;
  try {
    const req = context.request;
    if (req.method === 'GET' && (req.headers.has('if-none-match') || req.headers.has('if-modified-since'))) {
      const h = new Headers(req.headers);
      h.delete('if-none-match');
      h.delete('if-modified-since');
      next = new Request(req, { headers: h });
    }
  } catch { next = undefined; }
  const response = await (next ? context.next(next) : context.next());
  try {
    const { request } = context;
    if (request.method !== 'GET' || response.status !== 200) return response;
    if (!(response.headers.get('content-type') || '').includes('text/html')) return response;

    const api = await fetch(GOLD_API_URL, { cf: { cacheTtl: 60, cacheEverything: true } });
    if (!api.ok) return response;
    const data = await api.json();
    if (!isValidPayload(data)) return response;

    const now = new Date();
    const pathname = new URL(request.url).pathname;
    const lang = langForPath(pathname); // '/en/' gets English date/time wording
    const stamp = formatRiyadh(now, lang);
    const rate24 = readPrice(data, '24K.gram_buy');
    // Calculator: displayed per-karat buy/sell rates + the no-JS default results
    // (Buy, 21K, 10 g, 25 SAR/g) via the same calculate() as GoldCalculator.astro,
    // so the HTML shows today's figures, not the build's.
    const calcRates = ratesFromPayload(data);
    const calc = calcRates ? defaultCalcText(calcRates, formatAmount) : null;

    // Daily record + today-vs-previous-day (only when the KV namespace is bound).
    const kv = context.env?.[DAILY_BINDING];
    let chg = null;
    let hist = null;
    if (kv) {
      context.waitUntil(recordDay(kv, data, now));
      if (CHANGE_PATHS.has(pathname)) {
        chg = changeView(data, await readYesterday(kv, now), lang, now);
        // Round 14 SSR: inject the verified last-30-days closing table (21K,
        // stored records + today live) into the served HTML so it exists
        // without JS; the browser re-renders it on karat toggle.
        hist = historyTableView(await readHistory(kv, 30, now), lang, now, 21, readPrice(data, '21K.gram_buy'));
      }
    }

    // JSON-LD dateModified -> the time of this edge fetch (the moment the prices now in
    // the HTML were read), never the build-snapshot time. The script text may arrive in
    // several chunks: buffer them, rewrite once at the end of the text node.
    const nowIso = now.toISOString();
    let ld = '';

    let rw = new HTMLRewriter()
      .on('script[type="application/ld+json"]', {
        element() { ld = ''; },
        text(t) {
          ld += t.text;
          if (!t.lastInTextNode) { t.remove(); return; }
          t.replace(ld.replace(/"dateModified":"[^"]*"/g, `"dateModified":"${nowIso}"`), { html: true });
          ld = '';
        },
      })
      .on('[data-p]', {
        element(el) {
          const m = el.getAttribute('data-m');
          const text = priceText(data, el.getAttribute('data-p'), m ? parseFloat(m) : 1);
          if (text !== null) el.setInnerContent(text);
        },
      })
      .on('time[data-gold-time]', {
        element(el) {
          el.setInnerContent(stamp);
          el.setAttribute('datetime', now.toISOString());
        },
      })
      .on('time[data-gold-day]', {
        element(el) {
          el.setInnerContent(formatRiyadhDay(now, lang));
          el.setAttribute('datetime', riyadhDateKey(now));
        },
      })
      .on('[data-gold-clock]', {
        element(el) {
          el.setInnerContent(formatRiyadhTime(now, lang));
        },
      })
      .on('[data-gold-status]', {
        element(el) {
          el.setInnerContent('');
          el.setAttribute('hidden', '');
        },
      })
      .on('[data-rate24]', {
        element(el) {
          if (rate24 !== null) el.setAttribute('data-rate24', String(rate24));
        },
      })
      .on('[data-gold-rates]', {
        element(el) {
          if (calcRates) el.setAttribute('data-gold-rates', JSON.stringify(calcRates));
        },
      })
      .on('[data-calc]', {
        element(el) {
          const text = calc?.[el.getAttribute('data-calc')];
          if (text) el.setInnerContent(text);
        },
      });
    if (hist) {
      const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const rowsHtml = hist.rows.map((r) =>
        `<tr${r.now ? ' class="bg-accent-soft font-semibold"' : ''}><th scope="row" class="py-2.5 px-3 text-start font-medium text-ink tabular-nums">${esc(r.label)} <span class="block text-xs font-normal text-muted">${esc(r.sub)}</span></th><td class="py-2.5 px-3 text-end text-ink tabular-nums" dir="ltr">${esc(r.value)}</td></tr>`
      ).join('');
      rw = rw
        .on('[data-hist-body]', { element(el) { el.setInnerContent(rowsHtml, { html: true }); } })
        .on('[data-hist-summary]', { element(el) { el.setInnerContent(hist.summary); } })
        .on('[data-hist-empty]', { element(el) { el.setAttribute('hidden', ''); } });
    }
    if (chg) {
      const row = (attr, pick) => ({
        element(el) {
          const r = chg.rows[el.getAttribute(attr)];
          if (r) pick(el, r);
        },
      });
      rw = rw
        .on('[data-chg-block]', { element(el) { el.setAttribute('data-state', 'ok'); } })
        .on('[data-chg-row]', row('data-chg-row', (el, r) => el.setAttribute('data-dir', r.dir)))
        .on('[data-chg-abs]', row('data-chg-abs', (el, r) => el.setInnerContent(r.abs)))
        .on('[data-chg-pct]', row('data-chg-pct', (el, r) => el.setInnerContent(r.pct)))
        .on('[data-chg-yday]', row('data-chg-yday', (el, r) => el.setInnerContent(r.yday)))
        .on('[data-chg-heading]', { element(el) { el.setInnerContent(chg.labels.heading); } })
        .on('[data-chg-ylabel]', { element(el) { el.setInnerContent(chg.labels.card); } })
        .on('[data-chg-vs]', { element(el) { el.setInnerContent(chg.labels.vs); } })
        .on('[data-chg-nlabel]', { element(el) { el.setInnerContent(chg.labels.note); } })
        .on('[data-chg-ydate]', { element(el) { el.setInnerContent(chg.ydateText); } })
        .on('[data-chg-yclock]', { element(el) { el.setInnerContent(chg.yclock); } })
        .on('[data-chg-note]', { element(el) { el.removeAttribute('hidden'); } });
    }
    // Rewritten price HTML is only as fresh as this request: browsers / the CDN must
    // revalidate every time (each revalidation re-runs this rewrite), so no stale copy
    // is served from cache or indexed.
    const out = rw.transform(response);
    const headers = new Headers(out.headers);
    headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
    headers.delete('ETag');
    headers.delete('Last-Modified');
    return new Response(out.body, { status: out.status, statusText: out.statusText, headers });
  } catch (err) {
    console.error('gold middleware: serving static page', err);
    return response;
  }
}
