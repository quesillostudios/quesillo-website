#!/usr/bin/env node

import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const API_BASE = 'https://api.github.com';
const API_VERSION = '2022-11-28';
const MS_PER_DAY = 86_400_000;

// Hardcoded safety baseline: these branches are never eligible for automated deletion.
export const IMMUTABLE_PROTECTED_BRANCHES = Object.freeze(['main', 'stitch/pr-assets']);

export function parseProtectedAllowlist(envValue = '', defaultBranch = 'main') {
  const allowlist = new Set(IMMUTABLE_PROTECTED_BRANCHES);
  if (defaultBranch) {
    allowlist.add(defaultBranch);
  }
  for (const entry of envValue.split(',')) {
    const trimmed = entry.trim();
    if (trimmed) {
      allowlist.add(trimmed);
    }
  }
  return allowlist;
}

export function encodeBranchRef(branchName) {
  return branchName
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

function prBelongsToRepoBranch(pr, owner, branchName) {
  if (pr?.head?.ref !== branchName) {
    return false;
  }
  const expectedLabel = `${owner}:${branchName}`.toLowerCase();
  if (typeof pr?.head?.label === 'string') {
    return pr.head.label.toLowerCase() === expectedLabel;
  }
  if (pr?.head?.repo?.owner?.login) {
    return pr.head.repo.owner.login.toLowerCase() === owner.toLowerCase();
  }
  return false;
}

function getCompletionTimestamp(pr) {
  const raw = pr.merged_at || pr.closed_at || pr.updated_at;
  if (!raw) {
    return null;
  }
  const parsed = Date.parse(raw);
  return Number.isNaN(parsed) ? null : parsed;
}

export function classifyBranches({
  branches,
  pullRequests,
  owner,
  protectedAllowlist,
  graceDays = 7,
  now = Date.now(),
}) {
  const graceMs = graceDays * MS_PER_DAY;
  const protectedSkipped = [];
  const eligible = [];
  const withinGrace = [];
  const orphaned = [];

  const sortedBranches = [...branches].sort((a, b) => a.name.localeCompare(b.name));

  for (const branch of sortedBranches) {
    const branchName = branch.name;
    const sha = branch?.commit?.sha ?? '';

    if (protectedAllowlist.has(branchName)) {
      protectedSkipped.push({
        branch: branchName,
        sha,
        reason: 'Protected allowlist',
      });
      continue;
    }

    if (branch.protected) {
      protectedSkipped.push({
        branch: branchName,
        sha,
        reason: 'GitHub branch protection enabled',
      });
      continue;
    }

    const matchingPrs = pullRequests.filter((pr) => prBelongsToRepoBranch(pr, owner, branchName));

    const openPr = matchingPrs.find((pr) => pr.state === 'open');
    if (openPr) {
      protectedSkipped.push({
        branch: branchName,
        sha,
        reason: `Open PR #${openPr.number}`,
        prNumber: openPr.number,
      });
      continue;
    }

    if (matchingPrs.length === 0) {
      orphaned.push({
        branch: branchName,
        sha,
      });
      continue;
    }

    const closedPrs = matchingPrs
      .map((pr) => ({
        pr,
        completedAt: getCompletionTimestamp(pr),
      }))
      .filter((entry) => entry.completedAt !== null)
      .sort((a, b) => b.completedAt - a.completedAt);

    if (closedPrs.length === 0) {
      orphaned.push({
        branch: branchName,
        sha,
      });
      continue;
    }

    const latest = closedPrs[0];
    const ageMs = now - latest.completedAt;
    const ageDays = Math.floor(ageMs / MS_PER_DAY);
    const outcome = latest.pr.merged_at ? 'merged' : 'closed';
    const completedIso = new Date(latest.completedAt).toISOString().slice(0, 10);

    const record = {
      branch: branchName,
      sha,
      prNumber: latest.pr.number,
      outcome,
      completedIso,
      ageDays,
    };

    if (ageMs > graceMs) {
      eligible.push(record);
    } else {
      withinGrace.push(record);
    }
  }

  return {
    protectedSkipped,
    eligible,
    withinGrace,
    orphaned,
  };
}

export function formatHygieneReport({
  repository,
  dryRun,
  graceDays,
  classification,
  deletedBranches = [],
  failedDeletions = [],
}) {
  const modeLabel = dryRun ? 'DRY RUN (no branches deleted)' : 'LIVE CLEANUP';
  const lines = [
    '## Branch Hygiene Report',
    '',
    `- **Repository**: \`${repository}\``,
    `- **Mode**: ${modeLabel}`,
    `- **Grace period**: > ${graceDays} days after latest PR merged/closed`,
    '',
    '| Category | Count |',
    '| --- | ---: |',
    `| ${dryRun ? 'Eligible for deletion' : 'Deleted'} | ${dryRun ? classification.eligible.length : deletedBranches.length} |`,
    `| Protected / active (skipped) | ${classification.protectedSkipped.length} |`,
    `| Within grace period (skipped) | ${classification.withinGrace.length} |`,
    `| Orphaned — manual review required (never auto-deleted) | ${classification.orphaned.length} |`,
  ];

  if (failedDeletions.length > 0) {
    lines.push(`| Failed deletions | ${failedDeletions.length} |`);
  }

  lines.push('');
  lines.push(`### ${dryRun ? 'Eligible for Deletion (Dry Run)' : 'Deleted Branches'}`);
  lines.push('');
  if (classification.eligible.length === 0) {
    lines.push('_None._');
  } else {
    lines.push('| Branch | Latest PR | Outcome | Completed | Age (days) | Status |');
    lines.push('| --- | --- | --- | --- | ---: | --- |');
    const deletedSet = new Set(deletedBranches);
    const failedMap = new Map(failedDeletions.map((item) => [item.branch, item.error]));
    for (const item of classification.eligible) {
      let status = 'Would delete';
      if (!dryRun) {
        status = deletedSet.has(item.branch)
          ? 'Deleted'
          : `Failed: ${failedMap.get(item.branch) ?? 'unknown error'}`;
      }
      lines.push(
        `| \`${item.branch}\` | #${item.prNumber} | ${item.outcome} | ${item.completedIso} | ${item.ageDays} | ${status} |`,
      );
    }
  }

  lines.push('');
  lines.push('### Orphaned Branches (Manual Review Required)');
  lines.push('');
  if (classification.orphaned.length === 0) {
    lines.push('_None._');
  } else {
    lines.push('These branches have no pull request history and are **never** deleted automatically:');
    lines.push('');
    lines.push('| Branch | Head SHA |');
    lines.push('| --- | --- |');
    for (const item of classification.orphaned) {
      lines.push(`| \`${item.branch}\` | \`${item.sha.slice(0, 7)}\` |`);
    }
  }

  lines.push('');
  lines.push('### Protected & Active Branches (Skipped)');
  lines.push('');
  if (classification.protectedSkipped.length === 0) {
    lines.push('_None._');
  } else {
    lines.push('| Branch | Reason |');
    lines.push('| --- | --- |');
    for (const item of classification.protectedSkipped) {
      lines.push(`| \`${item.branch}\` | ${item.reason} |`);
    }
  }

  lines.push('');
  lines.push('### Within Grace Period (Skipped)');
  lines.push('');
  if (classification.withinGrace.length === 0) {
    lines.push('_None._');
  } else {
    lines.push('| Branch | Latest PR | Outcome | Completed | Age (days) |');
    lines.push('| --- | --- | --- | --- | ---: |');
    for (const item of classification.withinGrace) {
      lines.push(
        `| \`${item.branch}\` | #${item.prNumber} | ${item.outcome} | ${item.completedIso} | ${item.ageDays} |`,
      );
    }
  }

  return lines.join('\n');
}

async function githubFetch(url, token, options = {}, fetchImpl = fetch) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': API_VERSION,
    'User-Agent': 'quesillo-website-branch-hygiene',
    ...options.headers,
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetchImpl(url, { ...options, headers });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub API error (${response.status} ${response.statusText}) for ${url}: ${body}`);
  }
  return response;
}

async function fetchPaginated(baseUrl, token, fetchImpl = fetch) {
  const results = [];
  let page = 1;

  while (true) {
    const separator = baseUrl.includes('?') ? '&' : '?';
    const url = `${baseUrl}${separator}per_page=100&page=${page}`;
    const response = await githubFetch(url, token, {}, fetchImpl);
    const items = await response.json();
    if (!Array.isArray(items) || items.length === 0) {
      break;
    }
    results.push(...items);
    if (items.length < 100) {
      break;
    }
    page += 1;
  }

  return results;
}

export async function runBranchHygiene({
  repository,
  token,
  dryRun = true,
  graceDays = 7,
  protectedEnv = '',
  now = Date.now(),
  fetchImpl = fetch,
}) {
  const [owner, repo] = repository.split('/');
  if (!owner || !repo) {
    throw new Error(`Invalid GITHUB_REPOSITORY value: "${repository}"`);
  }
  if (!Number.isFinite(graceDays) || graceDays < 0) {
    throw new Error(`Invalid graceDays value: "${graceDays}"`);
  }

  const repoResp = await githubFetch(`${API_BASE}/repos/${owner}/${repo}`, token, {}, fetchImpl);
  const repoInfo = await repoResp.json();
  const protectedAllowlist = parseProtectedAllowlist(protectedEnv, repoInfo.default_branch || 'main');

  const [branches, pullRequests] = await Promise.all([
    fetchPaginated(`${API_BASE}/repos/${owner}/${repo}/branches`, token, fetchImpl),
    fetchPaginated(`${API_BASE}/repos/${owner}/${repo}/pulls?state=all`, token, fetchImpl),
  ]);

  const classification = classifyBranches({
    branches,
    pullRequests,
    owner,
    protectedAllowlist,
    graceDays,
    now,
  });

  const deletedBranches = [];
  const failedDeletions = [];

  if (!dryRun) {
    for (const item of classification.eligible) {
      if (protectedAllowlist.has(item.branch)) {
        continue;
      }
      const encodedRef = encodeBranchRef(item.branch);
      const deleteUrl = `${API_BASE}/repos/${owner}/${repo}/git/refs/heads/${encodedRef}`;
      try {
        await githubFetch(deleteUrl, token, { method: 'DELETE' }, fetchImpl);
        deletedBranches.push(item.branch);
      } catch (error) {
        failedDeletions.push({ branch: item.branch, error: error.message });
      }
    }
  }

  const report = formatHygieneReport({
    repository,
    dryRun,
    graceDays,
    classification,
    deletedBranches,
    failedDeletions,
  });

  return {
    dryRun,
    graceDays,
    classification,
    deletedBranches,
    failedDeletions,
    report,
  };
}

async function main() {
  const repository = process.env.GITHUB_REPOSITORY;
  const token = process.env.GITHUB_TOKEN || '';
  const dryRun = process.env.DRY_RUN !== 'false';
  const graceDays = Number(process.env.GRACE_DAYS ?? '7');
  const protectedEnv = process.env.PROTECTED_BRANCHES || '';

  if (!repository) {
    throw new Error('GITHUB_REPOSITORY environment variable is required.');
  }

  const result = await runBranchHygiene({
    repository,
    token,
    dryRun,
    graceDays,
    protectedEnv,
  });

  console.log(result.report);

  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${result.report}\n`);
  }

  if (result.failedDeletions.length > 0) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`Branch hygiene failed: ${error.message}`);
    process.exit(1);
  });
}
