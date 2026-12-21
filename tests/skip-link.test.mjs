import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('BaseLayout wraps the skip link in a uniquely labeled nav landmark with fixed positioning', () => {
  const layout = fs.readFileSync(path.join(ROOT, 'src/layouts/BaseLayout.astro'), 'utf8');

  assert.match(
    layout,
    /<nav\s+class="qs-skip-nav"\s+aria-label="Skip links">\s*<a\s+class="qs-skip-link"\s+href="#main-content">Skip to main content<\/a>\s*<\/nav>/,
    'Expected skip link to be wrapped inside <nav class="qs-skip-nav" aria-label="Skip links">',
  );
  assert.match(layout, /\.qs-skip-link\s*\{[^}]*position:\s*fixed;/s);
  assert.match(layout, /\.qs-skip-link\s*\{[^}]*z-index:\s*100;/s);
  assert.match(layout, /\.qs-skip-link\s*\{[^}]*box-shadow:\s*var\(--shadow-ambient\);/s);
  assert.match(layout, /\.qs-skip-link:focus,\s*\.qs-skip-link:focus-visible\s*\{/);
});

test('index page main landmark is programmatically focusable and offsets sticky header scroll', () => {
  const indexPage = fs.readFileSync(path.join(ROOT, 'src/pages/index.astro'), 'utf8');
  const globalCss = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');

  assert.match(
    indexPage,
    /<main\s+id="main-content"\s+class="qs-main"\s+tabindex="-1">/,
    'Expected <main id="main-content" class="qs-main" tabindex="-1">',
  );
  assert.match(
    indexPage,
    /<nav\s+class="qs-nav"\s+aria-label="Primary navigation">/,
    'Expected primary nav landmark to retain a distinct aria-label',
  );
  assert.match(
    globalCss,
    /html\s*\{[^}]*scroll-padding-top:\s*var\(--nav-scroll-offset\);/s,
    'Expected global scroll-padding-top on html to offset sticky header scroll without double-counting',
  );
});
