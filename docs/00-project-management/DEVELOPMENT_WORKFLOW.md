# Development Workflow

## 1. Branch strategy

- `main`: production branch. Vercel production deployments are sourced from this branch. No direct commits and no routine development here.
- `final-year-project`: preserved reference snapshot of the original final-year project. Do not develop on or rewrite this branch.
- `ai-work`: integration branch for approved development work. Feature/task pull requests target this branch first.
- `feature/*`, `fix/*`, `refactor/*`, `docs/*`, `test/*`, `chore/*`: short-lived task branches created from the latest `ai-work`.

The existing legacy `dev` branch remains untouched until its divergence is reviewed.

## 2. Issue → branch → commits → pull request

Every unit of work must have a GitHub Issue before implementation.

1. Create an issue with a clear problem statement, scope, acceptance criteria, test plan, dependencies and risks.
2. Label and prioritize it. Split work that cannot be reviewed as one coherent change.
3. Create one branch from the latest `ai-work`, named with the issue number, for example:
   - `feature/12-model-selection`
   - `fix/18-viewer-cleanup`
   - `docs/21-xr-architecture`
   - `chore/24-nextjs-upgrade`
4. Make small, focused commits. Each commit should represent one logical change and leave the branch in a coherent state.
5. Use Conventional Commits:
   - `feat(viewer): add model selection`
   - `fix(viewer): dispose renderer resources`
   - `docs(architecture): record XR runtime decision`
   - `test(viewer): cover loader errors`
   - `chore(deps): upgrade Next.js`
6. Push the task branch and open a pull request targeting `ai-work`. Link the issue using `Closes #<issue-number>` when the PR is intended to complete it.
7. The PR must explain why, what changed, how it was tested, known limitations, screenshots/video for UI changes, and any migration or deployment impact.
8. Review the diff, resolve comments, and ensure required checks pass. Do not merge a PR with failing or skipped required checks unless an explicit, documented exception is approved.
9. Merge the approved PR into `ai-work`; delete the short-lived branch after merge.

A task may require multiple commits. The rule is one task branch and one reviewable PR per independently deliverable task—not necessarily exactly one commit per task.

## 3. Integration and production release

- Integrate completed task PRs into `ai-work`.
- Verify the integrated application on a Vercel Preview Deployment and run the release test suite.
- When a coherent release is ready, open a separate release PR from `ai-work` into `main`.
- The repository owner must explicitly approve the release PR before it is merged.
- Vercel production deployment should occur only from the approved `main` branch. Do not manually deploy an unapproved feature branch to production.
- Keep Vercel Preview Deployments enabled for task and integration PRs where the Vercel Git integration supports them.

## 4. Definition of Done

A task is Done only when all applicable conditions are met:

- Acceptance criteria in the issue are satisfied.
- Implementation follows the agreed architecture and coding standards.
- Relevant automated tests are added or updated.
- Lint, type checks, and production build pass.
- No known critical regression is introduced.
- Documentation, configuration and migration notes are updated where needed.
- PR review comments are resolved.
- Vercel Preview Deployment is checked for user-facing changes.
- The PR is merged into `ai-work` and the issue is closed.

For work that cannot yet be executed in a local/CI environment, mark verification as BLOCKED or NOT RUN. Never report it as passing.

## 5. CI quality gates

Set up GitHub Actions to run on pull requests and pushes to `ai-work` and `main`. Start with:

- dependency installation using the lockfile (`npm ci`);
- lint;
- TypeScript validation;
- production build;
- automated tests as the test suite is introduced.

Use the repository's actual package scripts and supported Node.js version. Do not invent a passing test result. Configure branch rules so required checks must pass before merging.

## 6. Pull request template

Every PR should include:

- **Linked issue**
- **Problem / motivation**
- **Scope of changes**
- **Implementation notes**
- **How to test**
- **Test results** (include command and outcome)
- **Screenshots / recording** (for UI or visual changes)
- **Risks / limitations**
- **Documentation / migration impact**
- **Checklist**: acceptance criteria met; tests updated; lint/type/build checked; docs updated; no secrets or generated artifacts committed.

## 7. Task and commit sizing

Prefer small PRs that reviewers can understand without reconstructing a large feature. Avoid mixing dependency upgrades, refactors, feature work and formatting in one PR. Keep commits descriptive and logically grouped; do not create meaningless commits merely to satisfy a commit count. Squash merge is acceptable when the PR's individual commits are only implementation steps; retain separate commits when they communicate useful reviewable history.

## 8. Production safety

- Never commit secrets, API keys, private environment files, or production data.
- Never change production Vercel settings or environment variables as part of an unrelated task.
- Database migrations and destructive data changes require explicit review and a rollback plan.
- Do not merge to `main`, trigger a production deployment, or change production configuration without the repository owner's approval.
- Record architectural decisions as ADRs when a decision has lasting impact.
