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

test('LandingPage.astro uses ActionGroup for hero, game cards, and direct contact card with at most one primary slot per group', () => {
  const landingSource = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');

  assert.match(landingSource, /import ActionGroup from '\.\/ActionGroup\.astro';/);
  assert.doesNotMatch(landingSource, /qs-hero__actions|qs-card__actions|qs-form__actions/);

  const groups = [...landingSource.matchAll(/<ActionGroup\b([^>]*)>([\s\S]*?)<\/ActionGroup>/g)];
  assert.equal(groups.length, 5, `Expected 5 ActionGroup instances (1 hero, 3 game cards, 1 contact card), found ${groups.length}`);

  const contexts = groups.map((m) => m[1].match(/context="([^"]+)"/)?.[1]);
  assert.deepEqual(contexts, ['hero', 'card', 'card', 'card', 'card']);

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

  // Hero group: two-CTA hierarchy (primary + secondary, no tertiary)
  const heroBody = groups[0][2];
  assert.match(heroBody, /slot="primary"[^>]*variant="primary"[^>]*>\{t\.hero\.primaryCta\}<\/Button>/);
  assert.match(heroBody, /slot="secondary"[^>]*variant="secondary"[^>]*>\{t\.hero\.secondaryCta\}<\/Button>/);
  assert.doesNotMatch(heroBody, /slot="tertiary"/, 'Expected hero ActionGroup to omit tertiary CTA');

  // Contact card group: playtest mailto primary, press mailto secondary, zero disabled submit or reset controls
  const contactBody = groups[4][2];
  assert.match(
    contactBody,
    /slot="primary"[\s\S]*?variant="primary"[\s\S]*?href=\{playtestMailtoHref\}[\s\S]*?\{t\.contact\.playtestCta\}/,
  );
  assert.match(
    contactBody,
    /slot="secondary"[\s\S]*?variant="secondary"[\s\S]*?href=\{pressMailtoHref\}[\s\S]*?\{t\.contact\.pressCta\}/,
  );
  assert.doesNotMatch(contactBody, /slot="disabled-status"/);
  assert.doesNotMatch(contactBody, /type="submit"|type="reset"|\bdisabled\b/);
});

test('secondary CTA token uses #232038 surface with 13.25:1 text contrast and built HTML omits disabled submit controls', () => {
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
    assert.doesNotMatch(html, /class="[^"]*qs-action-group__disabled-status[^"]*"/);
    assert.doesNotMatch(html, /<button\b[^>]*type="submit"[^>]*disabled\b/i);
  } finally {
    if (tmpDir) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});
