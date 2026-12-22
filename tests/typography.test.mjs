import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('src/ styles use sentence case and 400-600 weight scale with zero uppercase transforms or weight-700 tokens', () => {
  const styleFiles = [
    'src/styles/global.css',
    'src/components/LandingPage.astro',
    'src/components/Button.astro',
    'src/components/Input.astro',
  ];

  for (const relPath of styleFiles) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    assert.doesNotMatch(
      content,
      /text-transform:\s*uppercase/i,
      `Expected zero text-transform: uppercase in ${relPath}`,
    );
    assert.doesNotMatch(
      content,
      /--font-weight-bold\b|font-weight:\s*700\b/i,
      `Expected zero weight-700 declarations in ${relPath}`,
    );
  }

  const globalCss = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');
  assert.match(globalCss, /body\s*\{[^}]*font-weight:\s*var\(--font-weight-regular\);/s);
  assert.match(globalCss, /h1\s*\{[^}]*font-weight:\s*var\(--font-weight-semibold\);/s);
  assert.match(globalCss, /h2\s*\{[^}]*font-weight:\s*var\(--font-weight-medium\);/s);
  assert.match(globalCss, /h3\s*\{[^}]*font-weight:\s*var\(--font-weight-medium\);/s);
  assert.match(
    globalCss,
    /h1,\s*h2,\s*h3,\s*h4,\s*h5,\s*h6\s*\{[^}]*letter-spacing:\s*var\(--font-letter-spacing-normal\);/s,
  );

  const buttonAstro = fs.readFileSync(path.join(ROOT, 'src/components/Button.astro'), 'utf8');
  assert.match(buttonAstro, /\.qs-button\s*\{[^}]*font-size:\s*var\(--font-size-label-lg\);/s);
  assert.match(buttonAstro, /\.qs-button\s*\{[^}]*font-weight:\s*var\(--font-weight-medium\);/s);
  assert.match(buttonAstro, /\.qs-button\s*\{[^}]*letter-spacing:\s*var\(--font-letter-spacing-normal\);/s);

  const inputAstro = fs.readFileSync(path.join(ROOT, 'src/components/Input.astro'), 'utf8');
  assert.match(inputAstro, /\.qs-field__label\s*\{[^}]*font-size:\s*var\(--font-size-label-md\);/s);
  assert.match(inputAstro, /\.qs-field__label\s*\{[^}]*letter-spacing:\s*var\(--font-letter-spacing-normal\);/s);

  const landingAstro = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');
  assert.match(landingAstro, /\.qs-brand\s*\{[^}]*font-weight:\s*var\(--font-weight-medium\);/s);
  assert.match(landingAstro, /\.qs-brand__mark\s*\{[^}]*letter-spacing:\s*var\(--font-letter-spacing-normal\);/s);
  assert.match(landingAstro, /\.qs-metric__value\s*\{[^}]*font-weight:\s*var\(--font-weight-medium\);/s);
  assert.match(
    landingAstro,
    /@media\s*\(\s*max-width:\s*640px\s*\)\s*\{[\s\S]*?\.qs-brand\s*\{[^}]*letter-spacing:\s*var\(--font-letter-spacing-normal\);/s,
  );
});

test('generated tokens.css emits newly referenced typography tokens and prunes unused uppercase tracking and bold tokens', () => {
  const tokensCss = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8');

  assert.match(tokensCss, /--font-weight-regular:\s*400;/);
  assert.match(tokensCss, /--font-letter-spacing-normal:\s*0em;/);
  assert.match(tokensCss, /--font-size-label-lg:\s*0\.875rem;/);

  assert.doesNotMatch(tokensCss, /--font-letter-spacing-label-sm:/);
  assert.doesNotMatch(tokensCss, /--font-letter-spacing-label-md:/);
  assert.doesNotMatch(tokensCss, /--font-weight-bold:/);
});

test('translations.ts uses sentence case in English UI labels and compact N:1 contrast ratios across ES and EN', () => {
  const translationsTs = fs.readFileSync(path.join(ROOT, 'src/i18n/translations.ts'), 'utf8');

  assert.doesNotMatch(
    translationsTs,
    /\d+(?:\.\d+)?\s+:\s+1/,
    'Expected zero spaced contrast ratios like "14.12 : 1"',
  );

  for (const ratio of ['14.12:1', '13.25:1', '4.39–5.21:1', '8.69:1']) {
    const matches = translationsTs.match(new RegExp(ratio.replace('.', '\\.'), 'g')) ?? [];
    assert.equal(matches.length, 2, `Expected compact ratio "${ratio}" in both ES and EN translations`);
  }

  for (const label of [
    "craft: 'Design system'",
    "eyebrow: 'Quesillo Studios · Institutional palette'",
    "primaryCta: 'Play latest demo'",
    "secondaryCta: 'Press & newsletter'",
    "tertiaryCta: 'Inspect tokens'",
    "kicker: 'Featured projects'",
    "label: 'Primary CTA contrast'",
    "label: 'Secondary CTA contrast'",
    "label: 'Interactive borders'",
    "label: 'Focus indicator'",
    "nameLabel: 'Your name'",
    "emailLabel: 'Email address'",
    "emailCta: 'Email dispatch'",
    "resetCta: 'Clear form'",
    "submitDisabledCta: 'Signup unavailable'",
  ]) {
    assert.ok(translationsTs.includes(label), `Expected sentence-case string ${label}`);
  }
});
