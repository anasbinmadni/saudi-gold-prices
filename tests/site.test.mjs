// Site-wide structure checks (2026-12-30 re-score fixes): edge comparison paths, no
// fallback copy, single header labels, one header bar, souk spelling, icon system.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { CHANGE_PATHS } from '../src/lib/changePaths.js';
import { CITY_PATHS } from '../src/lib/cities.js';
import { CHANGE_LABELS, CHANGE_LABELS_EN } from '../src/lib/daily.js';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), 'utf8');
const walk = (dir) => readdirSync(join(root, dir)).flatMap((f) => {
  const p = `${dir}/${f}`;
  return statSync(join(root, p)).isDirectory() ? walk(p) : [p];
});
const SRC = walk('src').filter((p) => /\.(astro|js|ts)$/.test(p));

test('edge fills the comparison on both homepages and every AR + EN city page', () => {
  assert.ok(CHANGE_PATHS.has('/'));
  assert.ok(CHANGE_PATHS.has('/en/'));
  assert.equal(CITY_PATHS.length, 10);
  for (const p of CITY_PATHS) assert.ok(CHANGE_PATHS.has(p), `missing in CHANGE_PATHS: ${p}`);
  const mw = read('functions/_middleware.js');
  assert.match(mw, /import \{ CHANGE_PATHS \} from '\.\.\/src\/lib\/changePaths\.js'/);
  assert.doesNotMatch(mw, /new Set\(\['\/', '\/en\/'\]\)/, 'stale hard-coded path list');
});

test('only CHANGE_PATHS pages render the comparison hooks', () => {
  const users = SRC.filter((p) => /<(HeroPrices|ChangeBlock)\b/.test(read(p)));
  assert.deepEqual(users.sort(), ['src/components/CityPage.astro', 'src/pages/en/index.astro', 'src/pages/index.astro']);
});

test('no fallback / placeholder copy for the comparison', () => {
  for (const p of ['src/components/HeroPrices.astro', 'src/components/ChangeBlock.astro']) {
    const s = read(p).split('---').slice(2).join('---'); // template only
    assert.doesNotMatch(s, /—/, `${p}: placeholder dash in markup`);
    assert.doesNotMatch(s, /data-chg-status/, `${p}: status paragraph`);
  }
  for (const p of SRC) {
    const s = read(p);
    assert.doesNotMatch(s, /appears once a previous day|تظهر المقارنة بسعر أمس بعد/, `${p}: fallback copy`);
  }
  for (const L of [CHANGE_LABELS, CHANGE_LABELS_EN]) {
    assert.ok(L.yesterday.vs && L.previous.vs, 'short delta label for both wordings');
  }
});

test('AnswerBlocks and the visible Breadcrumb are gone; no dangling #chg-heading links', () => {
  assert.ok(!existsSync(join(root, 'src/components/AnswerBlocks.astro')));
  assert.ok(!existsSync(join(root, 'src/components/Breadcrumb.astro')));
  for (const p of SRC) {
    const s = read(p);
    assert.doesNotMatch(s, /AnswerBlocks|Breadcrumb\.astro|aria-label="Breadcrumb"/, p);
    assert.doesNotMatch(s, /href="#chg-heading"/, p);
  }
  assert.match(read('src/layouts/Layout.astro'), /"@type": "BreadcrumbList"/, 'BreadcrumbList JSON-LD kept');
});

test('header: one sticky bar, drawer nav, no scrolling nav row', () => {
  const h = read('src/components/SiteHeader.astro');
  assert.doesNotMatch(h, /overflow-x-auto|mobile-nav/);
  assert.match(h, /<header class="sticky top-0/);
  assert.match(h, /aria-controls="nav-drawer"/);
  assert.match(h, /aria-expanded="false"/);
  assert.match(h, /فتح القائمة/);
  assert.match(h, /<Icon name="menu"/);
  assert.match(h, /<Icon name="x"/);
});

test('table headers: one text label per column, no short/full span pairs', () => {
  for (const p of SRC) {
    const s = read(p);
    assert.doesNotMatch(s, /<span class="sm:hidden">/, `${p}: duplicate header span`);
  }
  for (const p of ['src/components/GoldRatesTable.astro', 'src/components/BullionPoundsTable.astro']) {
    assert.doesNotMatch(read(p), /head: \[\[/, `${p}: nested short/full header labels`);
  }
});

test('bullion: VAT stated once (no per-row VAT text, no badge)', () => {
  const b = read('src/components/BullionPoundsTable.astro');
  assert.doesNotMatch(b, /vatBar|vatPound|badge:/);
  assert.match(read('src/pages/bullion.astro'), /vatLine=\{false\}/);
});

test('generic English uses "souk"; "Souq" only in proper names', () => {
  const PROPER = /Souq (Taiba|Al-Thumairi|Al-Alawi|Al-Hub|Bilal|Quba)\b/g;
  const files = [...SRC, 'public/llms.txt'];
  for (const p of files) {
    const s = read(p).replace(PROPER, '');
    assert.doesNotMatch(s, /\bsouqs?\b/i, `${p}: generic "souq"`);
  }
});

test('icons: one Lucide system at stroke 1.5, no ad-hoc SVG or emoji', () => {
  const icon = read('src/components/Icon.astro');
  assert.match(icon, /stroke-width="1\.5"/);
  for (const name of ['menu', 'x']) assert.match(icon, new RegExp(`\\b${name}: '`));
  for (const p of SRC) {
    if (/Icon\.astro|BrandMark\.astro/.test(p)) continue;
    const s = read(p);
    assert.doesNotMatch(s, /<svg/, `${p}: inline SVG outside Icon.astro`);
    assert.doesNotMatch(s, /\p{Extended_Pictographic}/u, `${p}: emoji`);
  }
});

test('tabular figures set at the root', () => {
  assert.match(read('src/layouts/Layout.astro'), /html, body, input, select, textarea, button, output \{ font-variant-numeric: tabular-nums; \}/);
});
