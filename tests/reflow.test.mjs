import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('responsive grid tracks in LandingPage.astro default to reflow-safe single columns and clamp rem minimums with min(100%, ...)', () => {
  const indexAstro = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');

  assert.match(
    indexAstro,
    /\.qs-hero\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\);/s,
    'Expected .qs-hero to stack into a single reflow-safe column on narrow viewports',
  );
  assert.match(
    indexAstro,
    /\.qs-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\);/s,
    'Expected .qs-grid to default to a single reflow-safe column on narrow viewports',
  );
  assert.match(
    indexAstro,
    /\.qs-metrics\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\);/s,
    'Expected .qs-metrics to default to a single reflow-safe column on narrow viewports',
  );
  assert.match(
    indexAstro,
    /@media\s*\(\s*min-width:\s*52em\s*\)\s*\{[\s\S]*?\.qs-grid\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/s,
    'Expected .qs-grid to upgrade to a 2-column desktop layout with flagship span',
  );
  assert.match(
    indexAstro,
    /@media\s*\(\s*min-width:\s*52em\s*\)\s*\{[\s\S]*?\.qs-metrics\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*[\d.]+fr\)\s+minmax\(0,\s*[\d.]+fr\);/s,
    'Expected .qs-metrics to upgrade to an asymmetric 2-column desktop layout',
  );
  assert.match(
    indexAstro,
    /\.qs-contact\s*\{[^}]*grid-template-columns:\s*repeat\(auto-fit,\s*minmax\(min\(100%,\s*18rem\),\s*1fr\)\);/s,
    'Expected .qs-contact to clamp 18rem track minimum with min(100%, 18rem)',
  );
  assert.doesNotMatch(
    indexAstro,
    /minmax\(\s*\d+(?:\.\d+)?rem\s*,/,
    'Expected zero unclamped rem minimums inside minmax() in LandingPage.astro',
  );
});

test('navigation containers in LandingPage.astro allow flex wrapping without nowrap locks', () => {
  const indexAstro = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');

  assert.match(
    indexAstro,
    /\.qs-nav\s*\{[^}]*flex-wrap:\s*wrap;/s,
    'Expected .qs-nav to enable flex-wrap: wrap',
  );
  assert.match(
    indexAstro,
    /\.qs-nav__links\s*\{[^}]*flex-wrap:\s*wrap;/s,
    'Expected .qs-nav__links to enable flex-wrap: wrap',
  );
  assert.match(
    indexAstro,
    /\.qs-brand__mark\s*\{[^}]*flex-shrink:\s*0;/s,
    'Expected .qs-brand__mark to set flex-shrink: 0',
  );
  assert.doesNotMatch(
    indexAstro,
    /white-space:\s*nowrap;/,
    'Expected no white-space: nowrap rules in index.astro navigation styles',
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

test('metric values in LandingPage.astro use fluid metric sizing and tabular-nums without nowrap locks', () => {
  const indexAstro = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');
  const tokensCss = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8');

  assert.match(
    indexAstro,
    /\.qs-metric__value\s*\{[^}]*font-size:\s*var\(--font-size-metric\);/s,
    'Expected .qs-metric__value to use var(--font-size-metric)',
  );
  assert.match(
    indexAstro,
    /\.qs-metric__value\s*\{[^}]*font-variant-numeric:\s*var\(--font-variant-numeric-tabular\);/s,
    'Expected .qs-metric__value to use var(--font-variant-numeric-tabular)',
  );
  assert.match(
    indexAstro,
    /\.qs-metric__value\s*\{[^}]*letter-spacing:\s*var\(--font-letter-spacing-tight\);/s,
    'Expected .qs-metric__value to use var(--font-letter-spacing-tight)',
  );
  assert.doesNotMatch(
    indexAstro,
    /white-space:\s*nowrap;/,
    'Expected zero white-space: nowrap rules in src/pages/index.astro',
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

test('hero intro container in LandingPage.astro bounds width for 200% text reflow', () => {
  const indexAstro = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');

  assert.match(
    indexAstro,
    /\.qs-hero__intro\s*\{[^}]*min-width:\s*0;/s,
    'Expected .qs-hero__intro to declare min-width: 0',
  );
  assert.match(
    indexAstro,
    /\.qs-hero__intro\s*\{[^}]*(?<![a-z-])width:\s*100%;/s,
    'Expected .qs-hero__intro to declare width: 100%',
  );
  assert.match(
    indexAstro,
    /\.qs-hero__intro\s*\{[^}]*max-width:\s*100%;/s,
    'Expected .qs-hero__intro to declare max-width: 100%',
  );
});
