import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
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
const SITE_ORIGIN = (astroConfig.site ?? 'https://quesillostudios.github.io').replace(/\/+$/, '');
const SITE_ROOT_URL = `${SITE_ORIGIN}${BASE_PREFIX}/`;

function getMetaContent(html, attrName, attrValue) {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `<meta\\b[^>]*\\b${attrName}=["']${escaped}["'][^>]*\\bcontent=["']([^"']+)["'][^>]*>|<meta\\b[^>]*\\bcontent=["']([^"']+)["'][^>]*\\b${attrName}=["']${escaped}["'][^>]*>`,
    'i',
  );
  const match = html.match(pattern);
  return match ? (match[1] ?? match[2]) : null;
}

test('static build outputs valid robots.txt, sitemap, favicons, and 1200x630 og-card.png', () => {
  assert.equal(
    fs.existsSync(INDEX_HTML_PATH),
    true,
    'Expected dist/index.html to exist; run `npm run build` (or `npm test`) first',
  );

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

  // sitemap-index.xml and referenced route sitemap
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
  assert.ok(
    routeSitemapXml.includes(`<loc>${SITE_ROOT_URL}</loc>`),
    `Expected route sitemap to include ${SITE_ROOT_URL}`,
  );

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

  // og-card.png (PNG signature + 1200x630 IHDR dimensions)
  const ogCardPath = path.join(DIST_DIR, 'og-card.png');
  assert.equal(fs.existsSync(ogCardPath), true, 'Expected dist/og-card.png to exist');
  const pngBytes = fs.readFileSync(ogCardPath);
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(
    pngBytes.subarray(0, 8).equals(pngSignature),
    true,
    'Expected dist/og-card.png to have a valid PNG signature',
  );
  assert.equal(pngBytes.readUInt32BE(16), 1200, 'Expected og-card.png width to be 1200px');
  assert.equal(pngBytes.readUInt32BE(20), 630, 'Expected og-card.png height to be 630px');
});

test('dist/index.html renders favicons, canonical link, Open Graph, Twitter Cards, and valid JSON-LD with zero runtime JS', () => {
  assert.equal(
    fs.existsSync(INDEX_HTML_PATH),
    true,
    'Expected dist/index.html to exist; run `npm run build` (or `npm test`) first',
  );
  const html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');

  // Base-aware favicon links (both SVG and ICO)
  const iconTags = [...html.matchAll(/<link\b[^>]*\brel=["']?icon["']?[^>]*>/gi)].map((m) => m[0]);
  assert.ok(iconTags.length >= 2, `Expected at least 2 <link rel="icon"> tags, found ${iconTags.length}`);
  assert.ok(
    iconTags.some(
      (tag) =>
        tag.includes(`href="${BASE_PREFIX}/favicon.svg"`) && /type=["']image\/svg\+xml["']/i.test(tag),
    ),
    `Expected SVG favicon link with href="${BASE_PREFIX}/favicon.svg"`,
  );
  assert.ok(
    iconTags.some((tag) => tag.includes(`href="${BASE_PREFIX}/favicon.ico"`)),
    `Expected ICO favicon link with href="${BASE_PREFIX}/favicon.ico"`,
  );

  // Canonical link
  const canonicalMatch = html.match(/<link\b[^>]*\brel=["']?canonical["']?[^>]*\bhref=["']([^"']+)["'][^>]*>/i);
  assert.ok(canonicalMatch, 'Expected <link rel="canonical"> in dist/index.html');
  assert.equal(canonicalMatch[1], SITE_ROOT_URL, `Expected canonical href to be ${SITE_ROOT_URL}`);

  // Open Graph metadata
  const ogTitle = getMetaContent(html, 'property', 'og:title');
  const ogDescription = getMetaContent(html, 'property', 'og:description');
  const ogType = getMetaContent(html, 'property', 'og:type');
  const ogUrl = getMetaContent(html, 'property', 'og:url');
  const ogImage = getMetaContent(html, 'property', 'og:image');
  const ogImageAlt = getMetaContent(html, 'property', 'og:image:alt');
  const ogSiteName = getMetaContent(html, 'property', 'og:site_name');

  assert.ok(ogTitle && ogTitle.length > 0, 'Expected non-empty og:title');
  assert.ok(ogDescription && ogDescription.length > 0, 'Expected non-empty og:description');
  assert.equal(ogType, 'website', 'Expected og:type="website"');
  assert.equal(ogUrl, SITE_ROOT_URL, `Expected og:url="${SITE_ROOT_URL}"`);
  assert.equal(ogImage, `${SITE_ROOT_URL}og-card.png`, `Expected og:image="${SITE_ROOT_URL}og-card.png"`);
  assert.ok(ogImageAlt && ogImageAlt.length > 0, 'Expected non-empty og:image:alt');
  assert.equal(ogSiteName, 'Quesillo Studios', 'Expected og:site_name="Quesillo Studios"');

  // Twitter Card metadata
  const twitterCard = getMetaContent(html, 'name', 'twitter:card');
  const twitterTitle = getMetaContent(html, 'name', 'twitter:title');
  const twitterDescription = getMetaContent(html, 'name', 'twitter:description');
  const twitterImage = getMetaContent(html, 'name', 'twitter:image');

  assert.equal(twitterCard, 'summary_large_image', 'Expected twitter:card="summary_large_image"');
  assert.equal(twitterTitle, ogTitle, 'Expected twitter:title to match og:title');
  assert.equal(twitterDescription, ogDescription, 'Expected twitter:description to match og:description');
  assert.equal(twitterImage, ogImage, 'Expected twitter:image to match og:image');

  // Only application/ld+json and the single inline nav-offset guard script are allowed (no external JS bundles)
  const scriptTags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const jsonLdScripts = scriptTags.filter((m) => /\btype=["']application\/ld\+json["']/i.test(m[1]));
  const executableScripts = scriptTags.filter((m) => !/\btype=["']application\/ld\+json["']/i.test(m[1]));
  assert.equal(
    jsonLdScripts.length,
    1,
    `Expected exactly 1 JSON-LD <script>, found ${jsonLdScripts.length}`,
  );
  assert.equal(
    executableScripts.length,
    1,
    `Expected exactly 1 inline nav-offset <script>, found ${executableScripts.length}`,
  );
  assert.doesNotMatch(
    executableScripts[0][1],
    /\bsrc=/i,
    'Expected zero external <script src=...> bundles in dist/index.html',
  );
  assert.match(
    executableScripts[0][2],
    /ResizeObserver/,
    'Expected the sole inline script to use ResizeObserver',
  );
  assert.match(
    executableScripts[0][2],
    /data-nav-unstick/,
    'Expected the sole inline script to toggle data-nav-unstick',
  );
  const scriptBody = jsonLdScripts[0][2];

  // Parse and validate Schema.org Organization + WebSite JSON-LD
  const jsonLd = JSON.parse(scriptBody);
  assert.equal(jsonLd['@context'], 'https://schema.org', 'Expected @context to be https://schema.org');
  const graph = Array.isArray(jsonLd['@graph']) ? jsonLd['@graph'] : [jsonLd];

  const org = graph.find((node) => node['@type'] === 'Organization');
  const webSite = graph.find((node) => node['@type'] === 'WebSite');
  assert.ok(org, 'Expected Organization entity in JSON-LD');
  assert.ok(webSite, 'Expected WebSite entity in JSON-LD');

  assert.equal(org.name, 'Quesillo Studios');
  assert.equal(org.url, SITE_ROOT_URL);
  assert.equal(org.logo, `${SITE_ROOT_URL}og-card.png`);

  assert.equal(webSite.name, 'Quesillo Studios');
  assert.equal(webSite.url, SITE_ROOT_URL);
});
