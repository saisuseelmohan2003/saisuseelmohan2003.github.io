// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
// `site` is a placeholder until the real domain is known; canonical URLs, the sitemap and llms.txt derive from it.
export default defineConfig({
  site: 'https://saisuseelmohan2003.github.io',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [sitemap()],
});
