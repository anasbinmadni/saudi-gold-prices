// The only client-side rates fetch on the site. Fills every [data-p] cell in place
// (same element, same row -> no table re-render / layout shift), stamps the Riyadh
// time of this fetch, and broadcasts the payload for the calculators.
import { GOLD_API_URL, isValidPayload, priceText, formatRiyadh } from '../lib/prices.js';

const FAIL_TEXT = 'تعذّر تحميل الأسعار المباشرة الآن؛ الأرقام المعروضة هي آخر أسعار متاحة بالوقت المذكور.';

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
      el.textContent = formatRiyadh(now);
      if (el.tagName === 'TIME') el.setAttribute('datetime', now.toISOString());
    });
    document.querySelectorAll('[data-gold-status]').forEach((el) => { el.textContent = ''; el.hidden = true; });

    window.goldData = data;
    window.dispatchEvent(new CustomEvent('gold:prices', { detail: data }));
  } catch (err) {
    console.error('Error fetching live gold rates:', err);
    document.querySelectorAll('[data-gold-status]').forEach((el) => { el.textContent = FAIL_TEXT; el.hidden = false; });
  }
}

refreshPrices();
