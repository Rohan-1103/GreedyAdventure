# AGENTS.md

Repository instructions for OpenAI Codex. Keep code modular, flat, and easy to explain and modify live during a 30-minute walkthrough.

## Operational Commands
- Install dependencies: `npm install`
- Dev server: `npm run dev`
- Type-check: `npx tsc --noEmit`
- Lint: `npm run lint`
- Production build: `npm run build`
- Push Drizzle schema to Neon: `npx drizzle-kit push`
- Seed ground truth data: `npx tsx src/db/seed.ts`
- Run tests (if configured): `npm test` (single file: `npx vitest run path/to/file.test.ts`)

## Architecture & Key Invariants
- **Core Stack:** Next.js (App Router), TypeScript, Tailwind CSS, Vercel AI SDK (`ai`, `@ai-sdk/react` `useChat`), DeepSeek V4.1 Flash (`deepseek/deepseek-v4.1-flash-1017` via Vercel AI Gateway or `@ai-sdk/deepseek` in fast non-thinking mode), Neon Serverless Postgres (`@neondatabase/serverless`), and Drizzle ORM (`drizzle-orm`).
- **Single Source of Truth (`data/greedy-adventures.json` -> Neon):** All destination facts, package prices, currencies (`฿`, `AED`, `₹`, `US$`), altitudes, durations, inclusions, blog guides, and media URLs come from `data/greedy-adventures.json` and seed into `destinations` and `packages`. `src/lib/data.ts` queries Neon first with automatic fallback to `data/greedy-adventures.json` if `DATABASE_URL` is unset locally.
- **Strict Grounding & Human Escalation:** `src/lib/ai/system-prompt.ts` must instruct the model to answer strictly from verified ground truth. When a question is unlisted or uncertain, the assistant must say so explicitly and invoke `offerHumanContact` (persisting leads to `callback_requests` via `POST /api/callbacks`).
- **Two-Step Booking Gate (Critical):**
  1. Never persist a booking inside `POST /api/chat` or inside a server-side tool `execute` handler.
  2. When a user wants to book, call the client-rendered `openBookingCard` tool to mount `<BookingCard />` with package details, jumper count, contact fields, and a date picker.
  3. Only when the user selects a date and explicitly clicks **Confirm Booking** may the client call `POST /api/bookings` to insert into `bookings`, then resolve the tool state via `addToolOutput`.
- **Context & Observability (`src/db/schema.ts`):**
  - Persist sessions and full `UIMessage` `parts` JSONB in `chat_sessions` and `chat_messages`, while slicing only the last **16 messages** (`messages.slice(-16)`) into `streamText`.
  - Log `promptTokens`, `completionTokens`, `cachedTokens`, `latencyMs`, `finishReason`, `toolsInvoked`, and calculated `estimatedCostUsd` (`$0.30/1M` input, `$1.20/1M` output) inside `streamText`'s `onFinish` hook to `llm_usage_logs`.

## Design & Brand Guardrails ("No AI Slop")
- Match `greedyadventures.com`: crisp white (`#FFFFFF`) and stone (`#F8F9FA`) surfaces, deep charcoal (`#111827`) headings, neutral slate (`#4B5563`) metadata, `#E5E7EB` hairline borders, and sky blue (`#0284C7`) reserved strictly for active/verified highlights.
- **Strictly Forbidden:** Orange, amber, violet, purple, or magenta hues; multi-color gradients; glowing borders or glassmorphism blurs; sparkle icons (`✨`) or cartoon robot avatars (use editorial icons and `https://greedyadventures.com`); default unstyled chat templates.

## Boundaries & "Never Touch" Rules
- **Immutable Logs:** NEVER edit, rewrite, reformat, or clean up `ai-log/prompts.md` or existing files inside `ai-log/`. Keep a synced copy of this file at `ai-log/AGENTS.md`.
- **Secrets:** Never hardcode credentials or commit `.env` / `.env.local`. Document placeholders (`AI_GATEWAY_API_KEY` or `DEEPSEEK_API_KEY`, `DATABASE_URL`) only in `.env.example`.
- **Component Isolation:** Keep Generative UI cards isolated in `src/components/chat/` (`PackageCard.tsx`, `MediaCard.tsx`, `BookingCard.tsx`, `HumanContactCard.tsx`) with clean TypeScript props for easy live editing.

## Definition of Done
Before marking any task complete:
1. Run `npx tsc --noEmit` and `npm run lint` with zero errors.
2. Verify `npm run build` succeeds cleanly for Vercel deployment.
3. Confirm `bookings` rows are written only after explicit user confirmation on `<BookingCard />` and every chat turn logs telemetry to `llm_usage_logs`.
4. Verify desktop and mobile UI against the forbidden-color and no-gradient guardrails.
5. Check `git status` to ensure no secrets or unintended edits to `ai-log/prompts.md` are staged.

## Reference Docs
- `intent.md` — Take-home requirements and rationale for `useChat`, DeepSeek V4.1 Flash, and Neon + Drizzle.
- `spec.md` — Brand tokens, scraped site sections, tool contracts, 7-table schema, and target file structure.
- `ai-log/planning-and-architecture.md` — Phased execution plan and structural reasoning.
