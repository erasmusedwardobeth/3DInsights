# 3DInsights

3DInsights is a spatial knowledge platform for exploring interactive 3D models, learning through visual structures, organising research projects and running focused scientific/engineering experiments.

## Product routes

- `/` — product landing page with an interactive 3D demonstration.
- `/models` — searchable 3D model library and inspection workspace.
- `/courses` — guided learning catalogue with related spatial references.
- `/projects` — spatial project library, notes, imports/exports and sharing.
- `/projects/[id]` — project workspace and collaborator discussion.
- `/simulations` — spring–mass–damper numerical simulation lab.
- `/assistant` — spatial learning assistant.
- `/dashboard` — saved models, recent activity and workspace shortcuts.
- `/login`, `/register` — account access.

## Spatial inspection

The reusable Three.js inspection viewer supports GLB, GLTF, OBJ and FBX, camera framing/orbit/pan/zoom, hierarchy selection, visibility controls, transform and geometry inspection, wireframe, reference grid, keyboard camera navigation and recoverable load errors.

## Projects and collaboration

Projects attach a model to a title, description, notes and saved simulation parameters. Local-first mode works without external services. Users can export/import `.3dinsights.json` project files and create read-only snapshot links. When Supabase is configured, projects and model-library activity sync to the authenticated account under Row Level Security. Owners can create email-bound invitations for viewer, commenter or editor roles; invited users accept using the same email address. Project discussion is stored in the database and refreshes periodically. This is not live co-editing or presence.

## Simulation

The first numerical lab solves a one-degree-of-freedom linear spring–mass–damper model with fourth-order Runge–Kutta integration. It exposes parameters, response metrics, plots, CSV export, shareable settings and project scenario storage. It is an educational solver, not a general-purpose finite-element or validated model-coupled simulation engine.

## AI assistant

The spatial assistant is server-only and provider-neutral through an OpenAI-compatible chat-completions adapter. Its API requires a verified account and an atomic database-backed limit of 20 requests per user per UTC day. Provider keys never reach the browser. The assistant must distinguish available geometry metadata from scientific claims.

## External services

Account sync, collaboration, and AI remain fail-closed until the Supabase project is created, `supabase/schema.sql` is applied, and the documented Vercel environment variables are configured. No production credentials are stored in Git. See [PLATFORM_SERVICES_SETUP.md](docs/00-project-management/PLATFORM_SERVICES_SETUP.md).

## Local development

```bash
npm ci
npm run dev
```

Quality checks:

```bash
npm run assets:validate
npm run lint
npx tsc --noEmit
npm run build
npm run test:e2e
```

## Current scope boundaries

- Browser-local projects are device-local until account services are configured.
- Share URLs are static read-only snapshots, not live shared documents.
- Invitations require the recipient to sign in with the invited email; no email delivery provider is bundled.
- Discussion is database-backed polling, not realtime presence or simultaneous editing.
- The simulation lab currently contains one explicitly defined educational physical model.
- AI requires configured provider credentials and Supabase quota storage.
- Scientific interpretations and physical dimensions must not be inferred from raw mesh geometry alone.
