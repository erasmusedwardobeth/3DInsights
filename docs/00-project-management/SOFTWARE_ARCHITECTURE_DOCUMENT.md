# 3DInsights Software Architecture Document

**Status:** Current-state architecture with target boundaries; validate against future changes.  
**Date:** 2026-12-28

## 1. Architectural summary

3DInsights currently uses a modular monolith: one Next.js App Router application contains public pages, authenticated-facing workspace/course routes, server route handlers and client-side interactive modules. It is deployed on Vercel. Three.js is used directly for model rendering; Tiptap powers rich-text course content. Supabase is the optional managed identity and persistence layer.

The system should not be split into microservices without demonstrated scaling, isolation or operational need. Compute-heavy simulation or asset processing can later move behind job/worker interfaces.

## 2. Context view

```mermaid
flowchart LR
  U[Visitor / learner / author] --> WEB[3DInsights web application]
  OWNER[Platform owner] --> WEB
  WEB --> VERCEL[Vercel hosting]
  WEB --> SB[Supabase Auth + Postgres]
  WEB --> AI[OpenAI-compatible AI provider]
  WEB --> ASSETS[Versioned 3D assets + manifest]
  GH[GitHub repository + Actions] --> VERCEL
```

The AI provider is optional and is invoked only through a server-side route. Supabase-backed functionality is conditional on project configuration and schema application.

## 3. Container view

| Container | Technology | Responsibility |
|---|---|---|
| Web application | Next.js 16 App Router, React 19, TypeScript | Routing, server rendering, page composition and server handlers |
| Interactive client modules | React, Three.js, OrbitControls, Tiptap | Model inspection, course editing, simulation controls and charts |
| Local browser storage | IndexedDB / browser storage | Course drafts and local-first state |
| Data and identity | Supabase Auth, Postgres, PostgREST, RLS | Identity, projects, membership, comments, invitations, model activity and quotas |
| Asset store | Versioned files under `public/models`, manifest | Curated 3D model delivery and provenance metadata |
| AI provider adapter | Server-only TypeScript module | Provider-neutral request validation, timeout and response handling |
| CI/CD | GitHub Actions and Vercel | Validation, previews and owner-approved production release |

## 4. Component boundaries

- **Public experience:** landing, about, model library and course discovery.
- **Learning:** course catalogue, lesson routes and content rendering.
- **Course authoring:** block model, Tiptap editor, ordering controls, local draft persistence and preview.
- **Spatial inspection:** asset loading, scene graph, camera, controls, resizing, lifecycle and visible errors.
- **Spatial workspace:** saved/recent model activity, projects, snapshots and simulation scenarios.
- **Simulation:** domain equations, integrator, parameters, metrics and result visualization. It must remain independent of rendering code.
- **AI assistant:** authenticated API boundary, quota accounting, provider adapter and spatial context contract.
- **Collaboration:** membership roles, invitations and comments. Current comment refresh is polling, not realtime.
- **Asset governance:** manifest, licence registry, attribution and validation scripts.

## 5. Key data flows

### 5.1 3D inspection

1. Browser requests a curated model route.
2. The client viewer selects a loader based on file extension.
3. The loader fetches model data and creates Three.js scene objects.
4. The renderer displays the scene and OrbitControls handles interaction.
5. On route/model replacement or unmount, the viewer stops its render loop and disposes owned resources.
6. Manifest metadata is displayed as source metadata; physical dimensions remain unverified unless explicitly measured.

### 5.2 Course draft

1. Author edits block content in the browser.
2. Tiptap emits HTML to the course block state.
3. Draft state is written to IndexedDB.
4. On reload, the draft is restored and HTML is loaded into Tiptap.
5. Preview renders the current draft.
6. This is browser-local persistence; server publishing and cross-device synchronization are separate capabilities.

### 5.3 Account-backed project

1. Browser calls a Next.js route handler.
2. Handler verifies the Supabase user session.
3. Handler forwards the request with the user's JWT to Supabase PostgREST.
4. Postgres RLS evaluates project membership and role.
5. The API returns only rows available to the authenticated user.

### 5.4 Spatial assistant

1. Browser submits a bounded conversation to the server route.
2. Route verifies user identity and service configuration.
3. Server calls the atomic quota RPC using the service-role credential.
4. If quota is available, the provider adapter calls the configured OpenAI-compatible endpoint.
5. Server returns the answer and remaining quota; provider errors are normalized to a 502 response.
6. Provider credentials and service-role credentials remain server-side.

## 6. Security and trust boundaries

- Browser input is untrusted; validate all API bodies and constrain payload size.
- Supabase user tokens are used for normal user data operations; RLS is the final data authorization boundary.
- The service-role key is reserved for the quota RPC and must never be sent to the browser.
- AI provider keys are server-only.
- Invitation acceptance must bind the invite email to the authenticated user's email.
- Asset parsers process third-party model data; future upload/ingestion features require file-size limits, type validation and isolation.
- Do not treat read-only snapshot URLs as authenticated collaboration or private storage.

## 7. Deployment and branch model

Permanent branches: `main` (production), `dev` (integration/user test), `chatgpt` (ChatGPT work), `claude` (Claude work), and `final-year-project` (immutable snapshot). Agent PRs target `dev`; production release PRs target `main` and require owner approval. Temporary task branches are deleted after merge.

Vercel is configured to build `main` and `dev`; working branches are excluded from preview deployments. Verify the resulting `dev` deployment after merge; do not infer deployment readiness from a GitHub merge alone.

## 8. Quality attributes and constraints

- **Modifiability:** modular monolith, typed route/module contracts and ADRs.
- **Security:** server-side identity, RLS and secret isolation.
- **Correctness:** explicit units and provenance; separate solver from rendering.
- **Performance:** lazy-load heavy viewers and avoid blocking primary content.
- **Portability:** browser-first rendering; XR adapters are future capabilities.
- **Operability:** CI gates, Vercel preview verification, runtime logs and controlled production releases.

## 9. Known architecture gaps

- Course drafts are local-only; no course publishing API/database exists.
- Supabase schema and environment configuration must be verified in the target project before account-backed features are considered live.
- Automated email delivery is not configured; project invitation URLs are manually delivered.
- Collaboration comments use polling; Realtime/presence is not implemented.
- The current simulation is a narrow educational solver, not a validated general simulation service.
- Geometry bounds are scene-unit metadata, not certified physical dimensions.
- XR, assembly constraints and arbitrary asset ingestion remain future work.

## 10. Architecture verification

The required verification pipeline is defined in `TEST_AND_RELEASE_PLAN.md`. Current route/browser and production runtime status remains tracked in issues #4 and #44. GitHub ruleset enforcement remains tracked in issue #13.


## 11. Data-flow diagrams

### Authenticated project read

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js route handler
  participant A as Supabase Auth
  participant P as Supabase PostgREST / Postgres
  B->>N: GET /api/projects/{id} + session cookie
  N->>A: Verify access token / user session
  A-->>N: Authenticated user identity
  N->>P: SELECT project using user JWT
  P->>P: Evaluate row-level security policies
  P-->>N: Authorized row or no visible row
  N-->>B: Project JSON or 404/401
```

### Spatial assistant request

```mermaid
sequenceDiagram
  participant B as Browser
  participant N as Next.js AI route
  participant A as Supabase Auth
  participant Q as Quota RPC
  participant M as AI provider
  B->>N: POST messages + bounded context
  N->>N: Enforce body size and message count
  N->>A: Verify user session
  A-->>N: User identity
  N->>Q: Consume daily quota using server-only service role
  Q-->>N: Remaining quota or limit reached
  alt quota available and provider configured
    N->>M: Server-side chat-completions request
    M-->>N: Assistant response
    N-->>B: Answer + remaining quota
  else quota/configuration/provider failure
    N-->>B: 429 / 503 / 502 error response
  end
```

These diagrams describe the intended current route flow. They do not imply that Supabase schema, provider credentials or every account-backed workflow has already been exercised in the deployed environment.
