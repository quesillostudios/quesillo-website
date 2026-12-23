import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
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

test('Input.astro uses var(--radius-default) on .qs-field__input without inheriting --qs-inner-radius', () => {
  const source = fs.readFileSync(INPUT_PATH, 'utf8');

  assert.match(
    source,
    /\.qs-field__input\s*\{[^}]*border-radius:\s*var\(--radius-default\);/s,
    'Expected .qs-field__input to declare border-radius: var(--radius-default)',
  );
  assert.doesNotMatch(
    source,
    /--qs-inner-radius/,
    'Expected Input.astro not to depend on --qs-inner-radius',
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
  let tmpDir = null;
  let resolvedEs = esPath;
  let resolvedEn = enPath;

  if (!fs.existsSync(esPath) || !fs.existsSync(enPath)) {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-input-'));
    const astroBin = path.join(ROOT, 'node_modules/astro/astro.js');
    execFileSync(process.execPath, [astroBin, 'build', '--outDir', tmpDir], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    resolvedEs = path.join(tmpDir, 'index.html');
    resolvedEn = path.join(tmpDir, 'en/index.html');
  }

  try {
    const esHtml = fs.readFileSync(resolvedEs, 'utf8');
    const enHtml = fs.readFileSync(resolvedEn, 'utf8');

    const esIndicators = esHtml.match(/<span\b[^>]*class="qs-field__required"[^>]*>\s*\(obligatorio\)\s*<\/span>/g) ?? [];
    const enIndicators = enHtml.match(/<span\b[^>]*class="qs-field__required"[^>]*>\s*\(required\)\s*<\/span>/g) ?? [];

    assert.equal(esIndicators.length, 2, 'Expected 2 Spanish "(obligatorio)" indicators in dist/index.html');
    assert.equal(enIndicators.length, 2, 'Expected 2 English "(required)" indicators in dist/en/index.html');
  } finally {
    if (tmpDir) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});
