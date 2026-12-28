# 3DInsights — Agent Collaboration Protocol

**Repository:** `erasmusedwardobeth/3DInsights`

## Branch ownership and deployment policy

There are two independent agent working branches and two shared integration/release branches:

| Branch | Owner / purpose | Vercel preview |
|---|---|---|
| `chatgpt` | ChatGPT's exclusive working branch | Disabled |
| `claude` | Claude's exclusive working branch | Disabled |
| `dev` | Shared integration and user testing | Enabled |
| `main` | Production | Enabled |

Each agent must commit implementation work only to its own branch. Do not commit to the other agent's branch. Do not create additional working branches.

Only `main` and `dev` may produce Vercel deployments/previews. Configure the Vercel Git production branch as `main`, and restrict Preview deployments to `dev` only. Verify the actual Vercel project settings; repository branch names alone do not enforce this.

## Responsibilities

### ChatGPT — product and frontend lead
- Product vision, requirements, scope, prioritization and acceptance criteria.
- UX, information architecture, visual design and interaction design.
- Frontend architecture, implementation, responsive behavior and accessibility.
- Frontend/backend integration contracts and end-to-end validation.
- Product quality, release readiness and coordination.

### Claude — backend lead
- Backend architecture and server-side implementation.
- Database schema, migrations, data access and API/server actions.
- Authentication, authorization, validation, security and data integrity.
- Backend tests, observability, performance and operational reliability.
- Document backend contracts and communicate interface changes to ChatGPT.

Both agents may review the other's work, but must not commit to the other's branch.

## Feature/fix integration workflow

1. Work independently on the owned branch (`chatgpt` or `claude`).
2. Before implementing a cross-boundary change, agree on the API/data contract and record it in repository-visible documentation or the PR.
3. Finish a meaningful feature or fix with focused commits, tests and an updated handoff.
4. Open a pull request from the owning branch into `dev`. Do not merge incomplete work.
5. Merge completed feature/fix PRs into `dev` for integration and user testing. Coordinate dependent frontend/backend PRs so `dev` remains buildable.
6. The user tests the `dev` deployment and reports acceptance or defects. Fixes return to the responsible agent's own branch and follow the same PR process.
7. For release, the candidate on `dev` must be reviewed by ChatGPT, Claude and the user. Record each approval/findings in the release PR.
8. Merge `dev` into `main` only after all three parties approve and the user explicitly authorizes the production merge.

No agent may independently merge to `main`, deploy production, or bypass the three-party approval gate.

## Collaboration and handoff requirements

- GitHub commits, PRs, issues and documentation are the shared source of truth. Do not assume either agent can see the other's private chat.
- Inspect the latest branch head before editing. Never overwrite the other agent's work or rewrite shared history.
- Keep commits focused and descriptive; avoid force pushes.
- Document decisions, changed files, migrations, API/data contract changes, environment variable names (never values), test commands/results, risks and next actions.
- Keep project documentation synchronized with implementation.
- Never commit credentials, access tokens, private keys, production data or populated secret files.

## Existing branch divergence

At protocol setup, GitHub reported `dev` and `main` as diverged: `dev` was 1 commit ahead and 18 commits behind `main`. Reconcile this deliberately before relying on `dev` as the complete integration baseline. Do not blindly reset either branch or merge without reviewing the changes.

## Session handoff template

- **Owner / date**
- **Objective and decisions**
- **Implementation completed**
- **Files and migrations changed**
- **API/data contract changes**
- **Checks run and exact outcomes**
- **Known defects, risks or blockers**
- **Next action / owner**

This protocol supersedes any earlier shared-agent-branch arrangement.
