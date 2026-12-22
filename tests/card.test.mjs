import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CARD_PATH = path.join(ROOT, 'src/components/Card.astro');
const LANDING_PAGE_PATH = path.join(ROOT, 'src/components/LandingPage.astro');

test('Card.astro wraps .qs-card in :where() for :global(p) and leaves no bare .qs-card :global(p) selector', () => {
  const source = fs.readFileSync(CARD_PATH, 'utf8');

  assert.match(
    source,
    /:where\(\s*\.qs-card\s*\)\s*:global\(\s*p\s*\)\s*\{[^}]*color:\s*var\(--component-card-fg-muted\);/s,
    'Expected Card.astro to define :where(.qs-card) :global(p) with color: var(--component-card-fg-muted)',
  );

  assert.doesNotMatch(
    source,
    /(^|[\s,}])\.qs-card\s+:global\(\s*p\s*\)/m,
    'Expected no bare .qs-card :global(p) selector to remain in Card.astro',
  );
});

test('LandingPage.astro preserves color: var(--color-on-surface) on .qs-metric__value', () => {
  const source = fs.readFileSync(LANDING_PAGE_PATH, 'utf8');

  assert.match(
    source,
    /<p\s+class="[^"]*\bqs-metric__value\b[^"]*">/,
    'Expected LandingPage.astro to render metric figures with <p class="qs-metric__value">',
  );

  assert.match(
    source,
    /\.qs-metric__value\s*\{[^}]*color:\s*var\(--color-on-surface\);/s,
    'Expected LandingPage.astro to preserve color: var(--color-on-surface) on .qs-metric__value',
  );
});

test('built inline stylesheet emits :where(.qs-card) for card paragraphs so specificity stays below (0, 2, 0)', () => {
  const distIndexPath = path.join(ROOT, 'dist/index.html');
  let htmlPath = distIndexPath;
  let tmpDir = null;

  if (!fs.existsSync(distIndexPath)) {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-card-'));
    const astroBin = path.join(ROOT, 'node_modules/astro/astro.js');
    execFileSync(process.execPath, [astroBin, 'build', '--outDir', tmpDir], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    htmlPath = path.join(tmpDir, 'index.html');
  }

  try {
    const html = fs.readFileSync(htmlPath, 'utf8');
    const inlineCss = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
      .map((match) => match[1])
      .join('\n');

    assert.match(
      inlineCss,
      /\[data-astro-cid-[^\]]+\]:where\(\.qs-card\)\s+p\s*\{[^}]*color:\s*var\(--component-card-fg-muted\)/,
      'Expected compiled inline stylesheet to scope :where(.qs-card) p at specificity (0, 1, 1)',
    );

    assert.doesNotMatch(
      inlineCss,
      /\.qs-card\[data-astro-cid-[^\]]+\]\s+p\s*\{[^}]*color:\s*var\(--component-card-fg-muted\)/,
      'Expected compiled inline stylesheet not to emit high-specificity .qs-card[data-astro-cid-*] p',
    );
  } finally {
    if (tmpDir) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});
