import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildTokens } from '../scripts/build-tokens.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

test('ActionGroup.astro defines hero/card/form contexts, named slots, zero runtime JS, zero hex colors, and forced-colors support', () => {
  const source = fs.readFileSync(path.join(ROOT, 'src/components/ActionGroup.astro'), 'utf8');

  assert.match(source, /context:\s*'hero'\s*\|\s*'card'\s*\|\s*'form';/);
  assert.match(source, /<slot\s+name="primary"\s*\/>/);
  assert.match(source, /<slot\s+name="secondary"\s*\/>/);
  assert.match(source, /<slot\s+name="tertiary"\s*\/>/);
  assert.match(source, /<slot\s+name="disabled-status"\s*\/>/);

  // Zero runtime JavaScript
  assert.doesNotMatch(source, /<script\b/i, 'Expected zero <script> tags in ActionGroup.astro');

  // Zero hardcoded hex colors
  const hexMatches = source.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
  assert.deepEqual(
    hexMatches,
    [],
    `Expected zero hardcoded hex values in ActionGroup.astro, found: ${hexMatches.join(', ')}`,
  );

  // Forced-colors and narrow viewport wrapping
  assert.match(source, /@media\s*\(\s*forced-colors:\s*active\s*\)/);
  assert.match(source, /flex-wrap:\s*wrap;/);
  assert.match(source, /min-width:\s*0;/);
  assert.match(source, /max-width:\s*100%;/);
});

test('index.astro uses ActionGroup for hero, cards, and contact form with at most one primary slot per group', () => {
  const indexSource = fs.readFileSync(path.join(ROOT, 'src/pages/index.astro'), 'utf8');

  assert.match(indexSource, /import ActionGroup from '\.\.\/components\/ActionGroup\.astro';/);
  assert.doesNotMatch(indexSource, /qs-hero__actions|qs-card__actions|qs-form__actions/);

  const groups = [...indexSource.matchAll(/<ActionGroup\b([^>]*)>([\s\S]*?)<\/ActionGroup>/g)];
  assert.equal(groups.length, 5, `Expected 5 ActionGroup instances (1 hero, 3 cards, 1 form), found ${groups.length}`);

  const contexts = groups.map((m) => m[1].match(/context="([^"]+)"/)?.[1]);
  assert.deepEqual(contexts, ['hero', 'card', 'card', 'hero', 'form']);

  for (const [, attrs, body] of groups) {
    const primarySlots = body.match(/slot="primary"/g) ?? [];
    assert.ok(
      primarySlots.length <= 1,
      `Expected at most one primary slot in ActionGroup (${attrs.trim()}), found ${primarySlots.length}`,
    );
    assert.doesNotMatch(
      body,
      /variant="accent"|variant="cobalt"/,
      `Expected zero competing solid accent/cobalt buttons inside ActionGroup (${attrs.trim()})`,
    );
  }

  // Hero group: primary Explore Games Catalog, secondary Press Kit & Review Keys, tertiary Studio Devlogs
  const heroBody = groups[0][2];
  assert.match(heroBody, /slot="primary"[^>]*variant="primary"[^>]*>Explore Games Catalog<\/Button>/);
  assert.match(heroBody, /slot="secondary"[^>]*variant="secondary"[^>]*>Press Kit &amp; Review Keys<\/Button>/);
  assert.match(heroBody, /slot="tertiary"[^>]*variant="tertiary"[^>]*>Studio Devlogs<\/Button>/);

  // Form group: Email Dispatch in primary, Clear Form in tertiary, disabled Signup Unavailable in disabled-status
  const formBody = groups[4][2];
  assert.match(formBody, /slot="primary"[\s\S]*?variant="primary"[\s\S]*?href="mailto:[\s\S]*?Email Dispatch/);
  assert.match(formBody, /slot="tertiary"[^>]*variant="tertiary"[^>]*type="reset"[^>]*>Clear Form<\/Button>/);
  assert.match(
    formBody,
    /slot="disabled-status"[^>]*type="submit"[^>]*disabled[^>]*>[\s\S]*?Signup Unavailable/,
  );
});

test('secondary CTA token uses #232038 surface with 13.25:1 text contrast and built HTML separates disabled status', () => {
  const { results, css } = buildTokens({
    inputPath: path.join(ROOT, 'tokens/quesillo-brand.tokens.json'),
    checkOnly: true,
  });

  const secondaryPair = results.find((r) => r.id === 'cta-secondary-text');
  assert.equal(secondaryPair?.background, '#232038');
  assert.equal(secondaryPair?.foreground, '#e9eced');
  assert.equal(secondaryPair?.rounded, 13.25);
  assert.match(css, /--component-cta-secondary-bg:\s*var\(--color-surface-container-low\);/);

  const distIndexPath = path.join(ROOT, 'dist/index.html');
  let htmlPath = distIndexPath;
  let tmpDir = null;

  if (!fs.existsSync(distIndexPath)) {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-action-group-'));
    const astroBin = path.join(ROOT, 'node_modules/astro/astro.js');
    execFileSync(process.execPath, [astroBin, 'build', '--outDir', tmpDir], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    htmlPath = path.join(tmpDir, 'index.html');
  }

  try {
    const html = fs.readFileSync(htmlPath, 'utf8');
    assert.match(html, /class="[^"]*qs-action-group--hero[^"]*"/);
    assert.match(html, /class="[^"]*qs-action-group--card[^"]*"/);
    assert.match(html, /class="[^"]*qs-action-group--form[^"]*"/);
    assert.match(
      html,
      /class="[^"]*qs-action-group__disabled-status[^"]*"[^>]*>[\s\S]*?<button\b[^>]*type="submit"[^>]*disabled\b/i,
    );
  } finally {
    if (tmpDir) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});
