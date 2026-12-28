# 3DInsights Project Charter

## Product vision
3DInsights is an AI-powered spatial knowledge, creation and simulation platform that turns information, scientific concepts and engineering systems into interactive, physically meaningful visual experiences.

## Product direction
- General-purpose knowledge and creation platform.
- Education, science and engineering are flagship application areas.
- Visual/educational 3D generation and dimensionally accurate engineering/CAD generation are both in scope.
- AI infrastructure is hybrid: self-hosted models, external providers and user-supplied API keys/endpoints.
- XR is a platform capability: browser, desktop, mobile, AR, VR and mixed reality where device/browser support permits.
- Core visualization includes 3D geometry, exploded assemblies, component manipulation, constraints, scientific fields, vectors, particles, graphs and time-dependent phenomena.
- Scientific correctness must come from explicit geometry, units, domain equations, solver configuration and validation. Visual appearance alone is not proof of physical accuracy.

## Engineering principles
1. Preserve existing working code until replacement is justified and tested.
2. Use a modular monolith initially; split compute-heavy workers/services only when justified.
3. Separate visual geometry, engineering geometry and simulation representations.
4. Keep rendering separate from domain calculations and physics solvers.
5. Search and reuse eligible assets before generating new ones.
6. Track asset provenance, licence and attribution.
7. Treat user data as private by default and enforce authorization server-side.
8. Build testable increments with measurable acceptance criteria.
9. Record material architectural decisions as ADRs.
10. No merge to `main` or production deployment without explicit owner approval.

## Git workflow

The five permanent branches are:
- `main`: production release branch; protected and never used for direct development.
- `dev`: shared integration and user-testing branch.
- `chatgpt`: ChatGPT's exclusive working branch.
- `claude`: Claude's exclusive working branch.
- `final-year-project`: immutable historical snapshot; never modify or merge into it.

ChatGPT and Claude commit only to their own branches and submit pull requests into `dev`. Temporary task branches are allowed when necessary, must be merged back through a PR, and must be deleted after merge. Production releases require a separate `dev` to `main` PR and explicit owner approval.

## Definition of done
A work item is complete only when its scope and acceptance criteria are met, code/documentation is committed, relevant tests or verification evidence are recorded, risks are noted, and the linked PR is reviewed. A release is approved only after the repository owner explicitly approves and merges it.
