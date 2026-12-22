import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test, { after, before } from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

let tmpDir = null;
let pages = [];

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function getMetaContent(html, attrName, attrValue) {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `<meta\\b[^>]*\\b${attrName}=["']${escaped}["'][^>]*\\bcontent=["']([^"']+)["'][^>]*>|<meta\\b[^>]*\\bcontent=["']([^"']+)["'][^>]*\\b${attrName}=["']${escaped}["'][^>]*>`,
    'i',
  );
  const match = html.match(pattern);
  return match ? (match[1] ?? match[2]) : null;
}

before(() => {
  const distEsPath = path.join(ROOT, 'dist/index.html');
  const distEnPath = path.join(ROOT, 'dist/en/index.html');
  let esPath = distEsPath;
  let enPath = distEnPath;

  if (!fs.existsSync(distEsPath) || !fs.existsSync(distEnPath)) {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'quesillo-copy-craft-'));
    const astroBin = path.join(ROOT, 'node_modules/astro/astro.js');
    execFileSync(process.execPath, [astroBin, 'build', '--outDir', tmpDir], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    esPath = path.join(tmpDir, 'index.html');
    enPath = path.join(tmpDir, 'en/index.html');
  }

  pages = [
    { locale: 'es', label: 'dist/index.html', html: fs.readFileSync(esPath, 'utf8') },
    { locale: 'en', label: 'dist/en/index.html', html: fs.readFileSync(enPath, 'utf8') },
  ];
});

after(() => {
  if (tmpDir) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('rendered ES and EN h1 and h2 headings have zero trailing periods and no template antithesis', () => {
  for (const { label, html } of pages) {
    const headings = [...html.matchAll(/<(h[12])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => ({
      tag: m[1].toLowerCase(),
      text: stripTags(m[2]),
    }));

    assert.equal(headings.length, 4, `Expected 4 h1/h2 headings in ${label}, found ${headings.length}`);

    for (const { tag, text } of headings) {
      assert.ok(text.length > 0, `Expected non-empty <${tag}> in ${label}`);
      assert.doesNotMatch(
        text,
        /\.\s*$/,
        `Expected <${tag}> in ${label} not to end with a trailing period: "${text}"`,
      );
      assert.doesNotMatch(
        text,
        /\bnot\s+visual\s+clutter\b|\bno\s+ruido\s+visual\b/i,
        `Expected <${tag}> in ${label} not to use template antithesis copy: "${text}"`,
      );
    }
  }
});

test('rendered ES and EN pages contain zero unverified latency claims', () => {
  for (const { label, html } of pages) {
    assert.doesNotMatch(
      html,
      /zero[- ]latency|sin\s+latencia/i,
      `Expected ${label} not to contain unverified zero-latency claims`,
    );
  }
});

test('rendered ES and EN hero lead, contact copy, and footer omit leaked build and spec jargon', () => {
  for (const { label, html } of pages) {
    const heroLeadMatch = html.match(/<p\b[^>]*class="[^"]*qs-hero__lead[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
    assert.ok(heroLeadMatch, `Expected .qs-hero__lead paragraph in ${label}`);
    const heroLead = stripTags(heroLeadMatch[1]);
    assert.doesNotMatch(
      heroLead,
      /W3C\s+DTCG|WCAG|variable\s+typography|tipografía\s+variable/i,
      `Expected hero lead in ${label} to omit build/spec jargon: "${heroLead}"`,
    );

    const contactCopyMatch = html.match(/<div\b[^>]*class="[^"]*qs-contact__copy[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    assert.ok(contactCopyMatch, `Expected .qs-contact__copy block in ${label}`);
    const contactCopy = stripTags(contactCopyMatch[1]);
    assert.doesNotMatch(
      contactCopy,
      /WCAG|SC\s*1\.4\.11|\b2px\b/i,
      `Expected contact copy in ${label} to omit WCAG/focus-ring spec jargon: "${contactCopy}"`,
    );

    const footerMatch = html.match(/<footer\b[^>]*class="[^"]*qs-footer[^"]*"[^>]*>([\s\S]*?)<\/footer>/i);
    assert.ok(footerMatch, `Expected footer.qs-footer in ${label}`);
    const footerCopy = stripTags(footerMatch[1]);
    assert.doesNotMatch(
      footerCopy,
      /WOFF2|Zero\s+runtime\s+JS|Cero\s+JS/i,
      `Expected footer in ${label} to omit WOFF2/zero-JS jargon: "${footerCopy}"`,
    );
  }
});

test('rendered ES and EN Open Graph and Twitter image alt attributes omit trailing periods', () => {
  for (const { label, html } of pages) {
    const ogImageAlt = getMetaContent(html, 'property', 'og:image:alt');
    const twitterImageAlt = getMetaContent(html, 'name', 'twitter:image:alt');

    assert.ok(ogImageAlt && ogImageAlt.length > 0, `Expected non-empty og:image:alt in ${label}`);
    assert.doesNotMatch(
      ogImageAlt,
      /\.\s*$/,
      `Expected og:image:alt in ${label} not to end with a trailing period: "${ogImageAlt}"`,
    );
    assert.equal(twitterImageAlt, ogImageAlt, `Expected twitter:image:alt to match og:image:alt in ${label}`);
  }
});
