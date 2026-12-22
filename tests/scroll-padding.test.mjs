import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('global.css defines responsive --nav-scroll-offset and scroll-padding-top on html', () => {
  const globalCss = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');

  assert.match(globalCss, /html\s*\{[^}]*--nav-scroll-offset:\s*5\.5rem;/s);
  assert.match(globalCss, /html\s*\{[^}]*scroll-padding-top:\s*var\(--nav-scroll-offset\);/s);

  const mobileMatch = globalCss.match(
    /@media\s*\(\s*max-width:\s*640px\s*\)\s*\{[^@]*?html\s*\{[^}]*--nav-scroll-offset:\s*var\(--space-4\);/,
  );
  assert.ok(
    mobileMatch,
    'Expected @media (max-width: 640px) to reset --nav-scroll-offset to var(--space-4)',
  );

  const shortViewportMatch = globalCss.match(
    /@media\s*\(\s*max-height:\s*400px\s*\)\s*\{[^@]*?html\s*\{[^}]*--nav-scroll-offset:\s*var\(--space-4\);/,
  );
  assert.ok(
    shortViewportMatch,
    'Expected @media (max-height: 400px) to reset --nav-scroll-offset to var(--space-4)',
  );

  assert.ok(
    shortViewportMatch.index > mobileMatch.index,
    'Expected @media (max-height: 400px) to follow @media (max-width: 640px) so short narrow viewports reset the offset',
  );
});

test('SiteHeader.astro disables sticky nav on narrow and short viewports and LandingPage.astro avoids redundant scroll-margin-top', () => {
  const headerAstro = fs.readFileSync(path.join(ROOT, 'src/components/SiteHeader.astro'), 'utf8');
  const indexAstro = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');

  const mobileNavMatch = headerAstro.match(
    /@media\s*\(\s*max-width:\s*640px\s*\)\s*\{[^@]*?\.qs-nav-wrap\s*\{[^}]*position:\s*static;/,
  );
  assert.ok(
    mobileNavMatch,
    'Expected .qs-nav-wrap in SiteHeader.astro to switch to position: static under @media (max-width: 640px)',
  );

  const shortNavMatch = headerAstro.match(
    /@media\s*\(\s*max-height:\s*400px\s*\)\s*\{[^@]*?\.qs-nav-wrap\s*\{[^}]*position:\s*static;/,
  );
  assert.ok(
    shortNavMatch,
    'Expected .qs-nav-wrap in SiteHeader.astro to switch to position: static under @media (max-height: 400px)',
  );

  assert.ok(
    shortNavMatch.index > mobileNavMatch.index,
    'Expected @media (max-height: 400px) to follow @media (max-width: 640px)',
  );

  assert.doesNotMatch(
    indexAstro,
    /scroll-margin-top\s*:/,
    'Expected no scroll-margin-top on section targets so scroll-padding-top is not double-counted',
  );
});
