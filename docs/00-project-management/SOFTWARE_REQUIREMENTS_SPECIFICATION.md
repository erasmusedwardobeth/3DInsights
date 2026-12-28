# 3DInsights Software Requirements Specification

**Status:** Baseline requirements derived from the current repository; acceptance and priorities require owner review.  
**Date:** 2026-12-28

## 1. System boundary

3DInsights is a Next.js App Router web application deployed through Vercel. It combines browser-rendered interfaces, a reusable Three.js model viewer, local browser storage, server route handlers, optional Supabase services and an optional OpenAI-compatible spatial assistant provider.

The system does not currently claim a general CAD kernel, a general-purpose simulation engine, live co-editing, or server-backed course publishing.

## 2. Functional requirements

### Public experience and learning

- **FR-PUB-001:** The system shall render the public landing page and expose only implemented destinations.
- **FR-PUB-002:** The system shall provide model discovery and supported model detail/inspection routes.
- **FR-PUB-003:** The system shall provide course catalogue, course detail and lesson routes.
- **FR-PUB-004:** The system shall render useful loading, unsupported-format and load-failure states.

### 3D viewer and asset metadata

- **FR-3D-001:** The viewer shall load GLB, GLTF, OBJ and FBX assets.
- **FR-3D-002:** The viewer shall support orbit, pan, zoom and viewport resizing.
- **FR-3D-003:** Unmounted or replaced models shall release renderer, controls, geometry, materials and texture resources.
- **FR-3D-004:** Asset metadata shall distinguish computed geometry bounds from verified physical dimensions.
- **FR-3D-005:** The asset manifest shall validate referenced files, licence metadata and geometry-bound vectors.

### Course authoring

- **FR-CRS-001:** Authors shall add supported content block types and edit their content.
- **FR-CRS-002:** Authors shall reorder blocks using accessible controls and drag-and-drop where supported.
- **FR-CRS-003:** Text content shall support bold, italic, heading and list formatting.
- **FR-CRS-004:** The browser shall persist course drafts locally and restore them after reload.
- **FR-CRS-005:** Authors shall preview the current draft.
- **FR-CRS-006:** The application shall disclose that browser-local drafts do not synchronize across devices.

### Workspace and collaboration

- **FR-WS-001:** Users shall save and revisit model activity in a personal workspace.
- **FR-WS-002:** When Supabase is configured, authenticated users shall create, read, update and delete projects subject to RLS.
- **FR-WS-003:** Project roles shall distinguish owner, editor, commenter and viewer permissions.
- **FR-WS-004:** Project comments shall be stored with project and author identity.
- **FR-WS-005:** Invitations shall be bound to an email and accepted only by the matching authenticated identity.
- **FR-WS-006:** The system shall not describe periodic comment refresh as real-time collaboration.

### Simulation and assistant

- **FR-SIM-001:** The current simulation lab shall expose spring, mass and damping parameters and compute a time response using the configured numerical integrator.
- **FR-SIM-002:** Simulation output shall expose plotted response and derived metrics, with CSV export.
- **FR-AI-001:** The spatial assistant API shall require a verified Supabase user session.
- **FR-AI-002:** The API shall validate request size, message count and context shape.
- **FR-AI-003:** The API shall consume quota atomically on the server before calling the provider.
- **FR-AI-004:** Provider credentials shall remain server-side and absent from client bundles.
- **FR-AI-005:** If identity, quota or provider configuration is missing, the API shall fail closed with a suitable HTTP status.

## 3. External interfaces

- **Browser:** modern evergreen browsers; WebGL/WebGL2 availability is required for interactive 3D rendering.
- **Vercel:** build, preview and production hosting.
- **Supabase Auth:** email/password registration, login, refresh and user identity.
- **Supabase PostgREST/Postgres:** project, membership, comments, invitation, model activity and quota data.
- **AI provider:** OpenAI-compatible chat-completions endpoint, configured only on the server.
- **GitHub Actions:** locked install, asset validation, lint, TypeScript, production build and Playwright browser tests.

## 4. Data requirements

- Course drafts are currently stored in browser IndexedDB.
- Curated model files and manifest metadata are versioned with the application.
- Supabase project and collaboration records are associated with `auth.users`.
- Project access is enforced by row-level security policies and authenticated user tokens.
- The AI quota RPC is restricted to the service role and must not be callable by anonymous or ordinary authenticated clients.
- Simulation parameters and result snapshots are stored with project records where account-backed projects are enabled.

## 5. Non-functional requirements

| ID | Requirement | Verification |
|---|---|---|
| NFR-SEC-001 | No service-role or AI provider secret may be exposed to browser code | Source/config audit and deployment env review |
| NFR-SEC-002 | Private project data must be protected by authentication and RLS | Supabase policy tests |
| NFR-SEC-003 | API routes must validate and bound untrusted input | API tests and code review |
| NFR-PRIV-001 | User data is private by default | RLS and authorization tests |
| NFR-REL-001 | Failed model loads must not leak renderer resources or leave stale animation loops | Viewer lifecycle tests |
| NFR-PERF-001 | The landing page must render its primary content without waiting for the 3D asset | Browser performance checks |
| NFR-A11Y-001 | Primary navigation, editor actions and viewer controls must be keyboard-operable and labelled | Accessibility/browser tests |
| NFR-COMP-001 | The app shall use the repository's locked Node/npm dependency set in CI | `npm ci` |
| NFR-MAINT-001 | Lint, TypeScript, build and browser tests must run on PRs into `dev` and `main` | GitHub Actions |
| NFR-OPS-001 | Production deployment requires explicit owner approval | Branch/release policy |

## 6. Error handling

- Return 400 for malformed or invalid request bodies.
- Return 401 when an authenticated identity is required but absent.
- Return 403/404 for access denied or inaccessible resources without leaking private data.
- Return 413 for oversized requests.
- Return 429 when the daily assistant quota is exceeded.
- Return 502 for provider failures and 503 when required service configuration is unavailable.
- In the viewer, display a visible error state for unsupported formats, network/load failures and WebGL initialization failures.

## 7. Traceability

The PRS defines user outcomes; this SRS defines testable system behaviour. Detailed implementation contracts are in `API_AND_MODULE_CONTRACTS.md`; architecture is in `SOFTWARE_ARCHITECTURE_DOCUMENT.md`; current open operational gates are tracked in GitHub issues #4, #13 and #44.
