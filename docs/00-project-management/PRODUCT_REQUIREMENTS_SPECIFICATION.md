# 3DInsights Product Requirements Specification

**Status:** Baseline specification; owner approval required for scope changes.  
**Product:** 3DInsights  
**Date:** 2026-12-28

## 1. Product vision

3DInsights is a spatial knowledge platform for exploring, understanding, creating and reasoning about interactive representations of real-world structures and systems. It connects visual models to learning content, structured projects, engineering concepts and domain-specific simulations.

The product is not simply a conventional LMS with a 3D viewer. Education, science and engineering are initial domains; the platform architecture should remain extensible to broader knowledge and creation workflows.

## 2. Users and needs

| User group | Primary need |
|---|---|
| Learner / student | Inspect a model, understand its parts and connect it to structured learning material |
| Educator / course author | Assemble structured lessons with text, media, models and assessments |
| Engineer / technical learner | Inspect geometry, coordinate relationships and model metadata without confusing visual scale with verified physical dimensions |
| Researcher / technical creator | Organize spatial projects, notes and simulation parameters |
| Project collaborator | Review a shared project with role-appropriate access and comments |
| Platform owner | Configure services, control costs, protect user data and approve releases |

## 3. Product principles

1. Distinguish observed geometry from inferred meaning and verified physical measurements.
2. Preserve source provenance, licence and attribution for every third-party asset.
3. Make user data private by default and enforce authorization on the server and database.
4. Prefer working, testable increments over speculative capability claims.
5. Keep rendering, domain calculations and simulation solvers separate.
6. Expose only workflows that work end to end; label conditional and future capabilities honestly.
7. Keep the final-year project snapshot and production branch protected.

## 4. Product scope

### 4.1 Current product capabilities

- Public landing page and navigation.
- Curated 3D model library with browser-based model inspection.
- Course catalogue and course lesson routes.
- Course authoring with typed content blocks, Tiptap rich text, ordering and browser-local draft persistence.
- Spatial workspace with model inspection, saved/recent model activity and project records.
- Educational spring–mass–damper simulation with numerical integration, plots, metrics and CSV export.
- Spatial assistant endpoint with authenticated identity, server-side daily quota accounting and provider configuration.
- Project collaboration primitives: owner/editor/commenter/viewer roles, invitations and comments.
- Asset manifest, provenance/licence records and validation.

Some account-backed capabilities are conditional on the Supabase schema and deployment configuration being correctly applied. Browser-local course drafts are not cross-device persistence.

### 4.2 Target capabilities

- A robust spatial scene representation shared by viewers, authoring and simulation.
- Engineering assembly hierarchy, coordinate frames, constraints, exploded views and reassembly.
- Dimensionally meaningful geometry with explicit units, tolerances and validation.
- Domain-specific scientific visualization and validated solver integrations.
- AI-assisted asset discovery, knowledge compilation and authoring with source traceability.
- XR presentation and interaction adapters where device/browser support permits.
- Reliable server-side course publishing, identity, permissions and synchronization.

### 4.3 Explicit non-goals for the current release

- Certification as a CAD, CAE or engineering validation tool.
- Claiming arbitrary uploaded models are physically accurate.
- Treating glTF scene units or mesh bounds as verified real-world dimensions.
- Claiming the spring–mass–damper solver is a general-purpose physics engine.
- Claiming polling-based comments are live collaboration or co-editing.
- Public/commercial redistribution of assets without rights clearance.
- Claiming AI outputs are authoritative engineering or scientific results.

## 5. Product requirements

| ID | Requirement | Priority | Acceptance evidence |
|---|---|---|---|
| PR-001 | Users can browse and inspect supported 3D model formats | P0 | Model route and browser viewer tests |
| PR-002 | Viewer supports orbit, pan, zoom, resize and safe resource cleanup | P0 | Playwright and manual WebGL checks |
| PR-003 | Course catalogue and lesson routes remain navigable | P0 | Route smoke tests |
| PR-004 | Course authors can add, edit, reorder and preview content blocks | P0 | Course-builder E2E tests |
| PR-005 | Rich-text HTML formatting survives local draft save and reload | P0 | Browser test asserting formatted DOM after reload |
| PR-006 | Asset provenance and licence constraints are machine-readable | P0 | Manifest validation and licence registry |
| PR-007 | Spatial projects and model activity can sync to authenticated accounts when services are configured | P1 | Supabase integration and RLS tests |
| PR-008 | Project membership roles govern project access and collaboration actions | P1 | Authorization/RLS tests |
| PR-009 | Spatial assistant requests require authentication and enforce server-side quota | P1 | API tests with configured Supabase/provider |
| PR-010 | Simulation results are reproducible from explicit model parameters | P1 | Solver tests and CSV comparison |
| PR-011 | Geometry metadata exposes units, coordinate frame and verification status | P1 | Manifest/schema validation |
| PR-012 | Engineering assembly constraints and XR adapters are added only after their interfaces and acceptance criteria are defined | P2 | Separate approved feature specifications |

## 6. Quality attributes

- **Correctness:** numerical and geometric claims must be traceable to explicit inputs, units and methods.
- **Security:** authentication, authorization, quota enforcement and secret handling must be server-side.
- **Privacy:** users access only their own or explicitly shared project data.
- **Usability:** keyboard access, responsive layouts, readable errors and reduced-motion support.
- **Performance:** the public experience should not block initial rendering on 3D asset loading.
- **Maintainability:** modular boundaries, ADRs, typed contracts and automated quality gates.
- **Reliability:** failed asset loads, provider calls and external services must fail visibly and safely.

## 7. Release boundary

The current integration target is `dev`. Production remains `main` and requires an explicit owner-approved release PR. The five permanent branches are `main`, `dev`, `chatgpt`, `claude` and `final-year-project`; temporary task branches are deleted after merge.

## 8. Open product decisions

- Whether course drafts must be server-persisted and synchronized across devices before internal release.
- Which user roles and publishing permissions are required for the first multi-user course workflow.
- Whether AI assistance is enabled in the first release and which provider/budget policy applies.
- Which engineering workflows require validated dimensions, constraints or solver-grade physical correctness.
- Which asset licences permit use in paid or public catalogue features.
