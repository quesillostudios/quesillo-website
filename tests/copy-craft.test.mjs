import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { translations } from '../src/i18n/translations.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['es', 'en'];

function stripTags(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function getMetaContent(html, attrName, attrValue) {
  const escaped = attrValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(
    `<meta\\b[^>]*\\b${attrName}=["']${escaped}["'][^>]*\\bcontent=["']([^"']+)["'][^>]*>|<meta\\b[^>]*\\bcontent=["']([^"']+)["'][^>]*\\b${attrName}=["']${escaped}["'][^>]*>`,
    'i',
  );
  const match = html.match(pattern);
  return match ? (match[1] ?? match[2]) : null;
}

function collectStrings(value) {
  if (typeof value === 'string') {
    return [value];
  }
  if (Array.isArray(value)) {
    return value.flatMap(collectStrings);
  }
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(collectStrings);
  }
  return [];
}

function getPrebuiltPages() {
  const distEsPath = path.join(ROOT, 'dist/index.html');
  const distEnPath = path.join(ROOT, 'dist/en/index.html');

  if (!fs.existsSync(distEsPath) || !fs.existsSync(distEnPath)) {
    return null;
  }

  return [
    { locale: 'es', label: 'dist/index.html', html: fs.readFileSync(distEsPath, 'utf8') },
    { locale: 'en', label: 'dist/en/index.html', html: fs.readFileSync(distEnPath, 'utf8') },
  ];
}

test('ES and EN headings have zero trailing periods and no template antithesis', () => {
  for (const locale of LOCALES) {
    const t = translations[locale];
    const sourceHeadings = [
      { key: `${locale}.hero.title`, text: t.hero.title },
      { key: `${locale}.games.heading`, text: t.games.heading },
      { key: `${locale}.craft.heading`, text: t.craft.heading },
      { key: `${locale}.contact.heading`, text: t.contact.heading },
    ];

    for (const { key, text } of sourceHeadings) {
      assert.ok(text.trim().length > 0, `Expected non-empty heading for ${key}`);
      assert.doesNotMatch(
        text,
        /\.\s*$/,
        `Expected heading ${key} not to end with a trailing period: "${text}"`,
      );
      assert.doesNotMatch(
        text,
        /\bnot\s+visual\s+clutter\b|\bno\s+ruido\s+visual\b/i,
        `Expected heading ${key} not to use template antithesis copy: "${text}"`,
      );
    }
  }

  const pages = getPrebuiltPages();
  if (!pages) {
    return;
  }

  for (const { label, html } of pages) {
    const headings = [...html.matchAll(/<(h[12])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => ({
      tag: m[1].toLowerCase(),
      text: stripTags(m[2]),
    }));

    assert.equal(headings.length, 4, `Expected 4 h1/h2 headings in ${label}, found ${headings.length}`);

    for (const { tag, text } of headings) {
      assert.ok(text.length > 0, `Expected non-empty <${tag}> in ${label}`);
      assert.doesNotMatch(
        text,
        /\.\s*$/,
        `Expected <${tag}> in ${label} not to end with a trailing period: "${text}"`,
      );
      assert.doesNotMatch(
        text,
        /\bnot\s+visual\s+clutter\b|\bno\s+ruido\s+visual\b/i,
        `Expected <${tag}> in ${label} not to use template antithesis copy: "${text}"`,
      );
    }
  }
});

test('ES and EN copy contains zero unverified latency claims', () => {
  for (const locale of LOCALES) {
    for (const text of collectStrings(translations[locale])) {
      assert.doesNotMatch(
        text,
        /zero[- ]latency|sin\s+latencia/i,
        `Expected ${locale} translations not to contain unverified zero-latency claims: "${text}"`,
      );
    }
  }

  const pages = getPrebuiltPages();
  if (!pages) {
    return;
  }

  for (const { label, html } of pages) {
    assert.doesNotMatch(
      html,
      /zero[- ]latency|sin\s+latencia/i,
      `Expected ${label} not to contain unverified zero-latency claims`,
    );
  }
});

test('ES and EN hero lead, contact copy, and footer omit leaked build and spec jargon', () => {
  for (const locale of LOCALES) {
    const t = translations[locale];
    assert.doesNotMatch(
      t.hero.lead,
      /W3C\s+DTCG|WCAG|variable\s+typography|tipografía\s+variable/i,
      `Expected ${locale}.hero.lead to omit build/spec jargon: "${t.hero.lead}"`,
    );
    assert.doesNotMatch(
      t.contact.lead,
      /WCAG|SC\s*1\.4\.11|\b2px\b/i,
      `Expected ${locale}.contact.lead to omit WCAG/focus-ring spec jargon: "${t.contact.lead}"`,
    );
    assert.doesNotMatch(
      t.footer.summary,
      /WOFF2|Zero\s+runtime\s+JS|Cero\s+JS/i,
      `Expected ${locale}.footer.summary to omit WOFF2/zero-JS jargon: "${t.footer.summary}"`,
    );
  }

  const pages = getPrebuiltPages();
  if (!pages) {
    return;
  }

  for (const { label, html } of pages) {
    const heroLeadMatch = html.match(/<p\b[^>]*class="[^"]*qs-hero__lead[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
    assert.ok(heroLeadMatch, `Expected .qs-hero__lead paragraph in ${label}`);
    const heroLead = stripTags(heroLeadMatch[1]);
    assert.doesNotMatch(
      heroLead,
      /W3C\s+DTCG|WCAG|variable\s+typography|tipografía\s+variable/i,
      `Expected hero lead in ${label} to omit build/spec jargon: "${heroLead}"`,
    );

    const contactCopyMatch = html.match(/<div\b[^>]*class="[^"]*qs-contact__copy[^"]*"[^>]*>([\s\S]*?)<\/div>/i);
    assert.ok(contactCopyMatch, `Expected .qs-contact__copy block in ${label}`);
    const contactCopy = stripTags(contactCopyMatch[1]);
    assert.doesNotMatch(
      contactCopy,
      /WCAG|SC\s*1\.4\.11|\b2px\b/i,
      `Expected contact copy in ${label} to omit WCAG/focus-ring spec jargon: "${contactCopy}"`,
    );

    const footerMatch = html.match(/<footer\b[^>]*class="[^"]*qs-footer[^"]*"[^>]*>([\s\S]*?)<\/footer>/i);
    assert.ok(footerMatch, `Expected footer.qs-footer in ${label}`);
    const footerCopy = stripTags(footerMatch[1]);
    assert.doesNotMatch(
      footerCopy,
      /WOFF2|Zero\s+runtime\s+JS|Cero\s+JS/i,
      `Expected footer in ${label} to omit WOFF2/zero-JS jargon: "${footerCopy}"`,
    );
  }
});

test('ES and EN Open Graph and Twitter image alt attributes omit trailing periods', () => {
  const layoutSource = fs.readFileSync(path.join(ROOT, 'src/layouts/BaseLayout.astro'), 'utf8');
  const defaultAltMatch = layoutSource.match(/const\s+DEFAULT_OG_IMAGE_ALT\s*=\s*['"]([^'"]+)['"]/);
  assert.ok(defaultAltMatch, 'Expected DEFAULT_OG_IMAGE_ALT in src/layouts/BaseLayout.astro');
  assert.doesNotMatch(
    defaultAltMatch[1],
    /\.\s*$/,
    `Expected DEFAULT_OG_IMAGE_ALT not to end with a trailing period: "${defaultAltMatch[1]}"`,
  );

  const pages = getPrebuiltPages();
  if (!pages) {
    return;
  }

  for (const { label, html } of pages) {
    const ogImageAlt = getMetaContent(html, 'property', 'og:image:alt');
    const twitterImageAlt = getMetaContent(html, 'name', 'twitter:image:alt');

    assert.ok(ogImageAlt && ogImageAlt.length > 0, `Expected non-empty og:image:alt in ${label}`);
    assert.doesNotMatch(
      ogImageAlt,
      /\.\s*$/,
      `Expected og:image:alt in ${label} not to end with a trailing period: "${ogImageAlt}"`,
    );
    assert.equal(twitterImageAlt, ogImageAlt, `Expected twitter:image:alt to match og:image:alt in ${label}`);
  }
});
