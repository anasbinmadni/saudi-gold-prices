import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  // This tells Astro exactly what your live domain is for SEO tags
  site: 'https://saudigoldrates.com',
  // One URL form: /page/ (what Cloudflare Pages serves for dist/page/index.html,
  // what the sitemap lists and what canonicals use). /page 301s via public/_redirects.
  trailingSlash: 'always',
  integrations: [
    tailwind(),
    sitemap()
  ],
});