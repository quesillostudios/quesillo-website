import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import zlib from 'node:zlib';

const DIST_DIR = path.resolve('dist');
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');

function readIndexHtml() {
  assert.ok(
    fs.existsSync(INDEX_HTML_PATH),
    'dist/index.html does not exist — run `npm run build` before `npm test`'
  );
  return fs.readFileSync(INDEX_HTML_PATH, 'utf8');
}

test('renders all six verified Quesillo Studios projects statically in HTML', () => {
  const html = readIndexHtml();

  const expectedProjects = [
    {
      name: 'Punch Ball Street',
      url: 'https://github.com/quesillostudios/punchballstreet-website',
    },
    {
      name: 'Quesillo Quest',
      url: 'https://github.com/quesillostudios/quesilloquest',
    },
    {
      name: 'Corozo Toolkit',
      url: 'https://github.com/quesillostudios/corozo-toolkit',
    },
    {
      name: 'Global Game Jam 2021',
      url: 'https://github.com/quesillostudios/ggj-2021-submit',
    },
    {
      name: 'Bootcamp Unity',
      url: 'https://github.com/quesillostudios/bootcamp-unity',
    },
    {
      name: 'Quesillo Workshop',
      url: 'https://github.com/quesillostudios/quesilloworkshop',
    },
  ];

  for (const project of expectedProjects) {
    assert.ok(html.includes(project.name), `Missing project title: ${project.name}`);
    assert.ok(html.includes(project.url), `Missing verified GitHub URL: ${project.url}`);
  }

  for (const tech of ['Unity', 'C#', 'ShaderLab', 'Mobile']) {
    assert.ok(html.includes(tech), `Missing tech stack tag: ${tech}`);
  }
});

test('includes verbatim studio mission, header links, press kit details, and 2026 footer', () => {
  const html = readIndexHtml();

  assert.ok(
    html.includes('We are a studio that point to learn, teach and produce videogames!'),
    'Missing verbatim studio mission from quesillostudios/.github/profile/README.md'
  );

  for (const navItem of ['Catalog', 'News', 'About', 'Press Kit', 'Join Discord']) {
    assert.ok(html.includes(navItem), `Missing header link/CTA: ${navItem}`);
  }

  assert.ok(html.includes('hola@quesillostudios.com'), 'Missing press contact email');
  assert.ok(html.includes('@quesilloteam'), 'Missing X handle @quesilloteam');
  assert.ok(html.includes('© 2026 Quesillo Studios'), 'Missing 2026 copyright in footer');
  assert.ok(html.includes('/press-kit/quesillo-studios-logo.svg'), 'Missing press kit logo asset link');
});

test('contains no legacy enterprise LMS copy or placeholder metrics', () => {
  const html = readIndexHtml();

  for (const forbidden of ['15M+', '4.9/5', 'Academic Solutions', 'LMS']) {
    assert.ok(!html.includes(forbidden), `Found forbidden legacy placeholder copy: ${forbidden}`);
  }
});

test('uses accessible ARIA tablist markup for category filtering', () => {
  const html = readIndexHtml();

  assert.ok(html.includes('role="tablist"'), 'Missing role="tablist"');
  assert.ok(html.includes('role="tab"'), 'Missing role="tab"');
  assert.ok(html.includes('role="tabpanel"'), 'Missing role="tabpanel"');
  assert.ok(html.includes('aria-selected="true"'), 'Missing default aria-selected="true"');
  assert.ok(html.includes('aria-controls="catalog-grid"'), 'Missing aria-controls="catalog-grid"');

  for (const filter of ['data-filter="all"', 'data-filter="game"', 'data-filter="tool"', 'data-filter="workshop"']) {
    assert.ok(html.includes(filter), `Missing filter tab attribute: ${filter}`);
  }
});

test('keeps total client JavaScript strictly under 5 KB gzipped', () => {
  const astroDir = path.join(DIST_DIR, '_astro');
  let totalGzipBytes = 0;

  if (fs.existsSync(astroDir)) {
    const jsFiles = fs.readdirSync(astroDir).filter((file) => file.endsWith('.js'));
    for (const file of jsFiles) {
      const content = fs.readFileSync(path.join(astroDir, file));
      totalGzipBytes += zlib.gzipSync(content).length;
    }
  }

  const html = readIndexHtml();
  const inlineScripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
  for (const match of inlineScripts) {
    const scriptBody = match[1].trim();
    if (scriptBody.length > 0) {
      totalGzipBytes += zlib.gzipSync(Buffer.from(scriptBody, 'utf8')).length;
    }
  }

  assert.ok(
    totalGzipBytes < 5 * 1024,
    `Client JS gzipped size (${totalGzipBytes} bytes) exceeds 5 KB budget`
  );
});
