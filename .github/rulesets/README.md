# Repository Rulesets & Branch Hygiene

This directory holds the version-controlled GitHub repository ruleset policy for `quesillostudios/quesillo-website`.

## Tracked Policy (`main.json`)

`.github/rulesets/main.json` defines the active branch ruleset `"Main"` targeting `"~DEFAULT_BRANCH"` (`refs/heads/main`):

- **Blocks branch deletion** (`deletion`)
- **Blocks force pushes** (`non_fast_forward`)
- **Requires pull requests** before merging (`pull_request`)
- **Requires the `verify` CI check** from `.github/workflows/ci.yml` (`required_status_checks`, GitHub Actions `integration_id: 15368`, with up-to-date branch enforcement)
- **No bypass actors** (`bypass_actors: []`)

## Applying the Baseline Configuration (Maintainer Action)

Automatic ruleset remediation via API requires repository admin privileges and is intentionally out of scope for CI workflows. A repository administrator can apply the baseline ruleset and enable automatic branch deletion on merge with:

```bash
# 1. Create the main branch ruleset from .github/rulesets/main.json
gh api --method POST \
  repos/quesillostudios/quesillo-website/rulesets \
  --input .github/rulesets/main.json

# 2. Enable automatic head-branch deletion when pull requests are merged
gh api --method PATCH \
  repos/quesillostudios/quesillo-website \
  -F delete_branch_on_merge=true
```

To update an existing ruleset after modifying `.github/rulesets/main.json`:

```bash
RULESET_ID=$(gh api repos/quesillostudios/quesillo-website/rulesets --jq '.[] | select(.name == "Main") | .id')
gh api --method PUT \
  "repos/quesillostudios/quesillo-website/rulesets/${RULESET_ID}" \
  --input .github/rulesets/main.json
```

## Automated Workflows

- **Ruleset Drift Check (`.github/workflows/ruleset-drift.yml`)**: Runs weekly and on demand (`workflow_dispatch`) with `contents: read` to compare live ruleset `"Main"` and `delete_branch_on_merge` (when visible to the token) against `.github/rulesets/main.json`, failing on any ruleset drift or explicit `delete_branch_on_merge: false`, and logging `delete_branch_on_merge: null` as unverifiable under a read-only token without failing.
- **Branch Hygiene (`.github/workflows/branch-hygiene.yml`)**: Runs weekly (live cleanup) and on demand (`workflow_dispatch`, defaulting to `dry_run: true`). Deletes only remote branches with no open pull request whose latest pull request was merged or closed more than 7 days earlier. Always skips `main`, `stitch/pr-assets`, GitHub-protected branches, and open PR branches, and reports orphaned branches (no PR history) for manual review without deleting them.
