# Relay Desk

A production-minded, deterministic support operations console built to demonstrate safe AI interaction patterns without a paid API, secret, or real customer data.

**Live demo:** [ai-support-ops-console.vercel.app](https://ai-support-ops-console.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js-16.2.11-111111) ![React](https://img.shields.io/badge/React-19.2.7-111111) ![AI SDK](https://img.shields.io/badge/AI_SDK-6.0.239-f04a24) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)

## Product proof

- Streams a cited answer through an AI SDK 6 stream primitive.
- Validates request, resolution, and every client stream event with Zod.
- Produces structured `tag`, `assign`, and `escalate` proposals.
- Requires human approval for all tools and a second gate for high-risk actions.
- Contains a fault drill with safe retry/recovery behavior.
- Shows an explicit synthetic reliability/evaluation dashboard.
- Works with seeded fixtures: no model key, database, or customer data.
- Includes an optional Supabase/Postgres tenant and approval-audit schema with RLS.

## Run locally

Requirements: Node.js 20.9+ and pnpm 10.

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000`.

## Verify

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

## Docker

```bash
docker build -t relay-desk .
docker run --rm -p 3000:3000 relay-desk
```

## Design and safety

- [Architecture](docs/ARCHITECTURE.md)
- [Threat model](docs/THREAT_MODEL.md)
- [Evaluation design](docs/EVALUATION.md)

## Scope

This is a public reference implementation. All tickets, policies, actions, latency figures, and evaluation results are synthetic. No claim is made that this build handles production customer traffic.
