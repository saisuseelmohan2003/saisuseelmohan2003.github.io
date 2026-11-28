// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
// `site` is a placeholder until the real domain is known; canonical URLs, sitemap.xml (src/pages/sitemap.xml.ts) and llms.txt derive from it.
export default defineConfig({
  site: 'https://saisuseelmohan2003.github.io',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  vite: {
    plugins: [tailwindcss()],
  },
});
