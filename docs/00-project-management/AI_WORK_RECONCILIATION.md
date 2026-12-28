# ai-work Reconciliation Audit

**Audit date:** 2026-12-28  
**Target:** `dev`  
**Source reviewed:** `ai-work`  
**Source commit:** `19e48d0011e1896375bd3957a6a17f8c2cf97ac2`  
**Target commit at audit:** `5663d5fec66cb8d6b1462bc4b5e7caa1509bfe83`

## Result

The implementation from `ai-work` has been reconciled by content comparison against `dev`. A wholesale merge is not appropriate: the branches have diverged (31 commits ahead on `ai-work`, 153 commits behind it), and the source branch predates substantial platform work already present on `dev`.

The recursive Git tree comparison found:

- 185 source-branch files have identical blob content in `dev`.
- 9 files exist only on `ai-work`; these are legacy landing-page components (`CategoryCard`, `Featured`, `Hero`, `LinkComponent`, `TeachOrLearn`, `TestimonialCard`, `Testimonials`, `TopCategories`, and `WhyChooseUs`). The current `dev` landing page is a newer standalone implementation and does not use the old component-based landing page. These files were intentionally not copied back.
- 43 files exist only on `dev`, including the spatial workspace, assistant, projects, API routes, Supabase server integration and schema, and newer project documentation/tests. They must be preserved.
- 21 shared paths have different blobs and were reviewed as newer target-branch implementations or branch-specific configuration/docs; they were not overwritten with older source snapshots.

## Core implementation parity

The following important `ai-work` implementation is already present in `dev` with identical file content:

- Course builder route: `app/dashboard/courses/[id]/page.tsx`
- Course editor and creation components
- Draft model and ordering logic: `lib/courseDrafts.ts`
- IndexedDB persistence: `lib/idb.ts`
- ESLint configuration
- Playwright configuration
- Asset manifest and validation script
- Course-builder drag and persistence tests
- New-course route test
- 3D viewer E2E test

## Newer `dev` implementations preserved

- The current 3D viewer differs from the older `ai-work` version. `dev` retains the newer viewer implementation and lifecycle fixes.
- `dev` has newer dependency versions and lockfile state; the older `ai-work` package manifest/lockfile was not copied over.
- `dev` CI targets the current collaboration branches and integration workflow; the old `ai-work` workflow targeting `ai-work` was not restored.
- The current homepage, navigation, and dashboard are newer than their `ai-work` counterparts.

## Supabase

The Supabase implementation is present on `dev`, not on the audited `ai-work` tree. The target includes `supabase/schema.sql` and `app/lib/supabase/server.ts`, alongside the newer API and spatial-project implementation. This audit does not claim that live Supabase credentials, schema deployment, authentication, or production data flows have been verified; those require separate runtime/integration checks.

## Safety and branch policy

No changes were made to `main` or `final-year-project`. The old `ai-work` snapshot was not merged wholesale because doing so would discard or regress newer `dev` work. The source branch should be considered reconciled at the implementation-content level for the reviewed scope; retain it until the team explicitly approves branch cleanup.
