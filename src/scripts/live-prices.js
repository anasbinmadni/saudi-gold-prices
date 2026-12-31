// The only client-side rates fetch on the site. Fills every [data-p] cell in place
// (same element, same row -> no table re-render / layout shift), stamps the Riyadh
// time of this fetch, and broadcasts the payload for the calculators.
import { GOLD_API_URL, NO_VALUE, isValidPayload, priceText, formatRiyadh, formatRiyadhDay, formatRiyadhTime, riyadhDateKey } from '../lib/prices.js';
import { DAILY_ENDPOINT, changeView } from '../lib/daily.js';

// Date/time wording follows the page language (<html lang="en"> on /en/, Arabic elsewhere).
const LANG = document.documentElement.lang === 'en' ? 'en' : 'ar';
// Shown only when the live refresh fails. With a build/edge time on the page the
// figures are those last loaded prices; with no time (NO_VALUE) nothing was loaded at all.
const FAIL_TEXT = {
  ar: 'تعذّر تحديث الأسعار؛ المعروض آخر أسعار تم تحميلها في الوقت المذكور أعلاه.',
  en: 'Refresh failed; showing the last prices loaded at the time above.',
};
const NONE_TEXT = {
  ar: 'تعذّر تحميل الأسعار الآن. حاول تحديث الصفحة بعد قليل.',
  en: 'Prices could not be loaded right now. Please reload the page shortly.',
};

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
    const t = document.querySelector('[data-gold-time]');
    const shown = t ? t.textContent.trim() : '';
    const loaded = shown !== '' && shown !== NO_VALUE;
    document.querySelectorAll('[data-gold-status]').forEach((el) => {
      el.textContent = (loaded ? FAIL_TEXT : NONE_TEXT)[LANG];
      el.hidden = false;
    });
  }
}

// Today vs yesterday: the change block and the four hero-card deltas (each a [data-chg-block];
// any row id changeView() returns is filled, 22K / 18K included — the same shared
// changeView() as the edge, so a previous record without 22K / 18K is filled here on the
// same 24K x karat/24 purity basis). Only updated on a valid "ok" reply. On any failure
// the state already in the HTML is kept: edge-filled, or hidden (no comparison shown).
async function refreshChange(data) {
  const blocks = document.querySelectorAll('[data-chg-block]');
  if (!blocks.length) return;
  try {
    const res = await fetch(DAILY_ENDPOINT, { cache: 'no-store' });
    if (!res.ok) return;
    const body = await res.json();
    const view = body?.status === 'ok' ? changeView(data, body.yesterday, LANG) : null;
    if (!view) return;
    blocks.forEach((block) => {
      const each = (attr, fn) => block.querySelectorAll(`[${attr}]`).forEach((el) => {
        const r = view.rows[el.getAttribute(attr)];
        if (r) fn(el, r);
      });
      each('data-chg-row', (el, r) => { el.dataset.dir = r.dir; });
      each('data-chg-abs', (el, r) => { el.textContent = r.abs; });
      each('data-chg-pct', (el, r) => { el.textContent = r.pct; });
      each('data-chg-yday', (el, r) => { el.textContent = r.yday; });
      block.querySelectorAll('[data-chg-heading]').forEach((el) => { el.textContent = view.labels.heading; });
      block.querySelectorAll('[data-chg-ylabel]').forEach((el) => { el.textContent = view.labels.card; });
      block.querySelectorAll('[data-chg-vs]').forEach((el) => { el.textContent = view.labels.vs; });
      block.querySelectorAll('[data-chg-nlabel]').forEach((el) => { el.textContent = view.labels.note; });
      block.querySelectorAll('[data-chg-ydate]').forEach((el) => { el.textContent = view.ydateText; });
      block.querySelectorAll('[data-chg-yclock]').forEach((el) => { el.textContent = view.yclock; });
      block.querySelectorAll('[data-chg-note]').forEach((el) => { el.hidden = false; });
      block.dataset.state = 'ok';
    });
  } catch (err) {
    console.warn('gold daily: comparison unavailable', err);
  }
}

refreshPrices();
