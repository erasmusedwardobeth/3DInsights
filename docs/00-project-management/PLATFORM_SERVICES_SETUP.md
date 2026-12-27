# 3DInsights platform services setup

The app code now includes Supabase email/password authentication endpoints (including confirmation callback and refresh), a relational schema for spatial projects, saved/recent model activity and collaboration, and an atomic daily AI quota function. These services are deliberately fail-closed until credentials and schema are configured.

## Required Vercel environment variables

Set these in the Vercel project for Preview first, then Production after validation:

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase publishable/anon key.
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service-role secret. Server-side only; never expose with a `NEXT_PUBLIC_` prefix.
- `SPATIAL_AI_API_KEY`: server-side provider API key.
- `SPATIAL_AI_BASE_URL`: optional OpenAI-compatible API base URL; defaults to OpenAI.
- `SPATIAL_AI_MODEL`: model identifier enabled for the project.

No credentials are committed to Git. The Supabase project must be created and owned by the account owner. Apply `supabase/schema.sql` in its SQL editor and enable email confirmation / SMTP before inviting users. Configure redirect URLs for the preview and production domains.

## Account and project security

- Auth access and refresh tokens are stored in HttpOnly, Secure-in-production, SameSite=Lax cookies.
- Server routes verify the Supabase user; database access uses user JWTs and Row Level Security.
- The service-role key is restricted to server-side quota accounting.
- AI usage is atomically limited to 20 requests per user per UTC day by the database RPC.
- Project owner membership is created by a database trigger. RLS controls project and comment access.

## Collaboration semantics

The relational schema supports owner/editor/commenter/viewer membership, invitations and project comments. The app can create an email-bound invitation URL for an owner to send manually; the recipient must sign in with that exact email and accept within seven days. Automated email delivery still requires an email provider. Project comments are database-backed and refreshed by polling. Do not represent a copied snapshot URL as live collaboration. Realtime editing/presence requires enabling Supabase Realtime for the relevant tables and adding the client channel subscription.

## Local-first features

Until Supabase variables and schema are configured, local project drafts, simulation runs, CSV export and read-only snapshot links continue to work in the current browser. They are not account-backed and do not sync across devices.

## Deployment order

1. Create a Supabase project and configure email auth/SMTP.
2. Apply `supabase/schema.sql`.
3. Add the environment variables to Vercel Preview.
4. Deploy preview and test registration, confirmation, login, session refresh, RLS and quota enforcement.
5. Add the same variables to Production only after Preview passes.
6. Add an email provider before enabling project invitations.
