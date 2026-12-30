// Calculator + EN karat per-gram pages (2026-12-30): meta limits, unique titles,
// live-price hooks only (no hand-typed prices), FAQ, internal links, schema.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { EN_KARATS, CALC_EN, CALC_AR, karatPathEn } from '../src/lib/toolPages.js';
import { KNOWN_ROUTES, PRICE_PATHS } from '../src/lib/routes.js';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), 'utf8');

test('new pages exist as routes and price-rewrite paths', () => {
  // Calculators + 14K per-gram are new here; 18/21/22/24K English pages are the
  // round-14 /en/<k>-karat/ pages (no duplicate per-gram pages for those karats).
  for (const p of ['/gold-calculator/', '/en/gold-calculator/', '/en/14k-gold-price-per-gram/']) {
    assert.ok(KNOWN_ROUTES.has(p), p);
    assert.ok(PRICE_PATHS.has(p), p);
  }
  for (const k of [18, 21, 22, 24]) {
    assert.ok(!KNOWN_ROUTES.has(`/en/${k}k-gold-price-per-gram/`), `${k}K duplicate per-gram page`);
    assert.ok(KNOWN_ROUTES.has(`/en/${k}-karat/`), `${k}K round-14 page`);
  }
  assert.ok(existsSync(join(root, 'src/pages/en/14k-gold-price-per-gram.astro')));
  assert.ok(existsSync(join(root, 'src/pages/en/gold-calculator.astro')));
  assert.ok(existsSync(join(root, 'src/pages/gold-calculator.astro')));
});

test('titles <=55, metas <=140, unique, keyword-led', () => {
  const all = [EN_KARATS[0], CALC_EN, CALC_AR];
  assert.equal(new Set(all.map((p) => p.title)).size, all.length, 'duplicate title');
  assert.equal(new Set(all.map((p) => p.description)).size, all.length, 'duplicate meta');
  for (const p of all) {
    assert.ok(p.title.length <= 55, `${p.title} (${p.title.length})`);
    assert.ok(p.description.length <= 140, `${p.description} (${p.description.length})`);
  }
  assert.match(EN_KARATS[0].title, /^14K Gold Price per Gram/);
  assert.match(CALC_EN.title, /^Gold Calculator/);
  assert.match(CALC_AR.title, /حاسبة سعر الذهب/);
});

test('FAQ: 4-6 per page, unique questions, no price figures in answers', () => {
  for (const p of [EN_KARATS[0], CALC_EN, CALC_AR]) {
    assert.ok(p.faq.length >= 4 && p.faq.length <= 6, p.title);
    assert.equal(new Set(p.faq.map((f) => f.question)).size, p.faq.length);
    for (const f of p.faq) {
      assert.ok(f.answer.length >= 120, f.question);
      // No stale SAR amounts in schema text (percentages / purity / weights are fine).
      assert.doesNotMatch(f.answer, /\d[\d,]*\.\d{2}\s*(SAR|ر\.س)/, f.question);
    }
  }
});

test('karat pages: live hooks, basis, links, one H1 pattern, speakable answer', () => {
  const c = read('src/components/KaratPageEn.astro');
  assert.match(c, /id="instant-answer"/);
  assert.match(c, /speakable/);
  assert.match(c, /<BasisLine lang="en"/);
  assert.match(c, /<SourceLine lang="en"/);
  assert.match(c, /UNIT_KEYS\.k14Buy/, '14K from 24K x 14/24');
  for (const href of ['/en/gold-calculator/', '/en/', '/en/gold-price-in-riyadh/', '/en/bullion/', '/en/zakat/', '/en/methodology/']) {
    assert.ok(c.includes(`href="${href}"`), href);
  }
  // No hand-typed price amount in the component or the content data.
  assert.doesNotMatch(c + read('src/lib/toolPages.js'), /\d{3,}\.\d{2}\s*(SAR|ر\.س)/);
});

test('calculator pages: shared tool, WebApplication schema, links both languages', () => {
  const c = read('src/components/CalculatorPage.astro');
  assert.match(c, /<GoldCalculator lang=\{lang\} \/>/);
  assert.match(c, /webApp=\{\{/);
  assert.match(c, /id="instant-answer"/);
  for (const href of ['/en/bullion/', '/en/zakat/', '/en/methodology/', '/en/gold-price-in-riyadh/', '/bullion/', '/zakat-calculator/', '/gold-price-in-riyadh/']) {
    assert.ok(c.includes(`href="${href}"`), href);
  }
  const layout = read('src/layouts/Layout.astro');
  assert.match(layout, /"@type": "WebApplication"/);
  assert.match(layout, /"price": "0", "priceCurrency": "SAR"/);
});

test('internal links to the new pages from home, city, bullion, zakat, methodology', () => {
  assert.ok(read('src/pages/en/index.astro').includes('href="/en/gold-calculator/"'));
  assert.ok(read('src/pages/en/index.astro').includes('href="/en/14k-gold-price-per-gram/"'));
  assert.ok(read('src/pages/index.astro').includes('href="/gold-calculator/"'));
  const city = read('src/components/CityPage.astro');
  assert.ok(city.includes('/en/14k-gold-price-per-gram/'), 'city pill 14K');
  assert.ok(city.includes("'/en/gold-calculator/'"));
  assert.ok(city.includes("'/gold-calculator/'"));
  assert.ok(read('src/pages/en/bullion.astro').includes('href="/en/gold-calculator/"'));
  assert.ok(read('src/components/EnKaratPage.astro').includes('href="/en/14k-gold-price-per-gram/"'));
  assert.ok(read('src/pages/bullion.astro').includes('href="/gold-calculator/"'));
  assert.ok(read('src/pages/en/zakat.astro').includes('href="/en/gold-calculator/"'));
  assert.ok(read('src/pages/zakat-calculator.astro').includes('href="/gold-calculator/"'));
  assert.ok(read('src/pages/en/methodology.astro').includes('href="/en/gold-calculator/"'));
  const llms = read('public/llms.txt');
  assert.ok(llms.includes('https://saudigoldrates.com/en/gold-calculator/'));
  assert.ok(llms.includes('https://saudigoldrates.com/en/14k-gold-price-per-gram/'));
});
