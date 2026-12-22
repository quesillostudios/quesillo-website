import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_BUDGETS,
  categorizeAsset,
  evaluateDistBudgets,
  formatBudgetReport,
  parseBudgetConfig,
} from '../scripts/check-budgets.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const SCRIPT_PATH = path.join(ROOT, 'scripts', 'check-budgets.mjs');

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-budget-test-'));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function writeFile(rootDir, relPath, content) {
  const fullPath = path.join(rootDir, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content);
}

test('parseBudgetConfig returns defaults when omitted and merges partial overrides', () => {
  const defaults = parseBudgetConfig();
  assert.deepEqual(defaults.perFile.html, DEFAULT_BUDGETS.perFile.html);
  assert.deepEqual(defaults.perFile.js, { maxRawBytes: 0, maxGzipBytes: 0 });
  assert.deepEqual(defaults.total, DEFAULT_BUDGETS.total);

  const custom = parseBudgetConfig(
    JSON.stringify({
      perFile: {
        image: { maxRawBytes: 100_000, maxGzipBytes: 90_000 },
      },
      total: { maxRawBytes: 250_000 },
    }),
  );
  assert.equal(custom.perFile.image.maxRawBytes, 100_000);
  assert.equal(custom.perFile.image.maxGzipBytes, 90_000);
  assert.equal(custom.perFile.html.maxRawBytes, DEFAULT_BUDGETS.perFile.html.maxRawBytes);
  assert.equal(custom.total.maxRawBytes, 250_000);
  assert.equal(custom.total.maxGzipBytes, DEFAULT_BUDGETS.total.maxGzipBytes);
});

test('parseBudgetConfig rejects malformed JSON, unknown keys, and negative or non-integer limits', () => {
  assert.throws(() => parseBudgetConfig('{not-json'), /Failed to parse budget config JSON/);
  assert.throws(() => parseBudgetConfig({ extra: {} }), /Unknown budget config key/);
  assert.throws(
    () => parseBudgetConfig({ perFile: { video: { maxRawBytes: 10, maxGzipBytes: 10 } } }),
    /Unknown asset category/,
  );
  assert.throws(
    () => parseBudgetConfig({ perFile: { html: { maxRawBytes: -1, maxGzipBytes: 100 } } }),
    /non-negative integer/,
  );
  assert.throws(
    () => parseBudgetConfig({ total: { maxRawBytes: 12.5, maxGzipBytes: 100 } }),
    /non-negative integer/,
  );
});

test('categorizeAsset maps HTML, WOFF2 fonts, images, JavaScript, and other files accurately', () => {
  assert.equal(categorizeAsset('index.html'), 'html');
  assert.equal(categorizeAsset('en/index.html'), 'html');
  assert.equal(categorizeAsset('_astro/outfit-latin-wght-normal.woff2'), 'font');
  assert.equal(categorizeAsset('og-card.png'), 'image');
  assert.equal(categorizeAsset('favicon.svg'), 'image');
  assert.equal(categorizeAsset('hero.avif'), 'image');
  assert.equal(categorizeAsset('_astro/bundle.js'), 'js');
  assert.equal(categorizeAsset('worker.mjs'), 'js');
  assert.equal(categorizeAsset('robots.txt'), 'other');
  assert.equal(categorizeAsset('sitemap-index.xml'), 'other');
});

test('evaluateDistBudgets passes for compliant dist fixture and formats summary report', () => {
  withTempDir((dir) => {
    writeFile(dir, 'index.html', '<!doctype html><html lang="es"><body>Hola</body></html>');
    writeFile(dir, 'en/index.html', '<!doctype html><html lang="en"><body>Hello</body></html>');
    writeFile(dir, '_astro/font.woff2', Buffer.alloc(1024, 1));
    writeFile(dir, 'favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg"></svg>');

    const result = evaluateDistBudgets(dir);
    assert.equal(result.passed, true);
    assert.equal(result.violations.length, 0);
    assert.equal(result.totals.fileCount, 4);

    const report = formatBudgetReport(result);
    assert.match(report, /\[budget:check\] PASS/);
    assert.match(report, /index\.html/);
    assert.match(report, /_astro\/font\.woff2/);
  });
});

test('evaluateDistBudgets flags oversized image, oversized HTML gzip, forbidden JS, and total dist overflow', () => {
  withTempDir((dir) => {
    // High-entropy buffer so both raw and gzipped sizes exceed small limits
    const oversizedImage = crypto.randomBytes(4096);
    writeFile(dir, 'media/oversized.png', oversizedImage);
    writeFile(dir, 'index.html', crypto.randomBytes(2048).toString('base64'));
    writeFile(dir, '_astro/client.js', 'console.log("regression");');

    const result = evaluateDistBudgets(dir, {
      perFile: {
        html: { maxRawBytes: 5000, maxGzipBytes: 500 },
        image: { maxRawBytes: 2048, maxGzipBytes: 2048 },
        js: { maxRawBytes: 0, maxGzipBytes: 0 },
      },
      total: {
        maxRawBytes: 4000,
        maxGzipBytes: 3000,
      },
    });

    assert.equal(result.passed, false);
    const messages = result.violations.map((v) => v.message).join('\n');
    assert.match(messages, /media\/oversized\.png \[image\] raw size 4096 B exceeds budget 2048 B/);
    assert.match(messages, /media\/oversized\.png \[image\] gzip size \d+ B exceeds budget 2048 B/);
    assert.match(messages, /index\.html \[html\] gzip size \d+ B exceeds budget 500 B/);
    assert.match(messages, /JavaScript asset forbidden by zero-JS budget: _astro\/client\.js/);
    assert.match(messages, /Total dist\/ raw size \d+ B exceeds budget 4000 B/);
    assert.match(messages, /Total dist\/ gzip size \d+ B exceeds budget 3000 B/);

    const report = formatBudgetReport(result);
    assert.match(report, /\[budget:check\] FAIL/);
    assert.match(report, /media\/oversized\.png/);
  });
});

test('CLI check-budgets.mjs exits non-zero on oversized asset and prints offending file path and size', () => {
  withTempDir((dir) => {
    writeFile(dir, 'index.html', '<!doctype html><html><body>OK</body></html>');
    writeFile(dir, 'huge-hero.png', crypto.randomBytes(DEFAULT_BUDGETS.perFile.image.maxRawBytes + 1024));

    const proc = spawnSync(process.execPath, [SCRIPT_PATH, '--dist', dir], {
      encoding: 'utf8',
    });

    assert.equal(proc.status, 1, 'Expected non-zero exit code for oversized image');
    assert.match(proc.stderr, /huge-hero\.png/);
    assert.match(proc.stderr, /exceeds budget/);
  });
});

test('lighthouserc.json enforces mobile Core Web Vitals assertions for bilingual hybrid routes', () => {
  const lhciPath = path.join(ROOT, 'lighthouserc.json');
  assert.equal(fs.existsSync(lhciPath), true, 'Expected lighthouserc.json at repository root');
  const config = JSON.parse(fs.readFileSync(lhciPath, 'utf8'));

  assert.ok(config.ci?.collect, 'Expected ci.collect in lighthouserc.json');
  assert.ok(config.ci.collect.numberOfRuns >= 3, 'Expected at least 3 Lighthouse CI runs for median aggregation');
  assert.deepEqual(config.ci.collect.url, [
    'http://localhost/index.html',
    'http://localhost/en/index.html',
    'http://localhost/es/index.html',
    'http://localhost/games/index.html',
    'http://localhost/es/juegos/index.html',
    'http://localhost/press/index.html',
    'http://localhost/es/prensa/index.html',
  ]);
  assert.equal(config.ci.collect.settings?.formFactor, 'mobile');

  const assertions = config.ci?.assert?.assertions ?? {};
  assert.ok(assertions['categories:performance'], 'Expected performance category assertion');
  assert.ok(assertions['categories:accessibility'], 'Expected accessibility category assertion');
  assert.ok(assertions['largest-contentful-paint'], 'Expected LCP assertion');
  assert.ok(assertions['cumulative-layout-shift'], 'Expected CLS assertion');
  assert.ok(assertions['total-blocking-time'], 'Expected TBT assertion');

  assert.equal(config.ci?.upload?.target, 'filesystem');
  assert.equal(config.ci?.upload?.outputDir, '.lighthouseci');
});
