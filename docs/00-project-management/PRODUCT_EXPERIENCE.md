# 3DInsights Product Experience

## Product definition

3DInsights is a spatial knowledge platform. Its core experience is to let people explore interactive representations of real structures and connect those representations to concepts, explanations and guided learning.

The product should not be presented as a conventional LMS with a 3D viewer attached. Education, science and engineering remain flagship domains, while the product architecture is designed to support broader spatial knowledge workflows.

## Primary user pathways

| Pathway | Current route | Purpose |
|---|---|---|
| Explore | `/models` | Discover, filter and inspect interactive 3D models |
| Learn | `/courses` | Browse structured learning material and course content |
| Workspace | `/dashboard` | Access the user's course and account workspace |
| About | `/about` | Understand the platform's purpose and direction |
| Sign in | `/login` | Authenticate an existing user |
| Get started | `/register` | Create an account |

Do not advertise routes or capabilities until they exist and have been verified. In particular, do not label a route as AI creation, community, sharing, simulation or course authoring unless that workflow is implemented and usable.

## Landing page structure

1. **Hero and live spatial demonstration** — state the product promise and let visitors manipulate a real model immediately.
2. **Explore / Learn / Workspace pathways** — show the main tasks without creating a category wall or repeating the navigation.
3. **Guided learning selection** — show a small selection from real course data, not invented popularity or review metrics.
4. **Focused closing action** — invite visitors to start with a model and explore further.

## Section decisions

- Remove static Top Categories: current categories were arbitrary, duplicated subject filters and were not grounded in the model inventory.
- Remove generic Teach or Learn marketing: the instructor/student split did not explain the platform's distinctive value.
- Remove generic Why Choose Us claims: certification, forums and community claims were not substantiated by current product functionality.
- Remove hard-coded testimonials: they were not verified user feedback.
- Replace the broad Featured Courses block with a small, data-backed course selection that supports the Explore-to-Learn journey.

## Navigation and footer rules

- Keep top-level navigation limited to Explore, Learn, Workspace and About.
- Keep authentication actions separate from product navigation.
- Every visible link must resolve to an implemented route.
- Do not use placeholder links for future pages.
- Footer navigation should repeat only useful, real destinations; it should not contain invented mobile-app store badges or unimplemented policy/support destinations.

## Visual system

- Use Inter consistently across the public experience and application.
- Use a restrained palette: deep ink for content, teal for primary actions and emphasis, neutral surfaces and subtle borders.
- Maintain a consistent type scale, readable line length, spacing rhythm and component states.
- Use motion to explain interaction or provide feedback, not as decoration.
- Respect `prefers-reduced-motion`.
- Maintain keyboard focus visibility, semantic headings, accessible labels and usable touch targets.
- Keep the live 3D demonstration responsive and avoid blocking the initial page render while the viewer loads.

## Current implementation scope

- Landing page has a switchable live demonstration using existing engine, anatomy and atom assets.
- The three main pathways point to existing Explore, Learn and Workspace routes.
- Course cards are sourced from the current course dataset.
- The public header, footer, About page and global typography share the same design language.
- The existing Three.js viewer is reused rather than replaced as part of the landing page work.

## Current spatial workspace implementation

The model library now uses a dedicated spatial inspection workspace with camera framing/reset adapted to viewport aspect ratio, orbit/pan/zoom, optional auto-rotation, scale-adaptive reference grid, wireframe display, viewport theme, scene hierarchy, object visibility, selection bounds and available object/geometry metadata. The original course lesson viewer remains separate and reusable.

The personal dashboard now surfaces saved models and recent exploration. This first version uses browser-local storage only; it is not account-synced or collaborative. Course progress and instructor/student totals are not presented as real dashboard metrics.

The course catalogue links directly to spatial exploration. Individual lesson-to-model mappings remain future work until the course dataset contains verified relationships.

A server-only provider-neutral spatial AI adapter is in place. A user-facing endpoint is deliberately withheld until authentication, per-user quotas, rate limiting, usage logging and privacy controls are implemented. See [SPATIAL_PLATFORM_ROADMAP.md](./SPATIAL_PLATFORM_ROADMAP.md) for scope and remaining work.

## Remaining product gaps

- Account-backed workspace persistence and cross-device synchronization.
- Authenticated, quota-controlled AI-assisted explanation and spatial exploration.
- Scientific simulation and domain-specific validation.
- Semantic engineering assembly constraints and validated physical dimensions.
- Sharing, collaboration and community workflows.
- Complete course authoring and publishing lifecycle.
