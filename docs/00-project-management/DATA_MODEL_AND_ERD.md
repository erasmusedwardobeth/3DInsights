# 3DInsights Data Model and ERD

**Status:** Current Supabase schema plus local-only state.  
**Date:** 2026-12-28  
**Source of truth:** `supabase/schema.sql`

## 1. Entity relationship diagram

```mermaid
erDiagram
  AUTH_USERS ||--o{ SPATIAL_PROJECTS : owns
  SPATIAL_PROJECTS ||--o{ SPATIAL_PROJECT_MEMBERS : has
  AUTH_USERS ||--o{ SPATIAL_PROJECT_MEMBERS : participates
  SPATIAL_PROJECTS ||--o{ SPATIAL_PROJECT_COMMENTS : contains
  AUTH_USERS ||--o{ SPATIAL_PROJECT_COMMENTS : authors
  SPATIAL_PROJECTS ||--o{ SPATIAL_PROJECT_INVITES : invites
  AUTH_USERS ||--o{ SPATIAL_PROJECT_INVITES : creates
  AUTH_USERS ||--o{ AI_USAGE_DAILY : consumes
  AUTH_USERS ||--o{ SPATIAL_USER_MODELS : saves
  COURSE_MODEL_LINKS }o--|| COURSE : references

  SPATIAL_PROJECTS {
    uuid id PK
    uuid owner_id FK
    text title
    text description
    text model_url
    text model_name
    text notes
    jsonb simulation
    timestamptz created_at
    timestamptz updated_at
  }
  SPATIAL_PROJECT_MEMBERS {
    uuid project_id PK,FK
    uuid user_id PK,FK
    text role
    timestamptz created_at
  }
  SPATIAL_PROJECT_COMMENTS {
    uuid id PK
    uuid project_id FK
    uuid author_id FK
    text body
    timestamptz created_at
  }
  SPATIAL_PROJECT_INVITES {
    uuid id PK
    uuid project_id FK
    text invited_email
    text role
    uuid invite_token
    uuid invited_by FK
    timestamptz accepted_at
    timestamptz created_at
  }
  COURSE_MODEL_LINKS {
    text course_id PK
    text model_url PK
    text relationship
  }
  AI_USAGE_DAILY {
    uuid user_id PK,FK
    date usage_date PK
    integer request_count
  }
  SPATIAL_USER_MODELS {
    uuid user_id PK,FK
    text model_url PK
    text name
    text category
    text subject
    text description
    timestamptz saved_at
    timestamptz viewed_at
  }
```

The `COURSE` entity in the diagram represents the application course catalogue, which is currently source-defined rather than a Supabase table. `course_model_links` stores the explicit course-to-model relationship.

## 2. Tables and constraints

| Table | Purpose | Important constraints |
|---|---|---|
| `spatial_projects` | User-owned spatial projects | Title length 1–120; owner references auth.users |
| `spatial_project_members` | Project role membership | Composite primary key; roles owner/editor/commenter/viewer |
| `spatial_project_comments` | Project discussion | Body length 1–4000 |
| `spatial_project_invites` | Email-bound invitations | Unique UUID token; editor/commenter/viewer roles |
| `course_model_links` | Explicit course/model relationships | Composite course_id/model_url key |
| `ai_usage_daily` | Per-user daily AI quota | Composite user/date key |
| `spatial_user_models` | Saved and recently viewed models | Composite user/model_url key |

## 3. Authorization model

- RLS is enabled on all application tables.
- Project members may read projects and membership records.
- Owners/editors may update project data.
- Only project owners may delete projects and manage membership/invitations.
- Owners/editors/commenters may create comments; members may read them.
- Users may manage only their own saved/recent model records.
- Course/model links are publicly readable.
- Users may read their own AI usage; the quota-consumption function is executable only by `service_role`.

The application must continue to use authenticated user JWTs for normal project access. Never replace user-scoped access with service-role access for general CRUD.

## 4. Local-only data

Course drafts are stored in IndexedDB and are not represented in this relational schema. Browser-local drafts are isolated to the current browser profile and do not synchronize across devices. This limitation must be visible in product copy until a server-side course persistence model is approved and implemented.

## 5. Migration and operational rules

- Apply schema changes through versioned SQL migrations; do not rely on undocumented manual edits.
- Test RLS using separate owner, editor, commenter, viewer and unauthenticated identities.
- Treat invitation token lifecycle, expiry and one-time acceptance as security-sensitive.
- Review the quota function's UTC date semantics and concurrency behaviour when changing the limit.
- Add explicit indexes when query plans and data volume justify them.
- Keep schema documentation synchronized with `supabase/schema.sql`.
