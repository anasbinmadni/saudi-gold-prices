// Cloudflare Pages Function (optional edge layer).
// For the price pages only, rewrite the [data-p] price cells and the freshness <time>
// in the static HTML with the Worker's current values, so crawlers / AI fetchers that
// do not run JS still read today's prices between builds.
// Fail-safe: any error, non-HTML response or bad API payload -> the static page is
// returned untouched (which already carries the honestly-labelled build snapshot).
// Scope is limited to the HTML routes (+ /api/*) by public/_routes.json, so static
// assets, _redirects and the 404 page are not affected.
// Optional KV binding GOLD_HISTORY (Pages project setting): records the daily price
// and fills the homepage today-vs-yesterday block. Without it, nothing changes.
import {
  GOLD_API_URL, isValidPayload, priceText, readPrice, formatRiyadh, formatRiyadhDay, formatRiyadhTime, riyadhDateKey, langForPath,
  formatAmount,
} from '../src/lib/prices.js';
import { VAT_RATE, VAT_ON_FULL_INVOICE } from '../src/lib/siteFacts.js';
import { DAILY_BINDING, recordDay, readYesterday, changeView } from '../src/lib/daily.js';

export async function onRequest(context) {
  const response = await context.next();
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
    // Calculator default results (21K, 10 g, 25 SAR/g making) — same formula as
    // GoldCalculator.astro, so the no-JS HTML shows today's figures, not the build's.
    let calc = null;
    if (rate24 !== null) {
      const gold = rate24 * 21 / 24 * 10;
      const making = 25 * 10;
      const tax = (VAT_ON_FULL_INVOICE ? gold + making : making) * VAT_RATE;
      calc = { gold: formatAmount(gold), making: formatAmount(making), tax: formatAmount(tax), total: formatAmount(gold + making + tax) };
    }

    // Daily record + today-vs-yesterday (only when the KV namespace is bound).
    const kv = context.env?.[DAILY_BINDING];
    let chg = null;
    if (kv) {
      context.waitUntil(recordDay(kv, data, now));
      if (pathname === '/') chg = changeView(data, await readYesterday(kv, now));
    }

    let rw = new HTMLRewriter()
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
      .on('[data-calc]', {
        element(el) {
          const text = calc?.[el.getAttribute('data-calc')];
          if (text) el.setInnerContent(text);
        },
      });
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
        .on('[data-chg-ydate]', { element(el) { el.setInnerContent(chg.ydateText); } })
        .on('[data-chg-yclock]', { element(el) { el.setInnerContent(chg.yclock); } })
        .on('[data-chg-note]', { element(el) { el.removeAttribute('hidden'); } })
        .on('[data-chg-status]', { element(el) { el.setAttribute('hidden', ''); } });
    }
    return rw.transform(response);
  } catch (err) {
    console.error('gold middleware: serving static page', err);
    return response;
  }
}
