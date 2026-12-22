import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

const EXPECTED_ROUTES = [
  'index.html',
  'games/index.html',
  'games/punchball-street/index.html',
  'games/quesilloquest/index.html',
  'games/corozo-toolkit/index.html',
  'news/index.html',
  'news/launching-zero-js-astro-website/index.html',
  'news/punchball-street-arcade-combat-notes/index.html',
  'news/corozo-toolkit-open-learning-pipeline/index.html',
  'press/index.html',
];

function ensureDistBuilt() {
  if (!fs.existsSync(path.join(DIST, 'press/index.html'))) {
    execFileSync('npm', ['run', 'build'], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  }
}

function extractJsonLdBlocks(html) {
  const matches = [
    ...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
  ];
  return matches.flatMap((m) => {
    const parsed = JSON.parse(m[1]);
    return Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
  });
}

test('all core routes build statically with zero client JavaScript and zero legacy libraries', () => {
  ensureDistBuilt();

  for (const relPath of EXPECTED_ROUTES) {
    const fullPath = path.join(DIST, relPath);
    assert.equal(fs.existsSync(fullPath), true, `Expected built route to exist: dist/${relPath}`);
    const html = fs.readFileSync(fullPath, 'utf8');

    // No external JS bundles; only JSON-LD (and the sole inline nav-offset ResizeObserver guard on landing pages) allowed
    const scriptMatches = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
    for (const [, attrs, body] of scriptMatches) {
      assert.doesNotMatch(
        attrs,
        /\bsrc=/i,
        `Unexpected external <script src=...> in dist/${relPath}: <script${attrs}>`,
      );
      if (/\btype=["']application\/ld\+json["']/i.test(attrs)) {
        continue;
      }
      const isLandingPage = relPath === 'index.html' || relPath === 'en/index.html';
      assert.ok(
        isLandingPage && /ResizeObserver/.test(body) && /data-nav-unstick/.test(body),
        `Unexpected executable <script> tag in dist/${relPath}: <script${attrs}>`,
      );
    }

    // Zero legacy render-blocking libraries or autoplay hero MP4 videos
    assert.doesNotMatch(
      html,
      /<(?:script|link|video|source)\b[^>]*(?:jquery|semantic|gsap|\.mp4)/i,
      `Unexpected legacy library or MP4 resource tag in dist/${relPath}`,
    );
    assert.doesNotMatch(
      html,
      /<video\b/i,
      `Unexpected <video> tag in dist/${relPath}`,
    );

    // Semantic landmarks and skip link present on every route
    assert.match(html, /<main\b[^>]*id="main-content"[^>]*tabindex="-1"/i);
    assert.match(html, /<header\b/i);
    assert.match(html, /<footer\b/i);
  }
});

test('local artwork compiles into responsive AVIF and WebP <picture> tags with explicit dimensions and lazy loading', () => {
  ensureDistBuilt();

  const avifFiles = fs.readdirSync(path.join(DIST, '_astro')).filter((f) => f.endsWith('.avif'));
  const webpFiles = fs.readdirSync(path.join(DIST, '_astro')).filter((f) => f.endsWith('.webp'));
  assert.ok(avifFiles.length > 0, 'Expected compiled AVIF assets in dist/_astro/');
  assert.ok(webpFiles.length > 0, 'Expected compiled WebP assets in dist/_astro/');

  const gameDetailHtml = fs.readFileSync(
    path.join(DIST, 'games/punchball-street/index.html'),
    'utf8',
  );
  assert.match(gameDetailHtml, /<picture\b/i, 'Expected <picture> markup on game detail page');
  assert.match(gameDetailHtml, /type="image\/avif"/i, 'Expected AVIF <source> on game detail page');
  assert.match(gameDetailHtml, /type="image\/webp"/i, 'Expected WebP <source> on game detail page');
  assert.match(gameDetailHtml, /<img\b[^>]*width="\d+"[^>]*height="\d+"/i);
  assert.match(
    gameDetailHtml,
    /<img\b[^>]*loading="lazy"/i,
    'Expected lazy loading for below-the-fold screenshots on game detail page',
  );
});

test('every core route emits complete canonical, Open Graph, Twitter Card, and valid JSON-LD structured data', () => {
  ensureDistBuilt();

  for (const relPath of EXPECTED_ROUTES) {
    const html = fs.readFileSync(path.join(DIST, relPath), 'utf8');
    assert.match(html, /<link\s+rel="canonical"\s+href="https:\/\/[^"]+"/i, `Missing canonical in ${relPath}`);
    assert.match(html, /<meta\s+property="og:title"\s+content="[^"]+"/i, `Missing og:title in ${relPath}`);
    assert.match(html, /<meta\s+property="og:description"\s+content="[^"]+"/i, `Missing og:description in ${relPath}`);
    assert.match(html, /<meta\s+property="og:image"\s+content="https:\/\/[^"]+"/i, `Missing og:image in ${relPath}`);
    assert.match(html, /<meta\s+name="twitter:card"\s+content="summary_large_image"/i, `Missing twitter:card in ${relPath}`);
  }

  // Organization JSON-LD on Home & Press Kit
  const homeLd = extractJsonLdBlocks(fs.readFileSync(path.join(DIST, 'index.html'), 'utf8'));
  assert.ok(homeLd.some((b) => b['@type'] === 'Organization' && b.name === 'Quesillo Studios'));

  const pressLd = extractJsonLdBlocks(fs.readFileSync(path.join(DIST, 'press/index.html'), 'utf8'));
  assert.ok(pressLd.some((b) => b['@type'] === 'Organization' && b.email === 'press@quesillostudios.com'));

  // VideoGame JSON-LD on Game Detail
  const gameLd = extractJsonLdBlocks(
    fs.readFileSync(path.join(DIST, 'games/punchball-street/index.html'), 'utf8'),
  );
  assert.ok(
    gameLd.some(
      (b) =>
        b['@type'] === 'VideoGame' &&
        b.name === 'Punchball Street' &&
        Array.isArray(b.gamePlatform) &&
        b.gamePlatform.length > 0,
    ),
  );

  // Article JSON-LD on News Detail
  const newsLd = extractJsonLdBlocks(
    fs.readFileSync(path.join(DIST, 'news/launching-zero-js-astro-website/index.html'), 'utf8'),
  );
  assert.ok(
    newsLd.some(
      (b) =>
        b['@type'] === 'Article' &&
        typeof b.headline === 'string' &&
        typeof b.datePublished === 'string',
    ),
  );
});

test('sitemap-index.xml, sitemap-0.xml, robots.txt, and downloadable press assets are generated', () => {
  ensureDistBuilt();

  const robotsPath = path.join(DIST, 'robots.txt');
  assert.equal(fs.existsSync(robotsPath), true, 'Expected dist/robots.txt');
  const robots = fs.readFileSync(robotsPath, 'utf8');
  assert.match(robots, /User-agent:\s*\*/i);
  assert.match(robots, /Sitemap:\s*https:\/\/[^\s]+sitemap-index\.xml/i);

  const sitemapIndexPath = path.join(DIST, 'sitemap-index.xml');
  const sitemapZeroPath = path.join(DIST, 'sitemap-0.xml');
  assert.equal(fs.existsSync(sitemapIndexPath), true, 'Expected dist/sitemap-index.xml');
  assert.equal(fs.existsSync(sitemapZeroPath), true, 'Expected dist/sitemap-0.xml');

  const sitemapXml = fs.readFileSync(sitemapZeroPath, 'utf8');
  assert.match(sitemapXml, /\/games\/punchball-street\//);
  assert.match(sitemapXml, /\/news\/launching-zero-js-astro-website\//);
  assert.match(sitemapXml, /\/press\//);

  // Downloadable press assets copied into dist/press/
  assert.equal(fs.existsSync(path.join(DIST, 'press/quesillo-studios-mark.svg')), true);
  assert.equal(fs.existsSync(path.join(DIST, 'press/quesillo-studios-wordmark.svg')), true);
  assert.equal(fs.existsSync(path.join(DIST, 'press/punchball-street-keyart.png')), true);
});
