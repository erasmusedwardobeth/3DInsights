# 3DInsights Test and Release Plan

**Status:** Current automated pipeline and release gates.  
**Date:** 2026-12-28

## 1. Continuous integration

GitHub Actions workflow: `.github/workflows/ci.yml`.

Triggers:
- Pull requests targeting `dev` or `main`.
- Pushes to `dev`, `chatgpt`, `claude` or `main`.

Required job: `Lint, typecheck and build`.

Pipeline:
1. Checkout source.
2. Set up Node.js 24 and npm cache.
3. Run `npm ci`.
4. Run `npm run assets:validate`.
5. Run `npm run lint`.
6. Run `npx tsc --noEmit`.
7. Run `npm run build`.
8. Install Chromium using Playwright.
9. Run `npm run test:e2e`.

The CI job is not considered passed until every step succeeds. Record failures and fix them; do not weaken tests or mark skipped tests as passed merely to obtain a green check.

## 2. Browser test coverage

The current Playwright suite covers:
- Landing page primary navigation, live model demonstration and responsive menu.
- Course-builder route, block creation/editing, ordering, preview and local draft restoration.
- Tiptap rich-text formatting persistence across reload.
- Three.js local GLTF loading, canvas visibility, camera input and viewport resizing.
- Workspace, model library and spatial platform flows where covered by the current test directory.

The suite uses headless Chromium with SwiftShader/WebGL flags. This is automated browser evidence, not a substitute for manual verification on a real WebGL-capable device.

## 3. Additional verification

Before closing a release-related issue:
- Verify the relevant route on the current `dev` Vercel deployment.
- Check browser console/page errors and network failures.
- Inspect Vercel deployment logs and recent runtime error clusters.
- Verify authentication and authorization with distinct test identities where the feature requires them.
- Verify Supabase RLS and schema application.
- Inspect mobile and desktop layouts.
- Confirm no secrets, private data or unlicensed assets are exposed.

## 4. Release checklist

- [ ] All P0 backlog items and linked acceptance criteria complete.
- [ ] PRs target the correct branch and have passing required CI.
- [ ] GitHub rulesets are enabled for `main` and `dev`.
- [ ] Main requires PR review and the required CI check; deletion/force-push protection is active.
- [ ] Dev requires PRs, the required CI check and up-to-date branch state.
- [ ] Vercel `main` is the production branch; `dev` is the preview/user-test branch.
- [ ] Dev deployment reaches READY and route/browser QA is recorded.
- [ ] Supabase schema and required environment variables are verified without exposing secret values.
- [x] For the current internal evaluation, browser-local course drafts are accepted under ADR-004; server-side persistence is required before multi-user course publishing or external access.
- [ ] Asset provenance/licence restrictions are respected.
- [ ] Production runtime logs are reviewed after the owner-approved release.
- [ ] Owner explicitly approves the PR from `dev` to `main`.

## 5. Rollback and incident handling

- Keep the previous production deployment available for rollback.
- For a failed preview, fix on the owning agent branch and re-merge through `dev`.
- For a production regression, stop further promotion, inspect runtime errors and revert/rollback through the owner-approved release process.
- Never hotfix by committing directly to `main` without the owner's explicit authorization.
