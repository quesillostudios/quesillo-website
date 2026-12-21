import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { buildTokens, contrastRatio } from '../scripts/build-tokens.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const TOKENS_PATH = path.join(ROOT, 'tokens/cobalt-kinetic.tokens.json');
const BUILD_SCRIPT = path.join(ROOT, 'scripts/build-tokens.mjs');

test('canonical Cobalt Kinetic DTCG tokens compile and meet all WCAG 2.2 AA ratios', () => {
  const { results, css, docs } = buildTokens({
    inputPath: TOKENS_PATH,
    checkOnly: true,
  });

  const byId = new Map(results.map((r) => [r.id, r]));

  assert.equal(byId.get('cta-primary-text')?.rounded, 7.72);
  assert.equal(byId.get('cta-cobalt-text')?.rounded, 5.59);
  assert.equal(byId.get('border-interactive-on-surface')?.rounded, 4.66);
  assert.equal(byId.get('border-interactive-on-surface-container-low')?.rounded, 4.28);
  assert.equal(byId.get('border-interactive-on-surface-container')?.rounded, 4.09);
  assert.equal(byId.get('border-interactive-on-surface-container-high')?.rounded, 3.6);
  assert.equal(byId.get('focus-ring-on-surface')?.rounded, 10.88);
  assert.equal(byId.get('focus-ring-on-surface-container-high')?.rounded, 8.41);

  assert.match(css, /--component-cta-primary-bg:\s*var\(--color-primary\);/);
  assert.match(css, /--border-interactive:\s*#7c7e93;/);
  assert.match(css, /--focus-ring-color:\s*var\(--color-primary\);/);
  assert.match(css, /--motion-duration-fast:\s*150ms;/);
  assert.match(css, /--motion-duration-normal:\s*180ms;/);
  assert.match(css, /--motion-easing-standard:\s*ease;/);
  assert.match(docs, /## Motion Tokens/);
  assert.match(docs, /`--motion-duration-fast`/);
  assert.match(docs, /`--motion-duration-normal`/);
  assert.match(docs, /`--motion-easing-standard`/);
  assert.match(docs, /## WCAG 2\.2 AA Contrast Verification/);
});

test('linter exits non-zero when an intentionally failing text pair (#001998 on #0332ff) is introduced', () => {
  const doc = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
  doc.$extensions['quesillo.contrastPairs'].push({
    id: 'failing-gradient-cta-end',
    foreground: '#001998',
    background: '#0332ff',
    category: 'text',
    wcag: 'SC 1.4.3',
    description: 'Regression check: deep cobalt text on cobalt container (1.82:1)',
  });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cobalt-kinetic-test-'));
  const tmpFile = path.join(tmpDir, 'failing.tokens.json');
  fs.writeFileSync(tmpFile, JSON.stringify(doc, null, 2), 'utf8');

  try {
    let exitedNonZero = false;
    let stderr = '';
    try {
      execFileSync(process.execPath, [BUILD_SCRIPT, '--check', '--input', tmpFile], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (err) {
      exitedNonZero = err.status !== 0;
      stderr = err.stderr || '';
    }
    assert.equal(exitedNonZero, true, 'Expected token linter to exit with non-zero status');
    assert.match(stderr, /failing-gradient-cta-end/);
    assert.match(stderr, /1\.82:1/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('linter exits non-zero when a 15% ghost border (#44465726 on #10131a, 1.08:1) is introduced', () => {
  const ratio = Math.round(contrastRatio('#44465726', '#10131a') * 100) / 100;
  assert.equal(ratio, 1.08);

  const doc = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
  doc.$extensions['quesillo.contrastPairs'].push({
    id: 'failing-ghost-border',
    foreground: '#44465726',
    background: '#10131a',
    category: 'non-text',
    wcag: 'SC 1.4.11',
  });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cobalt-kinetic-ghost-'));
  const tmpFile = path.join(tmpDir, 'failing-ghost.tokens.json');
  fs.writeFileSync(tmpFile, JSON.stringify(doc, null, 2), 'utf8');

  try {
    let exitedNonZero = false;
    try {
      execFileSync(process.execPath, [BUILD_SCRIPT, '--check', '--input', tmpFile], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
    } catch (err) {
      exitedNonZero = err.status !== 0;
    }
    assert.equal(exitedNonZero, true, 'Expected token linter to reject 15% ghost border');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('DTCG tokens specify Outfit for headings and Inter for body and labels', () => {
  const doc = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
  assert.match(doc.font.family.heading.$value, /Outfit/);
  assert.doesNotMatch(doc.font.family.heading.$value, /Plus Jakarta Sans/i);
  assert.match(doc.font.family.body.$value, /Inter/);
  assert.match(doc.font.family.label.$value, /Inter/);
});

test('shared Astro components contain zero hardcoded hex values and support forced-colors mode', () => {
  const componentFiles = [
    'src/components/Button.astro',
    'src/components/Input.astro',
    'src/components/Card.astro',
    'src/components/Link.astro',
  ];

  const hexPattern = /#[0-9a-fA-F]{3,8}\b/g;

  for (const relPath of componentFiles) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    const hexMatches = content.match(hexPattern) ?? [];
    assert.deepEqual(
      hexMatches,
      [],
      `Expected zero hardcoded hex values in ${relPath}, found: ${hexMatches.join(', ')}`,
    );
    assert.match(
      content,
      /@media\s*\(\s*forced-colors:\s*active\s*\)/,
      `Expected @media (forced-colors: active) support in ${relPath}`,
    );
    assert.match(content, /\bButtonText\b/, `Expected ButtonText system color in ${relPath}`);
    assert.match(content, /\bHighlight\b/, `Expected Highlight system color in ${relPath}`);
  }
});

test('self-hosted fonts use font-display: swap and zero external font CDN references', () => {
  const fontsCss = fs.readFileSync(path.join(ROOT, 'src/styles/fonts.css'), 'utf8');
  assert.match(fontsCss, /@fontsource-variable\/outfit\/files\/outfit-latin-wght-normal\.woff2/);
  assert.match(fontsCss, /@fontsource-variable\/inter\/files\/inter-latin-wght-normal\.woff2/);
  assert.match(fontsCss, /font-display:\s*swap/);
  assert.doesNotMatch(fontsCss, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
});

test('metric-adjusted fallback @font-face rules and token stacks guard against font-swap CLS', () => {
  const fontsCss = fs.readFileSync(path.join(ROOT, 'src/styles/fonts.css'), 'utf8');
  const faceBlocks = [...fontsCss.matchAll(/@font-face\s*\{([\s\S]*?)\}/g)].map((m) => m[1]);

  for (const family of ['Outfit Fallback', 'Inter Fallback']) {
    const familyBlocks = faceBlocks.filter((block) =>
      new RegExp(`font-family:\\s*['"]${family}['"]`).test(block),
    );
    assert.ok(
      familyBlocks.length >= 2,
      `Expected at least 2 @font-face rules (400 and 700) for ${family}`,
    );

    for (const weight of ['400', '700']) {
      const weightBlocks = familyBlocks.filter((block) =>
        new RegExp(`font-weight:\\s*${weight}\\b`).test(block),
      );
      assert.ok(
        weightBlocks.length >= 1,
        `Expected a font-weight: ${weight} @font-face rule for ${family}`,
      );
      for (const block of weightBlocks) {
        assert.match(block, /size-adjust:\s*[\d.]+%/, `Missing size-adjust in ${family} (${weight})`);
        assert.match(
          block,
          /ascent-override:\s*[\d.]+%/,
          `Missing ascent-override in ${family} (${weight})`,
        );
        assert.match(
          block,
          /descent-override:\s*[\d.]+%/,
          `Missing descent-override in ${family} (${weight})`,
        );
        assert.match(
          block,
          /line-gap-override:\s*[\d.]+%/,
          `Missing line-gap-override in ${family} (${weight})`,
        );
      }
    }
  }

  const doc = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
  const heading = doc.font.family.heading.$value;
  const body = doc.font.family.body.$value;
  const label = doc.font.family.label.$value;

  assert.match(heading, /'Outfit Fallback'.*system-ui/);
  assert.match(body, /'Inter Fallback'.*system-ui/);
  assert.match(label, /'Inter Fallback'.*system-ui/);

  const tokensCss = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8');
  assert.match(tokensCss, /--font-family-heading:.*'Outfit Fallback'.*system-ui/);
  assert.match(tokensCss, /--font-family-body:.*'Inter Fallback'.*system-ui/);
  assert.match(tokensCss, /--font-family-label:.*'Inter Fallback'.*system-ui/);
});

test('global.css resets motion duration tokens under prefers-reduced-motion: reduce', () => {
  const globalCss = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');
  const reducedMotionMatch = globalCss.match(
    /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)\s*\{[\s\S]*?\n\}/,
  );
  assert.ok(
    reducedMotionMatch,
    'Expected @media (prefers-reduced-motion: reduce) block in src/styles/global.css',
  );
  assert.match(
    reducedMotionMatch[0],
    /--motion-duration-fast:\s*0\.01ms;/,
    'Expected --motion-duration-fast reset to 0.01ms under prefers-reduced-motion: reduce',
  );
  assert.match(
    reducedMotionMatch[0],
    /--motion-duration-normal:\s*0\.01ms;/,
    'Expected --motion-duration-normal reset to 0.01ms under prefers-reduced-motion: reduce',
  );
});

test('shared Astro components use motion tokens, contain zero hardcoded transition durations, and Card disables hover lift under reduced motion', () => {
  const componentFiles = [
    'src/components/Button.astro',
    'src/components/Input.astro',
    'src/components/Card.astro',
    'src/components/Link.astro',
  ];

  const hardcodedDurationPattern = /\b\d+(?:\.\d+)?ms\b/g;

  for (const relPath of componentFiles) {
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    const durationMatches = content.match(hardcodedDurationPattern) ?? [];
    assert.deepEqual(
      durationMatches,
      [],
      `Expected zero hardcoded ms durations in ${relPath}, found: ${durationMatches.join(', ')}`,
    );
    assert.match(
      content,
      /var\(--motion-duration-(?:fast|normal)\)/,
      `Expected motion duration custom property in ${relPath}`,
    );
    assert.match(
      content,
      /var\(--motion-easing-standard\)/,
      `Expected --motion-easing-standard custom property in ${relPath}`,
    );
  }

  const cardContent = fs.readFileSync(path.join(ROOT, 'src/components/Card.astro'), 'utf8');
  const cardReducedMotionMatch = cardContent.match(
    /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)\s*\{[\s\S]*?\n\s*\}/,
  );
  assert.ok(
    cardReducedMotionMatch,
    'Expected @media (prefers-reduced-motion: reduce) block in src/components/Card.astro',
  );
  assert.match(
    cardReducedMotionMatch[0],
    /\.qs-card--interactive:hover\s*\{[\s\S]*?transform:\s*none;/,
    'Expected Card.astro to disable hover transform under prefers-reduced-motion: reduce',
  );
});
