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

function assertNoPiiGetForms(markup, label) {
  const formPattern = /<form\b([^>]*)>([\s\S]*?)<\/form>/gi;
  let match;

  while ((match = formPattern.exec(markup)) !== null) {
    const [, attrs, body] = match;
    const hasPiiInput =
      /\bname\s*=\s*["'](?:name|email)["']/i.test(body) ||
      /\btype\s*=\s*["']email["']/i.test(body);

    if (!hasPiiInput) {
      continue;
    }

    const methodMatch = attrs.match(/\bmethod\s*=\s*["']([^"']+)["']/i);
    assert.ok(
      methodMatch,
      `Expected <form> containing PII inputs in ${label} to declare an explicit method attribute (omitting method defaults to GET)`,
    );
    assert.notEqual(
      methodMatch[1].trim().toLowerCase(),
      'get',
      `Expected <form> containing PII inputs in ${label} not to use method="get"`,
    );
  }
}

test('src/components/LandingPage.astro uses direct static contact channels with zero forms or disabled submit buttons', () => {
  const landingSource = fs.readFileSync(path.join(ROOT, 'src/components/LandingPage.astro'), 'utf8');
  assertNoPiiGetForms(landingSource, 'src/components/LandingPage.astro');
  assert.doesNotMatch(landingSource, /<form\b/i, 'Expected zero <form> elements in LandingPage.astro');
  assert.doesNotMatch(landingSource, /<Input\b/, 'Expected zero <Input> form controls in LandingPage.astro');
  assert.doesNotMatch(
    landingSource,
    /<Button\b[^>]*type="submit"[^>]*disabled/i,
    'Expected zero permanently disabled submit buttons in LandingPage.astro',
  );
  assert.match(landingSource, /dispatch@quesillostudios\.com/);
  assert.match(landingSource, /playtestMailtoHref/);
  assert.match(landingSource, /pressMailtoHref/);
});

test('src/layouts/BaseLayout.astro sets a restrictive Referrer-Policy meta tag', () => {
  const layoutSource = fs.readFileSync(path.join(ROOT, 'src/layouts/BaseLayout.astro'), 'utf8');
  assert.match(
    layoutSource,
    /<meta\s+name="referrer"\s+content="(?:strict-origin-when-cross-origin|no-referrer)"\s*\/?>/i,
  );
});

test('built dist/index.html and dist/en/index.html contain no PII forms or disabled submits, include Referrer-Policy, and render localized direct contact channels', () => {
  const distEsPath = path.join(ROOT, 'dist/index.html');
  const distEnPath = path.join(ROOT, 'dist/en/index.html');
  let esPath = distEsPath;
  let enPath = distEnPath;
  let tmpDir = null;

  if (!fs.existsSync(distEsPath) || !fs.existsSync(distEnPath)) {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-astro-build-'));
    const astroBin = path.join(ROOT, 'node_modules/astro/astro.js');
    execFileSync(process.execPath, [astroBin, 'build', '--outDir', tmpDir], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    esPath = path.join(tmpDir, 'index.html');
    enPath = path.join(tmpDir, 'en/index.html');
  }

  try {
    const pages = [
      {
        filePath: esPath,
        expectedPlaytestMailto:
          'mailto:dispatch@quesillostudios.com?subject=Pruebas%20de%20juego%20y%20bolet%C3%ADn%20de%20Quesillo%20Studios',
        expectedPressMailto:
          'mailto:dispatch@quesillostudios.com?subject=Kit%20de%20prensa%20y%20clave%20de%20rese%C3%B1a%20de%20Quesillo%20Studios',
      },
      {
        filePath: enPath,
        expectedPlaytestMailto:
          'mailto:dispatch@quesillostudios.com?subject=Quesillo%20Studios%20Playtest%20%26%20Dispatch',
        expectedPressMailto:
          'mailto:dispatch@quesillostudios.com?subject=Quesillo%20Studios%20Press%20Kit%20%26%20Review%20Key',
      },
    ];

    for (const { filePath, expectedPlaytestMailto, expectedPressMailto } of pages) {
      const label = path.relative(ROOT, filePath) || filePath;
      const builtHtml = fs.readFileSync(filePath, 'utf8');
      assertNoPiiGetForms(builtHtml, label);
      assert.doesNotMatch(builtHtml, /<form\b/i, `Expected zero <form> elements in ${label}`);
      assert.doesNotMatch(builtHtml, /<input\b/i, `Expected zero <input> elements in ${label}`);
      assert.doesNotMatch(
        builtHtml,
        /<button\b[^>]*type="submit"[^>]*disabled\b/i,
        `Expected zero permanently disabled submit buttons in ${label}`,
      );
      assert.match(
        builtHtml,
        /<meta\s+name="referrer"\s+content="(?:strict-origin-when-cross-origin|no-referrer)"\s*\/?>/i,
      );
      assert.ok(
        builtHtml.includes(`href="${expectedPlaytestMailto}"`),
        `Expected ${label} to include localized playtest mailto link ${expectedPlaytestMailto}`,
      );
      assert.ok(
        builtHtml.includes(`href="${expectedPressMailto}"`),
        `Expected ${label} to include localized press mailto link ${expectedPressMailto}`,
      );
      assert.match(
        builtHtml,
        /<p\b[^>]*class="[^"]*qs-contact__direct-address[^"]*"[^>]*>\s*dispatch@quesillostudios\.com\s*<\/p>/,
        `Expected ${label} to display dispatch@quesillostudios.com in plain text`,
      );
    }
  } finally {
    if (tmpDir) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});
