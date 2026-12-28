# 3DInsights Prioritized Product Backlog

**Status:** Initial sequence derived from current product scope and open repository issues.  
**Date:** 2026-12-28

| Priority | Epic / work item | Dependency | Acceptance evidence | Tracking |
|---|---|---|---|---|
| P0 | Correct main/dev branch rulesets and required CI | CI workflow must target dev/main | Ruleset read-back shows PR, required check and deletion/force-push protection | #13 |
| P0 | Verify course-builder route on current dev deployment | PR #72 CI pass and Vercel dev build | Route returns successfully; authenticated browser QA and runtime logs recorded | #44 |
| P0 | Complete Phase 0 release audit | Dev preview, route checks and rulesets | All remaining checks and owner decisions recorded | #4 |
| P0 | Complete project requirements and architecture baseline | Current source and Supabase schema | PRS, SRS, SAD, ERD, API contracts, ADRs, risk and test/release docs | #3 |
| P1 | Decide course draft persistence strategy | Owner product decision | Explicit accept-local-only decision or approved server-side persistence scope | #4 |
| P1 | If required, design server-side course model and publishing API | Course schema, role model and auth | Migration, API contracts, RLS tests and cross-device browser tests | New issue after decision |
| P1 | Expand automated authorization/RLS coverage | Supabase schema and test identities | Owner/editor/commenter/viewer and unauthenticated test matrix | New issue |
| P1 | Complete asset scale and provenance verification | Source files and measurement process | Verified units/coordinate frames, licence and attribution evidence | Asset governance |
| P2 | Automated invitation email delivery and Realtime collaboration | Provider and collaboration requirements | Email delivery, channel lifecycle, presence and access tests | Future |
| P2 | Engineering assembly constraints and solver integrations | Stable scene/geometry and domain contracts | Reference-case validation and explicit units/assumptions | Future |
| P2 | XR adapters and device-specific interaction | Stable scene and input abstraction | Supported device matrix and interaction tests | Future |

## Sequencing rules

1. Close P0 operational risks before production release.
2. Do not start server-side course persistence until the owner confirms it is required.
3. Do not label future XR, arbitrary simulation, engineering CAD or live collaboration as delivered.
4. Convert each approved backlog item into a GitHub issue with scope, owner, dependencies, acceptance criteria and test plan.
