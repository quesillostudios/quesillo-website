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
const TOKENS_PATH = path.join(ROOT, 'tokens/quesillo-brand.tokens.json');
const BUILD_SCRIPT = path.join(ROOT, 'scripts/build-tokens.mjs');

test('canonical Quesillo Studios DTCG tokens compile and meet all WCAG 2.2 AA ratios', () => {
  const { results, css, docs } = buildTokens({
    inputPath: TOKENS_PATH,
    checkOnly: true,
  });

  const byId = new Map(results.map((r) => [r.id, r]));

  assert.equal(byId.get('cta-primary-text')?.rounded, 14.12);
  assert.equal(byId.get('cta-primary-hover-text')?.rounded, 15.95);
  assert.equal(byId.get('cta-secondary-text')?.rounded, 13.25);
  assert.equal(byId.get('cta-secondary-border-on-surface')?.rounded, 5.21);
  assert.equal(byId.get('cta-secondary-border-on-secondary-bg')?.rounded, 4.39);
  assert.equal(byId.get('cta-tertiary-on-surface')?.rounded, 8.69);
  assert.equal(byId.get('cta-tertiary-on-surface-low')?.rounded, 7.32);
  assert.equal(byId.get('cta-tertiary-on-card')?.rounded, 6.48);
  assert.equal(byId.get('brand-mark-text')?.rounded, 7.42);
  assert.equal(byId.get('input-label-on-surface')?.rounded, 10.98);
  assert.equal(byId.get('error-container-text')?.rounded, 7.2);
  assert.equal(byId.get('border-interactive-on-surface')?.rounded, 5.21);
  assert.equal(byId.get('border-interactive-on-surface-container-low')?.rounded, 4.39);
  assert.equal(byId.get('border-interactive-on-surface-container')?.rounded, 3.89);
  assert.equal(byId.get('border-interactive-on-surface-container-high')?.rounded, 3.89);
  assert.equal(byId.get('border-interactive-on-surface-container-highest')?.rounded, 3.31);
  assert.equal(byId.get('card-border-on-surface')?.rounded, 5.21);
  assert.equal(byId.get('card-border-on-card')?.rounded, 3.89);
  assert.equal(byId.get('card-border-hover-on-card-hover')?.rounded, 3.31);
  assert.equal(byId.get('focus-ring-on-surface')?.rounded, 8.69);
  assert.equal(byId.get('focus-ring-on-surface-container-low')?.rounded, 7.32);
  assert.equal(byId.get('focus-ring-on-surface-container-high')?.rounded, 6.48);

  assert.match(css, /--component-cta-primary-bg:\s*var\(--color-primary\);/);
  assert.match(css, /--component-cta-secondary-bg:\s*var\(--color-surface-container-low\);/);
  assert.doesNotMatch(css, /--component-cta-accent-/);
  assert.match(css, /--component-brand-mark-bg:\s*var\(--color-primary-container\);/);
  assert.match(css, /--component-card-border:\s*var\(--border-interactive\);/);
  assert.match(css, /--component-card-border-hover:\s*var\(--color-outline\);/);
  assert.match(css, /--shadow-ambient:.*var\(--color-surface-container-lowest\)/);
  assert.match(css, /--shadow-card-hover:.*var\(--color-surface-container-lowest\)/);
  assert.match(css, /--border-interactive:\s*#8a8594;/);
  assert.match(css, /--focus-ring-color:\s*var\(--color-secondary\);/);
  assert.match(css, /--motion-duration-fast:\s*150ms;/);
  assert.match(css, /--motion-duration-normal:\s*180ms;/);
  assert.match(css, /--motion-easing-standard:\s*ease;/);
  assert.match(css, /--font-family-mono:\s*[^;]*monospace;/);
  assert.match(css, /--font-size-metric:\s*clamp\([^;]+\);/);
  assert.match(css, /--font-variant-numeric-tabular:\s*tabular-nums;/);
  assert.match(docs, /# Quesillo Studios — Generated Design Tokens/);
  assert.match(docs, /`--font-family-mono`/);
  assert.match(docs, /`--font-size-metric`/);
  assert.match(docs, /`--font-variant-numeric-tabular`/);
  assert.match(docs, /## Motion Tokens/);
  assert.match(docs, /`--motion-duration-fast`/);
  assert.match(docs, /`--motion-duration-normal`/);
  assert.match(docs, /`--motion-easing-standard`/);
  assert.match(docs, /## WCAG 2\.2 AA Contrast Verification/);
});

test('linter exits non-zero when failing caramel and slate pairs are introduced', () => {
  const failingPairs = [
    {
      id: 'failing-light-text-on-caramel',
      foreground: '#e9eced',
      background: '#a8742a',
      category: 'text',
      wcag: 'SC 1.4.3',
      expectedRatio: 3.4,
    },
    {
      id: 'failing-caramel-text-on-surface-low',
      foreground: '#a8742a',
      background: '#232038',
      category: 'text',
      wcag: 'SC 1.4.3',
      expectedRatio: 3.89,
    },
    {
      id: 'failing-slate-border-on-surface',
      foreground: '#45414d',
      background: '#131022',
      category: 'non-text',
      wcag: 'SC 1.4.11',
      expectedRatio: 1.88,
    },
  ];

  for (const pair of failingPairs) {
    const ratio = Math.round(contrastRatio(pair.foreground, pair.background) * 100) / 100;
    assert.equal(ratio, pair.expectedRatio, `Unexpected ratio for ${pair.id}`);

    const doc = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
    doc.$extensions['quesillo.contrastPairs'].push({
      id: pair.id,
      foreground: pair.foreground,
      background: pair.background,
      category: pair.category,
      wcag: pair.wcag,
    });

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-brand-neg-'));
    const tmpFile = path.join(tmpDir, `${pair.id}.tokens.json`);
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
      assert.equal(exitedNonZero, true, `Expected token linter to reject ${pair.id}`);
      assert.match(stderr, new RegExp(pair.id));
      assert.match(stderr, new RegExp(pair.expectedRatio.toFixed(2).replace('.', '\\.')));
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});

test('linter exits non-zero when an intentionally failing text pair (#001998 on #0332ff) is introduced', () => {
  const doc = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
  doc.$extensions['quesillo.contrastPairs'].push({
    id: 'failing-gradient-cta-end',
    foreground: '#001998',
    background: '#0332ff',
    category: 'text',
    wcag: 'SC 1.4.3',
    description: 'Regression check: low-contrast dark blue text on blue container (1.82:1)',
  });

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-design-test-'));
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

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-design-ghost-'));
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

test('DTCG tokens specify Outfit for headings, Inter for body and labels, and monospace for metadata', () => {
  const doc = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
  assert.match(doc.font.family.heading.$value, /Outfit/);
  assert.doesNotMatch(doc.font.family.heading.$value, /Plus Jakarta Sans/i);
  assert.match(doc.font.family.body.$value, /Inter/);
  assert.match(doc.font.family.label.$value, /Inter/);
  assert.match(doc.font.family.mono.$value, /monospace/);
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

test('pruned token build omits unused tokens while preserving transitive aliases and full docs', () => {
  const { css, docs, tokenMap, includedPaths } = buildTokens({
    inputPath: TOKENS_PATH,
    checkOnly: true,
  });

  assert.equal(tokenMap.size, 131);
  assert.ok(includedPaths instanceof Set);
  assert.ok(includedPaths.size < tokenMap.size, 'Expected pruned build to emit fewer than all tokens');

  // Unused tokens must be omitted from CSS
  assert.doesNotMatch(css, /--color-secondary-container:/);
  assert.doesNotMatch(css, /--space-1:/);
  assert.doesNotMatch(css, /--color-surface-dim:/);
  assert.doesNotMatch(css, /--border-subtle:/);

  // Transitively referenced base tokens must remain in CSS
  assert.match(css, /--color-on-primary:\s*#131022;/);
  assert.match(css, /--color-primary:\s*#ede0af;/);
  assert.match(css, /--color-primary-fixed:\s*#f6edd0;/);
  assert.match(css, /--color-primary-container:\s*#733a34;/);
  assert.match(css, /--color-surface-container-low:\s*#232038;/);
  assert.match(css, /--color-surface-container-high:\s*#2d2942;/);
  assert.match(css, /--color-surface-container-highest:\s*#38344e;/);

  // Full docs must still include unused tokens
  assert.match(docs, /`--color-secondary-container`/);
});

test('pruneUnused: false emits all tokens including unused ones', () => {
  const { css, tokenMap, includedPaths } = buildTokens({
    inputPath: TOKENS_PATH,
    pruneUnused: false,
    checkOnly: true,
  });

  assert.equal(tokenMap.size, 131);
  assert.equal(includedPaths, null);
  const emittedProps = css.match(/^\s*--[a-z0-9-]+:/gm) ?? [];
  assert.equal(emittedProps.length, tokenMap.size);
  assert.match(css, /--color-secondary:\s*#76bad7;/);
  assert.match(css, /--space-1:\s*0\.25rem;/);
});

test('Quesillo Studios institutional brand palette anchors are integrated across DTCG tokens', () => {
  const doc = JSON.parse(fs.readFileSync(TOKENS_PATH, 'utf8'));
  // Deep blues (#131022-#76bad7)
  assert.equal(doc.color.surface.$value, '#131022');
  assert.equal(doc.color.surfaceContainerLow.$value, '#232038');
  assert.equal(doc.color.surfaceContainerHigh.$value, '#2d2942');
  assert.equal(doc.color.surfaceContainerHighest.$value, '#38344e');
  assert.equal(doc.color.secondary.$value, '#76bad7');
  // Slate neutrals (#45414d-#e9eced)
  assert.equal(doc.color.outlineVariant.$value, '#45414d');
  assert.equal(doc.border.interactive.$value, '#8a8594');
  assert.equal(doc.color.onSurfaceVariant.$value, '#c5c7cc');
  assert.equal(doc.color.onSurface.$value, '#e9eced');
  // Caramel & pastel cream (#a8742a-#ede0af)
  assert.equal(doc.color.onPrimaryFixedVariant.$value, '#a8742a');
  assert.equal(doc.color.primary.$value, '#ede0af');
  assert.equal(doc.color.primaryFixed.$value, '#f6edd0');
  // Terracottas (#733a34-#e4bfac)
  assert.equal(doc.color.primaryContainer.$value, '#733a34');
  assert.equal(doc.color.tertiary.$value, '#e4bfac');
  // Error / crimson accents (#511214 & #f2a29b)
  assert.equal(doc.color.errorContainer.$value, '#511214');
  assert.equal(doc.color.error.$value, '#f2a29b');
  assert.equal(doc.color.onErrorContainer.$value, '#f2a29b');
});

test('missing sourceDir falls back to emitting all tokens', () => {
  const missingDir = path.join(os.tmpdir(), 'quesillo-design-nonexistent-dir-99999');
  const { css, tokenMap, includedPaths } = buildTokens({
    inputPath: TOKENS_PATH,
    sourceDir: missingDir,
    checkOnly: true,
  });

  assert.equal(includedPaths, null);
  const emittedProps = css.match(/^\s*--[a-z0-9-]+:/gm) ?? [];
  assert.equal(emittedProps.length, tokenMap.size);
});

test('pruning excludes cssOutPath, omits empty group headers, and resolves inline var() dependencies', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-design-prune-'));
  const srcDir = path.join(tmpDir, 'src');
  const cssOutPath = path.join(srcDir, 'tokens.css');
  fs.mkdirSync(srcDir, { recursive: true });

  // Stale tokens.css inside sourceDir must be excluded so unused tokens are not kept alive
  fs.writeFileSync(
    cssOutPath,
    ':root { --color-secondary: #9cccef; --space-1: var(--color-secondary); }\n',
    'utf8',
  );
  // Only reference --component-cta-primary-fg (alias -> color.onPrimary) and --shadow-ambient (inline var -> color.surfaceContainerLowest)
  fs.writeFileSync(
    path.join(srcDir, 'sample.astro'),
    '<style>.btn { color: VAR(--Component-Cta-Primary-Fg); box-shadow: var(--shadow-ambient); }</style>\n',
    'utf8',
  );

  try {
    const { css, includedPaths, tokenMap } = buildTokens({
      inputPath: TOKENS_PATH,
      sourceDir: srcDir,
      cssOutPath,
      checkOnly: true,
    });

    assert.deepEqual(
      [...includedPaths].sort(),
      ['color.onPrimary', 'color.surfaceContainerLowest', 'component.cta.primary.fg', 'shadow.ambient'],
    );
    assert.match(css, /\/\* color \*\//);
    assert.match(css, /\/\* shadow \*\//);
    assert.match(css, /\/\* component \*\//);
    // Empty groups must not emit comment headers
    assert.doesNotMatch(css, /\/\* space \*\//);
    assert.doesNotMatch(css, /\/\* radius \*\//);
    assert.doesNotMatch(css, /\/\* font \*\//);
    assert.doesNotMatch(css, /\/\* border \*\//);
    assert.doesNotMatch(css, /\/\* focus \*\//);
    assert.doesNotMatch(css, /\/\* motion \*\//);
    assert.doesNotMatch(css, /--color-secondary:/);

    // Verify CLI --no-prune and --source-dir flags
    const noPruneCssOut = path.join(tmpDir, 'unpruned.css');
    execFileSync(
      process.execPath,
      [BUILD_SCRIPT, '--no-prune', '--css-out', noPruneCssOut, '--docs-out', path.join(tmpDir, 'docs.md')],
      { encoding: 'utf8' },
    );
    const unprunedContent = fs.readFileSync(noPruneCssOut, 'utf8');
    assert.equal((unprunedContent.match(/^\s*--[a-z0-9-]+:/gm) ?? []).length, tokenMap.size);

    const customPrunedCssOut = path.join(tmpDir, 'pruned.css');
    fs.rmSync(cssOutPath);
    execFileSync(
      process.execPath,
      [
        BUILD_SCRIPT,
        '--source-dir',
        srcDir,
        '--css-out',
        customPrunedCssOut,
        '--docs-out',
        path.join(tmpDir, 'docs2.md'),
      ],
      { encoding: 'utf8' },
    );
    const customPrunedContent = fs.readFileSync(customPrunedCssOut, 'utf8');
    assert.equal((customPrunedContent.match(/^\s*--[a-z0-9-]+:/gm) ?? []).length, 4);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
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

test('src/ and tokens/ contain zero legacy cobalt references and enforce three-tier CTA hierarchy with neutral surface borders', () => {
  const dirsToScan = [path.join(ROOT, 'src'), path.join(ROOT, 'tokens')];
  const offenders = [];

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const content = fs.readFileSync(fullPath, 'utf8');
        if (/\bcobalt\b/i.test(content) || /cobalt/i.test(entry.name)) {
          offenders.push(path.relative(ROOT, fullPath));
        }
      }
    }
  };

  for (const dir of dirsToScan) {
    walk(dir);
  }

  assert.deepEqual(
    offenders,
    [],
    `Expected zero legacy cobalt references across src/ and tokens/, found in: ${offenders.join(', ')}`,
  );

  const buttonAstro = fs.readFileSync(path.join(ROOT, 'src/components/Button.astro'), 'utf8');
  assert.match(buttonAstro, /variant\?:\s*'primary'\s*\|\s*'secondary'\s*\|\s*'tertiary';/);
  assert.doesNotMatch(buttonAstro, /\.qs-button--(?:accent|cobalt)\b/);
  assert.doesNotMatch(buttonAstro, /#0332ff/i);

  const cardAstro = fs.readFileSync(path.join(ROOT, 'src/components/Card.astro'), 'utf8');
  assert.match(cardAstro, /border:\s*1px solid var\(--component-card-border\);/);
  assert.match(cardAstro, /border-color:\s*var\(--component-card-border-hover\);/);

  const indexAstro = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');
  assert.match(indexAstro, /\.qs-nav\s*\{[^}]*border:\s*1px solid var\(--component-card-border\);/s);
  assert.match(indexAstro, /\.qs-brand__mark\s*\{[^}]*background-color:\s*var\(--component-brand-mark-bg\);/s);
  assert.match(indexAstro, /\.qs-brand__mark\s*\{[^}]*color:\s*var\(--component-brand-mark-fg\);/s);
  assert.doesNotMatch(indexAstro, /variant="(?:accent|cobalt)"/);

  // Verify two-CTA hero hierarchy (1 primary, 1 secondary, 0 tertiary)
  const heroActions = indexAstro.match(/<ActionGroup context="hero">([\s\S]*?)<\/ActionGroup>/)?.[1] ?? '';
  assert.equal((heroActions.match(/variant="primary"/g) ?? []).length, 1);
  assert.equal((heroActions.match(/variant="secondary"/g) ?? []).length, 1);
  assert.equal((heroActions.match(/variant="tertiary"/g) ?? []).length, 0);

  const cardActionBlocks = [...indexAstro.matchAll(/<ActionGroup context="card">([\s\S]*?)<\/ActionGroup>/g)].map((m) => m[1]);
  assert.equal(cardActionBlocks.length, 3);
  for (const block of cardActionBlocks) {
    assert.equal((block.match(/variant="primary"/g) ?? []).length, 0);
    assert.equal((block.match(/variant="secondary"/g) ?? []).length, 1);
  }

  const formActions = indexAstro.match(/<ActionGroup context="form">([\s\S]*?)<\/ActionGroup>/)?.[1] ?? '';
  assert.equal((formActions.match(/variant="primary"/g) ?? []).length, 1);
  assert.equal((formActions.match(/variant="secondary"/g) ?? []).length, 1);
  assert.equal((formActions.match(/variant="tertiary"/g) ?? []).length, 1);
  assert.match(formActions, /<Button\b[^>]*variant="secondary"[^>]*type="submit"[^>]*disabled[^>]*>/);
});

test('BaseLayout.astro and LandingPage.astro declare forced-colors rules, browser chrome meta tags, and token-based brand/locale styling', () => {
  const layoutAstro = fs.readFileSync(path.join(ROOT, 'src/layouts/BaseLayout.astro'), 'utf8');
  const landingAstro = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');

  // Browser chrome meta tags in BaseLayout.astro
  assert.match(
    layoutAstro,
    /<meta\s+name="theme-color"\s+content="#131022"\s*\/>/,
    'Expected <meta name="theme-color" content="#131022" /> in BaseLayout.astro',
  );
  assert.match(
    layoutAstro,
    /<meta\s+name="color-scheme"\s+content="dark"\s*\/>/,
    'Expected <meta name="color-scheme" content="dark" /> in BaseLayout.astro',
  );

  const extractMediaBlock = (source, query) => {
    const start = source.indexOf(query);
    if (start === -1) return null;
    const openBrace = source.indexOf('{', start);
    if (openBrace === -1) return null;
    let depth = 0;
    for (let i = openBrace; i < source.length; i += 1) {
      if (source[i] === '{') depth += 1;
      else if (source[i] === '}') {
        depth -= 1;
        if (depth === 0) return source.slice(start, i + 1);
      }
    }
    return null;
  };

  // Forced-colors support in BaseLayout.astro
  const layoutForcedColors = extractMediaBlock(layoutAstro, '@media (forced-colors: active)');
  assert.ok(layoutForcedColors, 'Expected @media (forced-colors: active) block in BaseLayout.astro');
  assert.match(layoutForcedColors, /\.qs-skip-link\b/);
  assert.match(layoutForcedColors, /\bButtonText\b/);
  assert.match(layoutForcedColors, /\bHighlight\b/);

  // Zero hardcoded hex colors in LandingPage.astro
  const hexMatches = landingAstro.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
  assert.deepEqual(
    hexMatches,
    [],
    `Expected zero hardcoded hex values in LandingPage.astro, found: ${hexMatches.join(', ')}`,
  );

  // Inline geometric Q emblem SVG using CSS custom properties
  assert.match(landingAstro, /<svg\b[^>]*class="qs-brand__emblem"[^>]*viewBox="0 0 64 64"/s);
  assert.match(landingAstro, /fill="var\(--component-brand-mark-bg\)"/);
  assert.match(landingAstro, /stroke="var\(--component-brand-mark-fg\)"/);
  assert.match(landingAstro, /stroke="var\(--color-primary\)"/);

  // Forced-colors support in LandingPage.astro
  const landingForcedColors = extractMediaBlock(landingAstro, '@media (forced-colors: active)');
  assert.ok(landingForcedColors, 'Expected @media (forced-colors: active) block in LandingPage.astro');
  assert.match(landingForcedColors, /\.qs-nav\b/);
  assert.match(landingForcedColors, /\.qs-brand__mark\b/);
  assert.match(landingForcedColors, /\.qs-nav__lang\b/);
  assert.match(landingForcedColors, /\bButtonText\b/);
  assert.match(landingForcedColors, /\bHighlight\b/);

  // .qs-nav__lang pill styling tokens without primary CTA fill
  const langRuleMatch = landingAstro.match(/\.qs-nav\s*:global\(\.qs-nav__lang\)\s*\{([^}]*)\}/s);
  assert.ok(langRuleMatch, 'Expected .qs-nav :global(.qs-nav__lang) rule in LandingPage.astro');
  assert.match(langRuleMatch[1], /background-color:\s*var\(--color-surface-container-low\);/);
  assert.match(langRuleMatch[1], /color:\s*var\(--color-on-surface\);/);
  assert.match(langRuleMatch[1], /border:\s*1px solid var\(--border-interactive\);/);
  assert.match(langRuleMatch[1], /border-radius:\s*var\(--radius-full\);/);
  assert.match(langRuleMatch[1], /text-decoration:\s*none;/);
  assert.doesNotMatch(langRuleMatch[1], /background-color:\s*var\(--color-primary\)/);
  assert.match(
    landingAstro,
    /\.qs-nav\s*:global\(\.qs-nav__lang:hover\)\s*\{[^}]*background-color:\s*var\(--color-surface-container-highest\);/s,
    'Expected distinct hover background on .qs-nav__lang',
  );
});
