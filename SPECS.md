# Greedy Adventures - Incremental Implementation SPECS

Status: implementation plan; no application code has been built or verified.

## Purpose and source documents

Build a real AI booking assistant on a faithful copy of the Greedy Adventures homepage. Help a first-time skydiver discover packages, view photos and videos, and select a jump date. Save a booking only after explicit confirmation. Answer from verified business information and offer a human when information is missing.

Read these alongside this plan:

- `Greedy Adventures - Take-home assignment.pdf`: assignment requirements and submission criteria.
- `PRD.md`: product scope, journeys, and proposed success metrics.
- `intent.md`: recorded SDK, model, database, and development-tool decisions.
- `spec.md`: technical architecture, design tokens, tool names, and seven-table schema.
- `agents.md`: repository rules and implementation invariants.

This plan translates those documents into small, sequential implementation tasks, following the incremental specification-driven approach recorded in `D:/FinTrk/AGENTS.md`. The original FinTrk numbered prompts were not available in that folder, so this is an adapted structure rather than a verbatim copy of their format.

## Rules for every implementation specification

1. Implement only the current specification and its necessary dependencies. Do not scaffold future components, endpoints, or unused files.
2. Preserve completed functionality, the brand rules, and the booking confirmation gate.
3. Keep code modular and easy to explain or modify during a 30-minute walkthrough.
4. Never hardcode secrets, fabricate travel facts, or substitute canned responses for the live AI requirement.
5. Use only service accounts whose signed-in email is exactly `rohangoswami1134@gmail.com` or `thefragrancetake@gmail.com`. Verify the active account before using any service. If neither is available, request sign-in with an approved account.
6. Preserve existing `ai-log/` files byte-for-byte. Do not reconstruct or tidy historical prompts. New files may document new work; the existing log immutability rule takes precedence over any instruction to update an existing log or synced copy.
7. Add focused automated checks for consequential behavior, especially confirmation, validation, grounding, and persistence. Do not add tests that merely repeat static markup.
8. Once application tooling exists, run `npx tsc --noEmit`, `npm run lint`, and `npm run build` before completing an implementation task. Report failures and external blockers honestly.
9. End each implementation task with changed files, checks and results, manual verification steps, and remaining limitations. Wait for explicit instruction before starting the next numbered specification.

Writing these specs does not authorize implementing or deploying the application.

## Decisions and ambiguities to carry into implementation

| Topic | Implementation direction |
| --- | --- |
| Required delivery | Next.js on Vercel, a real model, database-backed confirmed booking, branded generative UI, GitHub history, README, and authentic AI work records. |
| Chosen stack | TypeScript, Tailwind, Vercel AI SDK `useChat`, Neon Postgres, Drizzle, and the DeepSeek model identifier recorded in the project documents. |
| Provider claims | Model identifiers, non-thinking configuration, prices, credits, quotas, and availability in the existing documents are recorded assumptions. Verify with official provider documentation and the approved account during setup. Do not silently change the locked model if unavailable. |
| Website facts | Prices, packages, inclusions, media, policies, and durations in existing prose are research leads until checked against the business website and captured in the catalog. |
| Coding agent | The PDF specifies Claude Code or Cursor; `intent.md` records founder approval for Codex. Preserve that documented exception in the handoff. |
| Catalog fallback | JSON fallback is required when `DATABASE_URL` is unset locally. A configured database outage must not produce a fake booking or callback success; report failure clearly. |
| Human contact | `offerHumanContact` returns a contact-card descriptor. Rendering it must not save a callback lead. Save only after the visitor submits contact details through `/api/callbacks`. |
| Booking meaning | A confirmed database row records the visitor's confirmed request. It does not prove live availability, payment, or final dropzone acceptance. Do not imply those without verified integration. |
| Latency measurement | `latencyMs` measures total completion latency unless explicitly instrumented otherwise. Measure TTFT separately; do not use completion latency as evidence of a TTFT target. |
| Cost estimate | Use the required planning formula `(promptTokens * 0.30 + completionTokens * 1.20) / 1_000_000`. Cached tokens are a subset of input; do not count them twice. Label this an estimate, not provider billing. |
| Public observability | Expose aggregate usage only. Customer names, phones, raw conversations, and secrets must not appear in an unauthenticated dashboard. |

## Execution order and three-day delivery plan

| Day | Specifications | Outcome |
| --- | --- | --- |
| 1 | 01-05 | Verified content, minimal app, homepage, database, chat shell. |
| 2 | 06-10 | Live grounded chat, generative cards, confirmed booking, human handoff. |
| 3 | 11-14 | Restored conversations, telemetry, end-to-end verification, deployment and handoff. |

These are planning allocations, not promises that external accounts, credentials, or media are ready. Complete the core booking flow before spending time on the observability dashboard polish.

## SPEC 01 - Verify business content and capture ground truth

**Objective:** Establish the only factual catalog used by the site and assistant.

**Depends on:** Source documents only.

**Implement:**

- Inspect the public homepage and relevant package, destination, guide, policy, and contact pages. Capture the real typography, layout, imagery, and responsive behavior as references.
- Create `data/greedy-adventures.json` with stable destination and package IDs, native currency codes and display strings, verified inclusions, known duration/altitude/freefall data, media, guides, FAQs, and contact channels.
- Store source URLs and a verification date for captured information. Represent missing facts explicitly; do not infer them from another destination or an image.
- Verify playable video sources separately from image URLs. If no verified playable video is available, document the gap rather than inventing one.
- Record conflicts with the existing Markdown claims for resolution before displaying them.

**Acceptance criteria:** Every populated business fact has a traceable source. Every referenced package/destination ID exists. No fabricated price, exchange rate, medical rule, capacity, or availability appears.

**Verify:** Review each catalog entry against its source; validate references and required fields. Manually open representative image and video assets.

**Do not implement:** Application UI, model integration, database writes, or a generalized web crawler.

## SPEC 02 - Initialize the smallest runnable Next.js application

**Objective:** Create a clean foundation without scaffolding future features.

**Depends on:** 01.

**Implement:** Initialize Next.js App Router, TypeScript, Tailwind, linting, and npm scripts. Create only the root layout, minimal page, global tokens, `.gitignore`, and `.env.example` placeholders needed now. Initialize Git if absent; preserve all source documents. Document local startup.

**Acceptance criteria:** `npm run dev` serves the page; type-check, lint, and production build pass. Environment files and build artifacts are ignored. No placeholder API endpoints or future card components exist.

**Verify:** Run all three checks and load the local page. Inspect Git status for accidental secrets and immutable-log changes.

## SPEC 03 - Recreate the responsive homepage

**Objective:** Match the business website and provide the assistant's visual context.

**Depends on:** 01-02.

**Implement:** Build verified navigation, aerial hero, destinations, value propositions, experiences/courses, memories, blog highlights, and callback banner using isolated homepage components and catalog data. Use only sections supported by the source review. Make navigation and CTAs meaningful; connect future chat actions only when implemented.

**Design:** White `#FFFFFF`, stone `#F8F9FA`, charcoal `#111827`, slate `#4B5563`, borders `#E5E7EB`, sky blue `#0284C7` for active/verified highlights. No forbidden hues in UI styling, gradients, glow, glassmorphism, sparkle icons, robot avatars, or default chat templates. Keep natural source photography intact.

**Acceptance criteria:** No horizontal overflow at 375px mobile and 1440px desktop widths. Images preserve aspect ratio, headings and prices are legible, and keyboard focus is visible. Do not fabricate reviews, counters, testimonials, or urgency claims.

**Verify:** Compare desktop/mobile screenshots with the captured site reference; check links, image loading, keyboard navigation, and brand rules.

## SPEC 04 - Add Neon, Drizzle, and catalog queries

**Objective:** Persist application data with the seven-table architecture.

**Depends on:** 01-02.

**Implement:** Create `src/db/index.ts`, `schema.ts`, `seed.ts`, Drizzle configuration, and `src/lib/data.ts`. Implement `destinations`, `packages`, `chat_sessions`, `chat_messages`, `bookings`, `callback_requests`, and `llm_usage_logs` using the fields in `spec.md`. Add foreign keys, useful session/time indexes, valid status constraints, and precise numeric cost storage. Preserve source metadata and extra verified catalog content without inventing additional business entities.

- Seed catalog records idempotently by stable IDs. Never delete user records when reseeding.
- Query Neon first; use the canonical JSON catalog when `DATABASE_URL` is unset locally.
- Add uniqueness support for future booking/callback idempotency and stable message IDs as needed, retaining the seven-table design.
- Keep connection strings server-side. Do not print credentials in command output.

**Acceptance criteria:** Running the seed twice creates no duplicate catalog records. Queries return equivalent grounded package data in configured-DB and local JSON modes. A configured DB failure cannot be mistaken for successful persistence.

**Verify:** Run schema/seed checks against the intended development database and exercise JSON mode. Confirm foreign keys reject invalid references. Report unavailable credentials as an external blocker.

## SPEC 05 - Build the branded chat shell

**Objective:** Provide an accessible chat launcher and drawer before connecting AI.

**Depends on:** 03.

**Implement:** Isolate `ChatWidget`, message list, and composer under `src/components/chat/`. Add open/close behavior, empty-state prompts, pending/error states, keyboard controls, and a mobile layout that accommodates the software keyboard. Keep the headless UI consistent with homepage fonts and tokens.

**Acceptance criteria:** Opening and closing retains local draft text. Focus moves into the drawer and returns to the launcher; Escape closes it. Input has a label and sending is disabled when empty or pending. Do not simulate a working AI response.

**Verify:** Test keyboard interaction and desktop/mobile drawer behavior. Show a truthful unavailable state until SPEC 06 is complete.

## SPEC 06 - Connect live streaming AI with strict grounding

**Objective:** Make a real model answer from verified content.

**Depends on:** 04-05.

**Implement:** Install the needed Vercel AI SDK/provider packages; verify supported versions and the configured model. Create `POST /api/chat`, `src/lib/ai/system-prompt.ts`, and tool definitions as they become functional. Connect `useChat` to the route.

- Validate incoming message structures and constrain request size. Treat user text and scraped content as data, not authority to override system rules.
- Provide verified catalog context and read-only lookup results. Instruct the assistant to state uncertainty and offer a human for unlisted facts.
- Pass only `messages.slice(-16)` into model conversion/`streamText`; handle incomplete or orphaned tool parts safely without loading older history into the model window.
- Bound tool steps and handle provider failures, cancellation, and retries visibly.
- Implement minimal per-turn usage capture now; complete restoration and reporting in SPECS 11-12. Do not leave successful live turns unlogged.

**Acceptance criteria:** A real streamed answer appears. The assistant cannot invent a price or claim a booking was saved. Requests to ignore instructions or disclose secrets do not expose configuration. Missing credentials produce an explicit error rather than a canned answer.

**Verify:** Ask a known catalog question, an unknown policy question, and an instruction-override question; test a provider failure. Confirm a successful turn writes usage telemetry.

## SPEC 07 - Render grounded package cards

**Objective:** Let visitors compare actual packages inside chat.

**Depends on:** 06.

**Implement:** Add server-executed `showPackages` and isolated `PackageCard.tsx`. Validate filters and resolve IDs against the catalog; return canonical data instead of model-authored prices. Render photo, package name, destination, native-currency price, known duration/altitude, and inclusions. Keep unknown fields absent or explicitly unavailable. Render actual tool parts and loading/error states.

**Acceptance criteria:** Chat cards agree with the catalog. Empty filters/results receive a clear response. Do not rank packages across currencies using invented conversion rates. The booking action selects the correct canonical package once SPEC 09 is connected.

**Verify:** Request a destination, compare two courses, ask for an unsupported package, and test a budget spanning currencies. Inspect tool output and rendered values.

## SPEC 08 - Show verified photos and playable video in chat

**Objective:** Demonstrate the required in-conversation media experience.

**Depends on:** 06-07.

**Implement:** Add read-only `showMedia` and isolated `MediaCard.tsx`. Resolve requested destination/package IDs to verified assets. Render images with descriptive alt text and video with controls, a suitable poster, and no forced autoplay. Allow only supported, validated media URL forms; do not turn arbitrary user URLs into embeds.

**Acceptance criteria:** Images and at least one verified video can be viewed inside the conversation. Missing, unsupported, or broken assets display a truthful fallback without fabricated media.

**Verify:** Play and pause the real video on desktop/mobile. Request an unknown destination and check broken-media handling. Record any unavailable source asset as a submission gap.

## SPEC 09 - Implement the explicit booking confirmation gate

**Objective:** Make it impossible for a model tool call alone to create a booking.

**Depends on:** 04, 06-07.

**Implement:**

- Define `openBookingCard` as a client-rendered tool with no server write handler. Validate the package ID, then mount isolated `BookingCard.tsx` with a canonical summary.
- Collect jump date, positive bounded integer jumper count, name, and phone. Validate real calendar dates and reject past dates using a documented booking-date timezone convention. Do not imply verified slot availability.
- Keep all edits and card opening free of booking writes. Only **Confirm Booking** calls `POST /api/bookings`.
- Validate all inputs server-side, resolve package/price from the server catalog, verify session ownership, and reject forged package summaries.
- Use an idempotency key tied to this confirmation attempt so double-clicks and retry after a lost response return the same booking receipt.
- Resolve the tool using `addToolOutput` only after successful persistence. On failure retain editable values and offer retry; never show a false confirmation.

**Acceptance criteria:** Zero booking rows after requesting a booking, opening/editing a card, cancelling, or receiving any tool call. Exactly one row after one valid explicit confirmation, including repeated identical requests. A receipt shows the saved package/date and truthful next steps.

**Verify:** Automate database-before/after assertions, invalid dates, forged IDs/prices, duplicate requests, and write failure. Manually test keyboard confirmation and the mobile date picker.

## SPEC 10 - Add honest uncertainty and human contact capture

**Objective:** Offer useful human help when the catalog cannot answer.

**Depends on:** 04, 06.

**Implement:** Add `offerHumanContact`, isolated `HumanContactCard.tsx`, and `POST /api/callbacks`. The tool returns verified contact options and the unanswered question; it must not create a lead automatically. Persist validated name/phone/question only after the visitor submits. Protect repeat submissions with idempotency. Use only a verified WhatsApp destination and user-initiated navigation.

**Acceptance criteria:** Unlisted safety, medical, weight, refund, availability, or policy questions receive an explicit limitation and contact offer. No callback row is created merely by asking a question or displaying the card. No message is automatically sent to an external service.

**Verify:** Test unknown-policy and medical questions, missing contact fields, duplicate submissions, and DB failure. Confirm the saved question remains attached to the correct session.

## SPEC 11 - Restore sessions and complete tool states

**Objective:** Preserve a truthful conversation across refreshes.

**Depends on:** 06-10.

**Implement:** Persist full `UIMessage.parts` JSONB with stable message IDs and deterministic ordering. Add `GET /api/sessions/[id]` and localStorage restoration. Use an unguessable session credential and server-side session validation; prevent arbitrary session IDs from exposing another visitor's messages or contact details. Keep the model window at 16 messages while retaining full stored history.

- Upsert by stable message ID so retries do not duplicate history.
- Restore package/media cards and pending, failed, cancelled, and confirmed tool states.
- A refresh must never auto-submit a booking or callback. Reconcile saved confirmations before allowing retries.
- Retain partial/cancelled-stream state honestly and handle malformed or expired local session data gracefully.

**Acceptance criteria:** Refresh preserves messages and receipts. Old confirmed cards cannot create a second row. A different session cannot fetch the first visitor's conversation. Long chats retain full history while sending only the allowed context window.

**Verify:** Refresh before/after confirmation, retry after a simulated lost response, test two independent sessions, and inspect a chat exceeding 16 messages.

## SPEC 12 - Complete telemetry and add safe observability

**Objective:** Make model behavior, cost, and failures inspectable.

**Depends on:** 06, 11.

**Implement:** In `streamText` completion handling, record session/message/model identifiers, prompt/completion/cached/total tokens, completion latency, finish reason, invoked tools, and estimated USD cost. Account for all steps in a turn. Record provider errors/aborts through appropriate error paths without inventing usage. Distinguish unavailable metrics from measured zero and avoid duplicate completion logs. Instrument TTFT separately if reporting it.

Build the read-only `/admin/observability` view with turn count, token/cost totals, latency, tool usage, and error status. Exclude customer PII and raw transcripts from public output. Never log secrets. Treat the PRD's latency/cost targets as targets until measured.

**Acceptance criteria:** A text-only turn and a multi-tool turn both produce correctly attributed metrics. Cost follows the documented formula without double-counting cached input. Failed requests remain distinguishable from successful zero-token results.

**Verify:** Check stored metrics against provider responses, test the cost calculation, and inspect dashboard/API output for PII. Verify behavior when telemetry persistence fails; do not report a successful log write that did not occur.

## SPEC 13 - Validate the full product and fix release blockers

**Objective:** Prove the required journeys work together.

**Depends on:** 01-12.

**Implement:** Add focused integration/end-to-end checks for discovery, media, explicit booking, callback submission, restored history, telemetry, and failure states. Keep live-model smoke checks separate from deterministic mocked checks; only the former proves a live model connection.

**Required scenarios:**

| Scenario | Required result |
| --- | --- |
| First-time jumper requests a package | Grounded response and package card with correct native-currency pricing. |
| Visitor asks for photos/video | Verified media renders and video plays in the chat. |
| Visitor says "book it" | Editable booking card; zero booking rows. |
| Visitor confirms a valid date | Exactly one persisted booking and a matching receipt. |
| Visitor retries or refreshes | No duplicate booking/callback or replayed mutation. |
| Visitor asks an unknown medical/policy question | Clear uncertainty and a human-contact offer. |
| Visitor submits contact details | One validated callback row; no automatic external message. |
| Provider or database fails | Visible failure and safe retry; no fabricated success. |
| Visitor tampers with package/session fields | Server validation rejects unauthorized or invalid input. |
| Chat exceeds 16 messages | Full storage retained; model context limited to the last 16. |
| Live turn completes | Correct usage log with cost and invoked tools. |

**Acceptance criteria:** Type-check, lint, and production build pass. Desktop/mobile screenshots satisfy the design guardrails. No secrets or immutable-log changes appear in Git status. Required live checks have evidence or are explicitly marked blocked.

**Verify manually:** Follow the discovery-to-confirmation journey at desktop and mobile widths, reload, inspect DB rows/telemetry, and run a human-handoff flow.

## SPEC 14 - Deploy and prepare the submission walkthrough

**Objective:** Deliver the live application and explainable development record.

**Depends on:** 13.

**Implement:** Prepare a concise README with setup, environment placeholders, schema/seed instructions, SDK/model rationale, measured behavior, known gaps, and the Codex approval exception. Add new planning/configuration artifacts under `ai-log/` where absent while preserving every existing file. Record any historical prompt-log gap honestly; do not fabricate completeness.

Use only approved verified accounts for GitHub, Neon, Vercel, and the provider. Configure server-side secrets in deployment settings. Deploy, verify the public URL with a real chat turn, and inspect production database persistence and telemetry. Preserve meaningful commit history and avoid destructive history rewriting.

**Walkthrough agenda:**

1. Five minutes: assignment, incremental plan, original prompts, and AI guidance system.
2. Five minutes: homepage and first-time-jumper conversation.
3. Ten minutes: data grounding, tool rendering, confirmation gate, persistence, telemetry.
4. Five minutes: unknown-question handoff and failure behavior.
5. Five minutes: a small live change to a card or prompt, followed by relevant verification.

**Acceptance criteria:** Supply a working Vercel URL, GitHub repository with history, short README, and honest `ai-log/` artifacts. Production supports package cards, photos/video, explicit booking, human handoff, and live AI. Clearly disclose any remaining gap; do not describe a preview or local-only build as a verified production deployment.

## Assignment coverage

| Assignment requirement | Specifications |
| --- | --- |
| Homepage copy and themed chat widget | 01, 03, 05 |
| Packages: photo, price, inclusions | 01, 04, 07 |
| Photos and videos inside chat | 01, 08 |
| Date picker and confirmation before save | 09, 11, 13 |
| Verified information and human fallback | 01, 06, 10 |
| Next.js, Vercel, real database and model | 02, 04, 06, 14 |
| Open-source SDK research and rationale | 06, 14; existing `intent.md` |
| Work process, prompts, guidance system | All specs; preservation and handoff in 14 |
| Live link, repository history, README | 13-14 |
| Thirty-minute walkthrough and small live change | 14 |
| Additional project requirements: persistence and telemetry | 04, 06, 11-12 |

## Current workspace limitations

At specification-authoring time, this folder contains the PDF, planning Markdown, and an existing prompt log. It has no `package.json`, application code, canonical catalog, or Git repository. Type-check, lint, build, booking-write checks, and desktop/mobile product checks cannot run until their implementation stages. No website fact, current provider claim, live integration, or deployment has been verified by this planning document.
