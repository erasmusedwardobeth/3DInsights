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

- Expose the implemented pathways: Explore, Learn, Projects, Simulate, Assistant, Workspace and About. Keep account actions separate.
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

The model library uses a dedicated spatial inspection workspace with camera framing/reset adapted to viewport aspect ratio, orbit/pan/zoom, optional auto-rotation, scale-adaptive reference grid, wireframe display, viewport theme, scene hierarchy, object visibility, selection bounds and available object/geometry metadata. The original course lesson viewer remains separate and reusable.

The dashboard surfaces saved models and recent exploration. When Supabase is configured, saved/recent model activity syncs to the authenticated account under Row Level Security; otherwise the browser-local mode remains available. Projects can attach a model to a title, description, notes and saved simulation parameters. Projects support JSON import/export and read-only snapshot URLs.

The course catalogue links to related available spatial models. Seeded course/model relationships are documented in the Supabase schema. This first relationship layer is intentionally explicit and limited; it does not claim automatic semantic understanding of every lesson.

The simulation lab currently implements a one-degree-of-freedom linear spring–mass–damper model using fourth-order Runge–Kutta integration. It exposes parameter controls, response plots, computed metrics, CSV export, shareable settings and project scenario storage. This is an educational solver, not a general-purpose or validated simulation engine for arbitrary uploaded models.

The spatial assistant has a user-facing interface and authenticated server endpoint. It requires Supabase authentication, a service-role key for atomic daily quota accounting, and an OpenAI-compatible provider configuration. The server-side daily limit is 20 requests per user. The assistant is not enabled until those services are configured.

Collaboration includes project roles, email-bound invitation links (manually delivered by the owner), invitation acceptance, and database-backed comments with periodic refresh. It is not live co-editing or presence. Read-only snapshot URLs are independent copies, not collaborative documents.

## External service prerequisites

Account authentication, account-synced projects/model activity, project invitations/comments and AI usage controls require a Supabase project and the schema in `supabase/schema.sql`. The provider key and model are configured separately in Vercel environment variables. No external credentials are committed to the repository. See [PLATFORM_SERVICES_SETUP.md](./PLATFORM_SERVICES_SETUP.md).

## Remaining product gaps

- Provision and configure the Supabase project, apply the SQL schema and add Vercel Preview environment variables before account-backed workflows can be exercised end to end.
- Configure an email delivery provider for automated project invitations; current invite links are created for manual delivery.
- Enable Supabase Realtime and implement presence/channel subscriptions for live collaboration; current discussion uses periodic refresh.
- Expand simulation beyond the educational spring–mass–damper solver, with domain-specific numerical methods, validation and model coupling.
- Build verified lesson-level 3D model associations and a complete course authoring/publishing lifecycle.
- Add engineering assembly constraints and validated physical dimensions; raw mesh bounds and triangle counts are not scientific measurements.
