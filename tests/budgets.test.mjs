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
  isExecutableInlineScript,
  measureInlineScripts,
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
  assert.deepEqual(defaults.perFile.image, { maxRawBytes: 102_400, maxGzipBytes: 102_400 });
  assert.deepEqual(defaults.perFile.socialCard, { maxRawBytes: 512_000, maxGzipBytes: 512_000 });
  assert.deepEqual(defaults.perFile.js, { maxRawBytes: 0, maxGzipBytes: 0 });
  assert.deepEqual(defaults.inlineScript, DEFAULT_BUDGETS.inlineScript);
  assert.deepEqual(defaults.total, DEFAULT_BUDGETS.total);

  const custom = parseBudgetConfig(
    JSON.stringify({
      perFile: {
        image: { maxRawBytes: 100_000, maxGzipBytes: 90_000 },
        socialCard: { maxRawBytes: 300_000, maxGzipBytes: 250_000 },
      },
      inlineScript: { maxRawBytes: 1_500 },
      total: { maxRawBytes: 250_000 },
    }),
  );
  assert.equal(custom.perFile.image.maxRawBytes, 100_000);
  assert.equal(custom.perFile.image.maxGzipBytes, 90_000);
  assert.equal(custom.perFile.socialCard.maxRawBytes, 300_000);
  assert.equal(custom.perFile.socialCard.maxGzipBytes, 250_000);
  assert.equal(custom.perFile.html.maxRawBytes, DEFAULT_BUDGETS.perFile.html.maxRawBytes);
  assert.equal(custom.inlineScript.maxRawBytes, 1_500);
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
  assert.throws(
    () => parseBudgetConfig({ inlineScript: { maxRawBytes: -5 } }),
    /non-negative integer/,
  );
  assert.throws(
    () => parseBudgetConfig({ inlineScript: { maxGzipBytes: 100 } }),
    /Unknown budget field/,
  );
});

test('categorizeAsset maps HTML, WOFF2 fonts, regular images, social cards, JavaScript, and other files accurately', () => {
  assert.equal(categorizeAsset('index.html'), 'html');
  assert.equal(categorizeAsset('en/index.html'), 'html');
  assert.equal(categorizeAsset('_astro/outfit-latin-wght-normal.woff2'), 'font');
  assert.equal(categorizeAsset('og-card.png'), 'socialCard');
  assert.equal(categorizeAsset('en/og-card.webp'), 'socialCard');
  assert.equal(categorizeAsset('favicon.svg'), 'image');
  assert.equal(categorizeAsset('hero.avif'), 'image');
  assert.equal(categorizeAsset('media/screenshot.png'), 'image');
  assert.equal(categorizeAsset('_astro/bundle.js'), 'js');
  assert.equal(categorizeAsset('worker.mjs'), 'js');
  assert.equal(categorizeAsset('robots.txt'), 'other');
  assert.equal(categorizeAsset('sitemap-index.xml'), 'other');
});

test('measureInlineScripts counts executable inline scripts and ignores JSON-LD, external scripts, and HTML comments', () => {
  assert.equal(isExecutableInlineScript(''), true);
  assert.equal(isExecutableInlineScript(' type="text/javascript"'), true);
  assert.equal(isExecutableInlineScript(' type="text/javascript; charset=utf-8"'), true);
  assert.equal(isExecutableInlineScript(' type="module"'), true);
  assert.equal(isExecutableInlineScript(' data-type="application/ld+json"'), true);
  assert.equal(isExecutableInlineScript(' type="application/ld+json"'), false);
  assert.equal(isExecutableInlineScript(" type='application/json'"), false);
  assert.equal(isExecutableInlineScript(' type=importmap'), false);
  assert.equal(isExecutableInlineScript(' src="/app.js"'), false);

  const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'Quesillo Studios' });
  const inlineJs = '(() => { document.documentElement.dataset.ready = "1"; })();';
  const moduleJs = 'const x = 42;';
  const html = `<!doctype html>
<html>
  <head>
    <script type="application/ld+json">${jsonLd}</script>
    <script type="application/json">{"ignored":true}</script>
    <!-- <script>console.log("commented out");</script> -->
    <script src="/external.js">ignored</script>
  </head>
  <body>
    <script>${inlineJs}</script>
    <script type="module">${moduleJs}</script>
  </body>
</html>`;

  const measured = measureInlineScripts(html);
  assert.equal(measured.executableCount, 2);
  assert.equal(
    measured.executableBytes,
    Buffer.byteLength(inlineJs, 'utf8') + Buffer.byteLength(moduleJs, 'utf8'),
  );
  assert.equal(measured.ignoredCount, 3);
  assert.ok(measured.ignoredBytes >= Buffer.byteLength(jsonLd, 'utf8'));
});

test('evaluateDistBudgets enforces inlineScript byte cap while excluding large JSON-LD blocks', () => {
  withTempDir((dir) => {
    const largeJsonLd = JSON.stringify({
      '@context': 'https://schema.org',
      description: 'x'.repeat(3_500),
    });
    const smallInlineScript = '(() => { const a = 1; })();';
    writeFile(
      dir,
      'index.html',
      `<!doctype html><html><head><script type="application/ld+json">${largeJsonLd}</script></head><body><script>${smallInlineScript}</script></body></html>`,
    );

    const passing = evaluateDistBudgets(dir, {
      inlineScript: { maxRawBytes: 100 },
    });
    assert.equal(passing.passed, true);
    assert.equal(passing.assets[0].inlineScriptBytes, Buffer.byteLength(smallInlineScript, 'utf8'));
    const passReport = formatBudgetReport(passing);
    assert.match(passReport, /inline JS: \d+ B \/ limit 100 B/);

    const oversizedInlineScript = `(() => { const pad = "${'a'.repeat(300)}"; })();`;
    writeFile(
      dir,
      'en/index.html',
      `<!doctype html><html><head><script type="application/ld+json">${largeJsonLd}</script></head><body><script>${oversizedInlineScript}</script></body></html>`,
    );

    const failing = evaluateDistBudgets(dir, {
      inlineScript: { maxRawBytes: 100 },
    });
    assert.equal(failing.passed, false);
    assert.ok(
      failing.violations.some(
        (v) =>
          v.category === 'inlineScript' &&
          v.file === 'en/index.html' &&
          /en\/index\.html \[inlineScript\] raw size \d+ B exceeds budget 100 B/.test(v.message),
      ),
      'Expected inlineScript violation for en/index.html',
    );
  });
});

test('evaluateDistBudgets allows og-card.png under socialCard tier while failing regular images over 102,400 B', () => {
  withTempDir((dir) => {
    writeFile(dir, 'index.html', '<!doctype html><html><body>OK</body></html>');
    // 200 KiB social card should pass socialCard tier (512,000 B)
    writeFile(dir, 'og-card.png', crypto.randomBytes(200_000));

    const socialOnly = evaluateDistBudgets(dir);
    assert.equal(socialOnly.passed, true);

    // 120 KiB regular image should fail tightened image tier (102,400 B)
    writeFile(dir, 'hero-photo.png', crypto.randomBytes(120_000));
    const withRegularImage = evaluateDistBudgets(dir);
    assert.equal(withRegularImage.passed, false);
    assert.ok(
      withRegularImage.violations.some(
        (v) =>
          v.category === 'image' &&
          v.file === 'hero-photo.png' &&
          /hero-photo\.png \[image\] raw size 120000 B exceeds budget 102400 B/.test(v.message),
      ),
      'Expected regular image violation for hero-photo.png',
    );
  });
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

test('lighthouserc.json enforces mobile Core Web Vitals assertions for / and /en/ under /quesillo-website', () => {
  const lhciPath = path.join(ROOT, 'lighthouserc.json');
  assert.equal(fs.existsSync(lhciPath), true, 'Expected lighthouserc.json at repository root');
  const config = JSON.parse(fs.readFileSync(lhciPath, 'utf8'));

  assert.ok(config.ci?.collect, 'Expected ci.collect in lighthouserc.json');
  assert.ok(config.ci.collect.numberOfRuns >= 3, 'Expected at least 3 Lighthouse CI runs for median aggregation');
  assert.deepEqual(config.ci.collect.url, [
    'http://127.0.0.1:4321/quesillo-website/',
    'http://127.0.0.1:4321/quesillo-website/en/',
  ]);
  assert.equal(config.ci.collect.settings?.formFactor, 'mobile');

  const assertions = config.ci?.assert?.assertions ?? {};
  for (const categoryKey of [
    'categories:performance',
    'categories:accessibility',
    'categories:seo',
    'categories:best-practices',
  ]) {
    const assertion = assertions[categoryKey];
    assert.ok(Array.isArray(assertion), `Expected ${categoryKey} assertion tuple`);
    assert.equal(assertion[0], 'error', `Expected ${categoryKey} assertion to be error level`);
    assert.equal(
      assertion[1]?.aggregationMethod,
      'median',
      `Expected ${categoryKey} assertion to use median aggregation`,
    );
    assert.ok(
      typeof assertion[1]?.minScore === 'number' && assertion[1].minScore >= 0.95,
      `Expected ${categoryKey} minScore >= 0.95, got ${assertion[1]?.minScore}`,
    );
  }
  assert.ok(assertions['largest-contentful-paint'], 'Expected LCP assertion');
  assert.ok(assertions['cumulative-layout-shift'], 'Expected CLS assertion');
  assert.ok(assertions['total-blocking-time'], 'Expected TBT assertion');

  assert.equal(config.ci?.upload?.target, 'filesystem');
  assert.equal(config.ci?.upload?.outputDir, '.lighthouseci');
});

test('translations footer summary does not claim zero runtime JS while LandingPage ships an inline script', () => {
  const translationsSrc = fs.readFileSync(
    path.join(ROOT, 'src', 'i18n', 'translations.ts'),
    'utf8',
  );
  assert.doesNotMatch(
    translationsSrc,
    /Cero JS en ejecución/i,
    'Spanish footer should not claim zero runtime JS while an inline script is emitted',
  );
  assert.doesNotMatch(
    translationsSrc,
    /Zero runtime JS/i,
    'English footer should not claim zero runtime JS while an inline script is emitted',
  );
});
