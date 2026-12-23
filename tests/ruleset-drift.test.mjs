import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  checkRulesetDrift,
  diffRulesets,
  formatDriftReport,
} from '../.github/scripts/check-ruleset-drift.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const POLICY_PATH = path.join(ROOT, '.github/rulesets/main.json');

function readTrackedPolicy() {
  return JSON.parse(fs.readFileSync(POLICY_PATH, 'utf8'));
}

function createLiveRulesetFixture({ requiredStatusChecks = [{ context: 'verify', integration_id: 15368 }] } = {}) {
  return {
    id: 30223897,
    name: 'Main',
    target: 'branch',
    enforcement: 'active',
    conditions: {
      ref_name: {
        include: ['~DEFAULT_BRANCH'],
        exclude: [],
      },
    },
    rules: [
      { type: 'deletion' },
      { type: 'non_fast_forward' },
      {
        type: 'pull_request',
        parameters: {
          required_approving_review_count: 0,
          dismiss_stale_reviews_on_push: false,
          required_reviewers: [],
          require_code_owner_review: false,
          dismissal_restriction: { enabled: false, allowed_actors: [] },
          require_last_push_approval: false,
          required_review_thread_resolution: false,
          require_extra_approval_for_unattributed_changes: true,
          allowed_merge_methods: ['merge', 'squash', 'rebase'],
        },
      },
      {
        type: 'required_status_checks',
        parameters: {
          strict_required_status_checks_policy: true,
          do_not_enforce_on_create: false,
          required_status_checks: requiredStatusChecks,
        },
      },
    ],
  };
}

function createMockFetch({ repoPayload, summaries, liveRuleset }) {
  return async (url) => {
    let body;
    if (url.endsWith('/repos/quesillostudios/quesillo-website')) {
      body = repoPayload;
    } else if (url.includes('/rulesets?per_page=100')) {
      body = summaries;
    } else if (url.endsWith('/rulesets/30223897')) {
      body = liveRuleset;
    } else {
      return {
        ok: false,
        status: 404,
        statusText: 'Not Found',
        text: async () => `Unexpected URL: ${url}`,
      };
    }

    return {
      ok: true,
      status: 200,
      statusText: 'OK',
      json: async () => body,
    };
  };
}

test('tracked .github/rulesets/main.json matches live Main ruleset identity and enforces verify', () => {
  const policy = readTrackedPolicy();

  assert.equal(policy.name, 'Main');
  assert.deepEqual(policy.conditions?.ref_name?.include, ['~DEFAULT_BRANCH']);
  assert.deepEqual(policy.conditions?.ref_name?.exclude, []);

  const statusChecksRule = policy.rules.find((rule) => rule.type === 'required_status_checks');
  assert.ok(statusChecksRule, 'required_status_checks rule must be present');
  assert.equal(statusChecksRule.parameters.strict_required_status_checks_policy, true);
  assert.deepEqual(statusChecksRule.parameters.required_status_checks, [
    { context: 'verify', integration_id: 15368 },
  ]);
});

test('diffRulesets reports zero drift when live Main ruleset enforces verify and flags empty checks', () => {
  const policy = readTrackedPolicy();

  const compliantDiffs = diffRulesets(policy, createLiveRulesetFixture());
  assert.deepEqual(compliantDiffs, []);

  const missingVerifyDiffs = diffRulesets(
    policy,
    createLiveRulesetFixture({ requiredStatusChecks: [] }),
  );
  assert.equal(missingVerifyDiffs.length, 1);
  assert.equal(
    missingVerifyDiffs[0].path,
    'rules.required_status_checks.parameters.required_status_checks',
  );
});

test('checkRulesetDrift passes when delete_branch_on_merge is true and ruleset matches', async () => {
  const liveRuleset = createLiveRulesetFixture();
  const result = await checkRulesetDrift({
    repository: 'quesillostudios/quesillo-website',
    rulesetPath: POLICY_PATH,
    token: 'test-token',
    fetchImpl: createMockFetch({
      repoPayload: { name: 'quesillo-website', delete_branch_on_merge: true },
      summaries: [{ id: 30223897, name: 'Main' }],
      liveRuleset,
    }),
  });

  assert.equal(result.hasDrift, false);
  assert.equal(result.liveRulesetFound, true);
  assert.equal(result.deleteBranchOnMerge, true);
  assert.deepEqual(result.diffs, []);
  assert.match(result.report, /No drift detected/);
  assert.match(result.report, /\*\*delete_branch_on_merge\*\*: `true`/);
});

test('checkRulesetDrift fails when delete_branch_on_merge is explicitly false', async () => {
  const liveRuleset = createLiveRulesetFixture();
  const result = await checkRulesetDrift({
    repository: 'quesillostudios/quesillo-website',
    rulesetPath: POLICY_PATH,
    token: 'test-token',
    fetchImpl: createMockFetch({
      repoPayload: { name: 'quesillo-website', delete_branch_on_merge: false },
      summaries: [{ id: 30223897, name: 'Main' }],
      liveRuleset,
    }),
  });

  assert.equal(result.hasDrift, true);
  assert.equal(result.liveRulesetFound, true);
  assert.equal(result.deleteBranchOnMerge, false);
  assert.deepEqual(result.diffs, []);
  assert.match(result.report, /Drift detected!/);
  assert.match(result.report, /Repository setting `delete_branch_on_merge` is `false` \(expected `true`\)/);
});

test('checkRulesetDrift does not fail when delete_branch_on_merge is omitted or null under read-only token', async () => {
  const liveRuleset = createLiveRulesetFixture();

  for (const repoPayload of [
    { name: 'quesillo-website' },
    { name: 'quesillo-website', delete_branch_on_merge: null },
  ]) {
    const result = await checkRulesetDrift({
      repository: 'quesillostudios/quesillo-website',
      rulesetPath: POLICY_PATH,
      token: 'read-only-token',
      fetchImpl: createMockFetch({
        repoPayload,
        summaries: [{ id: 30223897, name: 'Main' }],
        liveRuleset,
      }),
    });

    assert.equal(result.hasDrift, false);
    assert.equal(result.liveRulesetFound, true);
    assert.equal(result.deleteBranchOnMerge, null);
    assert.deepEqual(result.diffs, []);
    assert.match(result.report, /No drift detected/);
    assert.match(result.report, /unverifiable with current token/);
    assert.match(result.report, /could not be verified with the current token/);
  }
});

test('checkRulesetDrift still fails on ruleset diffs when delete_branch_on_merge is null', async () => {
  const liveRuleset = createLiveRulesetFixture({ requiredStatusChecks: [] });
  const result = await checkRulesetDrift({
    repository: 'quesillostudios/quesillo-website',
    rulesetPath: POLICY_PATH,
    token: 'read-only-token',
    fetchImpl: createMockFetch({
      repoPayload: { name: 'quesillo-website' },
      summaries: [{ id: 30223897, name: 'Main' }],
      liveRuleset,
    }),
  });

  assert.equal(result.hasDrift, true);
  assert.equal(result.liveRulesetFound, true);
  assert.equal(result.deleteBranchOnMerge, null);
  assert.equal(result.diffs.length, 1);
  assert.match(result.report, /Drift detected!/);
  assert.match(result.report, /not treated as drift/);
});

test('formatDriftReport normalizes undefined deleteBranchOnMerge to null without marking drift', () => {
  const report = formatDriftReport({
    repository: 'quesillostudios/quesillo-website',
    rulesetPath: '.github/rulesets/main.json',
    expectedName: 'Main',
    liveRulesetFound: true,
    diffs: [],
    deleteBranchOnMerge: undefined,
  });

  assert.match(report, /No drift detected/);
  assert.match(report, /`null` \(unverifiable with current token\)/);
});
