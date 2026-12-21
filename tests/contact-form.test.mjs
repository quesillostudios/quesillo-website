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
  let checkedForms = 0;

  while ((match = formPattern.exec(markup)) !== null) {
    const [, attrs, body] = match;
    const hasPiiInput =
      /\bname\s*=\s*["'](?:name|email)["']/i.test(body) ||
      /\btype\s*=\s*["']email["']/i.test(body);

    if (!hasPiiInput) {
      continue;
    }

    checkedForms += 1;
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

  assert.ok(checkedForms > 0, `Expected at least one PII form to be verified in ${label}`);
}

test('src/pages/index.astro does not submit PII over HTTP GET and disables static form submission', () => {
  const indexSource = fs.readFileSync(path.join(ROOT, 'src/pages/index.astro'), 'utf8');
  assertNoPiiGetForms(indexSource, 'src/pages/index.astro');
  assert.doesNotMatch(indexSource, /<form\b[^>]*\baction\s*=\s*["']#contact["']/i);
  assert.match(indexSource, /<Button\b[^>]*type="submit"[^>]*disabled[^>]*>/);
  assert.match(indexSource, /href="mailto:/);
});

test('src/layouts/BaseLayout.astro sets a restrictive Referrer-Policy meta tag', () => {
  const layoutSource = fs.readFileSync(path.join(ROOT, 'src/layouts/BaseLayout.astro'), 'utf8');
  assert.match(
    layoutSource,
    /<meta\s+name="referrer"\s+content="(?:strict-origin-when-cross-origin|no-referrer)"\s*\/?>/i,
  );
});

test('built dist/index.html contains no PII GET form and includes Referrer-Policy meta tag', () => {
  const distIndexPath = path.join(ROOT, 'dist/index.html');
  let htmlPath = distIndexPath;
  let tmpDir = null;

  if (!fs.existsSync(distIndexPath)) {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-astro-build-'));
    const astroBin = path.join(ROOT, 'node_modules/astro/astro.js');
    execFileSync(process.execPath, [astroBin, 'build', '--outDir', tmpDir], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    htmlPath = path.join(tmpDir, 'index.html');
  }

  try {
    const builtHtml = fs.readFileSync(htmlPath, 'utf8');
    assertNoPiiGetForms(builtHtml, path.relative(ROOT, htmlPath) || htmlPath);
    assert.match(
      builtHtml,
      /<meta\s+name="referrer"\s+content="(?:strict-origin-when-cross-origin|no-referrer)"\s*\/?>/i,
    );
    assert.match(builtHtml, /<button\b[^>]*type="submit"[^>]*disabled\b/i);
  } finally {
    if (tmpDir) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});
