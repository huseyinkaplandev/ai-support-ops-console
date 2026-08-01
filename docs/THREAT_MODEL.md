# Threat model

## Assets

- Customer messages and account metadata
- Knowledge-base content
- Action authority for billing, access, and escalation
- Provider credentials and usage budget
- Evaluation and audit integrity

## Trust boundaries and controls

| Threat | Current demo control | Production requirement |
|---|---|---|
| Prompt injection | No untrusted retrieval or model execution | Content isolation, instruction hierarchy, adversarial evals |
| Unauthorized action | All actions are inert and approval-gated | Server-side policy engine, RBAC, signed approval event |
| Tenant data leak | Only bundled synthetic fixtures | Tenant-scoped queries, RLS, authorization tests |
| Secret exposure | No runtime secrets | Server-only secret store, rotation, secret scanning |
| Cost abuse | No paid provider | Auth, per-tenant quotas, rate limits, circuit breakers |
| Fabricated evidence | Fixed sources and citation coverage tests | Source allowlist, entailment checks, audit trace |
| Stream tampering | Client validates every event with Zod | TLS, auth-bound stream, event integrity/sequence checks |
| Script injection | No user-authored HTML; framework escaping; restrictive browser headers | Per-request CSP nonce at the deployment edge |

The public build intentionally does not connect to Supabase, a model provider, or a ticketing system. The UI is a proof of the product contract and failure behavior, not a claim of real customer deployment.
