#!/usr/bin/env node
/**
 * Static `dist/` asset byte-budget enforcer.
 *
 * Measures raw and gzipped byte sizes for every emitted file under `dist/`,
 * categorizes assets (HTML pages, WOFF2 fonts, images, JavaScript, and total
 * `dist/` output), and exits non-zero when any file or total exceeds its
 * configured byte budget.
 */

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

export const ASSET_CATEGORIES = ['html', 'font', 'image', 'js'];

export const IMAGE_EXTENSIONS = new Set([
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.avif',
  '.gif',
  '.svg',
  '.ico',
]);

export const JS_EXTENSIONS = new Set(['.js', '.mjs', '.cjs']);

/**
 * Default raw and gzipped byte budgets calibrated to Quesillo Studios'
 * 20-route bilingual static Astro catalog (inlineStylesheets: 'always')
 * while keeping strict per-page gzip limits and preventing unoptimized asset growth.
 */
export const DEFAULT_BUDGETS = Object.freeze({
  perFile: Object.freeze({
    html: Object.freeze({ maxRawBytes: 65_536, maxGzipBytes: 12_288 }),
    font: Object.freeze({ maxRawBytes: 65_536, maxGzipBytes: 65_536 }),
    image: Object.freeze({ maxRawBytes: 512_000, maxGzipBytes: 512_000 }),
    js: Object.freeze({ maxRawBytes: 0, maxGzipBytes: 0 }),
  }),
  total: Object.freeze({
    maxRawBytes: 2_097_152,
    maxGzipBytes: 1_048_576,
  }),
});

/**
 * Validate a `{ maxRawBytes, maxGzipBytes }` threshold object.
 */
function validateLimit(limit, label) {
  if (!limit || typeof limit !== 'object' || Array.isArray(limit)) {
    throw new Error(`Invalid budget threshold for "${label}": expected an object.`);
  }
  for (const field of ['maxRawBytes', 'maxGzipBytes']) {
    const value = limit[field];
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) {
      throw new Error(
        `Invalid ${field} for "${label}": expected a non-negative integer, received ${String(value)}.`,
      );
    }
  }
  return {
    maxRawBytes: limit.maxRawBytes,
    maxGzipBytes: limit.maxGzipBytes,
  };
}

/**
 * Parse and validate a budget configuration object (or JSON string),
 * merging partial overrides onto `DEFAULT_BUDGETS`.
 */
export function parseBudgetConfig(input) {
  let rawConfig = input;
  if (typeof input === 'string') {
    try {
      rawConfig = JSON.parse(input);
    } catch (error) {
      throw new Error(`Failed to parse budget config JSON: ${error.message}`);
    }
  }

  if (rawConfig == null) {
    return {
      perFile: {
        html: { ...DEFAULT_BUDGETS.perFile.html },
        font: { ...DEFAULT_BUDGETS.perFile.font },
        image: { ...DEFAULT_BUDGETS.perFile.image },
        js: { ...DEFAULT_BUDGETS.perFile.js },
      },
      total: { ...DEFAULT_BUDGETS.total },
    };
  }

  if (typeof rawConfig !== 'object' || Array.isArray(rawConfig)) {
    throw new Error('Budget config must be a JSON object.');
  }

  const allowedTopKeys = new Set(['perFile', 'total']);
  for (const key of Object.keys(rawConfig)) {
    if (!allowedTopKeys.has(key)) {
      throw new Error(`Unknown budget config key "${key}". Allowed keys: perFile, total.`);
    }
  }

  const perFile = {};
  const inputPerFile = rawConfig.perFile ?? {};
  if (typeof inputPerFile !== 'object' || Array.isArray(inputPerFile)) {
    throw new Error('Budget config "perFile" must be an object.');
  }

  const allowedCategorySet = new Set(ASSET_CATEGORIES);
  for (const key of Object.keys(inputPerFile)) {
    if (!allowedCategorySet.has(key)) {
      throw new Error(
        `Unknown asset category "${key}" in perFile budgets. Allowed categories: ${ASSET_CATEGORIES.join(', ')}.`,
      );
    }
  }

  for (const category of ASSET_CATEGORIES) {
    const merged = {
      ...DEFAULT_BUDGETS.perFile[category],
      ...(inputPerFile[category] ?? {}),
    };
    perFile[category] = validateLimit(merged, `perFile.${category}`);
  }

  const total = validateLimit(
    {
      ...DEFAULT_BUDGETS.total,
      ...(rawConfig.total ?? {}),
    },
    'total',
  );

  return { perFile, total };
}

/**
 * Categorize a built asset path into one of `html`, `font`, `image`, `js`, or `other`.
 */
export function categorizeAsset(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.html' || ext === '.htm') return 'html';
  if (ext === '.woff2') return 'font';
  if (IMAGE_EXTENSIONS.has(ext)) return 'image';
  if (JS_EXTENSIONS.has(ext)) return 'js';
  return 'other';
}

/**
 * Recursively walk a build output directory and return sorted asset measurements.
 */
export function collectDistAssets(distDir) {
  if (!fs.existsSync(distDir) || !fs.statSync(distDir).isDirectory()) {
    throw new Error(`Build output directory not found: ${distDir}`);
  }

  const files = [];

  function walk(currentDir) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile()) {
        const buffer = fs.readFileSync(fullPath);
        const rawBytes = buffer.length;
        const gzipBytes = zlib.gzipSync(buffer, { level: 9 }).length;
        const relativePath = path.relative(distDir, fullPath).split(path.sep).join('/');
        files.push({
          relativePath,
          category: categorizeAsset(relativePath),
          rawBytes,
          gzipBytes,
        });
      }
    }
  }

  walk(distDir);
  files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  return files;
}

/**
 * Evaluate all assets in `distDir` against the parsed budget configuration.
 */
export function evaluateDistBudgets(distDir, rawConfig = null) {
  const config = parseBudgetConfig(rawConfig);
  const assets = collectDistAssets(distDir);
  const violations = [];

  let totalRawBytes = 0;
  let totalGzipBytes = 0;

  for (const asset of assets) {
    totalRawBytes += asset.rawBytes;
    totalGzipBytes += asset.gzipBytes;

    const limit = config.perFile[asset.category];
    if (!limit) continue;

    if (asset.category === 'js' && limit.maxRawBytes === 0 && limit.maxGzipBytes === 0) {
      violations.push({
        scope: 'file',
        category: 'js',
        file: asset.relativePath,
        metric: 'raw',
        actualBytes: asset.rawBytes,
        limitBytes: 0,
        message: `JavaScript asset forbidden by zero-JS budget: ${asset.relativePath} (${asset.rawBytes} B raw, ${asset.gzipBytes} B gzip)`,
      });
      continue;
    }

    if (asset.rawBytes > limit.maxRawBytes) {
      violations.push({
        scope: 'file',
        category: asset.category,
        file: asset.relativePath,
        metric: 'raw',
        actualBytes: asset.rawBytes,
        limitBytes: limit.maxRawBytes,
        message: `${asset.relativePath} [${asset.category}] raw size ${asset.rawBytes} B exceeds budget ${limit.maxRawBytes} B (+${asset.rawBytes - limit.maxRawBytes} B)`,
      });
    }

    if (asset.gzipBytes > limit.maxGzipBytes) {
      violations.push({
        scope: 'file',
        category: asset.category,
        file: asset.relativePath,
        metric: 'gzip',
        actualBytes: asset.gzipBytes,
        limitBytes: limit.maxGzipBytes,
        message: `${asset.relativePath} [${asset.category}] gzip size ${asset.gzipBytes} B exceeds budget ${limit.maxGzipBytes} B (+${asset.gzipBytes - limit.maxGzipBytes} B)`,
      });
    }
  }

  if (totalRawBytes > config.total.maxRawBytes) {
    violations.push({
      scope: 'total',
      category: 'total',
      file: 'dist/',
      metric: 'raw',
      actualBytes: totalRawBytes,
      limitBytes: config.total.maxRawBytes,
      message: `Total dist/ raw size ${totalRawBytes} B exceeds budget ${config.total.maxRawBytes} B (+${totalRawBytes - config.total.maxRawBytes} B)`,
    });
  }

  if (totalGzipBytes > config.total.maxGzipBytes) {
    violations.push({
      scope: 'total',
      category: 'total',
      file: 'dist/',
      metric: 'gzip',
      actualBytes: totalGzipBytes,
      limitBytes: config.total.maxGzipBytes,
      message: `Total dist/ gzip size ${totalGzipBytes} B exceeds budget ${config.total.maxGzipBytes} B (+${totalGzipBytes - config.total.maxGzipBytes} B)`,
    });
  }

  return {
    passed: violations.length === 0,
    distDir,
    config,
    assets,
    totals: {
      fileCount: assets.length,
      rawBytes: totalRawBytes,
      gzipBytes: totalGzipBytes,
    },
    violations,
  };
}

function formatBytes(bytes) {
  if (bytes >= 1024) {
    return `${bytes.toLocaleString('en-US')} B (${(bytes / 1024).toFixed(1)} KiB)`;
  }
  return `${bytes.toLocaleString('en-US')} B`;
}

/**
 * Format a human-readable report of asset sizes and any budget violations.
 */
export function formatBudgetReport(result) {
  const lines = [];
  lines.push(`[budget:check] Audited ${result.totals.fileCount} files in ${result.distDir}`);

  for (const asset of result.assets) {
    const rawStr = String(asset.rawBytes).padStart(9);
    const gzipStr = String(asset.gzipBytes).padStart(9);
    const catStr = asset.category.padEnd(5);
    lines.push(`  ${catStr} | ${rawStr} B raw | ${gzipStr} B gzip | ${asset.relativePath}`);
  }

  lines.push(
    `  TOTAL | ${formatBytes(result.totals.rawBytes)} raw (limit ${formatBytes(result.config.total.maxRawBytes)}) | ${formatBytes(result.totals.gzipBytes)} gzip (limit ${formatBytes(result.config.total.maxGzipBytes)})`,
  );

  if (result.passed) {
    lines.push('[budget:check] PASS — all dist/ asset budgets are within limits.');
  } else {
    lines.push(`[budget:check] FAIL — ${result.violations.length} budget violation(s) detected:`);
    for (const violation of result.violations) {
      lines.push(`  - ${violation.message}`);
    }
  }

  return lines.join('\n');
}

function parseCliArgs(argv) {
  const options = {
    distDir: path.join(ROOT, 'dist'),
    configPath: null,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dist' && argv[i + 1]) {
      options.distDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--config' && argv[i + 1]) {
      options.configPath = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    } else {
      throw new Error(`Unknown CLI argument: ${arg}`);
    }
  }

  return options;
}

export function runBudgetCheck(argv = process.argv.slice(2)) {
  const options = parseCliArgs(argv);
  if (options.help) {
    return {
      exitCode: 0,
      output: 'Usage: node scripts/check-budgets.mjs [--dist <dir>] [--config <budget.json>]',
    };
  }

  const rawConfig = options.configPath
    ? fs.readFileSync(options.configPath, 'utf8')
    : null;
  const result = evaluateDistBudgets(options.distDir, rawConfig);
  const output = formatBudgetReport(result);

  return {
    exitCode: result.passed ? 0 : 1,
    output,
    result,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    const { exitCode, output } = runBudgetCheck();
    if (exitCode === 0) {
      console.log(output);
    } else {
      console.error(output);
    }
    process.exit(exitCode);
  } catch (error) {
    console.error(`[budget:check] Error: ${error.message}`);
    process.exit(1);
  }
}
