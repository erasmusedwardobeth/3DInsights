# 3DInsights Risk and Technical-Debt Register

**Status:** Baseline; update with each material implementation or release decision.  
**Date:** 2026-12-28

| ID | Risk / debt | Impact | Likelihood | Mitigation / exit criteria | Owner/status |
|---|---|---|---|---|---|
| R-01 | GitHub main ruleset enforcement is disabled | Production branch can be changed without intended controls | High | Enable main ruleset; require PR and CI; block deletion/force push; verify read-back | Owner action; issue #13 |
| R-02 | Dev ruleset is not configured | Integration branch may accept unreviewed or failing changes | High | Add PR and required CI check; require up-to-date branch; verify | Owner action; issue #13 |
| R-03 | Production course-builder runtime failure is not yet verified against a new deployment | Route may still fail in production | High | Verify dev preview route and logs, then retest only after owner-approved release | Open; issue #44 |
| R-04 | Course drafts are browser-local | Data is not shared or synchronized across devices | Medium | Owner decision on server persistence; design course schema/API if required | Open; issue #4 |
| R-05 | Supabase schema/configuration may not be fully activated | Account-backed features can fail closed | Medium | Apply schema, verify Preview env and auth/RLS workflows with test identities | Deployment verification |
| R-06 | AI provider is optional and may be unconfigured | Assistant returns service unavailable | Medium | Configure provider key/model only when budget, quotas and privacy policy are approved | Deferred |
| R-07 | Comments use polling, not realtime | Collaboration is not live | Medium | Add Realtime channels and presence only with an explicit collaboration requirement | Deferred |
| R-08 | Model bounds use glTF scene units | Users may mistake scene units for physical dimensions | High | Label units/status; independently measure physical scale before engineering claims | Ongoing |
| R-09 | Some model assets have non-commercial licences | Commercial distribution could violate licence terms | High | Keep restricted assets excluded from commercial distribution; preserve attribution | Ongoing |
| R-10 | Video provenance is unverified | Redistribution rights are unknown | Medium | Identify source/creator/licence before redistribution | Ongoing |
| R-11 | Browser WebGL support varies | Viewer may fail on unsupported devices | Medium | Visible fallback/error state; test supported browser/device matrix | Ongoing |
| R-12 | Asset parsing is performed on third-party files | Malformed or large files can affect performance or security | Medium | Bound file size and isolate future upload/conversion pipeline | Future ingestion scope |

## Technical debt priorities

- **P0:** activate and verify repository branch rulesets; prove the course-builder route fix on a new deployment; keep CI checks mandatory.
- **P1:** establish RLS integration tests using distinct roles; formalize course persistence decision; improve geometry metadata validation.
- **P2:** automated email delivery, Realtime presence, larger simulation domains, upload/asset ingestion and XR adapters.

## Release blockers

Do not promote to production while the production route issue is unverified, branch protection is not enforced, required CI is failing, or the owner has not accepted the local-only course draft limitation.
