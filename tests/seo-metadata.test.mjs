import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import test, { before } from 'node:test';
import { fileURLToPath } from 'node:url';
import astroConfig from '../astro.config.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');
const EN_INDEX_HTML_PATH = path.join(DIST_DIR, 'en', 'index.html');
const MAX_OG_CARD_BYTES = 200 * 1024; // 200 KiB (also safely below the 300 KiB messenger thumbnail ceiling)

const rawBase = astroConfig.base ?? '/';
const BASE_PREFIX = rawBase === '/' ? '' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;
const SITE_ORIGIN = (astroConfig.site ?? 'https://quesillostudios.github.io').replace(/\/+$/, '');
const SITE_ROOT_URL = `${SITE_ORIGIN}${BASE_PREFIX}/`;
const EN_ROOT_URL = `${SITE_ROOT_URL}en/`;
const ORGANIZATION_LOGO_URL = `${SITE_ROOT_URL}favicon.svg`;

function getMetaContent(html, attrName, attrValue) {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `<meta\\b[^>]*\\b${attrName}=["']${escaped}["'][^>]*\\bcontent=["']([^"']+)["'][^>]*>|<meta\\b[^>]*\\bcontent=["']([^"']+)["'][^>]*\\b${attrName}=["']${escaped}["'][^>]*>`,
    'i',
  );
  const match = html.match(pattern);
  return match ? (match[1] ?? match[2]) : null;
}

function assertValidSocialCard(fileName) {
  const ogCardPath = path.join(DIST_DIR, fileName);
  assert.equal(fs.existsSync(ogCardPath), true, `Expected dist/${fileName} to exist`);
  const pngBytes = fs.readFileSync(ogCardPath);
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(
    pngBytes.subarray(0, 8).equals(pngSignature),
    true,
    `Expected dist/${fileName} to have a valid PNG signature`,
  );
  assert.equal(pngBytes.readUInt32BE(16), 1200, `Expected ${fileName} width to be 1200px`);
  assert.equal(pngBytes.readUInt32BE(20), 630, `Expected ${fileName} height to be 630px`);
  assert.ok(
    pngBytes.length < MAX_OG_CARD_BYTES,
    `Expected dist/${fileName} (${pngBytes.length} bytes) to be smaller than ${MAX_OG_CARD_BYTES} bytes (200 KiB)`,
  );
}

function assertLocaleSeoMetadata({
  htmlPath,
  expectedLang,
  expectedCanonicalUrl,
  expectedOgImageFile,
  expectedOgImageAlt,
  expectedOgLocale,
  expectedOgLocaleAlternate,
}) {
  const label = path.relative(ROOT, htmlPath);
  assert.equal(fs.existsSync(htmlPath), true, `Expected ${label} to exist`);
  const html = fs.readFileSync(htmlPath, 'utf8');

  // Document language
  assert.match(
    html,
    new RegExp(`<html\\b[^>]*\\blang=["']${expectedLang}["'][^>]*>`, 'i'),
    `Expected <html lang="${expectedLang}"> in ${label}`,
  );

  // Base-aware favicon links (both SVG and ICO)
  const iconTags = [...html.matchAll(/<link\b[^>]*\brel=["']?icon["']?[^>]*>/gi)].map((m) => m[0]);
  assert.ok(iconTags.length >= 2, `Expected at least 2 <link rel="icon"> tags in ${label}, found ${iconTags.length}`);
  assert.ok(
    iconTags.some(
      (tag) =>
        tag.includes(`href="${BASE_PREFIX}/favicon.svg"`) && /type=["']image\/svg\+xml["']/i.test(tag),
    ),
    `Expected SVG favicon link with href="${BASE_PREFIX}/favicon.svg" in ${label}`,
  );
  assert.ok(
    iconTags.some((tag) => tag.includes(`href="${BASE_PREFIX}/favicon.ico"`)),
    `Expected ICO favicon link with href="${BASE_PREFIX}/favicon.ico" in ${label}`,
  );

  // Canonical link
  const canonicalMatch = html.match(/<link\b[^>]*\brel=["']?canonical["']?[^>]*\bhref=["']([^"']+)["'][^>]*>/i);
  assert.ok(canonicalMatch, `Expected <link rel="canonical"> in ${label}`);
  assert.equal(canonicalMatch[1], expectedCanonicalUrl, `Expected canonical href to be ${expectedCanonicalUrl} in ${label}`);

  // Open Graph metadata
  const expectedOgImageUrl = `${SITE_ROOT_URL}${expectedOgImageFile}`;
  const ogTitle = getMetaContent(html, 'property', 'og:title');
  const ogDescription = getMetaContent(html, 'property', 'og:description');
  const ogType = getMetaContent(html, 'property', 'og:type');
  const ogUrl = getMetaContent(html, 'property', 'og:url');
  const ogLocale = getMetaContent(html, 'property', 'og:locale');
  const ogLocaleAlternate = getMetaContent(html, 'property', 'og:locale:alternate');
  const ogImage = getMetaContent(html, 'property', 'og:image');
  const ogImageWidth = getMetaContent(html, 'property', 'og:image:width');
  const ogImageHeight = getMetaContent(html, 'property', 'og:image:height');
  const ogImageAlt = getMetaContent(html, 'property', 'og:image:alt');
  const ogSiteName = getMetaContent(html, 'property', 'og:site_name');

  assert.ok(ogTitle && ogTitle.length > 0, `Expected non-empty og:title in ${label}`);
  assert.ok(ogDescription && ogDescription.length > 0, `Expected non-empty og:description in ${label}`);
  assert.equal(ogType, 'website', `Expected og:type="website" in ${label}`);
  assert.equal(ogUrl, expectedCanonicalUrl, `Expected og:url="${expectedCanonicalUrl}" in ${label}`);
  assert.equal(ogLocale, expectedOgLocale, `Expected og:locale="${expectedOgLocale}" in ${label}`);
  assert.equal(
    ogLocaleAlternate,
    expectedOgLocaleAlternate,
    `Expected og:locale:alternate="${expectedOgLocaleAlternate}" in ${label}`,
  );
  assert.equal(ogImage, expectedOgImageUrl, `Expected og:image="${expectedOgImageUrl}" in ${label}`);
  assert.equal(ogImageWidth, '1200', `Expected og:image:width="1200" in ${label}`);
  assert.equal(ogImageHeight, '630', `Expected og:image:height="630" in ${label}`);
  assert.equal(ogImageAlt, expectedOgImageAlt, `Expected localized og:image:alt in ${label}`);
  assert.equal(ogSiteName, 'Quesillo Studios', `Expected og:site_name="Quesillo Studios" in ${label}`);

  // Twitter Card metadata
  const twitterCard = getMetaContent(html, 'name', 'twitter:card');
  const twitterTitle = getMetaContent(html, 'name', 'twitter:title');
  const twitterDescription = getMetaContent(html, 'name', 'twitter:description');
  const twitterImage = getMetaContent(html, 'name', 'twitter:image');
  const twitterImageAlt = getMetaContent(html, 'name', 'twitter:image:alt');

  assert.equal(twitterCard, 'summary_large_image', `Expected twitter:card="summary_large_image" in ${label}`);
  assert.equal(twitterTitle, ogTitle, `Expected twitter:title to match og:title in ${label}`);
  assert.equal(twitterDescription, ogDescription, `Expected twitter:description to match og:description in ${label}`);
  assert.equal(twitterImage, ogImage, `Expected twitter:image to match og:image in ${label}`);
  assert.equal(twitterImageAlt, expectedOgImageAlt, `Expected localized twitter:image:alt in ${label}`);

  // Only application/ld+json and the single inline nav-offset guard script are allowed (no external JS bundles)
  const scriptTags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const jsonLdScripts = scriptTags.filter((m) => /\btype=["']application\/ld\+json["']/i.test(m[1]));
  const executableScripts = scriptTags.filter((m) => !/\btype=["']application\/ld\+json["']/i.test(m[1]));
  assert.equal(
    jsonLdScripts.length,
    1,
    `Expected exactly 1 JSON-LD <script> in ${label}, found ${jsonLdScripts.length}`,
  );
  assert.equal(
    executableScripts.length,
    1,
    `Expected exactly 1 inline nav-offset <script> in ${label}, found ${executableScripts.length}`,
  );
  assert.doesNotMatch(
    executableScripts[0][1],
    /\bsrc=/i,
    `Expected zero external <script src=...> bundles in ${label}`,
  );
  assert.match(
    executableScripts[0][2],
    /ResizeObserver/,
    `Expected the sole inline script to use ResizeObserver in ${label}`,
  );
  assert.match(
    executableScripts[0][2],
    /data-nav-unstick/,
    `Expected the sole inline script to toggle data-nav-unstick in ${label}`,
  );
  const scriptBody = jsonLdScripts[0][2];

  // Parse and validate Schema.org Organization + WebSite JSON-LD
  const jsonLd = JSON.parse(scriptBody);
  assert.equal(jsonLd['@context'], 'https://schema.org', `Expected @context to be https://schema.org in ${label}`);
  const graph = Array.isArray(jsonLd['@graph']) ? jsonLd['@graph'] : [jsonLd];

  const org = graph.find((node) => node['@type'] === 'Organization');
  const webSite = graph.find((node) => node['@type'] === 'WebSite');
  assert.ok(org, `Expected Organization entity in JSON-LD of ${label}`);
  assert.ok(webSite, `Expected WebSite entity in JSON-LD of ${label}`);

  assert.equal(org.name, 'Quesillo Studios');
  assert.equal(org.url, SITE_ROOT_URL);
  assert.equal(org.logo, ORGANIZATION_LOGO_URL, `Expected Organization.logo to reference studio logo in ${label}`);
  assert.doesNotMatch(
    String(org.logo),
    /og-card/i,
    `Expected Organization.logo in ${label} not to reference a 1200x630 social card`,
  );

  assert.equal(webSite.name, 'Quesillo Studios');
  assert.equal(webSite.url, expectedCanonicalUrl, `Expected WebSite.url to match canonical URL in ${label}`);
  assert.equal(
    webSite['@id'],
    `${expectedCanonicalUrl}#website`,
    `Expected WebSite.@id to match canonical URL fragment in ${label}`,
  );
  assert.equal(webSite.inLanguage, expectedLang, `Expected WebSite.inLanguage="${expectedLang}" in ${label}`);
}

before(() => {
  execFileSync('npm', ['run', 'build'], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
});

test('static build outputs valid robots.txt, bilingual hreflang sitemap, favicons, and localized 1200x630 social cards under 200 KiB', () => {
  // robots.txt
  const robotsPath = path.join(DIST_DIR, 'robots.txt');
  assert.equal(fs.existsSync(robotsPath), true, 'Expected dist/robots.txt to exist');
  const robotsTxt = fs.readFileSync(robotsPath, 'utf8');
  assert.match(robotsTxt, /^User-agent:\s*\*/im, 'Expected robots.txt to allow all user agents');
  assert.match(robotsTxt, /^Allow:\s*\//im, 'Expected robots.txt to allow crawling /');
  assert.match(
    robotsTxt,
    new RegExp(`^Sitemap:\\s*${SITE_ROOT_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}sitemap-index\\.xml$`, 'im'),
    `Expected robots.txt to reference ${SITE_ROOT_URL}sitemap-index.xml`,
  );

  // sitemap-index.xml and referenced route sitemap with xhtml:link hreflang alternates
  const sitemapIndexPath = path.join(DIST_DIR, 'sitemap-index.xml');
  assert.equal(fs.existsSync(sitemapIndexPath), true, 'Expected dist/sitemap-index.xml to exist');
  const sitemapIndexXml = fs.readFileSync(sitemapIndexPath, 'utf8');
  assert.match(sitemapIndexXml, /<sitemapindex\b/i, 'Expected valid <sitemapindex> XML');
  const sitemapLocMatch = sitemapIndexXml.match(/<loc>([^<]+)<\/loc>/i);
  assert.ok(sitemapLocMatch, 'Expected <loc> entry in dist/sitemap-index.xml');
  assert.ok(
    sitemapLocMatch[1].startsWith(SITE_ROOT_URL),
    `Expected sitemap location under ${SITE_ROOT_URL}, got: ${sitemapLocMatch[1]}`,
  );

  const routeSitemapFile = sitemapLocMatch[1].slice(SITE_ROOT_URL.length);
  const routeSitemapPath = path.join(DIST_DIR, routeSitemapFile);
  assert.equal(fs.existsSync(routeSitemapPath), true, `Expected ${routeSitemapPath} to exist`);
  const routeSitemapXml = fs.readFileSync(routeSitemapPath, 'utf8');
  const urlEntries = [...routeSitemapXml.matchAll(/<url>([\s\S]*?)<\/url>/gi)].map((m) => m[1]);
  assert.equal(urlEntries.length, 2, `Expected 2 <url> entries in ${routeSitemapFile}, found ${urlEntries.length}`);

  for (const expectedLoc of [SITE_ROOT_URL, EN_ROOT_URL]) {
    const entry = urlEntries.find((block) => block.includes(`<loc>${expectedLoc}</loc>`));
    assert.ok(entry, `Expected route sitemap to include <loc>${expectedLoc}</loc>`);
    assert.match(
      entry,
      new RegExp(
        `<xhtml:link\\b[^>]*\\brel=["']alternate["'][^>]*\\bhreflang=["']es["'][^>]*\\bhref=["']${SITE_ROOT_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*\\/?>`,
        'i',
      ),
      `Expected es xhtml:link alternate in sitemap entry for ${expectedLoc}`,
    );
    assert.match(
      entry,
      new RegExp(
        `<xhtml:link\\b[^>]*\\brel=["']alternate["'][^>]*\\bhreflang=["']en["'][^>]*\\bhref=["']${EN_ROOT_URL.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][^>]*\\/?>`,
        'i',
      ),
      `Expected en xhtml:link alternate in sitemap entry for ${expectedLoc}`,
    );
  }

  // favicon.svg
  const faviconSvgPath = path.join(DIST_DIR, 'favicon.svg');
  assert.equal(fs.existsSync(faviconSvgPath), true, 'Expected dist/favicon.svg to exist');
  const faviconSvg = fs.readFileSync(faviconSvgPath, 'utf8');
  assert.match(faviconSvg, /<svg\b[^>]*>/i, 'Expected dist/favicon.svg to contain an <svg> element');

  // favicon.ico (ICO header: 00 00 01 00)
  const faviconIcoPath = path.join(DIST_DIR, 'favicon.ico');
  assert.equal(fs.existsSync(faviconIcoPath), true, 'Expected dist/favicon.ico to exist');
  const icoBytes = fs.readFileSync(faviconIcoPath);
  assert.ok(icoBytes.length >= 22, 'Expected dist/favicon.ico to be a non-empty ICO file');
  assert.equal(icoBytes.readUInt16LE(0), 0, 'Expected ICO reserved header bytes to be 0');
  assert.equal(icoBytes.readUInt16LE(2), 1, 'Expected ICO type header to be 1');
  assert.ok(icoBytes.readUInt16LE(4) >= 1, 'Expected ICO to contain at least 1 icon image');

  // Localized social preview cards (PNG signature + 1200x630 IHDR + < 200 KiB)
  assertValidSocialCard('og-card-es.png');
  assertValidSocialCard('og-card-en.png');
});

test('dist/index.html renders localized Spanish Open Graph, Twitter Cards, and valid JSON-LD with zero external JS bundles', () => {
  assertLocaleSeoMetadata({
    htmlPath: INDEX_HTML_PATH,
    expectedLang: 'es',
    expectedCanonicalUrl: SITE_ROOT_URL,
    expectedOgImageFile: 'og-card-es.png',
    expectedOgImageAlt: 'Quesillo Studios — Mundos editoriales diseñados para el juego táctil.',
    expectedOgLocale: 'es_ES',
    expectedOgLocaleAlternate: 'en_US',
  });
});

test('dist/en/index.html renders localized English Open Graph, Twitter Cards, and valid JSON-LD with zero external JS bundles', () => {
  assertLocaleSeoMetadata({
    htmlPath: EN_INDEX_HTML_PATH,
    expectedLang: 'en',
    expectedCanonicalUrl: EN_ROOT_URL,
    expectedOgImageFile: 'og-card-en.png',
    expectedOgImageAlt: 'Quesillo Studios — Editorial worlds engineered for tactile play.',
    expectedOgLocale: 'en_US',
    expectedOgLocaleAlternate: 'es_ES',
  });
});
