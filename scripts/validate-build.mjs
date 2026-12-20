import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const distDir = resolve('dist');
const errors = [];

function assert(condition, message) {
  if (!condition) {
    errors.push(message);
  }
}

const publicPages = [
  'index.html',
  'games/index.html',
  'games/punchball-street/index.html',
  'games/quesillo-quest/index.html',
  'games/corozo-toolkit/index.html',
  'news/index.html',
  'news/launching-quesillo-studios-website/index.html',
  'press-kit/index.html',
];

for (const page of publicPages) {
  const fullPath = join(distDir, page);
  assert(existsSync(fullPath), `Missing built public page: ${page}`);
  if (!existsSync(fullPath)) continue;

  const html = readFileSync(fullPath, 'utf8');

  // SEO & structured data checks
  assert(html.includes('<link rel="canonical"'), `${page}: missing canonical link`);
  assert(html.includes('property="og:title"'), `${page}: missing og:title`);
  assert(html.includes('property="og:description"'), `${page}: missing og:description`);
  assert(html.includes('type="application/ld+json"'), `${page}: missing JSON-LD structured data`);

  // Accessibility checks
  assert(html.includes('lang="en"'), `${page}: missing lang="en"`);
  assert(html.includes('href="#main-content"'), `${page}: missing skip link`);
  assert(html.includes('<main id="main-content"'), `${page}: missing main landmark`);

  // Image optimization checks
  assert(html.includes('<picture>'), `${page}: missing optimized <picture> markup`);
  assert(html.includes('type="image/avif"'), `${page}: missing AVIF source`);
  assert(html.includes('type="image/webp"'), `${page}: missing WebP source`);
  assert(html.includes('srcset='), `${page}: missing responsive srcset`);

  // Guardrails: zero CMS scripts, zero legacy libs, zero autoplay hero videos
  assert(!/decap-cms/i.test(html), `${page}: leaked CMS script onto public route!`);
  assert(!/jquery|semantic-ui|gsap/i.test(html), `${page}: contains forbidden legacy script!`);
  assert(!/<video[^>]*autoplay/i.test(html), `${page}: contains forbidden autoplay video!`);

  // Check client JS script tags (excluding application/ld+json)
  const scriptTags = html.match(/<script(?![^>]*type="application\/ld\+json")[^>]*>/gi) ?? [];
  assert(
    scriptTags.length === 0,
    `${page}: expected 0 client JS <script> tags on static public route, found ${scriptTags.length}`
  );
}

// Verify isolated CMS admin route
const adminHtmlPath = join(distDir, 'admin/index.html');
const adminConfigPath = join(distDir, 'admin/config.yml');
assert(existsSync(adminHtmlPath), 'Missing dist/admin/index.html');
assert(existsSync(adminConfigPath), 'Missing dist/admin/config.yml');
if (existsSync(adminHtmlPath)) {
  const adminHtml = readFileSync(adminHtmlPath, 'utf8');
  assert(adminHtml.includes('decap-cms'), 'dist/admin/index.html should load Decap CMS');
  assert(adminHtml.includes('noindex, nofollow'), 'dist/admin/index.html should block indexing');
}

// Verify robots.txt and sitemap
const robotsPath = join(distDir, 'robots.txt');
const sitemapIndexPath = join(distDir, 'sitemap-index.xml');
const sitemap0Path = join(distDir, 'sitemap-0.xml');
assert(existsSync(robotsPath), 'Missing dist/robots.txt');
assert(existsSync(sitemapIndexPath), 'Missing dist/sitemap-index.xml');
if (existsSync(sitemap0Path)) {
  const sitemapXml = readFileSync(sitemap0Path, 'utf8');
  assert(!sitemapXml.includes('/admin'), 'Sitemap must exclude /admin/');
}

// Verify generated AVIF & WebP assets and JS budget <= 50 KB compressed
const astroAssetsDir = join(distDir, '_astro');
assert(existsSync(astroAssetsDir), 'Missing dist/_astro directory');
let avifCount = 0;
let webpCount = 0;
let totalJsGzipBytes = 0;

if (existsSync(astroAssetsDir)) {
  for (const entry of readdirSync(astroAssetsDir)) {
    const filePath = join(astroAssetsDir, entry);
    if (!statSync(filePath).isFile()) continue;
    if (entry.endsWith('.avif')) avifCount++;
    if (entry.endsWith('.webp')) webpCount++;
    if (entry.endsWith('.js')) {
      totalJsGzipBytes += gzipSync(readFileSync(filePath)).length;
    }
  }
}

assert(avifCount > 0, 'Expected generated AVIF assets in dist/_astro');
assert(webpCount > 0, 'Expected generated WebP assets in dist/_astro');
assert(
  totalJsGzipBytes <= 50 * 1024,
  `Public JS budget exceeded: ${totalJsGzipBytes} bytes compressed (max 51200 bytes)`
);

if (errors.length > 0) {
  console.error('Build validation FAILED:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Build validation PASSED: ${publicPages.length} public pages verified, ${avifCount} AVIF & ${webpCount} WebP assets generated, ${totalJsGzipBytes} bytes compressed public JS.`
);
