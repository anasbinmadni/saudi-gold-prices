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
  for (const p of ['src/components/HeroPrices.astro']) { // ChangeBlock deleted round 11 (folded into hero cards)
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
  assert.match(city, /min-h-\[48px\][^']*rounded-full/, '48px pill targets');
  assert.match(city, /flex flex-wrap gap-2/, 'pills wrap');
  assert.match(city, /aria-current="page"/);
  assert.doesNotMatch(city, /citiesH|moreH|T\.more\b|zakatCta|others\.map/, 'old card navs / aside CTA');
  // Round 14: EN karat pills link the English karat pages (en: true, no AR badge)
  assert.match(city, /pagesLabel: 'By karat and type'/);
  assert.match(city, /href: '\/en\/21-karat\/', text: '21K', en: true/);
  assert.match(city, /href: '\/en\/used-gold\/', text: 'Used gold', en: true/);
  assert.match(city, /hreflang=\{isEn && !l\.en \? 'ar' : undefined\}[^>]*><span>\{isEn && !l\.en \? <LangBadge/);
  // the other-language link appears once
  assert.equal(city.match(/\{T\.langLink\}/g).length, 1);
  // Placement (round 9): the compact CITY switcher sits directly under the H1 (before the
  // instant answer and hero cards); the karat / section pills + lang link stay the last block
  // of <main>, after the FAQ. One city list per page: CITIES.map appears exactly once.
  const tpl = code('src/components/CityPage.astro');
  const header = tpl.slice(tpl.indexOf('<header'), tpl.indexOf('</header>'));
  assert.doesNotMatch(header, /T\.pillsAria|T\.langLink|T\.pages\.map/, 'karat pills nav back in the header');
  assert.match(header, /<nav aria-label=\{T\.crumbAria\}/, 'breadcrumb stays in the header');
  assert.equal(tpl.match(/CITIES\.map/g).length, 1, 'one city pill list per page');
  const h1At = header.indexOf('<PageTitle');
  const citiesAt = header.indexOf('<nav aria-label={T.citiesAria}');
  assert.ok(h1At > 0 && citiesAt > h1At, 'city switcher comes after the H1');
  assert.ok(citiesAt < header.indexOf('id="instant-answer"'), 'city switcher precedes the answer');
  assert.ok(citiesAt < header.indexOf('<HeroPrices'), 'city switcher precedes the hero cards');
  const cityNav = header.slice(citiesAt, header.indexOf('</nav>', citiesAt));
  assert.match(cityNav, /aria-current=\{o\.slug === city\.slug \? 'page' : undefined\}/, 'current city marked');
  assert.match(cityNav, /min-h-\[48px\]/, '48px hit area');
  assert.match(cityNav, /flex flex-wrap/, 'wraps at 360px');
  assert.match(cityNav, /\{o\.name\[lang\]\}/, 'same-language city names');
  assert.doesNotMatch(tpl.slice(tpl.indexOf('<main')), /pills-cities|T\.citiesLabel/, 'no second city list at the bottom');
  const main = tpl.slice(tpl.indexOf('<main'), tpl.indexOf('</main>'));
  const faqAt = main.indexOf('{T.faqH}');
  const navAt = main.indexOf('<nav aria-label={T.pillsAria}');
  assert.ok(faqAt > 0 && navAt > faqAt, 'pills nav must come after the FAQ');
  assert.match(main.slice(navAt), /^<nav[\s\S]*?<\/nav>\s*$/, 'pills nav is the last block in <main>');
  assert.ok(main.indexOf('<GoldRatesTable') < navAt, 'rates table precedes the pills');
  // LangBadge pills keep their inner text box (no lost space inside inline-flex)
  assert.match(tpl, /hover:border-gray-300`\}><span>\{isEn && !l\.en \? <LangBadge/);
});

test('footer: every text link is a 48px tap target, lists not double-spaced, both languages', () => {
  const f = code('src/components/SiteFooter.astro');
  assert.match(f, /const fl = 'inline-flex items-center min-h-\[48px\] /);
  const tpl = f.slice(f.indexOf('<footer'));
  const anchors = tpl.match(/<a [^>]*>/g);
  // link templates: links, cities, EN arPrices, EN trust, AR trust
  assert.equal(anchors.length, 5, 'footer link template count changed: check the 48px class on any new one');
  for (const a of anchors) assert.match(a, /class=\{fl\}/, `footer link without 48px target: ${a}`);
  assert.doesNotMatch(tpl, /space-y-2\.5/, 'list gap on top of 44px rows balloons the footer');
  // Grouped Arabic structure on /en/ kept: one "Arabic pages" heading, two sub-groups.
  // Round 15: duplicated Arabic half of the heading removed.
  assert.match(tpl, /<h3 class="text-ink font-semibold text-sm mb-1">\{T\.col2\}<\/h3>/);
  assert.doesNotMatch(f, /col2Ar/);
  assert.match(tpl, /\{T\.pricesLead\}[\s\S]*\{T\.trustLead\}/);
});

test('/en/ navigation: desktop bar English-only; Arabic pages grouped + labelled in drawer and footer', () => {
  const h = read('src/components/SiteHeader.astro');
  const enDesktop = h.slice(h.indexOf('desktop: ['), h.indexOf('drawerLinks: ['));
  assert.doesNotMatch(enDesktop, /'\/(21|22|18|24)-karat\/'|'\/bullion\/'|'\/used-gold\/'|zakat|about|ar: true/, 'EN desktop links English pages only (round 14 karat pages included)');
  assert.match(enDesktop, /'\/en\/21-karat\/'/, 'EN desktop 21K -> English karat page');
  assert.match(enDesktop, /'\/en\/bullion\/'/, 'EN desktop bullion -> English bullion page');
  assert.match(enDesktop, /enCity\('riyadh'\)/);
  assert.match(enDesktop, /'\/en\/gold-calculator\/'/, 'EN desktop calculator -> calculator page');
  const enDrawer = h.slice(h.indexOf('drawerLinks: ['), h.indexOf('arGroup: {'));
  assert.doesNotMatch(enDrawer, /'\/(21|22|18|24)-karat\/'|'\/bullion\/'|'\/used-gold\/'|'\/zakat-calculator\/'/, 'English drawer section is English-only');
  assert.match(enDrawer, /'\/en\/24-karat\/'/, 'EN drawer 24K -> English karat page');
  assert.match(enDrawer, /'\/en\/zakat\/'/, 'EN drawer zakat -> English zakat page');
  assert.match(enDrawer, /'\/en\/bullion\/'/);
  assert.match(h, /heading: 'Arabic pages',/);
  assert.doesNotMatch(h, /headingAr/, 'round-15 duplicate Arabic heading half removed');
  assert.match(h, /href=\{l\.href\} hreflang="ar"[^>]*><LangBadge/);

  const f = read('src/components/SiteFooter.astro');
  const enCol1 = f.slice(f.indexOf("col1: 'Gold prices in English'"), f.indexOf("col2: 'Arabic pages'"));
  assert.doesNotMatch(enCol1, /'\/(21|22|18|24)-karat\/'|'\/bullion\/'|'\/used-gold\/'|'\/zakat-calculator\/'|ar: true/, 'EN footer col1 English only');
  assert.match(enCol1, /'\/en\/used-gold\/'/, 'EN footer used gold -> English page');
  assert.match(enCol1, /'\/en\/zakat\/'/, 'EN footer zakat -> English zakat page');
  assert.match(enCol1, /'\/en\/bullion\/'/, 'EN footer bullion -> English bullion page');
  assert.match(f, /col2: 'Arabic pages',/);
  for (const href of ['/en/about/', '/en/contact/', '/en/privacy-policy/', '/en/disclaimer/', '/en/terms/']) {
    assert.match(f, new RegExp(`href: '${href}', text: '[^']+' \}`), `EN footer ${href} English, unbadged`);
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
  assert.doesNotMatch(read('src/components/CityLinks.astro'), /variant/);
  // Round-10: duplicate pre-footer block deleted — no RelatedLinks anywhere; the footer
  // is the one link block at page end (orphan test below proves pages stay linked).
  assert.equal(existsSync(join(root, 'src/components/RelatedLinks.astro')), false);
  for (const p of SRC) assert.doesNotMatch(code(p), /RelatedLinks/, `${p} still references RelatedLinks`);
});

test('no orphan pages: every page is linked from nav/drawer/footer', () => {
  const chrome = read('src/components/SiteHeader.astro') + read('src/components/SiteFooter.astro');
  for (const href of ['/', '/en/', '/21-karat/', '/22-karat/', '/18-karat/', '/24-karat/', '/bullion/', '/used-gold/', '/zakat-calculator/', '/about/', '/contact/', '/privacy-policy/', '/disclaimer/', '/en/about/', '/en/contact/', '/en/privacy-policy/', '/en/disclaimer/', '/en/bullion/', '/en/methodology/', '/en/zakat/', '/en/21-karat/', '/en/22-karat/', '/en/18-karat/', '/en/24-karat/', '/en/used-gold/', '/gold-calculator/', '/en/gold-calculator/', '/en/14k-gold-price-per-gram/', '/methodology/', '/terms/', '/en/terms/']) {
    assert.ok(chrome.includes(`'${href}'`), `${href} not linked from the site chrome`);
  }
});

test('SAR labels: units beside every price hook, SAR in table headers, USD hidden below md', () => {
  const hero = read('src/components/HeroPrices.astro');
  assert.match(hero, /data-chg-abs=\{`\$\{c\.key\}\.gram_buy`\} dir="ltr"><\/span>\s*<span class="font-normal">\{T\.cur\}<\/span>/, 'hero delta unit');
  assert.match(hero, /gram_sell`\} \/><\/span> \{T\.cur\}/, 'hero sell unit');
  // Round 11: yesterday line folded into hero cards.
  assert.match(hero, /data-chg-yday=\{`\$\{c\.key\}\.gram_buy`\} dir="ltr"><\/span> \{T\.cur\}/, 'yesterday unit in hero card');
  assert.equal(existsSync(join(root, 'src/components/ChangeBlock.astro')), false, 'ChangeBlock deleted');
  assert.equal(existsSync(join(root, 'src/components/InstantAnswer.astro')), false, 'InstantAnswer deleted');
  const rates = read('src/components/GoldRatesTable.astro');
  assert.match(rates, /'Buy from shop \(SAR\)', 'Sell to shop \(SAR\)', 'Buy price \(USD\)'/);
  assert.match(rates, /\(ر\.س\)', 'سعر البيع للمحل \(ر\.س\)'/);
  assert.match(rates, /const usdCol = 'col-usd hidden md:table-cell'/);
  const bullion = read('src/components/BullionPoundsTable.astro');
  assert.doesNotMatch(bullion, /hidden sm:inline/, 'unit hidden on mobile');
  assert.match(bullion, /'Buy from shop \(SAR\)', 'Sell to shop \(SAR\)'/);
  assert.match(read('src/components/GoldCalculator.astro'), /SAR per gram, optional/);
  assert.match(read('src/components/GoldCalculator.astro'), /ر\.س\/جرام، اختياري/);
  // Sticky bar: both gram prices carry the per-gram unit (SAR/g, ر.س/جرام), never bare SAR.
  const bar = read('src/components/StickyPriceBar.astro');
  assert.match(bar, /21K\.gram_buy" \/><\/span>\s*<span[^>]*>\{T\.unit\}/);
  assert.match(bar, /24K\.gram_buy" \/><\/span>\s*<span[^>]*>\{T\.unit\}/);
  assert.match(bar, /unit: 'SAR\/g'/);
  assert.match(bar, /unit: 'ر\.س\/جرام'/);
  assert.doesNotMatch(bar, /\{T\.cur\}/);
  const chart = read('src/components/GoldChart.astro');
  assert.match(chart, /USD_SAR_PEG/);
  assert.doesNotMatch(chart, /TradingView|OANDA/, 'round 11: no TradingView USD widget');
  assert.match(chart, /data-chart-karat/, 'chart karat pills');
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

test('one spelling: "souq" / "souqs" everywhere visible (generic and proper names), never "souk"', () => {
  const files = [...SRC, 'public/llms.txt'];
  for (const p of files) {
    // Strip comments and the `souks` data property / heading-key identifiers; everything
    // left is visible copy (text, meta, FAQ, JSON-LD source strings).
    const s = read(p)
      .replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\bsouks(?=:)|\.souks\b|\bsouksH\b/g, '');
    assert.doesNotMatch(s, /\bsouks?\b/i, `${p}: "souk" spelling in visible text`);
  }
  assert.match(read('src/lib/cities.js'), /A traditional souq in central Riyadh/);
  assert.match(read('src/components/CityLinks.astro'), /its own gold souqs/);
});

test('icons: one Lucide system at stroke 1.5, no ad-hoc SVG or emoji', () => {
  const icon = read('src/components/Icon.astro');
  assert.match(icon, /stroke-width="1\.5"/);
  for (const name of ['menu', 'x']) assert.match(icon, new RegExp(`\\b${name}: '`));
  for (const p of SRC) {
    // Round 11 exemptions: chart plot SVG + delta-pill arrow SVG are data
    // graphics, not icons; every other inline SVG still banned.
    if (/Icon\.astro|BrandMark\.astro|GoldChart\.astro|HeroPrices\.astro/.test(p)) continue;
    const s = read(p);
    assert.doesNotMatch(s, /<svg/, `${p}: inline SVG outside Icon.astro`);
    assert.doesNotMatch(s, /\p{Extended_Pictographic}/u, `${p}: emoji`);
  }
});

// ---- Mobile P0 (2026-12-30 Gemini mobile audit) ----

test('hero: all four cards carry the same delta pill (per-karat hooks, SAR beside them)', () => {
  const hero = code('src/components/HeroPrices.astro');
  const tpl = hero.split('---').slice(2).join('---');
  assert.doesNotMatch(tpl, /c\.hl && \(\s*<p data-chg-block/, 'delta line must not be 21K-only');
  assert.match(tpl, /<p data-chg-block data-state="none"[^>]*h-4[^>]*>/, 'height-reserved line');
  for (const attr of ['data-chg-row', 'data-chg-abs', 'data-chg-pct']) {
    assert.match(tpl, new RegExp(`${attr}=\\{\`\\$\\{c\\.key\\}\\.gram_buy\`\\}`), `${attr} per karat`);
  }
  assert.match(hero, /\{ k: 21, key: '21K'[\s\S]*key: '24K'[\s\S]*key: '22K'[\s\S]*key: '18K'/);
});

test('hero delta rows: every karat id is filled by the shared change view (edge + browser)', async () => {
  const { CHANGE_ROWS, OPTIONAL_CHANGE_ROWS, OPTIONAL_CHANGE_KEYS } = await import('../src/lib/prices.js');
  for (const k of ['21K', '24K', '22K', '18K']) {
    const id = `${k}.gram_buy`;
    assert.ok(id in CHANGE_ROWS || id in OPTIONAL_CHANGE_ROWS, `${id} has no change row`);
  }
  assert.deepEqual(OPTIONAL_CHANGE_KEYS, ['22K.gram_buy', '18K.gram_buy']);
  // Both fillers set data-dir / abs / pct for ANY row id the view returns (no 21K special case).
  const mw = read('functions/_middleware.js');
  assert.match(mw, /\.on\('\[data-chg-row\]', row\('data-chg-row'/);
  assert.match(mw, /\.on\('\[data-chg-abs\]', row\('data-chg-abs'/);
  const live = read('src/scripts/live-prices.js');
  assert.match(live, /each\('data-chg-row', \(el, r\) => \{ el\.dataset\.dir = r\.dir; \}\)/);
  // Round 14: the middleware's one 21K reference is the SSR history table's live
  // value, not the change filler; the filler itself stays karat-generic.
  assert.equal(mw.match(/21K\.gram_buy/g).length, 1, 'only the SSR history live value names 21K');
  assert.match(mw, /historyTableView\(await readHistory\(kv, 30, now\), lang, now, 21, readPrice\(data, '21K\.gram_buy'\)\)/);
  assert.doesNotMatch(live, /21K\.gram_buy/, 'browser filler hard-codes a karat');
  // A row with no comparison value stays hidden even when the block is "ok".
  assert.match(read('src/layouts/Layout.astro'), /\.chg-fill\[data-chg-row\]\[data-dir='none'\], \[data-chg-row\]\[data-dir='none'\] \.chg-fill \{ visibility: hidden; \}/);
});

test('form fields: 16px text and 48px tall everywhere (no iOS focus zoom)', () => {
  let n = 0;
  for (const p of SRC.filter((f) => f.endsWith('.astro'))) {
    for (const tag of code(p).match(/<(input|select|textarea)\b[^>]*>/g) || []) {
      n++;
      assert.match(tag, /\btext-base\b/, `${p}: field without 16px text: ${tag.slice(0, 80)}`);
      assert.doesNotMatch(tag, /\btext-(xs|sm)\b/, `${p}: field under 16px`);
      assert.match(tag, /min-h-\[48px\]/, `${p}: field under 48px`);
    }
  }
  assert.ok(n >= 4, `expected the 3 calculator fields + the zakat field template, found ${n}`);
  assert.match(read('src/layouts/Layout.astro'), /:is\(input:not\(\[type='checkbox'\]\):not\(\[type='radio'\]\), select, textarea\) \{ font-size: 16px; min-height: 48px; \}/);
  assert.match(read('src/components/GoldCalculator.astro'), /const btn = 'min-h-\[48px\] /);
});

test('tap targets: no 44px leftovers; inline sentence links get the 48px tap-inline box', () => {
  for (const p of SRC) {
    const s = code(p);
    assert.doesNotMatch(s, /min-h-\[44px\]|\bw-11 h-11\b/, `${p}: 44px target`);
    for (const a of s.match(/<a [^>]*>/g) || []) {
      const cls = (a.match(/class=(?:"([^"]*)"|\{`([^`]*)`\}|\{(\w+)\})/) || []).slice(1).find(Boolean) || '';
      const ok = /tap-inline|min-h-\[48px\]|min-h-\[2\.5rem\]|\bp-[34]\b|\bpy-3\b|\{(fl|pill)\}|\$\{pill\}|^(fl|pill)$/.test(cls) || /\{(fl|pill)\}/.test(a);
      assert.ok(ok, `${p}: link without a 48px target: ${a.slice(0, 120)}`);
    }
  }
  const css = read('src/layouts/Layout.astro');
  assert.match(css, /a\.tap-inline \{ padding-block: calc\(24px - 0\.5em\); \}/);
  assert.match(read('src/components/SourceLine.astro'), /href=\{isEn \? '\/en\/methodology\/' : '\/methodology\/'\} class="tap-inline [^"]*">\{isEn \? 'Calculation method'/, 'calculation method -> same-language methodology page, no AR badge');
  for (const city of ['riyadh', 'jeddah', 'dammam']) {
    assert.match(read('src/pages/en/index.astro'), new RegExp(`href="/en/gold-price-in-${city}/" class="tap-inline `));
  }
});

test('header: <=60px bar, logo + language switch + hamburger, all 48px', () => {
  const h = read('src/components/SiteHeader.astro');
  assert.match(h, /flex justify-between items-center h-14 gap-3/, '56px bar');
  assert.match(h, /<a href=\{nav\.home\} class="[^"]*min-h-\[48px\]/);
  assert.match(h, /hreflang=\{nav\.switchLang\}[^>]*class="shrink-0 inline-flex items-center justify-center min-h-\[48px\] min-w-\[48px\]/);
  assert.match(h, /id="nav-open" class="md:hidden inline-flex items-center justify-center w-12 h-12/);
  assert.match(h, /id="nav-close" class="inline-flex items-center justify-center w-12 h-12/);
});

test('rates table: USD th + td hidden below md (768px) via the same class pair', () => {
  const t = read('src/components/GoldRatesTable.astro');
  assert.match(t, /const usdCol = 'col-usd hidden md:table-cell'/);
  assert.match(t, /i === 3 && usdCol/, 'USD header cell');
  assert.match(t, /\$\{td\} \$\{usdCol\}/, 'USD body cells');
  // No other table on the site has a USD column.
  for (const p of SRC.filter((f) => f !== 'src/components/GoldRatesTable.astro')) {
    const s = code(p);
    for (const table of s.match(/<table[\s\S]*?<\/table>/g) || []) {
      assert.doesNotMatch(table, /\(USD\)|usdBuy|\$<Price/, `${p}: USD column outside GoldRatesTable`);
    }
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

test('separators: no glued label+value in the DOM text (CSS-only colons / badges / links)', () => {
  // Hero yesterday line: "Yesterday: 375.75 SAR" colon is literal text.
  const hero = read('src/components/HeroPrices.astro');
  assert.match(hero, /<span data-chg-ylabel><\/span>: <span data-chg-yday=/);
  assert.doesNotMatch(hero + read('src/layouts/Layout.astro'), /chg-colon/);
  // LangBadge: visible "AR" is generated content, so DOM text reads "21K (Arabic)".
  const badge = read('src/components/LangBadge.astro');
  assert.match(badge, /<span class="lang-badge" data-badge="AR" aria-hidden="true"><\/span>/);
  assert.doesNotMatch(badge, />AR</);
  assert.match(read('src/layouts/Layout.astro'), /\.lang-badge::before \{ content: attr\(data-badge\); \}/);
  // Desktop header nav: whitespace between adjacent links ("Riyadh Jeddah").
  assert.match(read('src/components/SiteHeader.astro'), /\{l\.text\}<\/a>\{' '\}<\/>/);
});

test('round-10: EN trust + bullion pages exist, chart SSR summary, tabular pills', () => {
  for (const s of ['about', 'contact', 'privacy-policy', 'disclaimer', 'bullion']) {
    const page = read(`src/pages/en/${s}.astro`);
    assert.match(page, /lang="en"/, `/en/${s}/ lang`);
    const title = page.match(/title="([^"]+)"/)[1];
    const desc = page.match(/description="([^"]+)"/)[1];
    assert.ok(title.length <= 55, `/en/${s}/ title ${title.length} > 55`);
    assert.ok(desc.length <= 140, `/en/${s}/ description ${desc.length} > 140`);
  }
  const chart = read('src/components/GoldChart.astro');
  assert.match(chart, /data-chart-summary/, 'SSR chart summary line');
  for (const k of ['spot_usd_oz', '24K.gram_buy', '21K.gram_buy']) {
    assert.ok(chart.includes(`<Price k="${k}"`), `chart summary hook ${k}`);
  }
  // Tabular figures on pill surfaces (delta pill, city pills) + root rule.
  assert.match(read('src/components/HeroPrices.astro'), /chg-pill[^\"]*tabular-nums/);
  assert.match(read('src/components/CityPage.astro'), /rounded-full border text-sm font-medium tabular-nums/);
  assert.match(read('src/components/Price.astro'), /'tabular-nums'/);
});

test('round-11: SAR/g chart pills, USD toggle, jump links, no mobile ticker, methodology, guide cards', () => {
  const chart = read('src/components/GoldChart.astro');
  assert.match(chart, /const karats = \[21, 24\]/, 'round-13: 21K/24K toggle, 21K default first');
  assert.match(chart, /aria-pressed=\{k === 21/, '21K pill pressed by default');
  assert.match(chart, /const ranges = \[1, 7, 30, 365\]/, 'round-13: 1D/7D/30D/1Y range pills');
  assert.match(chart, /min-h-\[48px\]/, '48px pills');
  assert.match(chart, /\/api\/gold-daily/, 'history endpoint');
  const rates = read('src/components/GoldRatesTable.astro');
  assert.match(rates, /data-cur-btn="usd"/, 'USD toggle');
  assert.match(rates, /data-currency='usd'\] \.col-usd/, 'mobile USD column rule');
  const jump = read('src/components/JumpLinks.astro');
  assert.match(jump, /sticky top-14/, 'sticky under header');
  for (const href of ['#rates-heading', '#calculator', '#bullion-heading', '#chart', '#faq']) {
    assert.ok(jump.includes(href), `jump link ${href}`);
  }
  for (const p of ['src/pages/index.astro', 'src/pages/en/index.astro', 'src/components/CityPage.astro']) {
    assert.match(read(p), /<JumpLinks/, `${p} jump links`);
    assert.doesNotMatch(code(p), /<InstantAnswer|<ChangeBlock/, `${p} recap/yesterday deleted`);
  }
  const bar = read('src/components/StickyPriceBar.astro');
  assert.match(bar, /hidden sm:block lg:hidden/, 'no floating ticker on phones');
  assert.match(read('src/components/LiveTimeBadge.astro'), /live-dot/, 'live dot');
  assert.match(read('src/components/HeroPrices.astro'), /chg-svg/, 'delta SVG pill');
  const meth = read('src/pages/en/methodology.astro');
  assert.match(meth, /lang="en"/);
  assert.ok(meth.match(/title="([^"]+)"/)[1].length <= 55, 'methodology title <=55');
  assert.ok(meth.match(/description="([^"]+)"/)[1].length <= 140, 'methodology meta <=140');
  assert.match(read('src/components/SiteFooter.astro'), /\/en\/methodology\//, 'footer methodology');
  assert.match(read('src/components/SiteHeader.astro'), /\/en\/methodology\//, 'drawer methodology');
  for (const p of ['src/pages/index.astro', 'src/pages/en/index.astro']) {
    assert.match(read(p), /guide-card/, `${p} guide cards`);
  }
  // City H2 merge: same-price heading is H3, market/making/FAQ stay H2.
  const city = read('src/components/CityPage.astro');
  assert.match(city, /<h3[^>]*>.*\{T\.sameH\}/, 'same-price H3');
  assert.doesNotMatch(city, /<h2[^>]*>.*\{T\.sameH\}/, 'same-price not H2');
});

test('round-12: history table, WhatsApp quote + honest alert, ad slots, EN zakat, methodology', () => {
  const chart = read('src/components/GoldChart.astro');
  assert.match(chart, /data-history/, 'history block below chart');
  assert.match(chart, /data-hist-body/, 'historical HTML table body');
  assert.match(chart, /data-hist-summary/, 'period high/low summary');
  assert.match(chart, /renderHistory\(unit, kLabel\)/, 'round-13: fixed 30-day table follows selected karat');
  assert.match(chart, /Period high/, 'period high label');
  const calc = read('src/components/GoldCalculator.astro');
  assert.match(calc, /id="calc-share-wa" href="https:\/\/wa\.me\/\?text=/, 'WhatsApp quote anchor');
  assert.match(calc, /encodeURIComponent\(lines\.join/, 'quote text encoded');
  assert.match(calc, /data-rate-alert/, '21K alert block');
  assert.match(calc, /localStorage\.setItem\(ALERT_KEY/, 'alert stored on device only');
  assert.match(calc, /no message is sent/, 'honest alert limits EN');
  assert.match(calc, /id="alert-wa" href="https:\/\/wa\.me\/\?text=/, 'WhatsApp self-send');
  assert.doesNotMatch(calc, /fetch\([^)]*alert/i, 'no fake alert backend');
  const ad = read('src/components/AdBanner.astro');
  assert.match(ad, /h-\[90px\]/, 'horizontal slot fixed 90px reserved');
  assert.match(ad, /h-\[600px\]/, 'vertical slot fixed 600px reserved');
  assert.doesNotMatch(ad, /hidden/, 'ad slot no longer zero-size hidden');
  for (const p of ['src/pages/index.astro', 'src/pages/en/index.astro', 'src/components/CityPage.astro']) {
    const src = read(p);
    assert.ok(src.indexOf('<GoldRatesTable') < src.indexOf('<AdBanner', src.indexOf('<GoldRatesTable')), `${p} post-table ad slot`);
  }
  const zakat = read('src/pages/en/zakat.astro');
  assert.match(zakat, /lang="en"/);
  assert.ok(zakat.match(/title="([^"]+)"/)[1].length <= 55, 'en zakat title <=55');
  assert.ok(zakat.match(/description="([^"]+)"/)[1].length <= 140, 'en zakat meta <=140');
  assert.match(zakat, /<Price k="24K\.gram_buy" m=\{NISAB\} \/> SAR/, 'live SAR nisab inline');
  assert.match(zakat, /assessZakat/, 'same zakat logic as Arabic');
  assert.match(read('src/pages/en/index.astro'), /href="\/en\/zakat\/" class="tap-inline[^>]*>Work out zakat/, 'EN home zakat link English');
  assert.match(read('src/components/CityPage.astro'), /'\/en\/zakat\/', text: 'Zakat', en: true/, 'city EN zakat pill');
  const meth = read('src/pages/en/methodology.astro');
  assert.match(meth, /24\/24/, '24/24 formula clarified');
  assert.match(meth, /does not multiply by 0\.999/, '99.9% label vs formula');
  assert.match(meth, /stale or unavailable/, 'API staleness fallback section');
  assert.match(meth, /does not invent a price/, 'fallback never invented');
});

test('round-13: 1D/7D/30D/1Y chart, 21/24 toggle, verified 30-day closes, daily cron', () => {
  const chart = read('src/components/GoldChart.astro');
  assert.match(chart, /d === 365 \? '1Y'/, '1Y pill label');
  assert.match(chart, /range === 1/, '1D branch');
  assert.match(chart, /body\.intraday/, '1D bound to recorded intraday points');
  assert.match(chart, /last 30 days \(SAR\/g\)/, 'fixed 30-day closing table heading');
  assert.match(chart, /of the last 30 days recorded/, 'recorded-day count stated');
  assert.match(chart, /data-hist-source/, 'table source line');
  assert.match(chart, /daily close/, 'daily close stated on page');
  assert.doesNotMatch(chart, /const ranges = \[7, 30, 90\]/, 'old ranges gone');
  const api = read('functions/api/gold-daily.js');
  assert.match(api, /readHistory\(kv, 365\)/, 'history extended to 1Y');
  assert.match(api, /readIntraday/, 'intraday served');
  const cron = read('.github/workflows/daily-close.yml');
  assert.match(cron, /cron: '50 20 \* \* \*'/, 'daily 20:50 UTC = 23:50 Riyadh');
  assert.match(cron, /saudigoldrates\.com\/\?daily-close=1/, 'cron visits price page to record close');
  assert.match(cron, /api\/gold-daily/, 'cron verifies the record');
  assert.match(read('src/pages/en/methodology.astro'), /daily close|day’s close/, 'methodology states daily close');
});

test('round-14: range gating, SSR history, browser-only reminder, EN karat/used pages, provider', () => {
  const chart = read('src/components/GoldChart.astro');
  assert.match(chart, /disabled=\{d === 30 \|\| d === 365\}/, '30D/1Y rendered disabled until enough closes');
  assert.match(chart, /aria-pressed=\{d === 7/, '7D default while history builds');
  assert.match(chart, /data-range-note/, 'honest unlock note');
  assert.match(chart, /30D unlocks at 20 recorded days, 1Y at 180/, 'unlock thresholds stated');
  assert.match(chart, /var minFor = \{ 30: 20, 365: 180 \}/, 'gating thresholds in JS');
  const mw = read('functions/_middleware.js');
  assert.match(mw, /historyTableView/, 'SSR history table in middleware');
  assert.match(mw, /\[data-hist-body\]/, 'rows injected into served HTML');
  assert.match(mw, /\[data-hist-summary\]/, 'summary injected server-side');
  const calc = read('src/components/GoldCalculator.astro');
  assert.match(calc, /browser-only reminder \(not a server alert\)/, 'reminder honestly labelled EN');
  assert.match(calc, /There is no server alert and no message is sent/, 'no fake backend claim');
  assert.doesNotMatch(calc, /price alert \(on this device\)/, 'old alert wording gone');
  for (const k of [18, 21, 22, 24]) {
    assert.ok(read(`src/pages/en/${k}-karat.astro`).includes(`<EnKaratPage karat={${k}} />`), `/en/${k}-karat/ page`);
  }
  const karat = read('src/components/EnKaratPage.astro');
  assert.match(karat, /lang="en"/);
  assert.match(karat, /pricesInHtml/, 'EN karat snapshot prices');
  assert.ok('24K Gold Price in Saudi Arabia Today | SAR/g'.length <= 55, 'karat title <=55');
  for (const d of karat.matchAll(/desc: '([^']+)'/g)) assert.ok(d[1].length <= 140, `karat desc ${d[1].length} > 140`);
  const used = read('src/pages/en/used-gold.astro');
  assert.match(used, /lang="en"/);
  assert.ok(used.match(/title="([^"]+)"/)[1].length <= 55, 'used title <=55');
  assert.ok(used.match(/description="([^"]+)"/)[1].length <= 140, 'used desc <=140');
  assert.match(used, /<Price k=\{row\.k\}/, 'used sell rates live');
  const ar24 = read('src/pages/24-karat.astro');
  assert.ok(ar24.match(/title="([^"]+)"/)[1].length <= 55, 'AR 24K title <=55');
  assert.ok(ar24.match(/description="([^"]+)"/)[1].length <= 140, 'AR 24K desc <=140');
  const meth = read('src/pages/en/methodology.astro');
  assert.match(meth, /Spot price provider: Gold API/, 'provider named');
  assert.match(meth, /PRICE_SOURCE_HOST/, 'provider host from siteFacts');
  assert.match(meth, /TROY_OUNCE_G/, '31.1035 constant in formula');
  assert.match(read('src/lib/siteFacts.js'), /PRICE_SOURCE_HOST = 'api\.gold-api\.com'/, 'verified provider host');
  assert.match(read('src/lib/siteFacts.js'), /TROY_OUNCE_G = 31\.1035/, 'formula constant');
  assert.match(read('src/pages/about.astro'), /Gold API/, 'Arabic provider named');
});

test('round-15: EN karat ad label + Arabic link, provider everywhere, alerts honest', () => {
  const karat = read('src/components/EnKaratPage.astro');
  assert.match(karat, /<AdBanner lang="en" \/>/, 'EN karat ad label in English, not Arabic');
  assert.doesNotMatch(karat, /<AdBanner \/>/, 'no default Arabic ad label on EN karat');
  assert.match(karat, /hreflang="ar" lang="ar" dir="rtl"/, 'EN karat Arabic counterpart link');
  assert.match(read('src/pages/en/used-gold.astro'), /<AdBanner lang="en" \/>/, 'EN used-gold ad label English');
  const src = read('src/components/SourceLine.astro');
  assert.match(src, /spot price provider Gold API \(\$\{PRICE_SOURCE_HOST\}\)/, 'provider named on every SourceLine page');
  assert.match(src, /مزود السعر الفوري Gold API/, 'provider named in Arabic SourceLine');
  const city = read('src/components/CityPage.astro');
  assert.match(city, /provider Gold API \(\$\{PRICE_SOURCE_HOST\}\)/, 'city EN provider');
  assert.match(city, /من مزود Gold API/, 'city AR provider');
  assert.match(read('src/pages/en/zakat.astro'), /PRICE_SOURCE_HOST/, 'EN zakat provider constant');
  assert.match(read('src/pages/zakat-calculator.astro'), /PRICE_SOURCE_HOST/, 'AR zakat provider constant');
  assert.doesNotMatch(read('src/components/KaratPageEn.astro'), /31\.10 grams/, 'no rounded 31.10 inconsistency');
  const calc = read('src/components/GoldCalculator.astro');
  assert.match(calc, /Server web-push assessed round 15 and NOT built/, 'push blockers documented');
  assert.match(calc, /browser-only reminder \(not a server alert\)/, 'reminder still honestly labelled');
  assert.doesNotMatch(calc, /serviceWorker|PushManager/, 'no half-built push code');
});

test('content 2026-12-30: no em dash in rendered / executed source (comments exempt), llms.txt included', () => {
  for (const p of SRC) assert.doesNotMatch(code(p), /\u2014/, `${p}: em dash outside a comment`);
  assert.doesNotMatch(read('public/llms.txt'), /\u2014/, 'llms.txt em dash');
  // The no-value placeholder is one shared en dash constant.
  assert.match(read('src/lib/prices.js'), /export const NO_VALUE = '\\u2013';/);
});

test('content 2026-12-30: Arabic methodology page paired with the English one', async () => {
  const { PAGE_LANGUAGE_VERSIONS } = await import('../src/lib/routes.js');
  assert.deepEqual(PAGE_LANGUAGE_VERSIONS['/methodology/'], { ar: '/methodology/', en: '/en/methodology/' });
  const ar = read('src/pages/methodology.astro');
  const t = ar.match(/title="([^"]+)"/)[1];
  const d = ar.match(/description="([^"]+)"/)[1];
  assert.ok(t.length <= 55, `AR methodology title ${t.length}`);
  assert.ok(d.length <= 140, `AR methodology meta ${d.length}`);
  assert.match(ar, /PRICE_SOURCE_HOST/);
  assert.match(ar, /TROY_OUNCE_G/);
  assert.match(ar, /href="\/en\/methodology\/" hreflang="en"/);
  assert.match(read('src/pages/en/methodology.astro'), /href="\/methodology\/" hreflang="ar"/);
  assert.match(read('src/components/SiteFooter.astro'), /href: '\/methodology\/'/);
  // Same number of sections as the English page (parity).
  const n = (s) => (s.match(/\{ h: /g) || []).length;
  assert.equal(n(ar), n(read('src/pages/en/methodology.astro')));
});

test('content 2026-12-30: owner pages render the question guide block', () => {
  for (const p of ['src/pages/18-karat.astro', 'src/pages/21-karat.astro', 'src/pages/22-karat.astro', 'src/pages/24-karat.astro',
    'src/components/EnKaratPage.astro', 'src/pages/used-gold.astro', 'src/pages/en/used-gold.astro',
    'src/pages/zakat-calculator.astro', 'src/pages/en/zakat.astro', 'src/pages/bullion.astro']) {
    assert.match(code(p), /<GuideBlock guide=\{/, `${p}: guide block`);
  }
  assert.match(code('src/components/CityPage.astro'), /\{c\.local\.h\}/, 'city-specific section rendered');
});

test('round-16: sitemap hreflang, publisher, peg/spread stated, AR karat parity, chart fallback', () => {
  const cfg = read('astro.config.mjs');
  assert.match(cfg, /i18n: \{ defaultLocale: 'ar', locales: \{ ar: 'ar', en: 'en' \} \}/, 'sitemap xhtml hreflang alternates');
  assert.match(cfg, /zakat-calculator\/.*lang: 'ar'/s, 'zakat differing-slug pair in sitemap');
  assert.match(cfg, /en\/zakat\/.*lang: 'en'/s, 'zakat EN in sitemap pair');
  const layout = read('src/layouts/Layout.astro');
  assert.match(layout, /"@type": "Organization"/, 'publisher organisation in schema');
  assert.match(layout, /Abraaj Growth Labs/, 'publisher named');
  assert.match(layout, /webPage\.publisher/, 'WebPage publisher linked');
  assert.match(layout, /isEn \? "Saudi Gold Rates"/, 'EN WebSite name not Arabic');
  assert.match(read('src/components/SiteFooter.astro'), /dev: 'Published by'/, 'EN footer publisher attribution');
  const facts = read('src/lib/siteFacts.js');
  assert.match(facts, /fixed peg: \$\{USD_SAR_PEG\} SAR = 1 USD/, 'USD peg stated EN');
  assert.match(facts, /سعر الصرف الثابت/, 'USD peg stated AR');
  assert.match(facts, /buy–sell spread is 1% of the raw price/, 'spread derivation EN');
  assert.match(facts, /فرق الشراء والبيع \(الهامش\) = 1%/, 'spread derivation AR');
  for (const k of [18, 21, 22, 24]) {
    const p = read(`src/pages/${k}-karat.astro`);
    assert.match(p, /id="instant-answer"/, `AR ${k}K instant-answer live price (EN parity)`);
    assert.match(p, new RegExp(`<Price k="${k}K\\.gram_buy"`), `AR ${k}K live buy in answer`);
    assert.match(p, /speakable/, `AR ${k}K speakable`);
    assert.doesNotMatch(p, /31\.10 جرام/, `AR ${k}K no rounded ounce label`);
    // the constant must be interpolated (template literal), not a quoted '${...}' string
    assert.doesNotMatch(p, /'[^'\n]*\$\{TROY_OUNCE_G\}[^'\n]*'/, `AR ${k}K ounce label interpolates the constant`);
  }
  const table = read('src/components/GoldRatesTable.astro');
  assert.doesNotMatch(table, /31\.10 (g|جرام)/, 'rates table ounce label uses the 31.1035 constant');
  assert.match(cfg, /lang: 'x-default'/, 'sitemap x-default matches HTML alternates');
  assert.match(layout, /const websiteURL = isEn \? new URL\('\/en\/'/, 'EN WebSite has its own @id/url');
  assert.match(layout, /"@id": `\$\{websiteURL\}#website`/, 'WebSite @id per language');
  const chart = read('src/components/GoldChart.astro');
  assert.match(chart, /<noscript>/, 'chart no-JS fallback');
  assert.match(chart, /data-chart-status[^>]*>\{T\.building\}/, 'SSR chart status text, not blank');
  assert.match(chart, /role="group" aria-label=\{T\.rangeAria\}/, 'range tabs labelled group');
  assert.match(chart, /aria-pressed=\{d === 7/, 'range tab pressed state');
});

test('adsense 2027-01-02: ads.txt newline, privacy disclosures, terms pair, no ad script on 404', async () => {
  // ads.txt: the single publisher line, unchanged, now ending with a newline.
  assert.equal(read('public/ads.txt'), 'google.com, pub-7795085851692471, DIRECT, f08c47fec0942fa0\n');

  // Privacy AR + EN: Google-required disclosures present, old DART wording gone, external
  // links only to the two official opt-out pages.
  const OPT_OUT = ['https://adssettings.google.com/', 'https://www.aboutads.info/choices/'];
  const privacy = {
    'src/pages/en/privacy-policy.astro': [
      /Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites/,
      /Google's use of advertising cookies enables it and its partners to serve personalised ads/,
      /opt out of personalised advertising in <a href="https:\/\/adssettings\.google\.com\/"/,
      /Other third-party vendors or ad networks may also serve ads on this website/,
    ],
    'src/pages/privacy-policy.astro': [
      /تستخدم جهات خارجية، ومنها Google، ملفات تعريف الارتباط لعرض إعلانات مبنية على زياراتك السابقة/,
      /يتيح استخدام Google لملفات تعريف الارتباط الإعلانية لها ولشركائها عرض إعلانات مخصّصة/,
      /إيقاف الإعلانات المخصّصة من <a href="https:\/\/adssettings\.google\.com\/"/,
      /شبكات إعلانية أخرى إعلانات على هذا الموقع/,
    ],
  };
  for (const [p, must] of Object.entries(privacy)) {
    const s = code(p);
    assert.doesNotMatch(s, /DART/, `${p}: DART wording`);
    for (const re of must) assert.match(s, re, `${p}: ${re}`);
    const ext = [...s.matchAll(/href="(https?:[^"]+)"/g)].map((m) => m[1]).sort();
    assert.deepEqual(ext, OPT_OUT, `${p}: external links`);
  }

  // Terms pair: routes, hreflang, meta lengths, one H1, links, provider constant, no em dash.
  const { PAGE_LANGUAGE_VERSIONS, KNOWN_ROUTES } = await import('../src/lib/routes.js');
  assert.deepEqual(PAGE_LANGUAGE_VERSIONS['/terms/'], { ar: '/terms/', en: '/en/terms/' });
  assert.ok(KNOWN_ROUTES.has('/terms/') && KNOWN_ROUTES.has('/en/terms/'));
  const terms = {
    'src/pages/terms.astro': { other: 'href="/en/terms/" hreflang="en"', contact: 'href="/contact/"', method: 'href="/methodology/"' },
    'src/pages/en/terms.astro': { other: 'href="/terms/" hreflang="ar"', contact: 'href="/en/contact/"', method: 'href="/en/methodology/"' },
  };
  for (const [p, t] of Object.entries(terms)) {
    const s = code(p);
    const title = s.match(/title="([^"]+)"/)[1];
    const desc = s.match(/description="([^"]+)"/)[1];
    assert.ok(title.length <= 55, `${p}: title ${title.length} > 55`);
    assert.ok(desc.length <= 140, `${p}: description ${desc.length} > 140`);
    assert.equal(s.match(/<h1\b/g).length, 1, `${p}: one H1`);
    for (const href of [t.other, t.contact, t.method]) assert.ok(s.includes(href), `${p}: ${href}`);
    assert.match(s, /\{PRICE_SOURCE_HOST\}/, `${p}: named price source`);
    assert.doesNotMatch(s, /—/, `${p}: em dash`);
    assert.doesNotMatch(s, /\b(cheap|basic|standard|buy now|buy-now)\b/i, `${p}: banned word`);
  }
  assert.match(code('src/pages/terms.astro'), /تصحيح الأخطاء/, 'AR corrections section');
  assert.match(code('src/pages/en/terms.astro'), />Corrections</, 'EN corrections section');
  const footer = read('src/components/SiteFooter.astro');
  assert.match(footer, /\{ href: '\/terms\/', text: 'شروط الاستخدام' \}/, 'AR footer terms link');
  assert.match(footer, /\{ href: '\/en\/terms\/', text: 'Terms of use' \}/, 'EN footer terms link');
  assert.match(read('public/llms.txt'), /\(https:\/\/saudigoldrates\.com\/terms\/\) \/ \[English\]\(https:\/\/saudigoldrates\.com\/en\/terms\/\)/);
  // Short corrections line on both methodology pages, pointing to contact + terms.
  assert.match(code('src/pages/methodology.astro'), /href="\/contact\/"[\s\S]*href="\/terms\/"/);
  assert.match(code('src/pages/en/methodology.astro'), /href="\/en\/contact\/"[\s\S]*href="\/en\/terms\/"/);

  // 404: the AdSense loader is behind the Layout `ads` prop; only the 404 page turns it off.
  const layout = code('src/layouts/Layout.astro');
  assert.equal(layout.match(/adsbygoogle\.js/g).length, 1, 'one AdSense script URL');
  assert.ok(layout.indexOf('{ads && (') > 0 && layout.indexOf('{ads && (') < layout.indexOf('adsbygoogle.js'), 'AdSense loader rendered only when ads is true');
  assert.match(layout, /ads = true,/, 'ads default on');
  assert.match(code('src/pages/404.astro'), /ads=\{false\}/, '404 opts out of ads');
  for (const p of SRC) {
    if (p !== 'src/pages/404.astro') assert.doesNotMatch(code(p), /ads=\{false\}/, `${p}: ads turned off outside the 404 page`);
  }
});
