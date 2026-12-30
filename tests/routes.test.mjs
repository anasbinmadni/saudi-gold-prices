// Case-insensitive 301s + the price-rewrite gate (src/lib/routes.js, functions/_middleware.js).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  redirectTarget, KNOWN_ROUTES, PRICE_PATHS, PAGE_LANGUAGE_VERSIONS, PAIRED_SLUGS,
} from '../src/lib/routes.js';
import { CITY_PATHS } from '../src/lib/cities.js';

const root = new URL('..', import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), 'utf8');

test('mixed-case city URLs (AR + EN) 301 to the lowercase canonical', () => {
  assert.equal(redirectTarget('/en/Gold-Price-In-Riyadh/'), '/en/gold-price-in-riyadh/');
  assert.equal(redirectTarget('/GOLD-PRICE-IN-RIYADH/'), '/gold-price-in-riyadh/');
  assert.equal(redirectTarget('/Gold-Price-In-Jeddah'), '/gold-price-in-jeddah/', 'no slash too');
  assert.equal(redirectTarget('/EN/GOLD-PRICE-IN-MAKKAH'), '/en/gold-price-in-makkah/');
  for (const p of CITY_PATHS) assert.equal(redirectTarget(p.toUpperCase()), p);
});

test('/EN/, /About/ and every known route: one hop, query string kept', () => {
  assert.equal(redirectTarget('/EN/'), '/en/');
  assert.equal(redirectTarget('/EN'), '/en/');
  assert.equal(redirectTarget('/About/'), '/about/');
  assert.equal(redirectTarget('/En/About/'), '/en/about/');
  assert.equal(redirectTarget('/Bullion/', '?utm=x&a=1'), '/bullion/?utm=x&a=1');
  for (const p of KNOWN_ROUTES) {
    if (p !== '/') assert.equal(redirectTarget(p.toUpperCase()), p, p);
  }
});

test('already-canonical paths never redirect (no loop); unknown paths pass through', () => {
  for (const p of KNOWN_ROUTES) assert.equal(redirectTarget(p), null, p);
  assert.equal(redirectTarget('/'), null);
  for (const p of ['/nope/', '/NOPE/', '/en/Nope/', '/_astro/App.ABC123.js', '/api/gold-daily', '/API/Gold-Daily', '/404.html', '/Favicon.svg']) {
    assert.equal(redirectTarget(p), null, p);
  }
  assert.equal(redirectTarget(''), null);
  assert.equal(redirectTarget(undefined), null);
});

test('every public/_redirects rule resolves to the same target (exact and upper-cased)', () => {
  const rules = read('public/_redirects').split('\n')
    .map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
    .map((l) => l.split(/\s+/));
  assert.ok(rules.length > 100);
  for (const [from, to, code] of rules) {
    assert.equal(code, '301', from);
    assert.equal(redirectTarget(from), to, `${from} (exact)`);
    assert.equal(redirectTarget(from.toUpperCase()), to, `${from} (upper)`);
    // Targets are final: no chains.
    assert.equal(redirectTarget(to), null, `${to} redirects again`);
  }
});

test('KNOWN_ROUTES = exactly the built pages (src/pages)', () => {
  const walk = (dir) => readdirSync(join(root, dir)).flatMap((f) => {
    const p = `${dir}/${f}`;
    return statSync(join(root, p)).isDirectory() ? walk(p) : [p];
  });
  const pages = walk('src/pages')
    .filter((p) => p.endsWith('.astro') && !p.includes('[') && !p.endsWith('/404.astro'))
    .map((p) => p.replace('src/pages', '').replace(/index\.astro$/, '').replace(/\.astro$/, '/'));
  const expected = new Set([...pages, ...CITY_PATHS]);
  assert.deepEqual([...KNOWN_ROUTES].sort(), [...expected].sort());
});

test('price rewrite gate: the old include list + EN price pages, never trust pages', () => {
  const old = ['/', '/21-karat/', '/22-karat/', '/18-karat/', '/24-karat/', '/bullion/', '/used-gold/', '/zakat-calculator/', '/en/', ...CITY_PATHS];
  assert.deepEqual([...PRICE_PATHS].sort(), [...old, '/en/bullion/', '/en/zakat/', '/en/21-karat/', '/en/22-karat/', '/en/18-karat/', '/en/24-karat/', '/en/used-gold/', '/gold-calculator/', '/en/gold-calculator/', '/en/14k-gold-price-per-gram/'].sort());
  for (const s of ['about', 'contact', 'privacy-policy', 'disclaimer']) {
    assert.ok(!PRICE_PATHS.has(`/${s}/`) && !PRICE_PATHS.has(`/en/${s}/`), s);
  }
  const mw = read('functions/_middleware.js');
  const redirAt = mw.indexOf('redirectTarget(url.pathname, url.search)');
  const gateAt = mw.indexOf('if (!PRICE_PATHS.has(url.pathname)) return context.next();');
  const nextAt = mw.indexOf('const response = await');
  assert.ok(redirAt > 0 && gateAt > redirAt && nextAt > gateAt, 'redirect check -> gate -> rewrite');
  assert.match(mw, /status: 301, headers: \{ Location: target \}/);
});

test('_routes.json: middleware on every path except static assets', () => {
  const { include, exclude } = JSON.parse(read('public/_routes.json'));
  assert.deepEqual(include, ['/*']);
  assert.ok(exclude.includes('/_astro/*'));
  assert.ok(include.length + exclude.length <= 100, 'Cloudflare limit: 100 rules');
  for (const p of KNOWN_ROUTES) assert.ok(!exclude.includes(p), p);
});

test('hreflang pairs for trust pages + bullion are symmetric; every EN page has redirects + headers', () => {
  const redirects = read('public/_redirects');
  const headers = read('public/_headers');
  for (const s of PAIRED_SLUGS) {
    const v = { ar: `/${s}/`, en: `/en/${s}/` };
    assert.deepEqual(PAGE_LANGUAGE_VERSIONS[v.ar], v);
    assert.deepEqual(PAGE_LANGUAGE_VERSIONS[v.en], v);
    assert.match(redirects, new RegExp(`^/en/${s}  /en/${s}/  301$`, 'm'), `_redirects /en/${s}`);
    assert.match(headers, new RegExp(`^/en/${s}/\\n  Cache-Control: public, max-age=0, must-revalidate$`, 'm'), `_headers /en/${s}/`);
  }
  assert.match(read('src/layouts/Layout.astro'), /\.\.\.PAGE_LANGUAGE_VERSIONS/);
});
