# 3DInsights Repository Baseline Audit

**Audit date:** 2026-12-23  
**Repository:** https://github.com/erasmusedwardobeth/3DInsights  
**Audited baseline:** `main` at `fa1f396383079a664bb1d1b5a5b49b7851edb1cc`  
**Preservation branch:** `final-year-project`  
**Development branch:** `ai-work`  
**Audit type:** Remote source inspection through GitHub. No local dependency installation, build, lint, browser execution, or runtime test has been performed. Findings below distinguish source inspection from unverified runtime behaviour.

## 1. Executive summary

The repository is an early Next.js 14 App Router LMS prototype with a browser-based 3D model viewing feature. Its strongest reusable foundation is the existing course/LMS structure, model catalogue and local model assets. It is not yet a general-purpose AI knowledge, authoring, XR or scientific simulation platform.

The current application appears primarily frontend-driven. Course data is held in source files/JSON; an IndexedDB helper caches model blobs. The audited files do not establish a production backend, authentication service, persistent multi-user database, AI orchestration layer, scientific simulation service, assembly constraint system or XR runtime.

**Recommendation:** preserve the existing implementation, document it as the historical final-year-project baseline, and evolve the product incrementally on `ai-work`. Do not perform a wholesale rewrite or dependency migration before a reproducible local build and a wider source audit.

## 2. Repository and branch baseline

| Item | Observed state |
|---|---|
| Default branch | `main` |
| Baseline commit | `fa1f396383079a664bb1d1b5a5b49b7851edb1cc` |
| `final-year-project` | Created at the audited `main` commit |
| `ai-work` | Created at the same audited commit |
| `dev` | Existing divergent branch; retained unchanged |
| Visibility | Public |
| Repository description | Final year project LMS with 3D model interaction learning |

The branch list at audit time showed all four branches as unprotected. GitHub branch protection/rulesets have not been configured.

### Existing `dev` branch

The comparison of `main` against `dev` reported a diverged history: `dev` is 1 commit ahead and 15 commits behind `main`. The inspected `dev` tree lacks `app/models`, `lib/idb.ts`, the 3D viewer path and the `public/models` and `public/videos` directories present on `main`. Its package manifest also omits dependencies present on `main`, including the React Three integration packages and related packages.

This is not enough to declare every `dev`-only commit worthless. The branch should remain untouched until its unique commit and file history have been reviewed. Do not merge it into either preserved baseline or working branch without a specific recovery decision.

## 3. Technology inventory

> The inventory below records the preserved `main` baseline. The active `ai-work` integration branch has since advanced; see the current integration status later in this document.

### Application framework
- Next.js 14.2.5
- React 18
- TypeScript 5
- Next.js App Router under `app/`
- Tailwind CSS 3.4
- ESLint 8 / eslint-config-next 14.2.5

### 3D and interaction dependencies in `main`
- Three.js `^0.167.1`
- @types/three `^0.167.2`
- @react-three/fiber `^8.17.5`
- @react-three/drei `^9.111.1`
- OrbitControls, GLTFLoader, OBJLoader and FBXLoader imported from Three.js examples in the viewer.

**Important:** the inspected viewer uses direct Three.js APIs. The presence of React Three Fiber and Drei in package.json does not mean they are currently used by this viewer. Do not migrate rendering architecture until there is a measured reason.

### Other dependencies observed
React Hook Form, Zod, Radix UI label, react-beautiful-dnd, react-intersection-observer, react-quill, lucide-react and utility packages.

## 4. Application structure observed

Top-level areas include:
- `app/(AuthLayout)/login` and `register`
- `app/about`
- `app/courses` and dynamic course pages under `app/courses/[id]`
- `app/dashboard` with courses, achievements, profile and settings sections
- `app/models`
- `app/data` for course and filter data
- `app/components` for landing-page and navigation components
- `components/ui`
- `lib` with utility and IndexedDB helper files
- `public/models` and `public/videos`

Some course component files are zero bytes in the inspected tree (including CourseAbout, CourseAssesment, CourseDiscussion and CourseResources). Their intended functionality must be checked against imports and routes before classifying them as working features.

## 5. Existing feature inventory

| Capability | Source evidence | Preliminary status |
|---|---|---|
| Landing page | Hero, categories, featured content, testimonials and marketing components | Present; runtime not tested |
| About page | `app/about/page.tsx` | Present; runtime not tested |
| Course catalogue | Course page, filters, search, cards and local course data | Present; data-driven prototype |
| Course detail | Dynamic `[id]` route, JSON course data and subroutes | Present; runtime not tested |
| Dashboard | Dashboard layout, sidebar and profile/settings/courses areas | Present; persistence/auth not established |
| Login/register UI | Auth layout and route folders | UI routes exist; real authentication not established |
| 3D model catalogue | `app/models/page.tsx` with named model entries | Present |
| 3D model rendering | `ThreeDModelViewer.tsx` | Present, technical limitations below |
| Model cache | `lib/idb.ts` and `ModelComponents.tsx` | Partial prototype; error/lifecycle handling needs work |
| Video learning content | Four local LMS video files and content components | Assets/components present |
| AI assistant / generation | No implementation identified in inspected files | Not evidenced |
| Knowledge ingestion/compiler | No implementation identified | Not evidenced |
| Assembly/exploded view | No implementation identified | Not evidenced |
| Scientific simulation | No solver/physics domain implementation identified | Not evidenced |
| AR/VR/XR | No XR runtime or device integration identified | Not evidenced |
| Multi-user backend/database | No backend/database service identified in inspected project structure | Not established |

This is a source-level inventory, not a claim that every route is operational.

## 6. 3D viewer technical assessment

File: `app/courses/components/content/ThreeDModelViewer.tsx`

### Current behaviour observed
- Creates a Three.js scene, perspective camera and WebGL renderer.
- Adds ambient and directional lighting.
- Uses OrbitControls with damping, zoom and pan.
- Selects GLTF/GLB, OBJ or FBX loader based on the URL suffix.
- Adds the loaded scene/group to the Three.js scene.
- Renders using a requestAnimationFrame loop.
- Offers background colour controls.
- Displays a basic loading overlay.

### Risks and defects visible in source
1. **Animation lifecycle:** requestAnimationFrame handle is not stored or cancelled. The render loop is started after model load and can outlive the React effect cleanup.
2. **Resource disposal:** renderer, controls, geometries, materials and textures are not explicitly disposed during cleanup.
3. **Scene recreation:** background colour is an effect dependency, so changing it tears down and recreates the entire viewer and reloads the model.
4. **Camera framing:** camera position is hard-coded to z=5; models with different sizes/orientations can be off-screen or poorly framed.
5. **Resize handling:** uses a global window resize listener rather than observing the actual container size.
6. **URL extension parsing:** splitting on the last dot can misidentify extensions when URLs contain query strings or fragments.
7. **Unsupported file handling:** the default loader branch returns from the effect without presenting a clear user-facing error state.
8. **Loading feedback:** loader progress callback is not implemented.
9. **Model normalization:** no bounding-box-based centering, fit-to-view, scale metadata or coordinate-system handling is visible.
10. **External dependencies:** GLTF external buffers/textures and relative asset paths require robust URL handling.
11. **Async teardown:** the loader callback does not visibly guard against the component unmounting before load completion.
12. **Error recovery:** errors are logged to console; a retryable error UI is not visible.
13. **Lighting/material fidelity:** only basic lights are created; no environment map, tone mapping or colour-space policy is visible.
14. **Accessibility/input:** no explicit keyboard or accessible alternative controls are visible.

### IndexedDB cache concerns
- Cache keys are raw model URLs; cache invalidation/versioning and storage quota management are not evident.
- Fetch status is not checked before converting a response to Blob.
- The caller does not visibly catch failures from IndexedDB or network fetch.
- Object URLs created with URL.createObjectURL are not visibly revoked.
- The cache helper assumes browser globals and must only be called client-side.
- A single object store is created at DB version 1; no migration/versioning strategy is present.

### Refactor direction
Keep Three.js as the current rendering foundation. First isolate lifecycle, loading, camera framing, resizing, disposal, error handling and model metadata. Add assembly and scientific visualization features as separate capabilities on top of a stable scene/geometry layer. Avoid mixing physics calculations into rendering components.

## 7. Asset inventory and provenance

The `public/models` directory contains multiple model folders and GLB files, including DNA, atom, car, digestive-system, engine and molecule-related assets. Several GLB files are multiple megabytes; for example, `m2.glb` is approximately 11.4 MB. The repository also contains four MP4 learning videos.

**Outstanding work:** inspect every asset's source, creator, licence, attribution requirements, redistribution permissions, format, dependencies, physical scale and quality. Do not assume assets are cleared for commercial redistribution. Keep assets in place until an inventory and migration plan are approved.

## 8. Configuration and build concerns

- Both `next.config.js` and `next.config.mjs` exist. The former configures image domains; the latter exports an empty Next config. Determine which config Next.js resolves and consolidate only after a local build reproduces the behaviour.
- `package.json` defines `dev`, `build`, `start` and `lint` scripts. The lint script uses `next lint`; verify compatibility with the actual installed Next version.
- TypeScript configuration includes strict mode and path alias `@/*`.
- A package lockfile exists.
- No GitHub Actions workflow was confirmed in the inspected workflow listing attempt. CI status is therefore **unverified**, not assumed absent.
- No production environment variables, deployment settings or Vercel project configuration were inspected in this audit.

## 9. Architecture gap analysis

The target product requires capabilities beyond the current prototype:

| Target capability | Required architectural addition |
|---|---|
| User accounts and workspaces | Authentication, authorization, persistent relational database |
| AI assistant and generation | Provider abstraction, orchestration, tool permissions, job tracking |
| Knowledge-to-learning pipeline | Ingestion, extraction, source provenance, indexing and curriculum assembly |
| Shared asset ecosystem | Asset registry, metadata, licensing, search, versioning and caching |
| Engineering geometry | Units, precision policy, geometry metadata, import/export and validation |
| Assembly manipulation | Component hierarchy, coordinate frames, constraints, snapping and collision checks |
| Scientific visualization | Reusable field/vector/particle/graph/time-series visualization primitives |
| Physics and simulation | Domain-specific solvers, execution workers, validation and result storage |
| AR/VR/XR | Device-independent scene representation and XR presentation/input adapters |
| Professional operations | CI, tests, logging, observability, security, release controls |

## 10. Quality, security and operational findings

Not yet verified:
- Successful clean install and production build.
- TypeScript and lint pass status.
- Unit, integration, end-to-end and visual regression tests.
- Authentication enforcement and server-side authorization.
- Data privacy and user isolation.
- API-key/secret handling.
- Upload validation, file scanning and model parser isolation.
- Dependency vulnerability status.
- Model asset licence compliance.
- Deployment configuration and production runtime behaviour.
- Performance across low-end mobile devices and large models.

These are audit gaps, not proven defects.

## 11. Prioritized next actions

### P0 — Baseline integrity
1. Preserve `final-year-project` and leave `main` unchanged.
2. Keep `dev` untouched pending unique-commit review.
3. Configure branch protection/rulesets for `main` and the historical branch where supported.
4. Obtain a local clean install/build/test baseline from the repository owner or a connected development environment.
5. Complete the source audit of all route folders, imports, zero-byte files and deployment configuration.

### P1 — Requirements and architecture
6. Approve product scope and PRS.
7. Define measurable SRS requirements for geometry fidelity, physical units, scientific visualization, assembly behaviour and XR.
8. Produce SAD, data model, module contracts, threat model and ADRs.
9. Convert requirements into epics and acceptance-testable GitHub issues.

### P2 — First engineering increment
10. Refactor viewer lifecycle and model loading without changing the overall product experience.
11. Establish a test harness and CI pipeline.
12. Add model metadata and asset provenance.
13. Build the reusable spatial scene/interaction foundation before advanced simulation.

## 12. Audit limitations and confidence

This audit used GitHub-hosted source and directory metadata. It did not execute the application, install packages, inspect every source file, inspect Vercel settings, inspect every asset's embedded metadata, or verify licences. The feature status and defect observations are preliminary until confirmed by local execution and full repository review.

**Overall assessment:** the current repository is a useful preserved LMS/3D prototype. It is a starting foundation, not yet the architecture or implementation of the broader 3DInsights product vision.


---

## Verification update — 23 December 2026

### Environment
- Execution environment: isolated Vercel Sandbox.
- Runtime: Node.js 24.x; npm 11.x.
- Baseline source commit: `fa1f396383079a664bb1d1b5a5b49b7851edb1cc`.
- Integration branch after the Next.js upgrade: `ai-work`.

### Reproducible checks

| Check | Original baseline (`main`) | Updated integration (`ai-work`) |
|---|---|---|
| `npm ci --no-audit --no-fund` | PASS | PASS |
| `npm run lint` | PASS with existing warnings | PASS, 3 warnings / 0 errors |
| `npx tsc --noEmit` | PASS | PASS |
| `npm run build` | PASS | PASS on Next.js 16.5.3 / Turbopack |
| Route smoke test | Not separately recorded | PASS, 10 routes returned HTTP 200 |

The upgraded branch also passed GitHub Actions run #12 (PR checks) and run #13 (push to `ai-work`). The Vercel preview deployment for commit `1526113cb2b27029a05b39a91e7f90f20a567a76` reached READY.

### Vercel verification
- Project: `3dinsights`.
- Framework: Next.js.
- Configured Node runtime: `24.x`.
- Verified domain: `3dinsights.vercel.app`.
- SSO protection: enabled for deployment URLs and previews.
- Latest recorded production deployment: READY, target `production`, branch `main`, source commit `fa1f396383079a664bb1d1b5a5b49b7851edb1cc` (20 September 2024).
- A preview was manually created from the canonical GitHub repository ID because Vercel's saved Git source still names the previous owner `cyber330d/3DInsights`. Automatic PR preview discovery remains tracked in issue #8.
- No production deployment or promotion was performed.

### GitHub workflow verification
- GitHub Actions workflow: `.github/workflows/ci.yml`.
- Required validation job: `Lint, typecheck and build`.
- Pull requests to `ai-work` and `main`, and pushes to those branches, run the pipeline.
- Repository rulesets API returned an empty list.
- Branch-protection API requests returned 403 `Resource not accessible by integration`; required branch rules remain unconfigured and are tracked in issue #13.

### Remaining audit work
The following are still not complete and must not be treated as verified:
- Full route/component inspection and import tracing for zero-byte or placeholder files.
- Asset-by-asset source, licence, attribution, dependencies, scale and format audit.
- Review of the unique commit on legacy branch `dev`.
- Inspection of environment-variable names in Vercel (secret values must never be exposed).
- Reconnection of Vercel's automatic Git integration.
- Enabling required branch protections/rulesets.

The original `main` and `final-year-project` references remain at `fa1f396383079a664bb1d1b5a5b49b7851edb1cc`; the Next.js upgrade is integrated into `ai-work` only.


---

## Legacy branch and asset provenance review — 23 December 2026

### Legacy `dev` branch
- `dev` is 15 commits behind `main` and appears one commit ahead.
- Its current head is merge commit `50d3245a6d68f8b9057d1bb59e63ea9679b8f0e2`, titled `Merge pull request #1 from cyber330d/main — 1/4 done`.
- The only unique pre-merge commit is `26883ee36a80fb69f08e778ee2b6045a138ed8ee`, titled `Added Untitled Diagram.drawio`.
- The diagram is a generic lamp troubleshooting flowchart (lamp plugged in / bulb burned out), unrelated to 3DInsights.
- **Decision:** do not cherry-pick or merge anything from `dev`; retain the branch unchanged. The unique commit has no relevant product code to recover.

### Zero-byte files
The source scan found these zero-byte files:
- `app/courses/components/CourseAbout.tsx`
- `app/courses/components/CourseAssesment.tsx`
- `app/courses/components/CourseDiscussion.tsx`
- `app/courses/components/CourseResources.tsx`
- `public/models/page.tsx`

The four course components had no references in the scanned `app`, `components` or `lib` source. The public-folder `page.tsx` is not a Next.js route. No file was deleted; disposition is tracked in issue #19.

### 3D model inventory and licence findings
- `public/models`: 95 files, approximately 157 MB.
- 12 model directories contain `license.txt` provenance records.
- Seven root-level GLB files contain Sketchfab source, author and licence metadata in glTF `asset.extras`.
- The identified licences are CC-BY-4.0 (attribution required; commercial use permitted), CC-BY-NC-4.0 (non-commercial only), and CC-BY-NC-SA-4.0 (non-commercial only; share-alike).
- Three unique non-commercial models were identified:
  - **V8 Engine** — `enginev8`, CC-BY-NC-4.0.
  - **Maquette fleur de vignes** — `m1` and alternate `m2.glb`, CC-BY-NC-SA-4.0.
  - **Modèle cœur** — `molecule2` and alternate `molecule4.glb`, CC-BY-NC-SA-4.0.
- Other identified assets use CC-BY-4.0 and require author/source attribution.
- Several top-level GLBs are alternate representations of models already present in directories (DNA, digestive system, B-DNA, cortisol molecule, Maquette fleur de vignes and Modèle cœur). They should be deduplicated only after application references and rendering equivalence are checked.
- `public/models/sm.txt` is a directory listing, not a licence record.

### Video inventory
- `public/videos` contains four MP4 files: `lmsv1.mp4`, `lmsv2.mp4`, `lmsv3.mp4`, `lmsv4.mp4`.
- Combined size is approximately 1 MB.
- No source, author or licence records were found in the repository for these videos. Their provenance remains unverified.

### Asset audit limitations and restrictions
This is a provenance/licence scan, not a complete geometry audit. Physical dimensions, units, coordinate frames, mesh integrity, embedded dependencies, visual quality and exact duplicate hashes have not yet been validated.

Do not include the three identified NC models in commercial distribution or paid catalogue features unless separate permission is obtained. Preserve CC-BY attribution. Complete the asset and video audit under issue #18 before commercial release.


### Vercel environment variable inventory
The Vercel environment inventory endpoint returned zero configured variables and zero hidden production variables for the `3dinsights` project. No environment variable values were retrieved or exposed. If variables are added later, record only their names and target environments in the audit; never include secret values.


---

## Current integration update — 23 December 2026

This section supersedes earlier status statements above where the initial audit was later completed. Earlier sections remain as a historical record of what was known at the time.

### Repository and CI state
- Active integration branch: `ai-work`.
- Current integration HEAD: `e4650009e152756f69d7829fd7ff27507512d1b7`.
- Latest post-merge GitHub Actions run: **#71 — success**.
- CI runs `npm ci`, asset-manifest validation, zero-warning ESLint, TypeScript validation and production build.
- Active stack on `ai-work`: Next.js 16.5.3, React/React DOM 19.3.1, ESLint 9.39.5, TypeScript 5 and Tailwind CSS 3.4. ESLint 9.39.5 is retained temporarily because the current Next.js lint plugins do not yet declare ESLint 10 peer support; issue #16 remains open.
- `npm audit --audit-level=low` reports zero vulnerabilities. One deprecated transitive package remains through `quill-delta`; tracked in issue #41.

### Completed implementation increments on `ai-work`
- PR #23: removed the five unused zero-byte files after reference tracing.
- PR #24: added `docs/03-assets/ASSET_LICENSE_REGISTRY.md`.
- PR #27: added `public/models/asset-manifest.json`, `scripts/validate-asset-manifest.mjs`, `assets:validate` and `assets:validate:commercial`; normal manifest validation is part of CI.
- PR #28: fixed the Three.js viewer lifecycle, renderer/resource disposal, resize observation, URL extension parsing, loading progress and visible error handling.
- PR #31: recorded computed glTF scene bounds for the 13 distinct model sources and added bounds validation to CI.
- PR #32: added bounding-sphere camera framing, camera clipping/zoom limits, resize refitting and preservation of the user's view direction, zoom and pan.
- PR #34: removed remaining lint warnings and enforced zero-warning lint.
- PR #35: pinned current GitHub Actions and enabled weekly Dependabot updates.
- PR #36: replaced deprecated drag-and-drop/editor packages, upgraded Zod, removed unused R3F/Drei and cleared npm audit findings.
- PR #37: migrated React to 19 and fixed the course-builder Quill SSR and shared drag-context issues.
- PR #38: refreshed responsive navigation, dashboard shell, homepage and model explorer.
- PR #39 initially upgraded ESLint to 10.17.0, but a follow-up compatibility check found that its Next.js plugins still declare peer support only through ESLint 9. Follow-up PR #43 restores the peer-compatible ESLint 9 line; issue #16 remains open.
- Completed issues: #8, #10, #17, #19, #21, #26 and #29.

### Asset provenance and geometry
- 13 distinct model sources are represented in the machine-readable manifest, across 19 GLB/glTF model entry-point files.
- Licence counts: 10 CC-BY-4.0, one CC-BY-NC-4.0 and two CC-BY-NC-SA-4.0.
- NC and NC-SA assets remain explicitly blocked from commercial distribution unless separate written permission is obtained.
- Seven root-level GLBs were parsed from their embedded glTF metadata. Six map to existing folder-level sources; `molecule5.glb` is an additional root-only CC-BY-4.0 source.
- World-space geometry bounds were computed from POSITION accessor min/max values after applying active-scene node transforms. These are **glTF scene units**, not independently verified real-world dimensions or engineering measurements.
- The 4 MP4 files are 1280×1280, 1.813 seconds, H.264, with a combined size of 1,017,347 bytes. Source, author and licence remain unknown. Do not redistribute them until provenance is established.
- Remaining asset work: verify physical scale/units/coordinate frames, external dependencies, mesh integrity, exact duplicate/render equivalence and full application references. Tracked in issue #18.

### Viewer preview and deployment safety
- The viewer camera-fit preview for commit `8fa0c96ded2521e80f9f8d0148d95377f1757ced` reached Vercel READY:
  `https://3dinsights-fwdgntwr2-cyber330ds-projects.vercel.app`.
- Vercel now creates automatic previews from the canonical repository `erasmusedwardobeth/3DInsights`; issue #8 was closed after verification.
- Production deployment history remains on `main`, commit `fa1f396383079a664bb1d1b5a5b49b7851edb1cc`. No production promotion or deployment was performed.
- `main` and `final-year-project` remain preserved. `dev` remains unchanged.
- GitHub branch protection/rulesets are still not configured. The GitHub integration cannot apply them; owner action remains tracked in issue #13.

### Outstanding work
- Manual interactive QA of the Three.js viewer with GLB/GLTF, OBJ and FBX assets, resize, pan/zoom and repeated mount/unmount remains outstanding. The course-builder React 19 smoke test has been completed locally with Chromium/Playwright.
- Course-builder dropped-component insertion and persistence remain unfinished; tracked in issue #40.
- The deprecated `lodash.isequal@4.5.0` package remains transitively installed through `quill-delta@5.1.0`; tracked in issue #41. It is not currently reported as a vulnerability.
- Branch protections remain an owner action in issue #13.
- Asset rights and physical scale audit remains open in issue #18.

**Production status:** unchanged. All development changes described here are integrated on `ai-work` only.


## Dependency cleanup verification (2026-12-23)

The dependency remediation work on `chore/dependency-security-cleanup` has been verified on Node.js 24 / npm 11.21.3:

- Replaced deprecated `react-beautiful-dnd` with `@hello-pangea/dnd` in the course builder.
- Replaced `react-quill` / Quill 1 with `react-quill-new`; pinned Quill to 2.0.2 because the currently published 2.0.3 release is affected by GHSA-v3m3-f69x-jf25.
- Upgraded Zod to 4.6.7 and the React Hook Form resolver/runtime packages to compatible releases; the high-severity Zod advisory is resolved.
- Removed unused `@react-three/fiber` and `@react-three/drei` after confirming there are no application imports. The active model viewer uses direct Three.js.
- Regenerated `package-lock.json` using npm on a clean GitHub Actions runner; `npm ci` succeeds.
- `npm audit --audit-level=low` reports zero vulnerabilities.
- Asset validation, zero-warning ESLint, TypeScript validation and the production build pass.

React/React DOM 19.3.1 and React 19 typings are installed. ESLint 10 is deferred: the current eslint-config-next plugin chain declares peer ranges only through ESLint 9, so ESLint 9.39.5 is temporarily retained without peer override warnings. The course editor is browser-only to avoid Quill SSR access to `document`; the course builder uses one shared drag context. Local Chromium smoke tests passed for route rendering, editor input and drag event delivery. Dropped component insertion/persistence remains a separate feature tracked in #40.


---

## Current integration status — 28 December 2026

This section supersedes earlier branch and implementation status statements above. Historical audit entries are retained as an evidence trail.

### Branch and integration state
- Permanent branches: `main`, `dev`, `chatgpt`, `claude`, `final-year-project`.
- `main` remains the production branch; no production merge or deployment was performed in this update.
- `dev` is the shared integration and user-testing branch.
- ChatGPT and Claude use separate working branches and submit PRs into `dev`.
- Temporary task branches are deleted after merge; `final-year-project` remains immutable.
- PR #58 integrated the major spatial platform work into `dev`; PR #70 selectively integrated the Three.js lifecycle cleanup.
- Superseded reconciliation PRs #60–69 and incompatible/unneeded dependency PRs #55–57 were closed with explanations. They were not merged.

### Current code and documentation baseline
- `dev` head at the start of this update: `1dccb85a8d83f04fd925e6dfcb3796e33eaeef4c`.
- The asset manifest contains 13 model records with computed geometry bounds; the validator checks referenced files, licence fields and bound metadata.
- The course builder uses Tiptap and browser-local IndexedDB drafts. Server-side course publishing and cross-device draft sync are not implemented.
- The Supabase schema defines projects, membership, comments, invitations, course/model links, AI usage quotas and saved/recent model activity. Account-backed workflows require the schema and environment configuration to be verified in the target deployment.
- The spatial simulation is an educational spring–mass–damper solver, not a general-purpose validated simulation engine.
- The spatial assistant endpoint requires a verified user, service-role quota accounting and server-side provider configuration.
- Collaboration comments refresh by polling; realtime presence/co-editing is not implemented.

### Requirements and architecture artifacts
The current requirements and engineering baseline is documented in:
- `PRODUCT_REQUIREMENTS_SPECIFICATION.md`
- `SOFTWARE_REQUIREMENTS_SPECIFICATION.md`
- `SOFTWARE_ARCHITECTURE_DOCUMENT.md`
- `DATA_MODEL_AND_ERD.md`
- `API_AND_MODULE_CONTRACTS.md`
- `ARCHITECTURE_DECISIONS.md`
- `RISK_AND_TECHNICAL_DEBT_REGISTER.md`
- `PRIORITIZED_PRODUCT_BACKLOG.md`
- `TEST_AND_RELEASE_PLAN.md`

These documents describe the current implementation and clearly distinguish conditional or future capabilities from delivered functionality. They remain subject to owner review.

### CI, Vercel and remaining release gates
- GitHub Actions was updated in PR #72 to run on PRs targeting `dev` and `main`, and pushes to `dev`, `chatgpt`, `claude` and `main`.
- Vercel's ignored-build-step setting was changed to permit builds on `main` and `dev`, while skipping agent working branches. A successful new `dev` deployment must still be observed after the workflow PR merges.
- PR #72 exposed missing viewer load-state DOM instrumentation and insufficient rich-text persistence assertions; both were addressed in follow-up commits. The resulting CI browser suite must pass before PR #72 is merged.
- The repository's `main` ruleset currently reports `enforcement=disabled`; branch protection read-back is blocked by the GitHub integration's permissions. Issue #13 remains an owner/admin action.
- The production course-builder runtime incident remains open until the route is verified on the new `dev` deployment and after any owner-approved production release. No production changes were made.
- Course draft persistence remains browser-local. Owner acceptance or an approved server-side persistence implementation is still required.

**Current production status:** unchanged. Do not interpret documentation or CI changes on `chatgpt` as a production release.
