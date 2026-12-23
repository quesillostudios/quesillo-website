import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const LINK_PATH = path.join(ROOT, 'src/components/Link.astro');
const LANDING_PAGE_PATH = path.join(ROOT, 'src/components/LandingPage.astro');

test('Link.astro exports variant prop defaulting to standalone and applies variant modifier class', () => {
  const source = fs.readFileSync(LINK_PATH, 'utf8');

  assert.match(source, /variant\?:\s*'standalone'\s*\|\s*'inline'\s*\|\s*'nav';/);
  assert.match(source, /variant\s*=\s*'standalone'/);
  assert.match(source, /`qs-link--\$\{variant\}`/);
});

test('Link.astro enforces 2.75rem (44px) minimum hit target on .qs-link--standalone without nowrap locks', () => {
  const source = fs.readFileSync(LINK_PATH, 'utf8');

  assert.match(source, /\.qs-link--standalone\s*\{[^}]*display:\s*inline-flex;/s);
  assert.match(source, /\.qs-link--standalone\s*\{[^}]*align-items:\s*center;/s);
  assert.match(source, /\.qs-link--standalone\s*\{[^}]*min-height:\s*2\.75rem;/s);
  assert.match(source, /\.qs-link--standalone\s*\{[^}]*min-width:\s*2\.75rem;/s);
  assert.match(source, /\.qs-link--standalone\s*\{[^}]*max-width:\s*100%;/s);
  assert.doesNotMatch(
    source,
    /white-space:\s*nowrap;/,
    'Expected Link.astro not to declare white-space: nowrap so 320px reflow stays compliant',
  );
});

test('Link.astro keeps .qs-link--inline as a standard inline anchor without forced min dimensions', () => {
  const source = fs.readFileSync(LINK_PATH, 'utf8');
  const inlineBlock = source.match(/\.qs-link--inline\s*\{([^}]*)\}/s);

  assert.ok(inlineBlock, 'Expected .qs-link--inline rule in Link.astro');
  assert.match(inlineBlock[1], /display:\s*inline;/);
  assert.doesNotMatch(inlineBlock[1], /min-height\s*:/);
  assert.doesNotMatch(inlineBlock[1], /min-width\s*:/);
});

test('Link.astro preserves forced-colors focus styling', () => {
  const source = fs.readFileSync(LINK_PATH, 'utf8');

  assert.match(
    source,
    /@media\s*\(\s*forced-colors:\s*active\s*\)\s*\{[\s\S]*?\.qs-link\s*\{[^}]*color:\s*ButtonText;/,
  );
  assert.match(
    source,
    /@media\s*\(\s*forced-colors:\s*active\s*\)\s*\{[\s\S]*?\.qs-link:hover,\s*\.qs-link:focus-visible\s*\{[^}]*color:\s*Highlight;[^}]*outline:\s*var\(--focus-ring-width\)\s+solid\s+Highlight;/,
  );
});

test('Link.astro nav variant renders quiet neutral text without permanent underline and preserves 44px hit target', () => {
  const source = fs.readFileSync(LINK_PATH, 'utf8');

  assert.match(source, /\.qs-link--nav\s*\{[^}]*min-height:\s*2\.75rem;/s);
  assert.match(source, /\.qs-link--nav\s*\{[^}]*color:\s*var\(--color-on-surface-variant\);/s);
  assert.match(source, /\.qs-link--nav\s*\{[^}]*text-decoration:\s*none;/s);
  assert.match(
    source,
    /\.qs-link--nav:hover,\s*\.qs-link--nav:focus-visible\s*\{[^}]*color:\s*var\(--color-on-surface\);[^}]*text-decoration:\s*underline;/s,
  );
});

test('LandingPage.astro header navigation and footer links use the nav variant', () => {
  const landingSource = fs.readFileSync(LANDING_PAGE_PATH, 'utf8');
  const linkTags = landingSource.match(/<Link\b[^>]*>/g) ?? [];

  assert.equal(linkTags.length, 5, 'Expected 5 <Link> elements in src/components/LandingPage.astro');
  for (const tag of linkTags) {
    assert.match(
      tag,
      /\bvariant="nav"/,
      `Expected ${tag} to use variant="nav" for quiet neutral navigation chrome`,
    );
  }
});
