#!/usr/bin/env node
/**
 * Build-time W3C DTCG token compiler & WCAG 2.2 AA contrast linter.
 *
 * Reads a canonical W3C DTCG JSON file, resolves all `{token.path}` references,
 * validates every declared foreground/background pair against WCAG 2.2 AA
 * thresholds (4.5:1 for text SC 1.4.3, 3.0:1 for non-text UI/focus SC 1.4.11),
 * and emits pure static CSS custom properties plus Stitch Markdown token tables.
 *
 * By default, CSS output is pruned to custom properties referenced via `var(--...)`
 * under `sourceDir` (default `src/`, excluding `cssOutPath`) plus their transitive
 * token dependencies. Pass `--no-prune` (or `pruneUnused: false`) if future code
 * constructs CSS custom property names dynamically at runtime, or `--source-dir`
 * to scan a different directory.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

export const CONTRAST_THRESHOLDS = {
  text: 4.5,
  'non-text': 3.0,
};

/**
 * Parse a 6-digit (#rrggbb) or 8-digit (#rrggbbaa) hex color into RGBA [0..255, 0..1].
 */
export function parseHexColor(hex) {
  if (typeof hex !== 'string') {
    throw new Error(`Expected hex color string, received ${typeof hex}: ${String(hex)}`);
  }
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(clean)) {
    throw new Error(`Unsupported color format "${hex}". Expected #rrggbb or #rrggbbaa.`);
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const a = clean.length === 8 ? parseInt(clean.slice(6, 8), 16) / 255 : 1;
  return { r, g, b, a };
}

/**
 * Alpha-composite a foreground RGBA color over an opaque background RGB color.
 */
export function compositeOver(fg, bg) {
  const alpha = fg.a;
  return {
    r: fg.r * alpha + bg.r * (1 - alpha),
    g: fg.g * alpha + bg.g * (1 - alpha),
    b: fg.b * alpha + bg.b * (1 - alpha),
    a: 1,
  };
}

/**
 * Compute WCAG 2.2 relative luminance for an RGB color (channels 0..255).
 */
export function relativeLuminance({ r, g, b }) {
  const toLinear = (channel) => {
    const sRGB = channel / 255;
    return sRGB <= 0.04045
      ? sRGB / 12.92
      : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Compute WCAG 2.2 contrast ratio between two hex colors (supports alpha on foreground).
 */
export function contrastRatio(fgHex, bgHex) {
  const bg = parseHexColor(bgHex);
  if (bg.a < 1) {
    throw new Error(`Background color "${bgHex}" must be opaque for contrast auditing.`);
  }
  const fgRaw = parseHexColor(fgHex);
  const fg = fgRaw.a < 1 ? compositeOver(fgRaw, bg) : fgRaw;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Convert camelCase or dotted token path to kebab-case CSS custom property name.
 */
export function toCssVarName(tokenPath) {
  return (
    '--' +
    tokenPath
      .split('.')
      .map((segment) =>
        segment
          .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
          .replace(/_/g, '-')
          .toLowerCase(),
      )
      .join('-')
  );
}

/**
 * Flatten a W3C DTCG token tree into a Map<dotPath, { path, value, type, description }>.
 */
export function flattenTokens(node, prefix = [], inheritedType = undefined, out = new Map()) {
  const currentType = node.$type ?? inheritedType;
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$')) continue;
    if (child && typeof child === 'object' && '$value' in child) {
      const tokenPath = [...prefix, key].join('.');
      out.set(tokenPath, {
        path: tokenPath,
        rawValue: child.$value,
        type: child.$type ?? currentType ?? 'unknown',
        description: child.$description ?? '',
      });
    } else if (child && typeof child === 'object') {
      flattenTokens(child, [...prefix, key], currentType, out);
    }
  }
  return out;
}

/**
 * Resolve a DTCG reference string like `{color.primary}` recursively.
 */
export function resolveValue(value, tokenMap, seen = new Set()) {
  if (typeof value !== 'string') return value;
  const refMatch = value.match(/^\{([^}]+)\}$/);
  if (!refMatch) return value;

  const refPath = refMatch[1].trim();
  if (seen.has(refPath)) {
    throw new Error(`Circular token reference detected: ${[...seen, refPath].join(' -> ')}`);
  }
  const target = tokenMap.get(refPath);
  if (!target) {
    throw new Error(`Unresolved token reference "{${refPath}}".`);
  }
  seen.add(refPath);
  return resolveValue(target.rawValue, tokenMap, seen);
}

/**
 * Validate all contrast pairs declared in `$extensions['quesillo.contrastPairs']`.
 */
export function validateContrastPairs(doc, tokenMap) {
  const pairs = doc.$extensions?.['quesillo.contrastPairs'];
  if (!Array.isArray(pairs) || pairs.length === 0) {
    throw new Error('DTCG file must declare at least one pair in $extensions["quesillo.contrastPairs"].');
  }

  const results = [];
  const failures = [];

  for (const pair of pairs) {
    const category = pair.category ?? 'text';
    const minRatio = CONTRAST_THRESHOLDS[category];
    if (!minRatio) {
      throw new Error(`Unknown contrast category "${category}" for pair "${pair.id}".`);
    }

    const fg = resolveValue(pair.foreground, tokenMap);
    const bg = resolveValue(pair.background, tokenMap);
    const ratio = contrastRatio(fg, bg);
    const rounded = Math.round(ratio * 100) / 100;
    const passed = ratio >= minRatio;

    const record = {
      id: pair.id,
      foregroundToken: pair.foreground,
      backgroundToken: pair.background,
      foreground: fg,
      background: bg,
      category,
      minRatio,
      ratio,
      rounded,
      wcag: pair.wcag ?? (category === 'text' ? 'SC 1.4.3' : 'SC 1.4.11'),
      description: pair.description ?? '',
      passed,
    };

    results.push(record);
    if (!passed) {
      failures.push(record);
    }
  }

  return { results, failures };
}

const BINARY_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.avif',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.otf',
  '.eot',
  '.pdf',
  '.zip',
  '.mp4',
  '.webm',
  '.mp3',
  '.wav',
]);

const CSS_VAR_REF_PATTERN = /\bvar\(\s*(--[a-z0-9_-]+)/gi;

/**
 * Scan a source directory for `var(--...)` CSS custom property references.
 * Returns null if `sourceDir` does not exist so callers can fall back to emitting all tokens.
 */
export function collectUsedCssVars(sourceDir, { excludePaths = [] } = {}) {
  if (!sourceDir || !fs.existsSync(sourceDir)) {
    return null;
  }

  const excluded = new Set(excludePaths.filter(Boolean).map((p) => path.resolve(p)));
  const usedVars = new Set();

  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules' || entry.name === '.git') continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const resolvedPath = path.resolve(fullPath);
        if (excluded.has(resolvedPath)) continue;
        if (BINARY_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) continue;

        const content = fs.readFileSync(resolvedPath, 'utf8');
        for (const match of content.matchAll(CSS_VAR_REF_PATTERN)) {
          usedVars.add(match[1].toLowerCase());
        }
      }
    }
  };

  walk(sourceDir);
  return usedVars;
}

/**
 * Compute the transitive closure of token paths referenced by a set of CSS custom property names.
 * Follows both DTCG `{token.path}` aliases and inline `var(--...)` references in token values.
 */
export function computeIncludedTokenPaths(tokenMap, usedCssVars) {
  const cssVarToPath = new Map();
  for (const token of tokenMap.values()) {
    cssVarToPath.set(toCssVarName(token.path), token.path);
  }

  const includedPaths = new Set();
  const queue = [];

  for (const cssVar of usedCssVars) {
    const tokenPath = cssVarToPath.get(cssVar.toLowerCase());
    if (tokenPath && !includedPaths.has(tokenPath)) {
      includedPaths.add(tokenPath);
      queue.push(tokenPath);
    }
  }

  while (queue.length > 0) {
    const currentPath = queue.shift();
    const token = tokenMap.get(currentPath);
    if (!token || typeof token.rawValue !== 'string') continue;

    const refMatch = token.rawValue.match(/^\{([^}]+)\}$/);
    if (refMatch) {
      const refPath = refMatch[1].trim();
      if (tokenMap.has(refPath) && !includedPaths.has(refPath)) {
        includedPaths.add(refPath);
        queue.push(refPath);
      }
    }

    for (const match of token.rawValue.matchAll(CSS_VAR_REF_PATTERN)) {
      const refPath = cssVarToPath.get(match[1].toLowerCase());
      if (refPath && !includedPaths.has(refPath)) {
        includedPaths.add(refPath);
        queue.push(refPath);
      }
    }
  }

  return includedPaths;
}

/**
 * Generate pure static CSS custom properties from resolved tokens.
 * When `includedPaths` is provided, only tokens in the set are emitted and empty group headers are omitted.
 */
export function generateCss(tokenMap, includedPaths = null) {
  const lines = [
    '/*',
    ' * AUTO-GENERATED FILE — DO NOT EDIT DIRECTLY.',
    ' * Source: tokens/quesillo-design.tokens.json',
    ' * Generator: scripts/build-tokens.mjs',
    ' */',
    '',
    ':root {',
  ];

  let lastGroup = '';
  for (const token of tokenMap.values()) {
    if (includedPaths && !includedPaths.has(token.path)) continue;

    const group = token.path.split('.')[0];
    if (group !== lastGroup) {
      if (lastGroup !== '') lines.push('');
      lines.push(`  /* ${group} */`);
      lastGroup = group;
    }

    const cssVar = toCssVarName(token.path);
    const raw = token.rawValue;
    let cssValue;
    if (typeof raw === 'string' && /^\{[^}]+\}$/.test(raw)) {
      const refPath = raw.slice(1, -1).trim();
      cssValue = `var(${toCssVarName(refPath)})`;
    } else {
      cssValue = String(raw);
    }
    lines.push(`  ${cssVar}: ${cssValue};`);
  }

  lines.push('}', '');
  return lines.join('\n');
}

/**
 * Generate Stitch documentation token tables in Markdown from the same DTCG source.
 */
export function generateDocsMarkdown(tokenMap, contrastResults) {
  const lines = [
    '# Quesillo Design — Generated Design Tokens',
    '',
    '> AUTO-GENERATED from `tokens/quesillo-design.tokens.json` by `scripts/build-tokens.mjs`.',
    '> Single source of truth for Astro CSS custom properties and Stitch documentation.',
    '',
    '## Typography Tokens',
    '',
    '| Token | CSS Custom Property | Value |',
    '| --- | --- | --- |',
  ];

  for (const token of tokenMap.values()) {
    if (!token.path.startsWith('font.')) continue;
    const resolved = resolveValue(token.rawValue, tokenMap);
    lines.push(`| \`${token.path}\` | \`${toCssVarName(token.path)}\` | \`${resolved}\` |`);
  }

  const motionTokens = [...tokenMap.values()].filter((token) =>
    token.path.startsWith('motion.'),
  );
  if (motionTokens.length > 0) {
    lines.push(
      '',
      '## Motion Tokens',
      '',
      '| Token | CSS Custom Property | Value | Description |',
      '| --- | --- | --- | --- |',
    );

    for (const token of motionTokens) {
      const resolved = resolveValue(token.rawValue, tokenMap);
      lines.push(
        `| \`${token.path}\` | \`${toCssVarName(token.path)}\` | \`${resolved}\` | ${token.description} |`,
      );
    }
  }

  lines.push(
    '',
    '## Color, Surface & Semantic Tokens',
    '',
    '| Token | CSS Custom Property | Value | Description |',
    '| --- | --- | --- | --- |',
  );

  for (const token of tokenMap.values()) {
    if (token.type !== 'color') continue;
    const resolved = resolveValue(token.rawValue, tokenMap);
    lines.push(
      `| \`${token.path}\` | \`${toCssVarName(token.path)}\` | \`${resolved}\` | ${token.description} |`,
    );
  }

  lines.push(
    '',
    '## WCAG 2.2 AA Contrast Verification',
    '',
    '| Pair ID | Foreground | Background | Ratio | Threshold | WCAG | Status |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  );

  for (const item of contrastResults) {
    lines.push(
      `| \`${item.id}\` | \`${item.foreground}\` | \`${item.background}\` | **${item.rounded.toFixed(2)}:1** | >= ${item.minRatio.toFixed(1)}:1 | ${item.wcag} | ${item.passed ? 'PASS' : 'FAIL'} |`,
    );
  }

  lines.push('');
  return lines.join('\n');
}

/**
 * Main compilation & linting entrypoint.
 */
export function buildTokens({
  inputPath = path.join(ROOT, 'tokens/quesillo-design.tokens.json'),
  cssOutPath = path.join(ROOT, 'src/styles/tokens.css'),
  docsOutPath = path.join(ROOT, 'docs/quesillo-design-tokens.md'),
  sourceDir = path.join(ROOT, 'src'),
  pruneUnused = true,
  checkOnly = false,
} = {}) {
  const raw = fs.readFileSync(inputPath, 'utf8');
  const doc = JSON.parse(raw);
  const tokenMap = flattenTokens(doc);

  // Verify every token reference resolves cleanly
  for (const token of tokenMap.values()) {
    resolveValue(token.rawValue, tokenMap);
  }

  const { results, failures } = validateContrastPairs(doc, tokenMap);

  if (failures.length > 0) {
    const details = failures
      .map(
        (f) =>
          `  - FAIL [${f.id}]: ${f.foreground} on ${f.background} = ${f.rounded.toFixed(2)}:1 (requires >= ${f.minRatio.toFixed(1)}:1 for ${f.category} / ${f.wcag})`,
      )
      .join('\n');
    const error = new Error(`WCAG 2.2 contrast validation failed (${failures.length} pair(s)):\n${details}`);
    error.failures = failures;
    error.results = results;
    throw error;
  }

  let includedPaths = null;
  if (pruneUnused) {
    const usedCssVars = collectUsedCssVars(sourceDir, {
      excludePaths: cssOutPath ? [cssOutPath] : [],
    });
    if (usedCssVars !== null) {
      includedPaths = computeIncludedTokenPaths(tokenMap, usedCssVars);
    }
  }

  const css = generateCss(tokenMap, includedPaths);
  const docs = generateDocsMarkdown(tokenMap, results);

  if (!checkOnly) {
    fs.mkdirSync(path.dirname(cssOutPath), { recursive: true });
    fs.writeFileSync(cssOutPath, css, 'utf8');

    if (docsOutPath) {
      fs.mkdirSync(path.dirname(docsOutPath), { recursive: true });
      fs.writeFileSync(docsOutPath, docs, 'utf8');
    }
  }

  return { tokenMap, results, css, docs, includedPaths };
}

function parseArgs(argv) {
  const opts = { checkOnly: false, pruneUnused: true };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--check') {
      opts.checkOnly = true;
    } else if (arg === '--no-prune') {
      opts.pruneUnused = false;
    } else if (arg === '--input' && argv[i + 1]) {
      opts.inputPath = path.resolve(argv[++i]);
    } else if (arg === '--css-out' && argv[i + 1]) {
      opts.cssOutPath = path.resolve(argv[++i]);
    } else if (arg === '--docs-out' && argv[i + 1]) {
      opts.docsOutPath = path.resolve(argv[++i]);
    } else if (arg === '--source-dir' && argv[i + 1]) {
      opts.sourceDir = path.resolve(argv[++i]);
    }
  }
  return opts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    const { results, tokenMap, includedPaths } = buildTokens(opts);
    const mode = opts.checkOnly ? 'linted' : 'compiled';
    const emittedCount = includedPaths ? includedPaths.size : tokenMap.size;
    console.log(
      `[quesillo-design] Successfully ${mode} ${tokenMap.size} tokens (${emittedCount} emitted to CSS) and verified ${results.length} WCAG 2.2 contrast pairs (0 failures).`,
    );
  } catch (err) {
    console.error(`[quesillo-design] ${err.message}`);
    process.exit(1);
  }
}
