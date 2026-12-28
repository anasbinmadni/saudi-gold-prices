// Cloudflare Pages Function (optional edge layer).
// For the price pages only, rewrite the [data-p] price cells and the freshness <time>
// in the static HTML with the Worker's current values, so crawlers / AI fetchers that
// do not run JS still read today's prices between builds.
// Fail-safe: any error, non-HTML response or bad API payload -> the static page is
// returned untouched (which already carries the honestly-labelled build snapshot).
// Scope is limited to the HTML routes by public/_routes.json, so static assets,
// _redirects and the 404 page are not affected.
import { GOLD_API_URL, isValidPayload, priceText, readPrice, formatRiyadh } from '../src/lib/prices.js';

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
    const stamp = formatRiyadh(now);
    const rate24 = readPrice(data, '24K.gram_buy');

    return new HTMLRewriter()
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
      .transform(response);
  } catch (err) {
    console.error('gold middleware: serving static page', err);
    return response;
  }
}
