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
