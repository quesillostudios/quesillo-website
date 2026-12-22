import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('responsive grid tracks across studio page views default to reflow-safe single columns or clamp rem minimums with min(100%, ...)', () => {
  const pageComponents = [
    'src/components/LandingPage.astro',
    'src/components/GamesCatalogPage.astro',
    'src/components/GameDetailPage.astro',
    'src/components/PressKitPage.astro',
  ];

  const landingAstro = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');
  const pressKitAstro = fs.readFileSync(path.join(ROOT, 'src/components/PressKitPage.astro'), 'utf8');

  assert.match(
    landingAstro,
    /\.qs-hero__grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\);/s,
    'Expected .qs-hero__grid in LandingPage.astro to stack into a single reflow-safe column on narrow viewports',
  );
  assert.match(
    landingAstro,
    /\.qs-grid\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(min\(100%,\s*18rem\),\s*1fr\)\);/s,
    'Expected .qs-grid in LandingPage.astro to clamp 18rem track minimum with min(100%, 18rem)',
  );
  assert.match(
    landingAstro,
    /\.qs-contact\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(min\(100%,\s*18rem\),\s*1fr\)\);/s,
    'Expected .qs-contact in LandingPage.astro to clamp 18rem track minimum with min(100%, 18rem)',
  );
  assert.match(
    pressKitAstro,
    /\.qs-metrics\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(min\(100%,\s*15rem\),\s*1fr\)\);/s,
    'Expected .qs-metrics in PressKitPage.astro to clamp 15rem track minimum with min(100%, 15rem)',
  );

  for (const relPath of pageComponents) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.doesNotMatch(
      content,
      /minmax\(\s*\d+(?:\.\d+)?rem\s*,/,
      `Expected zero unclamped rem minimums inside minmax() in ${relPath}`,
    );
  }
});

test('navigation containers in SiteHeader.astro and SiteFooter.astro allow flex wrapping without nowrap locks', () => {
  const headerAstro = fs.readFileSync(path.join(ROOT, 'src/components/SiteHeader.astro'), 'utf8');
  const footerAstro = fs.readFileSync(path.join(ROOT, 'src/components/SiteFooter.astro'), 'utf8');

  assert.match(
    headerAstro,
    /\.qs-nav\s*\{[^}]*flex-wrap:\s*wrap;/s,
    'Expected .qs-nav to enable flex-wrap: wrap',
  );
  assert.match(
    headerAstro,
    /\.qs-nav__links\s*\{[^}]*flex-wrap:\s*wrap;/s,
    'Expected .qs-nav__links to enable flex-wrap: wrap',
  );
  assert.match(
    headerAstro,
    /\.qs-brand__mark\s*\{[^}]*flex-shrink:\s*0;/s,
    'Expected .qs-brand__mark to set flex-shrink: 0',
  );
  assert.match(
    footerAstro,
    /\.qs-footer__links\s*\{[^}]*flex-wrap:\s*wrap;/s,
    'Expected .qs-footer__links to enable flex-wrap: wrap',
  );
  assert.doesNotMatch(
    headerAstro,
    /white-space:\s*nowrap;/,
    'Expected no white-space: nowrap rules in SiteHeader.astro navigation styles',
  );
  assert.doesNotMatch(
    footerAstro,
    /white-space:\s*nowrap;/,
    'Expected no white-space: nowrap rules in SiteFooter.astro navigation styles',
  );
});

test('shared Card and Button primitives allow shrinking and text wrapping inside narrow tracks', () => {
  const cardAstro = fs.readFileSync(path.join(ROOT, 'src/components/Card.astro'), 'utf8');
  const buttonAstro = fs.readFileSync(path.join(ROOT, 'src/components/Button.astro'), 'utf8');

  assert.match(
    cardAstro,
    /\.qs-card\s*\{[^}]*min-width:\s*0;/s,
    'Expected .qs-card to declare min-width: 0',
  );
  assert.match(
    buttonAstro,
    /\.qs-button\s*\{[^}]*max-width:\s*100%;/s,
    'Expected .qs-button to declare max-width: 100%',
  );
  assert.match(
    buttonAstro,
    /\.qs-button\s*\{[^}]*text-align:\s*center;/s,
    'Expected .qs-button to declare text-align: center',
  );
});

test('global body styles enable overflow-wrap: break-word for narrow 200% text reflow', () => {
  const globalCss = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');

  assert.match(
    globalCss,
    /body\s*\{[^}]*overflow-wrap:\s*break-word;/s,
    'Expected body in src/styles/global.css to declare overflow-wrap: break-word',
  );
});

test('metric values in PressKitPage.astro use fluid metric sizing and tabular-nums without nowrap locks', () => {
  const pressKitAstro = fs.readFileSync(path.join(ROOT, 'src/components/PressKitPage.astro'), 'utf8');
  const tokensCss = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8');

  assert.match(
    pressKitAstro,
    /\.qs-metric__value\s*\{[^}]*font-size:\s*var\(--font-size-metric\);/s,
    'Expected .qs-metric__value to use var(--font-size-metric)',
  );
  assert.match(
    pressKitAstro,
    /\.qs-metric__value\s*\{[^}]*font-variant-numeric:\s*var\(--font-variant-numeric-tabular\);/s,
    'Expected .qs-metric__value to use var(--font-variant-numeric-tabular)',
  );
  assert.match(
    pressKitAstro,
    /\.qs-metric__value\s*\{[^}]*letter-spacing:\s*var\(--font-letter-spacing-tight\);/s,
    'Expected .qs-metric__value to use var(--font-letter-spacing-tight)',
  );
  assert.doesNotMatch(
    pressKitAstro,
    /white-space:\s*nowrap;/,
    'Expected zero white-space: nowrap rules in src/components/PressKitPage.astro',
  );
  assert.match(
    tokensCss,
    /--font-size-metric:\s*clamp\([^;]+\);/,
    'Expected generated tokens.css to emit fluid --font-size-metric',
  );
  assert.match(
    tokensCss,
    /--font-variant-numeric-tabular:\s*tabular-nums;/,
    'Expected generated tokens.css to emit --font-variant-numeric-tabular: tabular-nums',
  );
  assert.match(
    tokensCss,
    /--font-size-headline-lg:\s*2rem;/,
    'Expected --font-size-headline-lg to remain unchanged at 2rem for h2 headings',
  );
});
