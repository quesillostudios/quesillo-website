import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function withBuiltLocales(fn) {
  const esPath = path.join(ROOT, 'dist/index.html');
  const enPath = path.join(ROOT, 'dist/en/index.html');

  assert.equal(
    fs.existsSync(esPath),
    true,
    'Expected dist/index.html to exist; run `npm run build` (or `npm test`) first',
  );
  assert.equal(
    fs.existsSync(enPath),
    true,
    'Expected dist/en/index.html to exist; run `npm run build` (or `npm test`) first',
  );

  fn({
    esHtml: fs.readFileSync(esPath, 'utf8'),
    enHtml: fs.readFileSync(enPath, 'utf8'),
  });
}

test('BaseLayout wraps the skip link in a uniquely labeled localized nav landmark with fixed positioning', () => {
  const layout = fs.readFileSync(path.join(ROOT, 'src/layouts/BaseLayout.astro'), 'utf8');

  assert.match(layout, /lang\?:\s*Locale;/);
  assert.match(layout, /skipNavLabel\?:\s*string;/);
  assert.match(layout, /skipLinkLabel\?:\s*string;/);
  assert.match(layout, /alternates\?:\s*AlternateLink\[\];/);
  assert.match(layout, /<html\s+lang=\{lang\}>/);
  assert.match(
    layout,
    /<nav\s+class="qs-skip-nav"\s+aria-label=\{resolvedSkipNavLabel\}>\s*<a\s+class="qs-skip-link"\s+href="#main-content">\{resolvedSkipLinkLabel\}<\/a>\s*<\/nav>/,
    'Expected skip link to be wrapped inside <nav class="qs-skip-nav" aria-label={resolvedSkipNavLabel}>',
  );
  assert.match(layout, /\.qs-skip-link\s*\{[^}]*position:\s*fixed;/s);
  assert.match(layout, /\.qs-skip-link\s*\{[^}]*z-index:\s*100;/s);
  assert.match(layout, /\.qs-skip-link\s*\{[^}]*box-shadow:\s*var\(--shadow-ambient\);/s);
  assert.match(layout, /\.qs-skip-link:focus,\s*\.qs-skip-link:focus-visible\s*\{/);
});

test('LandingPage main landmark is programmatically focusable and offsets sticky header scroll', () => {
  const landingPage = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');
  const globalCss = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');

  assert.match(
    landingPage,
    /<main\s+id="main-content"\s+class="qs-main"\s+tabindex="-1">/,
    'Expected <main id="main-content" class="qs-main" tabindex="-1">',
  );
  assert.match(
    landingPage,
    /<nav\s+class="qs-nav"\s+aria-label=\{t\.nav\.ariaLabel\}>/,
    'Expected primary nav landmark to use a distinct localized aria-label',
  );
  assert.match(
    globalCss,
    /html\s*\{[^}]*scroll-padding-top:\s*var\(--nav-scroll-offset\);/s,
    'Expected global scroll-padding-top on html to offset sticky header scroll without double-counting',
  );
});

test('built ES and EN pages render localized skip-link and primary navigation labels', () => {
  withBuiltLocales(({ esHtml, enHtml }) => {
    assert.match(
      esHtml,
      /<nav\b[^>]*class="qs-skip-nav"[^>]*aria-label="Enlaces de salto"[^>]*>[\s\S]*?<a\b[^>]*class="qs-skip-link"[^>]*href="#main-content"[^>]*>Saltar al contenido principal<\/a>[\s\S]*?<\/nav>/,
      'Expected Spanish skip-link landmark in dist/index.html',
    );
    assert.match(
      esHtml,
      /<nav\b[^>]*class="qs-nav"[^>]*aria-label="Navegación principal"[^>]*>/,
      'Expected Spanish primary navigation aria-label in dist/index.html',
    );

    assert.match(
      enHtml,
      /<nav\b[^>]*class="qs-skip-nav"[^>]*aria-label="Skip links"[^>]*>[\s\S]*?<a\b[^>]*class="qs-skip-link"[^>]*href="#main-content"[^>]*>Skip to main content<\/a>[\s\S]*?<\/nav>/,
      'Expected English skip-link landmark in dist/en/index.html',
    );
    assert.match(
      enHtml,
      /<nav\b[^>]*class="qs-nav"[^>]*aria-label="Primary navigation"[^>]*>/,
      'Expected English primary navigation aria-label in dist/en/index.html',
    );
  });
});
