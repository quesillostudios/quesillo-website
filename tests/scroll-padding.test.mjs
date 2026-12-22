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

  assert.match(globalCss, /html\s*\{[^}]*--nav-scroll-offset:\s*6rem;/s);
  assert.match(globalCss, /html\s*\{[^}]*scroll-padding-top:\s*var\(--nav-scroll-offset\);/s);

  const mobileMatch = globalCss.match(
    /@media\s*\(\s*max-width:\s*52em\s*\)\s*\{[^@]*?html\s*\{[^}]*--nav-scroll-offset:\s*var\(--space-4\);/,
  );
  assert.ok(
    mobileMatch,
    'Expected @media (max-width: 52em) to reset --nav-scroll-offset to var(--space-4)',
  );

  const shortViewportMatch = globalCss.match(
    /@media\s*\(\s*max-height:\s*30em\s*\)\s*\{[^@]*?html\s*\{[^}]*--nav-scroll-offset:\s*var\(--space-4\);/,
  );
  assert.ok(
    shortViewportMatch,
    'Expected @media (max-height: 30em) to reset --nav-scroll-offset to var(--space-4)',
  );

  assert.ok(
    shortViewportMatch.index > mobileMatch.index,
    'Expected @media (max-height: 30em) to follow @media (max-width: 52em) so short narrow viewports reset the offset',
  );

  assert.match(
    globalCss,
    /html\[data-nav-unstick=['"]true['"]\]\s*\{[^}]*--nav-scroll-offset:\s*var\(--space-4\);/s,
    'Expected html[data-nav-unstick="true"] to reset --nav-scroll-offset to var(--space-4)',
  );
});

test('SiteHeader.astro disables sticky nav on narrow, short, and wrapped viewports and LandingPage.astro avoids redundant scroll-margin-top', () => {
  const headerAstro = fs.readFileSync(path.join(ROOT, 'src/components/SiteHeader.astro'), 'utf8');
  const indexAstro = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');

  const mobileNavMatch = headerAstro.match(
    /@media\s*\(\s*max-width:\s*52em\s*\)\s*\{[^@]*?\.qs-nav-wrap\s*\{[^}]*position:\s*static;/,
  );
  assert.ok(
    mobileNavMatch,
    'Expected .qs-nav-wrap in SiteHeader.astro to switch to position: static under @media (max-width: 52em)',
  );

  const shortNavMatch = headerAstro.match(
    /@media\s*\(\s*max-height:\s*30em\s*\)\s*\{[^@]*?\.qs-nav-wrap\s*\{[^}]*position:\s*static;/,
  );
  assert.ok(
    shortNavMatch,
    'Expected .qs-nav-wrap in SiteHeader.astro to switch to position: static under @media (max-height: 30em)',
  );

  assert.ok(
    shortNavMatch.index > mobileNavMatch.index,
    'Expected @media (max-height: 30em) to follow @media (max-width: 52em)',
  );

  assert.match(
    headerAstro,
    /\.qs-nav-wrap\[data-nav-unstick=['"]true['"]\]\s*\{[^}]*position:\s*static;/s,
    'Expected .qs-nav-wrap[data-nav-unstick="true"] to switch to position: static',
  );

  assert.match(
    headerAstro,
    /\.qs-nav-wrap\[data-nav-unstick=['"]true['"]\]\s+\.qs-nav\s*\{[^}]*border-radius:\s*var\(--radius-lg\);/s,
    'Expected .qs-nav-wrap[data-nav-unstick="true"] .qs-nav to set border-radius: var(--radius-lg)',
  );

  const inlineScriptMatch = headerAstro.match(/<script\s+is:inline>([\s\S]*?)<\/script>/);
  assert.ok(inlineScriptMatch, 'Expected an inline <script is:inline> guard in SiteHeader.astro');
  assert.match(inlineScriptMatch[1], /ResizeObserver/, 'Expected inline script to use ResizeObserver');
  assert.match(inlineScriptMatch[1], /data-nav-unstick/, 'Expected inline script to toggle data-nav-unstick');
  assert.match(inlineScriptMatch[1], /--nav-scroll-offset/, 'Expected inline script to sync --nav-scroll-offset');

  assert.doesNotMatch(
    indexAstro,
    /scroll-margin-top\s*:/,
    'Expected no scroll-margin-top on section targets so scroll-padding-top is not double-counted',
  );
});
