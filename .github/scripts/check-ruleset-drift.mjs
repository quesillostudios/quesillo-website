#!/usr/bin/env node

import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const API_BASE = 'https://api.github.com';
const API_VERSION = '2022-11-28';

function sortBypassActors(actors = []) {
  return [...actors]
    .map((actor) => ({
      actor_id: actor.actor_id ?? null,
      actor_type: actor.actor_type ?? null,
      bypass_mode: actor.bypass_mode ?? null,
    }))
    .sort((a, b) =>
      `${a.actor_type}:${a.actor_id}:${a.bypass_mode}`.localeCompare(
        `${b.actor_type}:${b.actor_id}:${b.bypass_mode}`,
      ),
    );
}

function normalizeRule(rule) {
  const normalized = { type: rule.type };
  if (rule.parameters && typeof rule.parameters === 'object') {
    const params = { ...rule.parameters };
    if (Array.isArray(params.required_status_checks)) {
      params.required_status_checks = [...params.required_status_checks]
        .map((check) => ({
          context: check.context,
          ...(check.integration_id !== undefined ? { integration_id: check.integration_id } : {}),
        }))
        .sort((a, b) => a.context.localeCompare(b.context));
    }
    normalized.parameters = params;
  }
  return normalized;
}

export function normalizeRuleset(ruleset) {
  const include = [...(ruleset?.conditions?.ref_name?.include ?? [])].sort();
  const exclude = [...(ruleset?.conditions?.ref_name?.exclude ?? [])].sort();
  const rules = [...(ruleset?.rules ?? [])]
    .map(normalizeRule)
    .sort((a, b) => a.type.localeCompare(b.type));

  return {
    name: ruleset?.name ?? '',
    target: ruleset?.target ?? '',
    enforcement: ruleset?.enforcement ?? '',
    bypass_actors: sortBypassActors(ruleset?.bypass_actors ?? []),
    conditions: {
      ref_name: {
        include,
        exclude,
      },
    },
    rules,
  };
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function compareValues(path, expected, actual, diffs, { allowExtraKeys = false } = {}) {
  if (Array.isArray(expected)) {
    if (!Array.isArray(actual)) {
      diffs.push({ path, expected, actual });
      return;
    }
    if (expected.length !== actual.length) {
      diffs.push({ path, expected, actual });
      return;
    }
    for (let i = 0; i < expected.length; i += 1) {
      compareValues(`${path}[${i}]`, expected[i], actual[i], diffs, { allowExtraKeys });
    }
    return;
  }

  if (isPlainObject(expected)) {
    if (!isPlainObject(actual)) {
      diffs.push({ path, expected, actual });
      return;
    }
    const keys = allowExtraKeys
      ? Object.keys(expected).sort()
      : [...new Set([...Object.keys(expected), ...Object.keys(actual)])].sort();

    for (const key of keys) {
      compareValues(`${path}.${key}`, expected[key], actual[key], diffs, { allowExtraKeys });
    }
    return;
  }

  if (expected !== actual) {
    diffs.push({ path, expected, actual });
  }
}

export function diffRulesets(expectedRaw, liveRaw) {
  const expected = normalizeRuleset(expectedRaw);
  const live = normalizeRuleset(liveRaw);
  const diffs = [];

  for (const field of ['name', 'target', 'enforcement']) {
    compareValues(field, expected[field], live[field], diffs);
  }
  compareValues('bypass_actors', expected.bypass_actors, live.bypass_actors, diffs);
  compareValues('conditions.ref_name', expected.conditions.ref_name, live.conditions.ref_name, diffs);

  const expectedByType = new Map(expected.rules.map((rule) => [rule.type, rule]));
  const liveByType = new Map(live.rules.map((rule) => [rule.type, rule]));
  const allRuleTypes = [...new Set([...expectedByType.keys(), ...liveByType.keys()])].sort();

  for (const type of allRuleTypes) {
    const expRule = expectedByType.get(type);
    const actRule = liveByType.get(type);
    if (!expRule) {
      diffs.push({ path: `rules.${type}`, expected: undefined, actual: actRule });
      continue;
    }
    if (!actRule) {
      diffs.push({ path: `rules.${type}`, expected: expRule, actual: undefined });
      continue;
    }
    if (expRule.parameters) {
      // Compare all policy parameters declared in the tracked ruleset while tolerating
      // additional GitHub-managed default keys returned by the REST API.
      compareValues(`rules.${type}.parameters`, expRule.parameters, actRule.parameters ?? {}, diffs, {
        allowExtraKeys: true,
      });
    }
  }

  return diffs;
}

export function selectLiveRuleset(rulesets, expectedName) {
  return rulesets.find((ruleset) => ruleset.name === expectedName) ?? null;
}

export function formatDriftReport({
  repository,
  rulesetPath,
  expectedName,
  liveRulesetFound,
  diffs,
  deleteBranchOnMerge,
}) {
  const normalizedDeleteBranchOnMerge =
    typeof deleteBranchOnMerge === 'boolean' ? deleteBranchOnMerge : null;
  const deleteBranchDisplay =
    normalizedDeleteBranchOnMerge === null
      ? '`null` (unverifiable with current token)'
      : `\`${normalizedDeleteBranchOnMerge}\``;

  const lines = [
    '## Ruleset Drift Check',
    '',
    `- **Repository**: \`${repository}\``,
    `- **Policy file**: \`${rulesetPath}\``,
    `- **Expected ruleset**: \`${expectedName}\``,
    `- **delete_branch_on_merge**: ${deleteBranchDisplay}`,
    '',
  ];

  const hasRepoSettingDrift = normalizedDeleteBranchOnMerge === false;
  const isDeleteBranchUnverifiable = normalizedDeleteBranchOnMerge === null;
  const hasDrift = !liveRulesetFound || diffs.length > 0 || hasRepoSettingDrift;

  if (!hasDrift) {
    if (isDeleteBranchUnverifiable) {
      lines.push(
        '**Result**: No drift detected. Live GitHub ruleset matches the tracked policy (`delete_branch_on_merge` could not be verified with the current token).',
      );
    } else {
      lines.push(
        '**Result**: No drift detected. Live GitHub ruleset and repository settings match the tracked policy.',
      );
    }
    return lines.join('\n');
  }

  lines.push('**Result**: Drift detected!');
  lines.push('');

  if (!liveRulesetFound) {
    lines.push(`- Missing active ruleset named \`${expectedName}\` on \`${repository}\`.`);
  }

  if (hasRepoSettingDrift) {
    lines.push(
      `- Repository setting \`delete_branch_on_merge\` is \`${normalizedDeleteBranchOnMerge}\` (expected \`true\`).`,
    );
  } else if (isDeleteBranchUnverifiable) {
    lines.push(
      '- Repository setting `delete_branch_on_merge` is `null` (unverifiable under the current token; not treated as drift).',
    );
  }

  if (diffs.length > 0) {
    lines.push('');
    lines.push('| Policy Path | Expected | Live |');
    lines.push('| --- | --- | --- |');
    for (const diff of diffs) {
      const exp = diff.expected === undefined ? '_missing_' : `\`${JSON.stringify(diff.expected)}\``;
      const act = diff.actual === undefined ? '_missing_' : `\`${JSON.stringify(diff.actual)}\``;
      lines.push(`| \`${diff.path}\` | ${exp} | ${act} |`);
    }
  }

  lines.push('');
  lines.push('See `.github/rulesets/README.md` for instructions to reconcile the live ruleset.');
  return lines.join('\n');
}

async function githubRequest(url, token, fetchImpl = fetch) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': API_VERSION,
    'User-Agent': 'quesillo-website-ruleset-drift-check',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetchImpl(url, { headers });
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`GitHub API request failed (${response.status} ${response.statusText}) for ${url}: ${body}`);
  }
  return response.json();
}

export async function checkRulesetDrift({
  repository,
  rulesetPath = '.github/rulesets/main.json',
  token,
  fetchImpl = fetch,
  expectedRuleset = null,
}) {
  const policy = expectedRuleset ?? JSON.parse(readFileSync(rulesetPath, 'utf8'));
  const [owner, repo] = repository.split('/');
  if (!owner || !repo) {
    throw new Error(`Invalid GITHUB_REPOSITORY value: "${repository}"`);
  }

  const [repoInfo, rulesetSummaries] = await Promise.all([
    githubRequest(`${API_BASE}/repos/${owner}/${repo}`, token, fetchImpl),
    githubRequest(`${API_BASE}/repos/${owner}/${repo}/rulesets?per_page=100`, token, fetchImpl),
  ]);

  const deleteBranchOnMerge =
    typeof repoInfo.delete_branch_on_merge === 'boolean'
      ? repoInfo.delete_branch_on_merge
      : null;
  const matchedSummary = selectLiveRuleset(rulesetSummaries, policy.name);

  let liveRuleset = null;
  let diffs = [];
  if (matchedSummary) {
    liveRuleset = await githubRequest(
      `${API_BASE}/repos/${owner}/${repo}/rulesets/${matchedSummary.id}`,
      token,
      fetchImpl,
    );
    diffs = diffRulesets(policy, liveRuleset);
  }

  const hasDrift = !matchedSummary || diffs.length > 0 || deleteBranchOnMerge === false;
  const report = formatDriftReport({
    repository,
    rulesetPath,
    expectedName: policy.name,
    liveRulesetFound: Boolean(matchedSummary),
    diffs,
    deleteBranchOnMerge,
  });

  return {
    hasDrift,
    liveRulesetFound: Boolean(matchedSummary),
    deleteBranchOnMerge,
    diffs,
    report,
  };
}

async function main() {
  const repository = process.env.GITHUB_REPOSITORY;
  const rulesetPath = process.env.RULESET_PATH || '.github/rulesets/main.json';
  const token = process.env.GITHUB_TOKEN || '';

  if (!repository) {
    throw new Error('GITHUB_REPOSITORY environment variable is required.');
  }

  const result = await checkRulesetDrift({ repository, rulesetPath, token });
  console.log(result.report);

  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${result.report}\n`);
  }

  if (result.hasDrift) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`Ruleset drift check failed: ${error.message}`);
    process.exit(1);
  });
}
