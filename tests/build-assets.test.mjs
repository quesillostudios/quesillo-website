import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import astroConfig from '../astro.config.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');
const rawBase = astroConfig.base ?? '/';
const BASE_PREFIX = rawBase === '/' ? '' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;
const ESCAPED_BASE_PREFIX = BASE_PREFIX.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ASTRO_WOFF2_PATTERN = new RegExp(`^${ESCAPED_BASE_PREFIX}\\/_astro\\/.+\\.woff2$`);

test('static build inlines stylesheets and preloads matching hashed Outfit and Inter WOFF2 fonts', () => {
  execFileSync('npm', ['run', 'build'], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  assert.equal(fs.existsSync(INDEX_HTML_PATH), true, 'Expected dist/index.html to be generated');
  const html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');

  // Inline <style> present, no external render-blocking stylesheet links
  const styleMatches = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
  assert.ok(styleMatches.length > 0, 'Expected at least one inline <style> block in dist/index.html');
  assert.doesNotMatch(
    html,
    /<link\b[^>]*\brel=["']?stylesheet["']?[^>]*>/i,
    'Expected zero external render-blocking <link rel="stylesheet"> tags in dist/index.html',
  );

  // Zero external font CDN references
  assert.doesNotMatch(
    html,
    /fonts\.googleapis\.com|fonts\.gstatic\.com/i,
    'Expected zero external font CDN URLs in dist/index.html',
  );

  // Extract all <link rel="preload" ...> tags
  const preloadTags = [...html.matchAll(/<link\b[^>]*\brel=["']?preload["']?[^>]*>/gi)].map(
    (m) => m[0],
  );
  assert.equal(preloadTags.length, 2, `Expected 2 font preload links, found ${preloadTags.length}`);

  const preloadedHrefs = [];
  for (const tag of preloadTags) {
    assert.match(tag, /\bas=["']?font["']?/i, `Expected as="font" on preload tag: ${tag}`);
    assert.match(
      tag,
      /\btype=["']?font\/woff2["']?/i,
      `Expected type="font/woff2" on preload tag: ${tag}`,
    );
    assert.match(tag, /\bcrossorigin(?:=["']?anonymous["']?|="")?\b/i, `Expected crossorigin on preload tag: ${tag}`);

    const hrefMatch = tag.match(/\bhref=["']([^"']+)["']/i);
    assert.ok(hrefMatch, `Expected href attribute on preload tag: ${tag}`);
    const href = hrefMatch[1];
    assert.match(
      href,
      ASTRO_WOFF2_PATTERN,
      `Expected hashed ${BASE_PREFIX}/_astro/*.woff2 preload href, got: ${href}`,
    );
    preloadedHrefs.push(href);

    // Ensure the preloaded WOFF2 file exists on disk under dist/
    const relativeAssetPath = href.slice(BASE_PREFIX.length).replace(/^\//, '');
    const assetPath = path.join(DIST_DIR, relativeAssetPath);
    assert.equal(fs.existsSync(assetPath), true, `Expected preloaded font asset to exist: ${assetPath}`);
  }

  const outfitPreload = preloadedHrefs.find((h) => /outfit-latin-wght-normal/i.test(h));
  const interPreload = preloadedHrefs.find((h) => /inter-latin-wght-normal/i.test(h));
  assert.ok(outfitPreload, `Expected Outfit Latin WOFF2 preload link, found: ${preloadedHrefs.join(', ')}`);
  assert.ok(interPreload, `Expected Inter Latin WOFF2 preload link, found: ${preloadedHrefs.join(', ')}`);

  // Verify inline @font-face rules reference the exact same hashed /_astro/*.woff2 paths
  const combinedStyles = styleMatches.map((m) => m[1]).join('\n');
  assert.ok(
    combinedStyles.includes(outfitPreload),
    `Expected inline @font-face styles to reference exact Outfit preload URL ${outfitPreload}`,
  );
  assert.ok(
    combinedStyles.includes(interPreload),
    `Expected inline @font-face styles to reference exact Inter preload URL ${interPreload}`,
  );
  assert.match(combinedStyles, /font-display:\s*swap/, 'Expected font-display: swap in inline styles');
});
