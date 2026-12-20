import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import yaml from 'js-yaml';
import { describe, expect, it } from 'vitest';

interface CmsField {
  name: string;
  required?: boolean;
  fields?: CmsField[];
}

interface CmsCollection {
  name: string;
  folder?: string;
  fields?: CmsField[];
  files?: Array<{ name: string; file: string; fields: CmsField[] }>;
}

interface CmsConfig {
  backend: {
    name: string;
    repo: string;
    branch: string;
    base_url?: string;
  };
  publish_mode: string;
  media_folder: string;
  public_folder: string;
  collections: CmsCollection[];
}

const configRaw = readFileSync(resolve('public/admin/config.yml'), 'utf8');
const config = yaml.load(configRaw) as CmsConfig;

describe('Decap CMS Configuration & Schema Parity', () => {
  it('targets quesillostudios/quesillo-website via GitHub editorial workflow', () => {
    expect(config.backend.name).toBe('github');
    expect(config.backend.repo).toBe('quesillostudios/quesillo-website');
    expect(config.backend.branch).toBe('main');
    expect(config.publish_mode).toBe('editorial_workflow');
  });

  it('stores uploaded media in src/assets/images for Astro build-time optimization', () => {
    expect(config.media_folder).toBe('src/assets/images');
    expect(config.public_folder).toBe('../../assets/images');
  });

  it('never embeds GitHub OAuth secrets or tokens in config.yml', () => {
    const serialized = JSON.stringify(config);
    expect(serialized).not.toMatch(/client_secret/i);
    expect(serialized).not.toMatch(/ghp_[a-zA-Z0-9]+/);
    expect(serialized).not.toMatch(/gho_[a-zA-Z0-9]+/);
  });

  it('maps games, news, and press collections with required accessibility and SEO fields', () => {
    const games = config.collections.find((c) => c.name === 'games');
    const news = config.collections.find((c) => c.name === 'news');
    const press = config.collections.find((c) => c.name === 'press');

    expect(games?.folder).toBe('src/content/games');
    expect(news?.folder).toBe('src/content/news');
    expect(press?.files?.[0]?.file).toBe('src/content/press/studio-press-kit.md');

    const requiredGameFields = [
      'title',
      'tagline',
      'seoDescription',
      'releaseStatus',
      'coverImage',
      'coverImageAlt',
    ];
    for (const fieldName of requiredGameFields) {
      const field = games?.fields?.find((f) => f.name === fieldName);
      expect(field, `games.${fieldName} should exist in CMS config`).toBeDefined();
      expect(field?.required, `games.${fieldName} should be required`).toBe(true);
    }

    const requiredNewsFields = [
      'title',
      'summary',
      'seoDescription',
      'publishDate',
      'coverImage',
      'coverImageAlt',
    ];
    for (const fieldName of requiredNewsFields) {
      const field = news?.fields?.find((f) => f.name === fieldName);
      expect(field, `news.${fieldName} should exist in CMS config`).toBeDefined();
      expect(field?.required, `news.${fieldName} should be required`).toBe(true);
    }

    const pressFields = press?.files?.[0]?.fields ?? [];
    for (const fieldName of ['studioName', 'seoDescription', 'heroImage', 'heroImageAlt']) {
      const field = pressFields.find((f) => f.name === fieldName);
      expect(field, `press.${fieldName} should exist in CMS config`).toBeDefined();
      expect(field?.required, `press.${fieldName} should be required`).toBe(true);
    }
  });
});
