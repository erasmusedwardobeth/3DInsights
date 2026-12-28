# 3DInsights Architecture Decision Records

**Status:** Initial decision register; decisions remain subject to owner review.  
**Date:** 2026-12-28

## ADR-001 — Start with a modular monolith

**Status:** Accepted as the current architecture.

**Context:** The product is evolving quickly and the team is small. The current web app already contains related user experiences and server routes. Premature service separation would add deployment, networking, observability and data-consistency costs.

**Decision:** Keep one Next.js modular monolith with explicit boundaries for rendering, course authoring, workspace, simulation, AI, data access and asset governance. Extract workers/services only when a measured scaling, isolation or runtime constraint justifies it.

**Consequences:** Shared deployment and type system simplify delivery. Module boundaries and contracts must be maintained to prevent a monolith from becoming tightly coupled.

## ADR-002 — Use Supabase for account identity and relational collaboration data

**Status:** Accepted; deployment activation is conditional on verified configuration.

**Context:** Projects, memberships, invitations, comments and model activity require durable multi-user data and row-level authorization. Browser storage alone cannot provide cross-device sync or secure sharing.

**Decision:** Use Supabase Auth and Postgres with RLS. Normal user operations use the authenticated user's JWT. Reserve the service-role key for narrowly scoped server operations such as atomic AI quota accounting.

**Consequences:** Schema migrations, RLS tests and environment configuration are release requirements. Course drafts remain local until a separate course-persistence design is approved.

## ADR-003 — Keep Three.js as the current rendering foundation

**Status:** Accepted.

**Context:** The repository already uses Three.js and supports GLB/GLTF/OBJ/FBX assets. Replacing the renderer would create risk without solving the primary architectural gaps.

**Decision:** Continue using direct Three.js for model inspection. Separate scene loading, camera/control lifecycle, resource disposal, geometry metadata and domain calculations. Keep engineering units and physical validation outside the renderer.

**Consequences:** The viewer remains reusable. Future assembly, scientific and XR capabilities must build on explicit scene/geometry interfaces rather than embed domain logic in the component.

## ADR-004 — Keep course drafts browser-local for the internal evaluation phase

**Status:** Accepted for the current internal evaluation; server-side persistence is a prerequisite for multi-user course publishing.

**Context:** The course builder supports rich-text editing, block ordering, preview and IndexedDB save/restore. The current implementation has no server-side course API or course tables. The current deployment is an internal evaluation, not a public course-publishing release.

**Decision:** Retain local draft save/restore for the current internal evaluation and disclose that drafts are browser-local. Do not add server-side course persistence to this phase. Before enabling multi-user course authoring, publishing, cross-device sync or external users, design and implement a server-side course model, API, authorization/RLS policies and migration tests.

**Consequences:** Browser persistence tests remain required. Local drafts are not shared or synchronized. This decision does not weaken Supabase authentication/RLS requirements for the existing account-backed spatial projects and collaboration features.

## ADR-005 — Keep scientific correctness separate from visual plausibility

**Status:** Accepted.

**Context:** Mesh bounds, scene units and visual appearance are not proof of physical dimensions, material properties or solver validity.

**Decision:** Every engineering/scientific feature must state units, coordinate frame, assumptions, solver method and validation status. Geometry bounds are metadata only unless measured and verified independently.

**Consequences:** The asset manifest and simulation UI must not imply engineering certification. Validated solvers require domain-specific tests and reference cases.
