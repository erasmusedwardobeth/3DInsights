# Next.js 16 Upgrade Notes

## Target versions

- Next.js: 16.5.3 (stable Active LTS)
- Node.js: 24.x
- React / React DOM: 18.3.1 (supported by Next.js 16, but deprecated in this release line)
- TypeScript: 5.x
- ESLint: 9.39.5
- eslint-config-next: 16.5.3
- Three.js: 0.167.1 (unchanged)

React 18 is intentionally retained for this migration because `react-quill@2.0.0` currently declares peer compatibility only through React 18. Next.js 16 emits a React 18 deprecation warning; a separate issue tracks the React 19 dependency migration before Next.js 17.

## Migration changes

- Replaced the removed `next lint` command with `eslint .`.
- Migrated the legacy ESLint config to `eslint.config.mjs`.
- Updated Next.js image configuration from `images.domains` to `images.remotePatterns`.
- Removed the duplicate, unused `next.config.mjs`; the build was loading `next.config.js`.
- Removed synchronous state updates from effects where course data is already available from a local JSON import.
- Reworked course search debouncing to use a timeout ref with cleanup.
- Accepted the TypeScript configuration adjustments made by Next.js 16 during the first build.

## Verification

Run from a clean checkout using Node.js 24:

```bash
npm ci
npm run lint
npx tsc --noEmit
npm run build
npm run start
```

The migration was verified in an isolated Vercel Sandbox:

- Clean install: passed.
- Lockfile was regenerated on the upgrade branch using Node.js 24 / npm 11.21.3 after the GitHub API transfer was truncated; the subsequent CI run will verify the committed lockfile with `npm ci`.
- Lint: passed with three pre-existing warnings and no errors.
- TypeScript: passed.
- Production build: passed using Turbopack.
- HTTP smoke tests: ten existing routes returned 200.

The GitHub Actions pull-request check must also pass before merging this task into `ai-work`.

## Known follow-up

- Migrate React 18 to React 19 after replacing/upgrading dependencies with incompatible peer ranges. Tracked in issue #10.
- Resolve existing lint warnings in the course card, course search/viewer lifecycle and dashboard profile.
- Verify the PR with a Vercel Preview Deployment after repairing the project Git connection (issue #8).

## Rollback

This PR does not change `main` or production.

If the upgrade causes a regression before release, close/revert this PR on `ai-work` and restore the previous dependency manifest and lockfile from the parent commit. Do not revert or redeploy production as part of this task. Any later production rollback must use the approved release PR and Vercel's deployment rollback controls.
