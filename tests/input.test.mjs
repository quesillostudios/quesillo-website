import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { contrastRatio } from '../scripts/build-tokens.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const INPUT_PATH = path.join(ROOT, 'src/components/Input.astro');
const TOKENS_PATH = path.join(ROOT, 'tokens/quesillo-brand.tokens.json');

test('Input.astro defaults requiredIndicator to text and supports localized requiredText and asterisk modes', () => {
  const source = fs.readFileSync(INPUT_PATH, 'utf8');

  assert.match(source, /requiredIndicator\?:\s*'text'\s*\|\s*'asterisk';/);
  assert.match(source, /requiredText\?:\s*string;/);
  assert.match(source, /requiredIndicator\s*=\s*'text'/);
  assert.match(source, /requiredText\s*=\s*'\(required\)'/);
  assert.match(source, /<span\s+class="qs-field__required"\s+aria-hidden="true">/);
  assert.match(source, /requiredIndicator\s*===\s*'asterisk'\s*\?\s*'\*'\s*:\s*requiredText/);
  assert.match(source, /required=\{required\}/);
});

test('Input.astro styles .qs-field__required for readability and forced-colors mode', () => {
  const source = fs.readFileSync(INPUT_PATH, 'utf8');

  assert.match(
    source,
    /\.qs-field__required\s*\{[^}]*color:\s*var\(--color-on-surface-variant\);[^}]*text-transform:\s*none;[^}]*\}/s,
  );
  assert.match(
    source,
    /@media\s*\(\s*forced-colors:\s*active\s*\)\s*\{[^}]*\.qs-field__label,\s*\.qs-field__required\s*\{[^}]*color:\s*ButtonText;/s,
  );
});

test('required indicator color (--color-on-surface-variant) meets WCAG 2.2 AA contrast on surface-container-high', () => {
  const doc = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
  const fg = doc.color.onSurfaceVariant.$value;
  const bg = doc.color.surfaceContainerHigh.$value;
  const ratio = contrastRatio(fg, bg);

  assert.ok(
    ratio >= 4.5,
    `Expected --color-on-surface-variant (${fg}) on --color-surface-container-high (${bg}) to be >= 4.5:1, got ${ratio.toFixed(2)}:1`,
  );
});

test('built ES and EN pages render localized required-field indicators', () => {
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

  const esHtml = fs.readFileSync(esPath, 'utf8');
  const enHtml = fs.readFileSync(enPath, 'utf8');

  const esIndicators = esHtml.match(/<span\b[^>]*class="qs-field__required"[^>]*>\s*\(obligatorio\)\s*<\/span>/g) ?? [];
  const enIndicators = enHtml.match(/<span\b[^>]*class="qs-field__required"[^>]*>\s*\(required\)\s*<\/span>/g) ?? [];

  assert.equal(esIndicators.length, 2, 'Expected 2 Spanish "(obligatorio)" indicators in dist/index.html');
  assert.equal(enIndicators.length, 2, 'Expected 2 English "(required)" indicators in dist/en/index.html');
});
