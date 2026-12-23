import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('Button, Input, and Card components decouple control radii from card nested radius', () => {
  const buttonAstro = fs.readFileSync(path.join(ROOT, 'src/components/Button.astro'), 'utf8');
  const inputAstro = fs.readFileSync(path.join(ROOT, 'src/components/Input.astro'), 'utf8');
  const cardAstro = fs.readFileSync(path.join(ROOT, 'src/components/Card.astro'), 'utf8');

  assert.match(
    buttonAstro,
    /\.qs-button\s*\{[^}]*border-radius:\s*var\(--radius-full\);/s,
    'Expected .qs-button to declare border-radius: var(--radius-full)',
  );
  assert.match(
    buttonAstro,
    /\.qs-button--tertiary\s*\{[^}]*border-radius:\s*var\(--radius-sm\);/s,
    'Expected .qs-button--tertiary to keep border-radius: var(--radius-sm)',
  );
  assert.doesNotMatch(
    buttonAstro,
    /--qs-inner-radius/,
    'Expected Button.astro not to inherit --qs-inner-radius',
  );

  assert.match(
    inputAstro,
    /\.qs-field__input\s*\{[^}]*border-radius:\s*var\(--radius-default\);/s,
    'Expected .qs-field__input to declare border-radius: var(--radius-default)',
  );
  assert.doesNotMatch(
    inputAstro,
    /--qs-inner-radius/,
    'Expected Input.astro not to inherit --qs-inner-radius',
  );

  assert.match(
    cardAstro,
    /\.qs-card\s*\{[^}]*--qs-card-radius:\s*var\(--radius-lg\);/s,
    'Expected .qs-card to keep --qs-card-radius: var(--radius-lg)',
  );
  assert.match(
    cardAstro,
    /\.qs-card\s*\{[^}]*--qs-card-padding:\s*var\(--space-6\);/s,
    'Expected .qs-card to keep --qs-card-padding: var(--space-6)',
  );
  assert.match(
    cardAstro,
    /\.qs-card\s*\{[^}]*border-radius:\s*var\(--qs-card-radius\);/s,
    'Expected .qs-card to apply border-radius: var(--qs-card-radius)',
  );
  assert.match(
    cardAstro,
    /\.qs-card\s*\{[^}]*padding:\s*var\(--qs-card-padding\);/s,
    'Expected .qs-card to apply padding: var(--qs-card-padding)',
  );
  assert.doesNotMatch(
    cardAstro,
    /--qs-inner-radius/,
    'Expected Card.astro not to declare --qs-inner-radius',
  );
});
