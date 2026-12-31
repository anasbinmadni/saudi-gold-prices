// City pages: routing files cover every city route, and no price-like figure is typed
// into titles / meta / FAQ (prices on city pages come only from data-p cells).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CITIES, CITY_PATHS, CITY_LANGUAGE_VERSIONS, cityPath } from '../src/lib/cities.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('ten city routes, AR + EN, trailing slash', () => {
  assert.equal(CITIES.length, 5);
  assert.equal(CITY_PATHS.length, 10);
  for (const p of CITY_PATHS) assert.match(p, /^\/(en\/)?gold-price-in-[a-z]+\/$/);
});

test('middleware runs on every city route and rewrites its prices', async () => {
  const { include, exclude } = JSON.parse(read('public/_routes.json'));
  const { PRICE_PATHS } = await import('../src/lib/routes.js');
  assert.deepEqual(include, ['/*']);
  for (const p of CITY_PATHS) {
    assert.ok(!exclude.some((e) => e === p || (e.endsWith('*') && p.startsWith(e.slice(0, -1)))), `excluded: ${p}`);
    assert.ok(PRICE_PATHS.has(p), `city route not price-rewritten: ${p}`);
  }
});

test('_redirects 301s the no-slash form of every city route', () => {
  const lines = read('public/_redirects').split('\n').map((l) => l.trim().split(/\s+/));
  for (const p of CITY_PATHS) {
    const bare = p.slice(0, -1);
    assert.ok(lines.some(([from, to, code]) => from === bare && to === p && code === '301'), `missing redirect: ${bare}`);
  }
});

test('hreflang pairs are symmetric', () => {
  for (const c of CITIES) {
    const ar = cityPath(c, 'ar');
    const en = cityPath(c, 'en');
    assert.deepEqual(CITY_LANGUAGE_VERSIONS[ar], { ar, en });
    assert.deepEqual(CITY_LANGUAGE_VERSIONS[en], { ar, en });
  }
});

// A price would be 3+ digits (gram prices are hundreds of riyals, ounce/kilo more) or a
// decimal amount. Karat numbers (14-24), purities (75%, 91.7%, 916) are allowed.
const PRICE_LIKE = /\b\d{4,}\b|\b(?!916\b)\d{3}(\.\d+)?\b|\d+,\d{3}/;

test('no price-like figures in city titles, descriptions or FAQ', () => {
  for (const c of CITIES) {
    for (const lang of ['ar', 'en']) {
      const t = c[lang];
      for (const s of [t.title, t.description, ...t.faq.flatMap((f) => [f.question, f.answer])]) {
        assert.ok(!PRICE_LIKE.test(s), `${c.slug}/${lang}: price-like figure in "${s.slice(0, 80)}…"`);
      }
      // 2026-12-30 content update: 4 market FAQs + 2 city-specific FAQs per city and language.
      assert.ok(t.faq.length >= 3 && t.faq.length <= 6, `${c.slug}/${lang}: 3–6 FAQs`);
      // Unique city section: heading, 2-3 paragraphs, one contextual link (same language).
      assert.ok(t.local && t.local.h && t.local.p.length >= 2 && t.local.p.length <= 3, `${c.slug}/${lang}: local section`);
      for (const s of [t.local.h, ...t.local.p]) {
        assert.ok(!PRICE_LIKE.test(s), `${c.slug}/${lang}: price-like figure in local "${s.slice(0, 80)}…"`);
        assert.doesNotMatch(s, /—/, `${c.slug}/${lang}: em dash in local section`);
      }
      assert.ok(lang === 'en' ? t.local.link.href.startsWith('/en/') : !t.local.link.href.startsWith('/en/'), `${c.slug}/${lang}: local link language`);
    }
  }
});

test('no em dash anywhere in city copy', () => {
  for (const c of CITIES) {
    for (const lang of ['ar', 'en']) assert.doesNotMatch(JSON.stringify(c[lang]), /—/, `${c.slug}/${lang}`);
  }
});

test('city content is not a find-and-replace clone', () => {
  for (const lang of ['ar', 'en']) {
    const locals = new Set(CITIES.flatMap((c) => [c[lang].local.h, ...c[lang].local.p]));
    assert.equal(locals.size, CITIES.reduce((n, c) => n + 1 + c[lang].local.p.length, 0), `${lang}: duplicated local copy`);
    const intros = new Set(CITIES.map((c) => c[lang].intro));
    const faqs = new Set(CITIES.flatMap((c) => c[lang].faq.map((f) => f.answer)));
    assert.equal(intros.size, CITIES.length);
    assert.equal(faqs.size, CITIES.reduce((n, c) => n + c[lang].faq.length, 0));
  }
});
