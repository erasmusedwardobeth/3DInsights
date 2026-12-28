# 3DInsights API and Module Contracts

**Status:** Current route inventory; contracts are based on the current implementation.  
**Date:** 2026-12-28

## 1. HTTP API

All paths are relative to the application origin. Authenticated routes require a valid Supabase session unless explicitly stated otherwise.

| Endpoint | Method | Purpose | Auth |
|---|---|---|---|
| `/api/auth/register` | POST | Register email/password user; may set session cookies | Public with validation |
| `/api/auth/login` | POST | Authenticate and establish session | Public with validation |
| `/api/auth/logout` | POST | Clear session cookies | Session-aware |
| `/api/auth/session` | GET | Return/refresh session state | Session-aware |
| `/api/ai/spatial` | POST | Ask spatial assistant with bounded context and daily quota | Required |
| `/api/projects` | GET/POST | List/create account-backed projects | Required |
| `/api/projects/{id}` | GET/PATCH/DELETE | Read/update/delete a project subject to RLS | Required |
| `/api/projects/{id}/comments` | GET/POST | Read/create project comments | Required |
| `/api/projects/{id}/invites` | GET/POST | List/create project invitations | Required; owner for management |
| `/api/invites/{token}/accept` | POST | Accept an email-bound invitation | Required; matching email |
| `/api/workspace/models` | GET/POST/DELETE | Read/update saved/recent model activity | Required |

## 2. Spatial assistant contract

Request body:

```json
{
  "messages": [
    { "role": "user", "content": "Explain the selected model." }
  ],
  "context": {
    "model": {},
    "selection": {},
    "scene": {}
  }
}
```

The server accepts between 1 and 16 messages and rejects request bodies larger than 64,000 bytes. The provider adapter validates message content and context. A successful response contains `answer` and `remainingDailyRequests`.

Expected failure classes:
- 400 invalid or missing messages.
- 401 no authenticated user.
- 413 request too large.
- 429 daily quota reached.
- 502 upstream provider failure.
- 503 Supabase quota or provider configuration unavailable.

The quota is currently 20 requests per user per UTC day. Do not expose the service-role or provider key in the client.

## 3. Project contract

Create request fields:
- `title` (string, truncated to 120 characters; default title if blank)
- `modelUrl` (string, max 500 characters)
- `modelName` (string, max 160 characters)
- `description` (optional string, max 1000 characters)
- `notes` (optional string, max 10000 characters)
- `simulation` (optional JSON value)

The API maps camelCase request fields to the database's snake_case columns. Read/update/delete operations are user-scoped and RLS-enforced. A missing or inaccessible project is returned as not found to avoid disclosing private project existence.

## 4. Module contracts

| Module | Owns | Must not own |
|---|---|---|
| Three.js viewer | Model loading, scene, camera, controls, resize and resource lifecycle | Course persistence, AI calls, domain solver equations |
| CourseEditor | Tiptap document editing and HTML serialization | IndexedDB lifecycle or server authentication |
| Course draft layer | Draft shape, IndexedDB save/restore and preview state | Remote identity and authorization |
| Simulation module | Equations, integrator, parameters and metrics | Three.js rendering lifecycle |
| Supabase server adapter | Session verification and user/service-role requests | Client UI state |
| Spatial AI adapter | Provider protocol, prompt/context and timeout | Client credentials or direct browser provider calls |
| Asset manifest validator | File references, licence metadata and geometry bounds | Runtime model rendering |

## 5. Compatibility rules

- Preserve stable API request/response fields or version the contract before breaking changes.
- Keep secrets server-only.
- Use user JWTs for ordinary data access and RLS enforcement.
- Normalize provider errors; do not leak raw secrets or internal stack traces.
- Validate any user-supplied model URL and context before using them in external requests.
- Keep geometry units and physical verification status explicit.
