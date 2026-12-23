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

before(() => {
  if (!fs.existsSync(path.join(DIST_DIR, 'en/press-kit/index.html'))) {
    execFileSync('npm', ['run', 'build'], {
      cwd: ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  }
});

const rawBase = astroConfig.base ?? '/';
const BASE_PREFIX = rawBase === '/' ? '' : `/${rawBase.replace(/^\/+|\/+$/g, '')}`;

const EXPECTED_GAME_SLUGS = [
  'punchball-street',
  'quesillo-quest',
  'corozo-toolkit',
  'quesillo-workshop',
  'bootcamp-unity',
  'ggj-2021',
];

const EXPECTED_GAMES_REPOS = [
  'https://github.com/quesillostudios/punchballstreet-website',
  'https://github.com/quesillostudios/quesilloquest',
  'https://github.com/quesillostudios/corozo-toolkit',
  'https://github.com/quesillostudios/quesilloworkshop',
  'https://github.com/quesillostudios/bootcamp-unity',
  'https://github.com/quesillostudios/ggj-2021-submit',
];

function collectHtmlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectHtmlFiles(fullPath, out);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      out.push(fullPath);
    }
  }
  return out;
}

test('all new Astro studio components contain zero hardcoded hex colors', () => {
  const componentsDir = path.join(ROOT, 'src/components');
  const hexPattern = /#[0-9a-fA-F]{3,8}\b/g;

  for (const entry of fs.readdirSync(componentsDir)) {
    if (!entry.endsWith('.astro')) continue;
    const relPath = path.join('src/components', entry);
    const content = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    const hexMatches = content.match(hexPattern) ?? [];
    assert.deepEqual(
      hexMatches,
      [],
      `Expected zero hardcoded hex colors in ${relPath}, found: ${hexMatches.join(', ')}`,
    );
  }
});

test('static build generates home, games catalog, all 6 game detail pages, news, and press kit in ES and EN', () => {
  const expectedRoutes = [
    'index.html',
    'games/index.html',
    'news/index.html',
    'press-kit/index.html',
    'en/index.html',
    'en/games/index.html',
    'en/news/index.html',
    'en/press-kit/index.html',
    ...EXPECTED_GAME_SLUGS.map((slug) => `games/${slug}/index.html`),
    ...EXPECTED_GAME_SLUGS.map((slug) => `en/games/${slug}/index.html`),
  ];

  for (const relRoute of expectedRoutes) {
    const fullPath = path.join(DIST_DIR, relRoute);
    assert.equal(fs.existsSync(fullPath), true, `Expected static route dist/${relRoute} to exist`);
  }
});

test('zero fictional games or design-system copy remain in any generated HTML page, and zero external JS bundles are shipped', () => {
  const htmlFiles = collectHtmlFiles(DIST_DIR);
  assert.ok(htmlFiles.length >= 20, `Expected at least 20 built HTML pages, found ${htmlFiles.length}`);

  const forbiddenPatterns = [
    /Orbital Drift/i,
    /Glass Meridian/i,
    /Institutional Design System/i,
    /Sistema de Diseño Institucional/i,
  ];

  for (const filePath of htmlFiles) {
    const label = path.relative(ROOT, filePath);
    const html = fs.readFileSync(filePath, 'utf8');

    for (const pattern of forbiddenPatterns) {
      assert.doesNotMatch(
        html,
        pattern,
        `Found forbidden legacy placeholder copy (${pattern}) in ${label}`,
      );
    }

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

    assert.doesNotMatch(
      html,
      /<link\b[^>]*\brel=["']?stylesheet["']?[^>]*>/i,
      `Expected inlineStylesheets: 'always' (zero external stylesheets) in ${label}`,
    );
  }
});

test('games catalog and detail pages include all 6 real Quesillo Studios projects with base-aware routes and verified external links', () => {
  const catalogHtml = fs.readFileSync(path.join(DIST_DIR, 'en/games/index.html'), 'utf8');
  for (const slug of EXPECTED_GAME_SLUGS) {
    assert.ok(
      catalogHtml.includes(`href="${BASE_PREFIX}/en/games/${slug}/"`),
      `Expected EN games catalog to link to ${BASE_PREFIX}/en/games/${slug}/`,
    );
  }

  // Verify each detail page links to its real GitHub repository
  for (let i = 0; i < EXPECTED_GAME_SLUGS.length; i += 1) {
    const slug = EXPECTED_GAME_SLUGS[i];
    const repoUrl = EXPECTED_GAMES_REPOS[i];
    const detailHtml = fs.readFileSync(path.join(DIST_DIR, `en/games/${slug}/index.html`), 'utf8');
    assert.ok(
      detailHtml.includes(`href="${repoUrl}"`),
      `Expected detail page for ${slug} to include outbound link ${repoUrl}`,
    );
  }

  // Verify Punchball Street detail page includes live site link
  const punchballHtml = fs.readFileSync(
    path.join(DIST_DIR, 'en/games/punchball-street/index.html'),
    'utf8',
  );
  assert.ok(
    punchballHtml.includes('href="https://quesillostudios.github.io/punchballstreet-website/"'),
    'Expected Punchball Street detail page to include live site link',
  );

  // Verify shared header and footer links on home page resolve against BASE_PREFIX
  const homeHtml = fs.readFileSync(path.join(DIST_DIR, 'en/index.html'), 'utf8');
  assert.ok(homeHtml.includes(`href="${BASE_PREFIX}/en/games/"`), 'Expected base-aware Games nav link');
  assert.ok(homeHtml.includes(`href="${BASE_PREFIX}/en/news/"`), 'Expected base-aware News nav link');
  assert.ok(homeHtml.includes(`href="${BASE_PREFIX}/en/press-kit/"`), 'Expected base-aware Press Kit nav link');
  assert.ok(homeHtml.includes('href="https://github.com/quesillostudios"'), 'Expected GitHub footer link');
  const footerMatch = homeHtml.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i);
  assert.ok(footerMatch, 'Expected rendered <footer> in EN home page');
  assert.doesNotMatch(footerMatch[0], /WOFF2/i, 'Expected footer WOFF2 note to be removed');
});

test('press kit page exposes studio facts, approved brand assets, and press mailto link', () => {
  const pressHtml = fs.readFileSync(path.join(DIST_DIR, 'en/press-kit/index.html'), 'utf8');
  assert.ok(
    pressHtml.includes(`href="${BASE_PREFIX}/favicon.svg"`),
    'Expected Press Kit to link to SVG brand mark asset',
  );
  assert.ok(
    pressHtml.includes(`href="${BASE_PREFIX}/og-card.png"`),
    'Expected Press Kit to link to OG card PNG asset',
  );
  assert.match(
    pressHtml,
    /href="mailto:dispatch@quesillostudios\.com\?subject=/,
    'Expected Press Kit to include verified press mailto link',
  );
});
