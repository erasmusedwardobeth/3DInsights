# Spatial Platform Implementation Roadmap

## Implementation status

This document tracks the spatial platform work following the public landing-page redesign. The integrated platform work was merged into `dev` through PR #58; the Three.js lifecycle cleanup was selectively reconciled through PR #70. `main` remains the production branch and has not been changed by this development work. Current branch ownership and release policy are defined in `DEVELOPMENT_WORKFLOW.md` and `COLLABORATION.md`.

### 1. Spatial inspection workspace

Implemented:
- A dedicated inspection viewer for the model library, leaving the course lesson viewer untouched.
- GLB, GLTF, OBJ and FBX loading through the existing Three.js ecosystem.
- Camera framing/reset that accounts for viewport aspect ratio, orbit, pan, zoom and optional auto-rotation.
- Scale-adaptive reference grid for models with very different physical/unit scales.
- In-place model-load retry without forcing a full-page reload.
- Optional reference grid and wireframe display.
- Light/dark viewport backgrounds.
- Scene hierarchy with object selection and per-object visibility controls.
- Selection bounds and an inspector showing available transforms, geometry counts, material type and child count.
- Responsive panel layout and keyboard-operable controls with accessible names.
- Loading progress, unsupported-format feedback and WebGL initialization errors.

Known limits:
- The hierarchy reports nodes exposed by the loaded asset; it does not infer engineering assemblies or semantic part names.
- The inspector displays source geometry metadata. It does not certify physical dimensions, material composition, scientific correctness or manufacturing tolerances.
- The model inventory remains a curated static list. Upload, conversion and asset ingestion are separate future capabilities.

### 2. Model discovery and personal workspace

Implemented:
- The model library uses the new inspection workspace.
- Saving a model and recording recent exploration.
- A personal workspace dashboard for saved and recently viewed models.
- Removal of fabricated course progress and student totals from the dashboard.
- A clear disclosure that this first workspace implementation is browser/device-local.

Known limits:
- Saved assets are stored in browser local storage, not a server account.
- They do not synchronize across browsers/devices, and clearing site storage removes them.
- Workspace data is not yet collaborative or shareable.

### 3. Learning experience

Implemented:
- A direct Explore-to-Learn bridge from the course catalogue to the 3D model library.
- Existing course search, filters and course content remain intact.

Next:
- Link individual course lessons to explicitly mapped models only after the course data has reliable model references.
- Add lesson-level model context, annotations and progress persistence only when backed by real data.

### 4. AI integration foundation

Implemented:
- A server-only, provider-neutral adapter for OpenAI-compatible chat-completions services.
- Bounded message and context validation.
- A spatial system prompt that distinguishes observed geometry metadata from scientific interpretation.
- Server-side API key handling and request timeout.
- Environment configuration: `SPATIAL_AI_API_KEY`, `SPATIAL_AI_BASE_URL` (optional; defaults to the OpenAI-compatible v1 endpoint), and `SPATIAL_AI_MODEL`.

Intentionally not exposed:
- No public AI endpoint or visible assistant button has been added. The current application does not yet have a verified authenticated, rate-limited billing boundary for this endpoint. Exposing a paid model call publicly would create an avoidable abuse and cost risk.
- Before enabling a user-facing assistant, implement server-side identity verification, per-user quotas/rate limits, usage logging, provider error handling and privacy controls.

### 5. Quality and release checks

Added:
- Playwright coverage for viewer controls, hierarchy visibility and the saved-model dashboard workflow.

Required before marking this work production-ready:
- Run ESLint, TypeScript, production build and the complete Playwright suite.
- Inspect the preview on desktop and mobile, including a real WebGL-capable browser/device.
- Check every model asset and external dependency path; an asset may fail independently of the viewer code.
- Confirm all dashboard destinations and authentication boundaries before enabling account-backed persistence.

## Product principles

- Do not invent model facts, user activity, popularity, course progress or instructor/student metrics.
- Keep the Three.js renderer reusable; do not fork a competing rendering engine for each route.
- Expose only functionality that works end-to-end.
- Treat geometry metadata as geometry metadata, not scientific validation.
- Keep production isolated from feature-branch work until the user approves release.
