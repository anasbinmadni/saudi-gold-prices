// The only client-side rates fetch on the site. Fills every [data-p] cell in place
// (same element, same row -> no table re-render / layout shift), stamps the Riyadh
// time of this fetch, and broadcasts the payload for the calculators.
import { GOLD_API_URL, isValidPayload, priceText, formatRiyadh, formatRiyadhDay, formatRiyadhTime, riyadhDateKey } from '../lib/prices.js';
import { DAILY_ENDPOINT, changeView } from '../lib/daily.js';

const FAIL_TEXT = {
  ar: 'تعذّر تحميل الأسعار المباشرة الآن؛ الأرقام المعروضة هي آخر أسعار متاحة بالوقت المذكور.',
  en: 'Live prices could not be loaded right now; the figures shown are the latest available prices at the time stated.',
};
// Date/time wording follows the page language (<html lang="en"> on /en/, Arabic elsewhere).
const LANG = document.documentElement.lang === 'en' ? 'en' : 'ar';

async function refreshPrices() {
  if (!document.querySelector('[data-p], [data-gold-time], [data-gold-consumer]')) return;
  try {
    const res = await fetch(GOLD_API_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (!isValidPayload(data)) throw new Error('unexpected payload shape');

    document.querySelectorAll('[data-p]').forEach((el) => {
      const text = priceText(data, el.dataset.p, el.dataset.m ? parseFloat(el.dataset.m) : 1);
      if (text !== null) el.textContent = text;
    });

    const now = new Date();
    document.querySelectorAll('[data-gold-time]').forEach((el) => {
      el.textContent = formatRiyadh(now, LANG);
      if (el.tagName === 'TIME') el.setAttribute('datetime', now.toISOString());
    });
    document.querySelectorAll('[data-gold-day]').forEach((el) => {
      el.textContent = formatRiyadhDay(now, LANG);
      if (el.tagName === 'TIME') el.setAttribute('datetime', riyadhDateKey(now));
    });
    document.querySelectorAll('[data-gold-clock]').forEach((el) => { el.textContent = formatRiyadhTime(now, LANG); });
    document.querySelectorAll('[data-gold-status]').forEach((el) => { el.textContent = ''; el.hidden = true; });

    refreshChange(data);
    window.goldData = data;
    window.dispatchEvent(new CustomEvent('gold:prices', { detail: data }));
  } catch (err) {
    console.error('Error fetching live gold rates:', err);
    document.querySelectorAll('[data-gold-status]').forEach((el) => { el.textContent = FAIL_TEXT[LANG]; el.hidden = false; });
  }
}

// Today-vs-yesterday block: only updated on a valid "ok" reply. On any failure the
// state already in the HTML (edge-filled, or the honest "unavailable" note) is kept.
async function refreshChange(data) {
  const block = document.querySelector('[data-chg-block]');
  if (!block) return;
  try {
    const res = await fetch(DAILY_ENDPOINT, { cache: 'no-store' });
    if (!res.ok) return;
    const body = await res.json();
    const view = body?.status === 'ok' ? changeView(data, body.yesterday) : null;
    if (!view) return;
    const each = (attr, fn) => block.querySelectorAll(`[${attr}]`).forEach((el) => {
      const r = view.rows[el.getAttribute(attr)];
      if (r) fn(el, r);
    });
    each('data-chg-row', (el, r) => { el.dataset.dir = r.dir; });
    each('data-chg-abs', (el, r) => { el.textContent = r.abs; });
    each('data-chg-pct', (el, r) => { el.textContent = r.pct; });
    each('data-chg-yday', (el, r) => { el.textContent = r.yday; });
    block.querySelectorAll('[data-chg-ydate]').forEach((el) => { el.textContent = view.ydateText; });
    block.querySelectorAll('[data-chg-yclock]').forEach((el) => { el.textContent = view.yclock; });
    block.querySelectorAll('[data-chg-note]').forEach((el) => { el.hidden = false; });
    block.querySelectorAll('[data-chg-status]').forEach((el) => { el.hidden = true; });
    block.dataset.state = 'ok';
  } catch (err) {
    console.warn('gold daily: comparison unavailable', err);
  }
}

refreshPrices();
