import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import astroConfig from '../astro.config.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const CONTENT_CONFIG_PATH = path.join(ROOT, 'src/content.config.ts');

test('src/content.config.ts defines typed games, news, and press collections with Astro 5 glob loaders', () => {
  assert.equal(fs.existsSync(CONTENT_CONFIG_PATH), true, 'Expected src/content.config.ts to exist');
  const source = fs.readFileSync(CONTENT_CONFIG_PATH, 'utf8');

  assert.match(source, /import\s*\{\s*defineCollection,\s*z\s*\}\s*from\s*'astro:content';/);
  assert.match(source, /import\s*\{\s*glob\s*\}\s*from\s*'astro\/loaders';/);
  assert.match(source, /export const collections = \{\s*games,\s*news,\s*press\s*\};/);

  for (const name of ['games', 'news', 'press']) {
    assert.match(
      source,
      new RegExp(`base:\\s*'\\.\\/src\\/content\\/${name}'`),
      `Expected ${name} collection to configure glob base './src/content/${name}'`,
    );
    const dirPath = path.join(ROOT, 'src/content', name);
    assert.equal(fs.existsSync(dirPath), true, `Expected content directory src/content/${name} to exist`);
  }
});

test('content collection locale schema aligns with Spanish-default bilingual i18n in astro.config.mjs', () => {
  const source = fs.readFileSync(CONTENT_CONFIG_PATH, 'utf8');

  assert.equal(astroConfig.output, 'static', 'Expected static output for GitHub Pages deployment');
  assert.equal(astroConfig.i18n?.defaultLocale, 'es', 'Expected Spanish defaultLocale in astro.config.mjs');
  assert.deepEqual(astroConfig.i18n?.locales, ['es', 'en'], 'Expected es and en locales in astro.config.mjs');

  assert.match(
    source,
    /z\.enum\(\['es',\s*'en'\]\)\.default\('es'\)/,
    'Expected content collections to default locale to Spanish (es) and support es/en',
  );
  const localeFieldMatches = source.match(/\blocale:\s*localeSchema,/g) ?? [];
  assert.equal(
    localeFieldMatches.length,
    3,
    'Expected all three collections (games, news, press) to include locale: localeSchema',
  );
});
