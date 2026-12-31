// Owner-page guides (src/lib/guides.js, 2026-12-30 content update): question H3s +
// worked examples. Prices only via live { k, m } price segments / rows, estimates derived
// from siteFacts, buy/sell keys never swapped, no em dash.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { karatGuide, USED_GUIDE, ZAKAT_GUIDE, BULLION_GUIDE_AR } from '../src/lib/guides.js';
import { MAKING_MIN, MAKING_MAX } from '../src/lib/siteFacts.js';
import { NISAB_PURE_G } from '../src/lib/zakat.js';

const ALL = [
  ...[18, 21, 22, 24].flatMap((k) => [['ar', k, karatGuide(k, 'ar')], ['en', k, karatGuide(k, 'en')]]),
  ['ar', 'used', USED_GUIDE.ar], ['en', 'used', USED_GUIDE.en],
  ['ar', 'zakat', ZAKAT_GUIDE.ar], ['en', 'zakat', ZAKAT_GUIDE.en],
  ['ar', 'bullion', BULLION_GUIDE_AR],
];
const KEY = /^(24K|22K|21K|18K)\.gram_(buy|sell)$|^spot_usd_oz$/;
const strings = (g) => [g.h2, g.intro ?? '', ...g.qa.flatMap((x) => [x.q, ...x.a.flat().map((s) => (typeof s === 'object' ? s.text ?? '' : String(s)))]),
  ...(g.example ? [g.example.h3, g.example.lead, g.example.note, ...g.example.rows.flatMap((r) => [r.label, r.text ?? '', r.plus ?? ''])] : [])];

test('every guide exists with 3 question H3s and a worked example', () => {
  for (const [lang, id, g] of ALL) {
    assert.ok(g && g.h2, `${lang}/${id}: guide`);
    assert.equal(g.qa.length, 3, `${lang}/${id}: 3 questions`);
    for (const x of g.qa) assert.match(x.q, /[?؟]$/, `${lang}/${id}: question format "${x.q}"`);
    assert.ok(g.example && g.example.rows.length >= 4, `${lang}/${id}: worked example`);
  }
});

test('no em dash in any guide string', () => {
  for (const [lang, id, g] of ALL) {
    for (const s of strings(g)) assert.doesNotMatch(s, /—/, `${lang}/${id}: "${s.slice(0, 60)}"`);
  }
});

test('prices only through live keys; sell rows say sell, buy rows say buy', () => {
  for (const [lang, id, g] of ALL) {
    const segs = g.qa.flatMap((x) => x.a.flat()).filter((s) => typeof s === 'object' && 'k' in s);
    for (const s of segs) {
      assert.ok(KEY.test(s.k), `${lang}/${id}: price key ${s.k}`);
      assert.ok(Number.isFinite(s.m) && s.m > 0, `${lang}/${id}: multiplier`);
    }
    for (const r of g.example.rows) {
      if (!r.price) continue;
      assert.ok(KEY.test(r.price[0]), `${lang}/${id}: row key ${r.price[0]}`);
      // A row about what the shop pays you must use a gram_sell key, and vice versa.
      const paysYou = /(sell|يدفعه المحل|سعر البيع|سعر بيع)/i.test(r.label);
      if (paysYou) assert.match(r.price[0], /gram_sell$/, `${lang}/${id}: "${r.label}" must use the sell price`);
      if (/(buy price|سعر الشراء|سعر شراء)/i.test(r.label)) assert.match(r.price[0], /gram_buy$/, `${lang}/${id}: "${r.label}" must use the buy price`);
    }
  }
});

test('making-charge estimates come from the siteFacts range and are labelled', () => {
  const g = karatGuide(21, 'ar');
  const making = g.example.rows.find((r) => /المصنعية التقديرية/.test(r.label));
  assert.equal(making.text, `${MAKING_MIN * 10} إلى ${MAKING_MAX * 10} ر.س`);
  assert.match(karatGuide(21, 'en').example.lead, /estimated range/);
  assert.match(g.example.lead, /نطاق تقديري/);
});

test('zakat example is consistent with the nisab basis', () => {
  const rows = ZAKAT_GUIDE.ar.example.rows;
  const pure = rows.find((r) => r.price && r.price[1] > NISAB_PURE_G);
  assert.ok(pure, 'example total is above the nisab');
  const due = rows.find((r) => r.total);
  assert.ok(Math.abs(due.price[1] - pure.price[1] * 0.025) < 1e-6, 'zakat = 2.5% of the pure-gold value');
  assert.match(ZAKAT_GUIDE.ar.example.note, /ليس فتوى/);
  assert.match(ZAKAT_GUIDE.en.example.note, /not a fatwa/);
});
