import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');

function readDistHtml(relPath) {
  const fullPath = path.join(DIST_DIR, relPath);
  assert.equal(fs.existsSync(fullPath), true, `Expected pre-rendered file to exist: dist/${relPath}`);
  return fs.readFileSync(fullPath, 'utf8');
}

function walkFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

test('hybrid build pre-renders bilingual routes, edge worker, XML sitemap, and AVIF/WebP media', () => {
  const expectedRoutes = [
    'index.html',
    'en/index.html',
    'es/index.html',
    'games/index.html',
    'es/juegos/index.html',
    'games/punchball-street/index.html',
    'es/juegos/punchball-street/index.html',
    'games/quesillo-quest/index.html',
    'es/juegos/quesillo-quest/index.html',
    'games/corozo-toolkit/index.html',
    'es/juegos/corozo-toolkit/index.html',
    'news/index.html',
    'es/noticias/index.html',
    'news/hybrid-astro-launch/index.html',
    'es/noticias/hybrid-astro-launch/index.html',
    'press/index.html',
    'es/prensa/index.html',
  ];

  for (const route of expectedRoutes) {
    readDistHtml(route);
  }

  assert.equal(
    fs.existsSync(path.join(DIST_DIR, '_worker.js')),
    true,
    'Expected Cloudflare edge worker output at dist/_worker.js',
  );
  assert.equal(
    fs.existsSync(path.join(DIST_DIR, 'sitemap-index.xml')),
    true,
    'Expected XML sitemap at dist/sitemap-index.xml',
  );

  const astroFiles = walkFiles(path.join(DIST_DIR, '_astro'));
  const avifFiles = astroFiles.filter((f) => f.endsWith('.avif'));
  const webpFiles = astroFiles.filter((f) => f.endsWith('.webp'));
  assert.ok(avifFiles.length > 0, 'Expected optimized AVIF images in dist/_astro/');
  assert.ok(webpFiles.length > 0, 'Expected optimized WebP images in dist/_astro/');
});

test('bilingual pages emit reciprocal hreflang, canonical, Open Graph, and valid JSON-LD metadata', () => {
  // Landing pages (/ is Spanish default, /en/ is English) emit reciprocal hreflang, canonical, and Open Graph
  const landingEnHtml = readDistHtml('en/index.html');
  const landingEsHtml = readDistHtml('index.html');
  assert.match(landingEnHtml, /<html\s+lang="en"/i);
  assert.match(landingEsHtml, /<html\s+lang="es"/i);
  assert.ok(landingEnHtml.includes('<link rel="canonical" href="https://quesillostudios.com/en/"'));
  assert.ok(landingEsHtml.includes('<link rel="canonical" href="https://quesillostudios.com/"'));
  for (const html of [landingEnHtml, landingEsHtml]) {
    assert.ok(html.includes('<link rel="alternate" hreflang="es" href="https://quesillostudios.com/"'));
    assert.ok(html.includes('<link rel="alternate" hreflang="en" href="https://quesillostudios.com/en/"'));
    assert.ok(html.includes('<link rel="alternate" hreflang="x-default" href="https://quesillostudios.com/"'));
    assert.match(html, /<meta\s+property="og:title"/i);
    assert.match(html, /<meta\s+property="og:locale"/i);
  }

  const pairs = [
    [
      'games/index.html',
      'es/juegos/index.html',
      'https://quesillostudios.com/games/',
      'https://quesillostudios.com/es/juegos/',
    ],
    [
      'games/punchball-street/index.html',
      'es/juegos/punchball-street/index.html',
      'https://quesillostudios.com/games/punchball-street/',
      'https://quesillostudios.com/es/juegos/punchball-street/',
    ],
    [
      'press/index.html',
      'es/prensa/index.html',
      'https://quesillostudios.com/press/',
      'https://quesillostudios.com/es/prensa/',
    ],
  ];

  for (const [enFile, esFile, enUrl, esUrl] of pairs) {
    const enHtml = readDistHtml(enFile);
    const esHtml = readDistHtml(esFile);

    assert.match(enHtml, /<html\s+lang="en"/i);
    assert.match(esHtml, /<html\s+lang="es"/i);

    assert.ok(enHtml.includes(`<link rel="canonical" href="${enUrl}"`), `Missing canonical on ${enFile}`);
    assert.ok(esHtml.includes(`<link rel="canonical" href="${esUrl}"`), `Missing canonical on ${esFile}`);

    for (const html of [enHtml, esHtml]) {
      assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="${enUrl}"`));
      assert.ok(html.includes(`<link rel="alternate" hreflang="es" href="${esUrl}"`));
      assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${enUrl}"`));
      assert.match(html, /<meta\s+property="og:title"/i);
      assert.match(html, /<meta\s+property="og:locale"/i);

      const ldMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
      assert.ok(ldMatches.length > 0, `Expected JSON-LD script in ${enFile}/${esFile}`);
      for (const match of ldMatches) {
        const parsed = JSON.parse(match[1]);
        assert.equal(parsed['@context'], 'https://schema.org');
      }
    }
  }
});

test('non-interactive pages ship zero Preact runtime bytes and interactive pages use deferred hydration <= 75 KB gzipped', () => {
  const nonInteractivePages = [
    'index.html',
    'en/index.html',
    'es/index.html',
    'games/punchball-street/index.html',
    'es/juegos/punchball-street/index.html',
    'news/index.html',
    'es/noticias/index.html',
    'news/hybrid-astro-launch/index.html',
    'es/noticias/hybrid-astro-launch/index.html',
  ];

  const landingPagesWithNavGuard = new Set(['index.html', 'en/index.html']);

  for (const relPath of nonInteractivePages) {
    const html = readDistHtml(relPath);
    assert.doesNotMatch(
      html,
      /<astro-island\b/i,
      `Expected zero <astro-island> tags on non-interactive page dist/${relPath}`,
    );
    const executableScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(
      (match) => !/\btype=["']application\/ld\+json["']/i.test(match[1]),
    );
    if (landingPagesWithNavGuard.has(relPath)) {
      assert.equal(
        executableScripts.length,
        1,
        `Expected only the inline nav-offset <script> on dist/${relPath}, found ${executableScripts.length}`,
      );
      assert.doesNotMatch(
        executableScripts[0][1],
        /\bsrc=/i,
        `Expected zero external <script src=...> bundles on dist/${relPath}`,
      );
      assert.match(
        executableScripts[0][2],
        /ResizeObserver/,
        `Expected inline script on dist/${relPath} to be the ResizeObserver nav-offset guard`,
      );
    } else {
      assert.equal(
        executableScripts.length,
        0,
        `Expected zero executable <script> tags on non-interactive page dist/${relPath}`,
      );
    }
    assert.doesNotMatch(
      html,
      /\/_astro\/[^"'\s]+\.js/i,
      `Expected zero client JS chunk references on non-interactive page dist/${relPath}`,
    );
  }

  const interactivePages = [
    'games/index.html',
    'es/juegos/index.html',
    'press/index.html',
    'es/prensa/index.html',
  ];

  for (const relPath of interactivePages) {
    const html = readDistHtml(relPath);
    assert.match(html, /<astro-island\b/i, `Expected hydrated island on dist/${relPath}`);
    assert.doesNotMatch(
      html,
      /\bclient="load"/i,
      `Expected no eager client:load hydration on dist/${relPath}`,
    );
    assert.match(
      html,
      /\bclient="(?:visible|idle)"/i,
      `Expected deferred client:visible or client:idle hydration on dist/${relPath}`,
    );
  }

  // Verify total client-side JS in dist/_astro/*.js is <= 75 KB gzipped
  const clientJsFiles = walkFiles(path.join(DIST_DIR, '_astro')).filter((f) => f.endsWith('.js'));
  let totalGzipBytes = 0;
  for (const jsFile of clientJsFiles) {
    const content = fs.readFileSync(jsFile);
    totalGzipBytes += zlib.gzipSync(content).byteLength;
  }

  assert.ok(clientJsFiles.length > 0, 'Expected Preact island client JS chunks in dist/_astro/');
  assert.ok(
    totalGzipBytes <= 75 * 1024,
    `Expected total hydrated JS <= 75 KB gzipped, got ${(totalGzipBytes / 1024).toFixed(2)} KB`,
  );
});

test('press kit pages route inquiries to edge endpoint without exposing raw mailto links or legacy scripts', () => {
  for (const relPath of ['press/index.html', 'es/prensa/index.html']) {
    const html = readDistHtml(relPath);
    assert.match(html, /action="\/api\/press-inquiry"/i);
    assert.match(html, /method="post"/i);
    assert.doesNotMatch(html, /href="mailto:/i, `Expected no raw mailto scraping target on dist/${relPath}`);
  }

  const allHtmlFiles = walkFiles(DIST_DIR).filter((f) => f.endsWith('.html'));
  for (const file of allHtmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    assert.doesNotMatch(html, /jquery|semantic\.min|gsap/i, `Legacy JS library found in ${file}`);
    assert.doesNotMatch(html, /<video\b[^>]*autoplay/i, `Autoplay video found in ${file}`);
  }
});
