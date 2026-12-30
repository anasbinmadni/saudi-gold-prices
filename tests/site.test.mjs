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
// Source with comments removed (HTML <!-- -->, JSX/JS block comments, whole-line // comments),
// so a check proves what is rendered / executed, not what a comment mentions.
const code = (p) => read(p)
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\{?\/\*[\s\S]*?\*\/\}?/g, '')
  .replace(/^\s*\/\/.*$/gm, '');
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

test('visible breadcrumb on city pages only (matches the JSON-LD); no AnswerBlocks / #chg-heading links', () => {
  assert.ok(!existsSync(join(root, 'src/components/AnswerBlocks.astro')));
  assert.ok(!existsSync(join(root, 'src/components/Breadcrumb.astro')));
  for (const p of SRC) {
    const s = read(p);
    assert.doesNotMatch(s, /AnswerBlocks|Breadcrumb\.astro/, p);
    assert.doesNotMatch(s, /href="#chg-heading"/, p);
    if (p !== 'src/components/CityPage.astro') {
      assert.doesNotMatch(s, /crumbAria|aria-label="Breadcrumb"|مسار التنقل/, `${p}: visible breadcrumb outside city pages`);
    }
  }
  const city = read('src/components/CityPage.astro');
  assert.match(city, /crumbAria: 'Breadcrumb'/);
  assert.match(city, /crumbAria: 'مسار التنقل'/);
  assert.match(city, /<nav aria-label=\{T\.crumbAria\}/);
  assert.match(city, /aria-current="page"[^>]*>\{c\.crumb\}/, 'current crumb = the JSON-LD crumb name');
  // Same home item as the JSON-LD: EN passes crumbHome as homeCrumb; AR = Layout default.
  assert.match(city, /homeCrumb=\{isEn \? crumbHome : undefined\}/);
  assert.match(city, /\{ name: 'الرئيسية', href: '\/' \}/);
  assert.match(read('src/layouts/Layout.astro'), /"name": "الرئيسية", "item": siteURL\.href/);
  assert.match(read('src/layouts/Layout.astro'), /"@type": "BreadcrumbList"/, 'BreadcrumbList JSON-LD kept');
});

test('city pages: one pills nav replaces the two bottom card navs and the aside zakat card', () => {
  const city = read('src/components/CityPage.astro');
  assert.match(city, /aria-label=\{T\.pillsAria\}/);
  assert.match(city, /min-h-\[44px\][^']*rounded-full/, '44px pill targets');
  assert.match(city, /flex flex-wrap gap-2/, 'pills wrap');
  assert.match(city, /aria-current="page"/);
  assert.doesNotMatch(city, /citiesH|moreH|T\.more\b|zakatCta|others\.map/, 'old card navs / aside CTA');
  // EN karat pills are labelled Arabic pages with AR badge + hreflang
  assert.match(city, /pagesLabel: 'Arabic pages', pagesLabelAr: 'الصفحات العربية'/);
  assert.match(city, /hreflang=\{isEn \? 'ar' : undefined\}[^>]*><span>\{isEn \? <LangBadge/);
  // the other-language link appears once
  assert.equal(city.match(/\{T\.langLink\}/g).length, 1);
  // Placement: the pills nav is NOT in the header (it pushed the rates table ~280px down on a
  // phone); it is the last block of <main>, after the FAQ section. Breadcrumb stays at the top.
  const tpl = code('src/components/CityPage.astro');
  const header = tpl.slice(tpl.indexOf('<header'), tpl.indexOf('</header>'));
  assert.doesNotMatch(header, /T\.pillsAria|T\.langLink|CITIES\.map/, 'pills nav back in the header');
  assert.match(header, /<nav aria-label=\{T\.crumbAria\}/, 'breadcrumb stays in the header');
  const main = tpl.slice(tpl.indexOf('<main'), tpl.indexOf('</main>'));
  const faqAt = main.indexOf('{T.faqH}');
  const navAt = main.indexOf('<nav aria-label={T.pillsAria}');
  assert.ok(faqAt > 0 && navAt > faqAt, 'pills nav must come after the FAQ');
  assert.match(main.slice(navAt), /^<nav[\s\S]*?<\/nav>\s*$/, 'pills nav is the last block in <main>');
  assert.ok(main.indexOf('<GoldRatesTable') < navAt, 'rates table precedes the pills');
  // LangBadge pills keep their inner text box (no lost space inside inline-flex)
  assert.match(tpl, /hover:border-gray-300`\}><span>\{isEn \? <LangBadge/);
});

test('footer: every text link is a 44px tap target, lists not double-spaced, both languages', () => {
  const f = code('src/components/SiteFooter.astro');
  assert.match(f, /const fl = 'inline-flex items-center min-h-\[44px\] /);
  const tpl = f.slice(f.indexOf('<footer'));
  const anchors = tpl.match(/<a [^>]*>/g);
  // link templates: links, cities, EN arPrices, EN trust, AR trust
  assert.equal(anchors.length, 5, 'footer link template count changed: check the 44px class on any new one');
  for (const a of anchors) assert.match(a, /class=\{fl\}/, `footer link without 44px target: ${a}`);
  assert.doesNotMatch(tpl, /space-y-2\.5/, 'list gap on top of 44px rows balloons the footer');
  // Grouped Arabic structure on /en/ kept: one "Arabic pages" heading, two sub-groups.
  assert.match(tpl, /\{T\.col2\} — <span lang="ar" dir="rtl">\{T\.col2Ar\}<\/span>/);
  assert.match(tpl, /\{T\.pricesLead\}[\s\S]*\{T\.trustLead\}/);
});

test('/en/ navigation: desktop bar English-only; Arabic pages grouped + labelled in drawer and footer', () => {
  const h = read('src/components/SiteHeader.astro');
  const enDesktop = h.slice(h.indexOf('desktop: ['), h.indexOf('drawerLinks: ['));
  assert.doesNotMatch(enDesktop, /21-karat|22-karat|18-karat|bullion|used-gold|zakat|about|ar: true/);
  assert.match(enDesktop, /enCity\('riyadh'\)/);
  assert.match(enDesktop, /\/en\/#calculator/);
  const enDrawer = h.slice(h.indexOf('drawerLinks: ['), h.indexOf('arGroup: {'));
  assert.doesNotMatch(enDrawer, /karat|bullion|used-gold|zakat/, 'English drawer section is English-only');
  assert.match(h, /heading: 'Arabic pages', headingAr: 'الصفحات العربية'/);
  assert.match(h, /href=\{l\.href\} hreflang="ar"[^>]*><LangBadge/);

  const f = read('src/components/SiteFooter.astro');
  const enCol1 = f.slice(f.indexOf("col1: 'Gold prices in English'"), f.indexOf("col2: 'Arabic pages'"));
  assert.doesNotMatch(enCol1, /21-karat|22-karat|18-karat|\/bullion\/|used-gold|zakat|ar: true/);
  assert.match(f, /col2: 'Arabic pages', col2Ar: 'الصفحات العربية'/);
  for (const href of ['/about/', '/contact/', '/privacy-policy/', '/disclaimer/']) {
    assert.match(f, new RegExp(`href: '${href}', text: '[^']+', ar: true`), `EN footer ${href} AR-badged`);
  }
});

test('one body link block per page: no duplicate karat/city link blocks', () => {
  // Checked against the code with comments stripped: the explanatory comment may name the
  // removed block, but no markup, string or component for it may remain.
  const en = code('src/pages/en/index.astro');
  assert.doesNotMatch(en, /More Saudi gold prices/, '/en/ still renders the removed card block');
  assert.doesNotMatch(en, /<RelatedLinks/, '/en/ renders a RelatedLinks block');
  assert.equal(en.match(/<CityLinks /g).length, 1, '/en/ has exactly one CityLinks block');
  assert.doesNotMatch(code('src/pages/index.astro'), /<RelatedLinks/);
  assert.match(read('src/pages/index.astro'), /<CityLinks \/>/);
  const rl = read('src/components/RelatedLinks.astro');
  assert.doesNotMatch(rl, /CityLinks|cities/);
  assert.doesNotMatch(read('src/components/CityLinks.astro'), /variant/);
  // Every Arabic subpage still has its single related block.
  for (const p of ['21-karat', '22-karat', '18-karat', 'bullion', 'used-gold', 'zakat-calculator']) {
    assert.equal(read(`src/pages/${p}.astro`).match(/<RelatedLinks /g).length, 1, p);
  }
});

test('no orphan pages: every page is linked from nav/drawer/footer', () => {
  const chrome = read('src/components/SiteHeader.astro') + read('src/components/SiteFooter.astro');
  for (const href of ['/', '/en/', '/21-karat/', '/22-karat/', '/18-karat/', '/bullion/', '/used-gold/', '/zakat-calculator/', '/about/', '/contact/', '/privacy-policy/', '/disclaimer/']) {
    assert.ok(chrome.includes(`'${href}'`), `${href} not linked from the site chrome`);
  }
});

test('SAR labels: units beside every price hook, SAR in table headers, USD hidden below md', () => {
  const hero = read('src/components/HeroPrices.astro');
  assert.match(hero, /data-chg-abs="21K\.gram_buy" dir="ltr"><\/span>\s*<span class="font-normal">\{T\.cur\}<\/span>/, 'hero delta unit');
  assert.match(hero, /gram_sell`\} \/><\/span> \{T\.cur\}/, 'hero sell unit');
  const chg = read('src/components/ChangeBlock.astro');
  assert.match(chg, /data-chg-abs=\{c\.id\} dir="ltr"><\/span>\s*<span class="text-xs font-normal">\{T\.unit\}<\/span>/, 'delta unit');
  assert.match(chg, /data-chg-yday=\{c\.id\} dir="ltr"><\/span> \{T\.unit\}/, 'yesterday unit');
  const rates = read('src/components/GoldRatesTable.astro');
  assert.match(rates, /'Buy from shop \(SAR\)', 'Sell to shop \(SAR\)', 'Buy price \(USD\)'/);
  assert.match(rates, /\(ر\.س\)', 'سعر البيع للمحل \(ر\.س\)'/);
  assert.match(rates, /const usdCol = 'hidden md:table-cell'/);
  const bullion = read('src/components/BullionPoundsTable.astro');
  assert.doesNotMatch(bullion, /hidden sm:inline/, 'unit hidden on mobile');
  assert.match(bullion, /'Buy from shop \(SAR\)', 'Sell to shop \(SAR\)'/);
  assert.match(read('src/components/GoldCalculator.astro'), /SAR per gram, optional/);
  assert.match(read('src/components/GoldCalculator.astro'), /ر\.س\/جرام، اختياري/);
  assert.match(read('src/components/StickyPriceBar.astro'), /24K\.gram_buy" \/><\/span>\s*<span[^>]*>\{T\.cur\}/);
  const chart = read('src/components/GoldChart.astro');
  assert.match(chart, /USD_SAR_PEG/);
  assert.match(chart, /symbol": "OANDA:XAUUSD"/, 'TradingView symbol unchanged');
  for (const p of SRC) assert.doesNotMatch(read(p), /\(now \$|spot price <span[^>]*>\$/, `${p}: bare $ spot`);
});

test('thousands separators in copy: no ungrouped 1000+ weights', () => {
  for (const p of [...SRC.filter((p) => p.endsWith('.astro')), 'public/llms.txt']) {
    assert.doesNotMatch(read(p), /\b\d{4,}\s*(جرام|grams?\b|g\b)/, `${p}: ungrouped weight`);
  }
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

test('Arabic typography: Plex Arabic everywhere, zero letter-spacing, normal font loading', () => {
  const layout = read('src/layouts/Layout.astro');
  // Normal stylesheet loading (media=print onload swap left Arabic in Naskh fallback).
  assert.match(layout, /family=IBM\+Plex\+Sans\+Arabic:wght@400;500;600;700/);
  assert.match(code('src/layouts/Layout.astro'), /<link rel="stylesheet" href=\{fontHref\} \/>/);
  assert.doesNotMatch(code('src/layouts/Layout.astro'), /media="print"/);
  assert.match(layout, /html\[lang='ar'\] body \{ line-height: 1\.8; \}/);
  assert.match(layout, /html\[lang='ar'\] h1, html\[lang='ar'\] h2, html\[lang='ar'\] h3 \{ line-height: 1\.35; \}/);
  // Letter-spacing breaks Arabic joining: hard guard must stay.
  assert.match(layout, /html\[lang='ar'\] \*, \[lang='ar'\], \[lang='ar'\] \* \{ letter-spacing: 0 !important;/);
  // tracking-tight only behind an English condition in shared components.
  assert.doesNotMatch(code('src/components/PageTitle.astro'), /class="[^"]*tracking-tight/);
  assert.doesNotMatch(code('src/components/SiteHeader.astro'), /class="[^"]*tracking-tight/);
});
