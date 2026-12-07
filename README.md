# Greedy Adventures AI booking assistant

A responsive Greedy Adventures homepage with grounded streaming chat, package/photo/video cards, explicit booking confirmation, human callback capture, restored conversations and aggregate usage reporting.

Repository: https://github.com/Rohan-1103/GreedyAdventure
Production domain: https://greedy-adventure.vercel.app (current release status: docs/release.md).

## Run

Use Node.js 24. Run npm ci, then npm run dev; open http://127.0.0.1:3000. Without credentials the homepage uses JSON; live chat needs private DATABASE_URL and GROQ_API_KEY in ignored .env.local. Placeholders are in .env.example. Never commit real credentials.

For a new Neon development database run npm run db:push (review changes), npm run db:seed, then npm run verify:neon. Existing seeded databases need no migration for this release. Use only the approved accounts in agents.md.

## Verify

Leave the dev server running in another terminal and run npm run verify:release. It covers catalog/cache/grounding checks, isolated Postgres integrity tests, mocked browser journeys, real public video playback, type-check, lint and build. It does not call the live model or create customer bookings.

Live smoke checks are separate: node scripts/verify-live-cache.mjs verifies real Groq package output and cross-session reuse. npm start serves the production build after stopping the dev server.

## Why this stack

- Next.js App Router, TypeScript and Tailwind provide a small deployable full-stack application with shared brand styling.
- Vercel AI SDK (ai and @ai-sdk/react) is open-source and headless, supporting streaming and custom tool cards without imposing a default chat template. Client-rendered booking tools wait for explicit confirmation.
- Groq openai/gpt-oss-120b is the current user-selected live model. It replaced DeepSeek/Gateway after Gateway billing verification blocked use. Low reasoning and one model generation per turn control the observed 8,000 TPM allowance; shared minute limits still apply.
- Neon and Drizzle provide seven relational tables, JSONB message/tool parts, source metadata, scoped idempotency constraints and precise cost estimates.
- intent.md records founder approval for Codex as an exception to the PDF's Claude Code/Cursor wording. Original AI records remain unchanged.

## Correctness and caching

The versioned JSON catalog is the factual source; database reads take precedence. Unknown facts remain unknown and trigger a human offer. Source destination starting prices sometimes differ from detailed package prices; docs/source-review.md records the discrepancies.

Model tools cannot insert bookings or callbacks. Only Confirm Booking or Request Callback invokes the validated session-authenticated write endpoint. Retries return existing references. A booking is the visitor's confirmed request, not payment, guaranteed inventory or operator acceptance. No external message is automatically sent.

Exact public first-turn answers use a bounded five-minute instance-local cache. Private/follow-up/booking/callback/error/aborted states are excluded. Keys include catalog, prompt and model fingerprints. Catalog reads cache for 30 seconds; preview/booking confirmation paths read fresh data. Hits preserve separate visitor transcripts and log zero provider usage. This is not a distributed cache or shared rate limiter; see docs/caching.md.

## Deployment and handoff

Vercel imports main from this repository. Configure private production DATABASE_URL and GROQ_API_KEY, then deploy/redeploy. Local .env.local is not uploaded automatically. Schema pushes and seeds never run during builds.

See docs/release.md for release evidence and the 30-minute walkthrough, docs/setup-ai.md for Groq, docs/setup-confirmations.md for booking/callbacks and docs/setup-persistence.md for sessions/usage. Public aggregate metrics are at /admin/observability, with no customer PII or transcripts.

For complete price lists, formatted chat responses and location-based currency estimates, see [currency and price setup](docs/currency-and-prices.md). Currency estimates need no additional key or database migration.

Known limits: per-instance caches reset on cold start; no distributed queue, payments, live inventory, operator integration or automatic WhatsApp delivery. Physical phone keyboard testing remains pending. New release notes disclose historical prompt-log gaps rather than fabricating missing prompts.
