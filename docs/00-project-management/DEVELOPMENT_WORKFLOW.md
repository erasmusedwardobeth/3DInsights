# Development Workflow

## 1. Permanent branches and ownership

The repository has exactly five permanent branches:

| Branch | Purpose | Owner / policy |
|---|---|---|
| `main` | Production release | Protected; no direct commits or routine development |
| `dev` | Shared integration and user-testing branch | Completed agent work is merged here through reviewed PRs |
| `chatgpt` | ChatGPT's working branch | ChatGPT commits only here |
| `claude` | Claude's working branch | Claude commits only here |
| `final-year-project` | Preserved historical project snapshot | Immutable; never develop, merge, or rebase here |

ChatGPT and Claude must not commit to each other's branches. Neither agent may commit directly to `dev` or `main`.

Temporary task branches are allowed when a change genuinely needs isolation. Create them from the owning agent's latest branch, merge them back into that owning branch through a PR, and delete them immediately after the merge. Do not leave merged task branches behind. Do not create permanent branches beyond the five listed above.

## 2. Issue → implementation → review

1. Create or identify a GitHub issue with scope, acceptance criteria, verification steps, dependencies and risks.
2. Implement on the responsible agent's own permanent branch (`chatgpt` or `claude`). Use a temporary branch only when necessary.
3. Use focused commits and Conventional Commit messages.
4. Update affected documentation, tests, configuration and project references in the same change.
5. Open a PR from the owning branch into `dev`. Include the issue link, problem, implementation, test commands/results, limitations and deployment impact.
6. Resolve review comments and require the CI check to pass. Do not merge stale snapshots or conflict-heavy branches just to close a PR.
7. Merge completed work into `dev`; delete any temporary branch after its merge.
8. The user validates the integrated `dev` deployment. Defects return to the responsible agent's branch and follow the same PR process.

An issue is closed only after its acceptance criteria are implemented and verified. If work is superseded or intentionally deferred, record that decision and close it with the appropriate reason rather than claiming implementation.

## 3. Integration and production release

- `dev` is the integration branch and the user-testing target.
- ChatGPT and Claude work independently on `chatgpt` and `claude`, then submit PRs into `dev`.
- Release candidates are prepared from `dev`.
- Production changes require a separate PR from `dev` into `main`.
- The repository owner must explicitly approve and authorize the production merge.
- Never merge directly into `main`, force-push protected branches, or deploy an unapproved release.

## 4. Definition of Done

A work item is complete only when applicable acceptance criteria are satisfied, implementation and documentation are synchronized, relevant tests exist, and lint/typecheck/build plus relevant browser tests pass. Record exact commands and outcomes. Mark checks NOT RUN or BLOCKED when evidence is unavailable; never report them as passing.

For user-facing changes, verify the `dev` Vercel deployment. Close the linked issue only after the merged implementation has been verified or the issue has been explicitly classified as superseded/not planned.

## 5. CI quality gates

GitHub Actions runs for:
- Pull requests targeting `dev` or `main`.
- Pushes to `dev`, `chatgpt`, `claude` or `main`.

The required job is named `Lint, typecheck and build` and runs locked dependency installation, asset-manifest validation, ESLint, TypeScript validation, production build and Playwright browser tests.

`final-year-project` is deliberately excluded from routine CI and development automation.

## 6. Pull request requirements

Every PR must include:
- Linked issue and acceptance criteria.
- Problem / motivation and scope.
- Implementation notes and affected files.
- How to test, with exact commands and actual outcomes.
- Screenshots or recordings for UI changes.
- Risks, limitations, migration and deployment impact.
- Documentation and test updates.
- Confirmation that no secrets or generated artifacts were committed.

## 7. Safety and change control

- Never commit credentials, access tokens, private keys, environment files or production data.
- Database migrations and destructive data changes require a reviewable migration and rollback plan.
- Do not change production settings, merge to `main`, or trigger a production release without owner authorization.
- Record lasting architecture decisions as ADRs.
- Repository documentation and handoff notes are the shared source of truth across ChatGPT and Claude; neither agent can assume access to the other's private conversation.
