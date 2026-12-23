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
const rawBase = astroConfig.base ?? '/';
const BASE_PREFIX = rawBase === '/' ? '' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;
const SITE_ORIGIN = (astroConfig.site ?? '').replace(/\/+$/, '');
const ESCAPED_BASE_PREFIX = BASE_PREFIX.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ASTRO_WOFF2_PATTERN = new RegExp(`^${ESCAPED_BASE_PREFIX}\\/_astro\\/.+\\.woff2$`);

function assertBuiltLocalePage({ htmlPath, expectedLang, expectedSwitchHref, expectedSwitchLang, expectedSwitchLabel }) {
  const label = path.relative(ROOT, htmlPath);
  assert.equal(fs.existsSync(htmlPath), true, `Expected ${label} to be generated`);
  const html = fs.readFileSync(htmlPath, 'utf8');

  // Correct <html lang="..."> attribute
  assert.match(
    html,
    new RegExp(`<html\\b[^>]*\\blang=["']${expectedLang}["'][^>]*>`, 'i'),
    `Expected <html lang="${expectedLang}"> in ${label}`,
  );

  // No external JS bundles — only JSON-LD and the single inline nav-offset ResizeObserver guard are allowed
  const executableScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].filter(
    (match) => !/\btype=["']application\/ld\+json["']/i.test(match[1]),
  );
  assert.equal(
    executableScripts.length,
    1,
    `Expected exactly 1 inline nav-offset <script> tag in ${label}, found ${executableScripts.length}`,
  );
  assert.doesNotMatch(
    executableScripts[0][1],
    /\bsrc=/i,
    `Expected zero external <script src=...> bundles in ${label}`,
  );
  assert.match(
    executableScripts[0][2],
    /ResizeObserver/,
    `Expected the sole inline script in ${label} to use ResizeObserver`,
  );
  assert.match(
    executableScripts[0][2],
    /data-nav-unstick/,
    `Expected the sole inline script in ${label} to toggle data-nav-unstick`,
  );

  // Valid hreflang alternate links pointing to full site+base URLs
  const expectedAlternates = [
    { hreflang: 'es', href: `${SITE_ORIGIN}${BASE_PREFIX}/` },
    { hreflang: 'en', href: `${SITE_ORIGIN}${BASE_PREFIX}/en/` },
    { hreflang: 'x-default', href: `${SITE_ORIGIN}${BASE_PREFIX}/` },
  ];
  const alternateTags = [...html.matchAll(/<link\b[^>]*\brel=["']alternate["'][^>]*>/gi)].map((m) => m[0]);
  assert.equal(
    alternateTags.length,
    3,
    `Expected 3 hreflang alternate links in ${label}, found ${alternateTags.length}`,
  );
  for (const { hreflang, href } of expectedAlternates) {
    const matchingTag = alternateTags.find(
      (tag) =>
        new RegExp(`\\bhreflang=["']${hreflang}["']`, 'i').test(tag) &&
        tag.includes(`href="${href}"`),
    );
    assert.ok(
      matchingTag,
      `Expected <link rel="alternate" hreflang="${hreflang}" href="${href}"> in ${label}`,
    );
  }

  // Zero-JS base-prefixed language switcher link with lang and hreflang
  const switcherPattern = new RegExp(
    `<a\\b[^>]*href=["']${expectedSwitchHref.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*lang=["']${expectedSwitchLang}["'][^>]*hreflang=["']${expectedSwitchLang}["'][^>]*>\\s*${expectedSwitchLabel}\\s*<\\/a>`,
  );
  assert.match(
    html,
    switcherPattern,
    `Expected language switcher link to ${expectedSwitchHref} (${expectedSwitchLang}) in ${label}`,
  );

  // Inline <style> present, no external render-blocking stylesheet links
  const styleMatches = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
  assert.ok(styleMatches.length > 0, `Expected at least one inline <style> block in ${label}`);
  assert.doesNotMatch(
    html,
    /<link\b[^>]*\brel=["']?stylesheet["']?[^>]*>/i,
    `Expected zero external render-blocking <link rel="stylesheet"> tags in ${label}`,
  );

  // Zero external font CDN references
  assert.doesNotMatch(
    html,
    /fonts\.googleapis\.com|fonts\.gstatic\.com/i,
    `Expected zero external font CDN URLs in ${label}`,
  );

  // Extract all <link rel="preload" ...> tags
  const preloadTags = [...html.matchAll(/<link\b[^>]*\brel=["']?preload["']?[^>]*>/gi)].map(
    (m) => m[0],
  );
  assert.equal(preloadTags.length, 2, `Expected 2 font preload links in ${label}, found ${preloadTags.length}`);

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
      `Expected hashed ${BASE_PREFIX}/_astro/*.woff2 preload href in ${label}, got: ${href}`,
    );
    preloadedHrefs.push(href);

    // Ensure the preloaded WOFF2 file exists on disk under dist/
    const relativeAssetPath = href.slice(BASE_PREFIX.length).replace(/^\//, '');
    const assetPath = path.join(DIST_DIR, relativeAssetPath);
    assert.equal(fs.existsSync(assetPath), true, `Expected preloaded font asset to exist: ${assetPath}`);
  }

  const outfitPreload = preloadedHrefs.find((h) => /outfit-latin-wght-normal/i.test(h));
  const interPreload = preloadedHrefs.find((h) => /inter-latin-wght-normal/i.test(h));
  assert.ok(outfitPreload, `Expected Outfit Latin WOFF2 preload link in ${label}, found: ${preloadedHrefs.join(', ')}`);
  assert.ok(interPreload, `Expected Inter Latin WOFF2 preload link in ${label}, found: ${preloadedHrefs.join(', ')}`);

  // Verify inline @font-face rules reference the exact same hashed /_astro/*.woff2 paths
  const combinedStyles = styleMatches.map((m) => m[1]).join('\n');
  assert.ok(
    combinedStyles.includes(outfitPreload),
    `Expected inline @font-face styles in ${label} to reference exact Outfit preload URL ${outfitPreload}`,
  );
  assert.ok(
    combinedStyles.includes(interPreload),
    `Expected inline @font-face styles in ${label} to reference exact Inter preload URL ${interPreload}`,
  );
  assert.match(combinedStyles, /font-display:\s*swap/, `Expected font-display: swap in inline styles of ${label}`);

  // Verify control border-radii are decoupled from card nested radius in built CSS
  assert.doesNotMatch(
    combinedStyles,
    /--qs-inner-radius/,
    `Expected built inline styles in ${label} not to contain --qs-inner-radius`,
  );
  assert.match(
    combinedStyles,
    /\.qs-button(?:\[data-astro-cid-[^\]]+\])?\s*\{[^}]*border-radius:\s*var\(--radius-full\)/,
    `Expected built CSS for .qs-button in ${label} to use var(--radius-full)`,
  );
  assert.match(
    combinedStyles,
    /\.qs-button--tertiary(?:\[data-astro-cid-[^\]]+\])?\s*\{[^}]*border-radius:\s*var\(--radius-sm\)/,
    `Expected built CSS for .qs-button--tertiary in ${label} to use var(--radius-sm)`,
  );
  assert.match(
    combinedStyles,
    /\.qs-field__input(?:\[data-astro-cid-[^\]]+\])?\s*\{[^}]*border-radius:\s*var\(--radius-default\)/,
    `Expected built CSS for .qs-field__input in ${label} to use var(--radius-default)`,
  );

  // Verify hero showcase and flagship card use distinct SVG artwork and localized alt text
  const heroMediaMatch = html.match(/<div\b[^>]*class=["'][^"']*\bqs-hero__showcase-media\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
  assert.ok(heroMediaMatch, `Expected .qs-hero__showcase-media container in ${label}`);
  const heroImgMatch = heroMediaMatch[1].match(/<img\b([^>]*)>/i);
  assert.ok(heroImgMatch, `Expected <img> inside .qs-hero__showcase-media in ${label}`);

  const flagshipMediaMatch = html.match(/<div\b[^>]*class=["'][^"']*\bqs-project__media\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
  assert.ok(flagshipMediaMatch, `Expected .qs-project__media container in ${label}`);
  const flagshipImgMatch = flagshipMediaMatch[1].match(/<img\b([^>]*)>/i);
  assert.ok(flagshipImgMatch, `Expected <img> inside .qs-project__media in ${label}`);

  const extractAttr = (attrs, name) => {
    const match = attrs.match(new RegExp(`\\b${name}=["']([^"']+)["']`, 'i'));
    return match ? match[1] : null;
  };

  const heroSrc = extractAttr(heroImgMatch[1], 'src');
  const heroAlt = extractAttr(heroImgMatch[1], 'alt');
  const flagshipSrc = extractAttr(flagshipImgMatch[1], 'src');
  const flagshipAlt = extractAttr(flagshipImgMatch[1], 'alt');

  assert.equal(
    heroSrc,
    `${BASE_PREFIX}/orbital-drift-showcase.svg`,
    `Expected hero showcase src to point to ${BASE_PREFIX}/orbital-drift-showcase.svg in ${label}, got: ${heroSrc}`,
  );
  assert.equal(
    flagshipSrc,
    `${BASE_PREFIX}/orbital-drift-card.svg`,
    `Expected flagship card src to point to ${BASE_PREFIX}/orbital-drift-card.svg in ${label}, got: ${flagshipSrc}`,
  );
  assert.notEqual(heroSrc, flagshipSrc, `Expected distinct hero and flagship image src in ${label}`);

  assert.ok(heroAlt && heroAlt.trim().length > 0, `Expected non-empty hero showcase alt text in ${label}`);
  assert.ok(flagshipAlt && flagshipAlt.trim().length > 0, `Expected non-empty flagship card alt text in ${label}`);
  assert.notEqual(
    heroAlt.trim(),
    flagshipAlt.trim(),
    `Expected distinct hero and flagship alt text in ${label}`,
  );

  for (const imgSrc of [heroSrc, flagshipSrc]) {
    const relativeImgPath = imgSrc.slice(BASE_PREFIX.length).replace(/^\//, '');
    const diskImgPath = path.join(DIST_DIR, relativeImgPath);
    assert.equal(fs.existsSync(diskImgPath), true, `Expected built SVG asset to exist: ${diskImgPath}`);
    const svgContent = fs.readFileSync(diskImgPath, 'utf8');
    const svgBytes = Buffer.byteLength(svgContent, 'utf8');
    assert.ok(
      svgBytes < 8_192,
      `Expected ${relativeImgPath} to stay under 8,192 B raw, got ${svgBytes} B`,
    );
    assert.match(
      svgContent,
      /<svg\b[^>]*\baria-hidden=["']true["'][^>]*>/i,
      `Expected ${relativeImgPath} root <svg> to declare aria-hidden="true"`,
    );
    assert.doesNotMatch(
      svgContent,
      /<title\b|\baria-labelledby=/i,
      `Expected ${relativeImgPath} to omit untranslated <title> and aria-labelledby attributes`,
    );
  }

  return { heroSrc, heroAlt, flagshipSrc, flagshipAlt };
}

test('static build emits Spanish (/) and English (/en/) pages with hreflang, inline styles, font preloads, and zero JS', () => {
  assert.deepEqual(astroConfig.i18n, {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: false,
    },
  });

  execFileSync('npm', ['run', 'build'], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  const esMedia = assertBuiltLocalePage({
    htmlPath: path.join(DIST_DIR, 'index.html'),
    expectedLang: 'es',
    expectedSwitchHref: `${BASE_PREFIX}/en/`,
    expectedSwitchLang: 'en',
    expectedSwitchLabel: 'English',
  });

  const enMedia = assertBuiltLocalePage({
    htmlPath: path.join(DIST_DIR, 'en/index.html'),
    expectedLang: 'en',
    expectedSwitchHref: `${BASE_PREFIX}/`,
    expectedSwitchLang: 'es',
    expectedSwitchLabel: 'Español',
  });

  assert.notEqual(
    esMedia.flagshipAlt,
    enMedia.flagshipAlt,
    'Expected Spanish and English flagship card alt text to be localized',
  );
  assert.notEqual(
    esMedia.heroAlt,
    enMedia.heroAlt,
    'Expected Spanish and English hero showcase alt text to be localized',
  );
});
