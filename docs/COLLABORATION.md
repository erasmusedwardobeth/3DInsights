# 3DInsights — Agent Collaboration Protocol

**Repository:** `erasmusedwardobeth/3DInsights`

## Permanent branches

The repository maintains exactly five permanent branches:

| Branch | Owner / purpose | Vercel |
|---|---|---|
| `main` | Production release | Production deployments |
| `dev` | Shared integration and user testing | Preview deployments |
| `chatgpt` | ChatGPT's exclusive working branch | Builds ignored |
| `claude` | Claude's exclusive working branch | Builds ignored |
| `final-year-project` | Preserved historical snapshot | Never deploy |

ChatGPT commits only to `chatgpt`; Claude commits only to `claude`. Neither agent commits directly to the other's branch, `dev`, or `main`.

Temporary task branches are permitted when isolation is necessary. They must be created from the owning agent's latest branch, merged back through a PR, and deleted after merge. No temporary branch should remain after its work is integrated.

Only `main` and `dev` are intended to deploy through Vercel. The Git production branch is `main`; Preview deployment builds are enabled for `dev` only.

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

Both agents may review each other's work, but must not commit to the other's branch.

## Integration workflow

1. Inspect the latest head of the branch you own before editing.
2. Work on `chatgpt` or `claude`; use a temporary task branch only when needed.
3. Agree on API/data contracts before cross-boundary changes and record them in the PR or repository documentation.
4. Add tests and update all affected project folders, references and documentation.
5. Open a PR from the owning branch into `dev`. Do not merge incomplete work.
6. Require CI to pass and resolve review comments before merging.
7. Merge completed work into `dev` for integration and user testing. Delete temporary task branches after merge.
8. The user tests the `dev` deployment and reports acceptance or defects.
9. Prepare a separate release PR from `dev` into `main`.
10. Merge to `main` only after Erasmus (repository owner), ChatGPT, and Claude have each explicitly approved the specific release PR. Each approval must be recorded on that PR as an approving review or an unambiguous approval comment from that party. All three approvals are mandatory, and CI must be green.

No agent may independently merge to `main`, deploy production, or bypass any of the three required approvals. A single approval does not represent or imply approval from either of the other two.

## Shared source of truth and handoffs

- GitHub commits, PRs, issues and repository documentation are the shared source of truth. Do not assume either agent can see the other's private chat.
- Never overwrite the other agent's work or rewrite shared history.
- Keep commits focused and descriptive; avoid force pushes.
- Document decisions, changed files, migrations, API/data contract changes, environment variable names (never values), test commands/results, risks and next actions.
- Keep project documentation synchronized with implementation.
- Never commit credentials, access tokens, private keys, production data or populated secret files.

## Handoff template

- **Owner / date**
- **Objective and decisions**
- **Implementation completed**
- **Files and migrations changed**
- **API/data contract changes**
- **Checks run and exact outcomes**
- **Known defects, risks or blockers**
- **Next action / owner**

This protocol supersedes earlier branch arrangements that used `ai-work`, `ai-work-ui-ux-redesign`, or a shared AI working branch.
