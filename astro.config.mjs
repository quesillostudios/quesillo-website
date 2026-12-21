import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://quesillostudios.github.io',
  base: '/quesillo-website',
  output: 'static',
  build: {
    inlineStylesheets: 'always',
  },
});
