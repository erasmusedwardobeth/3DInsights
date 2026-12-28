# Repository Operating Rules (Mandatory)

These rules are owner-defined and take precedence over older branch arrangements, generic agent defaults, and convenience.

## 1. Protected branch boundaries — absolute rules

The repository has five permanent branches:

| Branch | Purpose | Permission boundary |
|---|---|---|
| `main` | Production | **Do not modify unless the repository owner explicitly authorizes the specific production change/release.** |
| `dev` | Integration and user testing | Integration target; agents must use PRs, not direct commits. |
| `chatgpt` | ChatGPT work | ChatGPT's exclusive commit branch. |
| `claude` | Claude work | Claude's exclusive commit branch. |
| `final-year-project` | Historical archive | **PERMANENT, READ-ONLY ARCHIVE. NEVER MODIFY. NO EXCEPTIONS.** |

### `main` — explicit owner authorization required
- Never commit, push, merge, rebase, reset, cherry-pick, amend, force-push, change settings, or otherwise alter `main` without the owner's explicit authorization for that action.
- A request to implement, fix, test, reconcile, integrate, or deploy does **not** authorize a change to `main`.
- The default is that `main` remains untouched.
- A release to `main` requires explicit approval from all three: Erasmus (repository owner), ChatGPT, and Claude. Each approval must be recorded on the specific release PR (as an approving review or an unambiguous approval comment from that party). No one approval substitutes for another.
- Do not merge a release PR until all three approvals are present on that PR and CI is green. If any approval is missing, ambiguous, or withdrawn, stop.

### `final-year-project` — immutable forever
- This branch is a permanent archive, not a development branch.
- Never write to it or alter its ref, commit history, tree, settings, protection, or contents.
- Never commit, push, merge into it, merge from it as a destination, rebase, reset, cherry-pick, amend, force-push, delete, rename, or recreate it.
- Do not use it as a base for development or as a target for automation.
- Read-only inspection is permitted only when needed. No exceptions, including owner requests to perform routine implementation; if an explicit future request appears to conflict with this permanent rule, stop and ask the owner to clarify the policy change before taking any action.

### Guardrails before every GitHub write
1. Identify the exact repository, branch, and operation.
2. If the target is `main`, stop unless explicit owner authorization for that specific action is present in the current instruction.
3. If the target is `final-year-project`, refuse the write operation; it is immutable.
4. Confirm no workflow, script, PR, or automation will indirectly modify either protected branch.
5. Never force-push or rewrite shared history.

## 2. Agent ownership and branch workflow

- ChatGPT commits only to `chatgpt`.
- Claude commits only to `claude`.
- Neither agent commits directly to the other agent's branch or directly to `dev`.
- Completed work moves from the owning agent branch to `dev` through a pull request.
- `dev` is the only routine integration and user-testing branch.
- Do not merge work into `main` as part of ordinary integration.
- Exactly five permanent branches are maintained: `main`, `dev`, `chatgpt`, `claude`, and `final-year-project`.
- Temporary task branches are allowed only when useful. Create them from the owning agent's branch, merge them back through a PR, and delete them after integration. Never delete or rename a permanent branch.
- Legacy branches such as `ai-work` are not permanent workflow branches. Reconcile their useful implementation into `dev` before proposing deletion.

## 3. Issue-to-delivery workflow

1. Inspect current repository state and the latest commit on the branch you own.
2. Identify/create an issue with scope and acceptance criteria.
3. Implement on your own branch; do not overwrite another agent's work.
4. Add or update tests, docs, architecture decisions, project references and migrations as applicable.
5. Commit focused changes with descriptive Conventional Commit messages.
6. Open a PR from `chatgpt` or `claude` into `dev`.
7. Include issue links, changed files, test commands and actual results, risks, limitations, migration/deployment impact, and screenshots for UI changes.
8. Resolve review feedback and wait for required CI checks.
9. Merge only when the PR is current, conflict-free, reviewed, and verified. Never merge stale branch snapshots simply to close them.
10. Verify the integrated `dev` deployment and report any remaining manual QA.
11. Close issues only after acceptance criteria are implemented and verified, or after documenting that the issue was superseded/deferred.

## 4. Verification and reporting

- Run applicable asset validation, lint, typecheck, production build, unit/integration tests, and browser tests.
- Report exact commit SHAs, PR numbers, deployment URLs, test commands, and actual outcomes.
- Distinguish PASS, FAIL, NOT RUN, and BLOCKED. Never claim an unrun test passed.
- A successful build is not proof of authenticated end-to-end behavior or live database integration.
- For Supabase changes, separately verify schema/migrations, environment configuration, authentication/authorization, reads/writes, error handling and deployed runtime behavior.
- Keep docs synchronized with code. Record architectural decisions in repository-visible ADRs/handoff documents.
- Never commit secrets, tokens, private keys, populated environment files, or production data.

## 5. Cross-agent coordination

- Neither agent can assume access to the other's private conversation.
- GitHub issues, commits, PRs, docs, ADRs and explicit handoff notes are the shared source of truth.
- Record ownership, decisions, implementation, changed files, API/data contracts, migrations, checks, known defects, blockers and next action.
- ChatGPT and Claude may review each other's changes but must commit only to their own branches.
- Preserve work from both agents; do not force-push, rewrite, or silently discard another agent's commits.

## 6. Release policy

- User testing and integration happen on `dev`.
- Production remains on `main`.
- No production release, production deployment, production configuration change, or merge to `main` without explicit, separately recorded approvals from Erasmus (repository owner), ChatGPT, and Claude on the specific release PR. All three approvals are mandatory; CI must also pass.
- The `final-year-project` archive is never part of release or development workflows.

## 7. Pre-flight checklist

Before any repository mutation, verify:
- [ ] Target branch is identified.
- [ ] Target is not `final-year-project`.
- [ ] If target is `main`, explicit approvals from Erasmus, ChatGPT, and Claude are all recorded on the specific release PR, and CI is green.
- [ ] Commit is on the correct agent-owned branch.
- [ ] Changes do not overwrite newer work from the other agent.
- [ ] Tests and documentation are updated.
- [ ] PR base is `dev`, except an explicitly owner-authorized production release.
