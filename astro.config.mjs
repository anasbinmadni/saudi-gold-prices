import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

// Round 16 (Gemini EN indexation): sitemap carries xhtml hreflang alternates,
// matching the HTML <link rel="alternate"> pairs (Layout.astro). Arabic is the
// default locale at the root, English under /en/. The zakat pair has different
// slugs (/zakat-calculator/ <-> /en/zakat/), so the prefix matcher cannot pair
// it; serialize adds those two links explicitly, plus x-default (= Arabic) on
// every paired URL, as in the HTML. The methodology pair (/methodology/ <->
// /en/methodology/, 2026-12-30) shares one slug, so the prefix matcher pairs it.
// EN-only pages (14K) correctly get no alternates.
const ZAKAT_PAIR = [
  { url: 'https://saudigoldrates.com/zakat-calculator/', lang: 'ar' },
  { url: 'https://saudigoldrates.com/en/zakat/', lang: 'en' },
];

export default defineConfig({
  // This tells Astro exactly what your live domain is for SEO tags
  site: 'https://saudigoldrates.com',
  // One URL form: /page/ (what Cloudflare Pages serves for dist/page/index.html,
  // what the sitemap lists and what canonicals use). /page 301s via public/_redirects.
  trailingSlash: 'always',
  integrations: [
    tailwind(),
    sitemap({
      i18n: { defaultLocale: 'ar', locales: { ar: 'ar', en: 'en' } },
      serialize(item) {
        if (ZAKAT_PAIR.some((l) => l.url === item.url)) item.links = [...ZAKAT_PAIR];
        // x-default = the Arabic version, as in the HTML alternates.
        const ar = item.links?.find((l) => l.lang === 'ar');
        if (ar) item.links = [...item.links, { url: ar.url, lang: 'x-default' }];
        return item;
      },
    })
  ],
});
