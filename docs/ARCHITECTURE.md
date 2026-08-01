# Architecture

## Boundaries

```mermaid
flowchart LR
  UI[Next.js client workspace] -->|validated ticket ID| API[Route handler]
  API --> ENGINE[Deterministic resolution fixtures]
  ENGINE -->|Zod-validated envelope| STREAM[AI SDK 6 stream primitive]
  STREAM -->|NDJSON events| UI
  UI --> GATE[Human approval gate]
  GATE --> AUDIT[Ephemeral local audit trail]
```

The App Router page is server-rendered; the interactive support workspace is a feature-scoped client boundary. The route accepts only a known synthetic ticket ID and a fault-injection flag. The deterministic engine returns a complete, Zod-validated resolution. AI SDK 6's stream primitive emits typed metadata, text deltas, citations, suggestions, and completion events as newline-delimited JSON.

No database or model provider is required. This makes the public demo repeatable, free to operate, and safe from prompt or billing abuse. A production adapter can replace the fixture engine behind the same `Resolution` contract.

The repository also includes an optional Supabase/Postgres migration that models tenant membership, tickets, and approval audit events with row-level security. It is an implementation contract for a connected environment and is deliberately not enabled in the guest demo.

## Data flow

1. Operator selects one seeded ticket.
2. The route validates the request with `ResponseRequestSchema`.
3. The engine resolves an immutable answer/source/action fixture.
4. The response is streamed in ordered typed events.
5. The UI validates every event before rendering it.
6. Suggested actions remain inert until explicit approval.
7. High-risk actions require a second confirmation and never leave the browser.

## Extension seams

- Replace `resolveTicket` with retrieval and a model provider.
- Persist approvals through a server-side policy service using the included RLS schema.
- Store eval results and traces in a tenant-scoped database.
- Add authentication before any non-synthetic connector is enabled.
