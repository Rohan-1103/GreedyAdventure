# Release status and walkthrough

## SPEC 13 — Release verification

The complete release suite passed on 7 December 2026. Evidence is in output/verification/release-checks.json: 17 checks covering catalog, TTL/LRU cache isolation, context budgets, provider/origin errors, grounded tools, schema/seed parity, confirmation/idempotency, session persistence, usage math, desktop/mobile chat/cards/confirmation/restoration, TypeScript, lint and production build.

Real public video playback is tested inside chat. Mocked streams/submission endpoints are explicitly separate from database tests and live inference. PGlite tests apply the actual migration and execute real submission services against isolated Postgres-compatible storage. No live customer bookings or callbacks were generated for QA.

Separate live Groq checks passed package lookup, verified destination media, client-only booking preview and unknown-medical human offer. Cross-user cache evidence: a fresh package request took 4,432ms; the second independent session was served from cache in 1,668ms, preserving separate transcripts and stable tool IDs. These timings are one observed sample, not a latency SLA. A generic media question asked which destination; the destination-specific follow-up correctly invoked showMedia.

Existing live checks verified server transcript retrieval, browser refresh, independent-cookie session isolation and aggregate-only dashboard output. Full history is retained while the model window stays at most 16 messages with a byte budget. Confirmation services reject forged prices/package IDs, past/impossible dates, unauthorized sessions, foreign origins and conflicting idempotency keys. Failed UI saves preserve fields without false receipts.

The runtime dependency audit reported zero known vulnerabilities. The original prompt log is unchanged. No private environment files are committed. Cache limitations and remaining physical-phone keyboard testing are disclosed in docs/caching.md and README.

## SPEC 14 — Submission and deployment

Repository: https://github.com/Rohan-1103/GreedyAdventure
Production domain: https://greedy-adventure.vercel.app

Vercel account was verified as rohangoswami1134@gmail.com. Project greedy-adventure is linked to this repository's main branch. After explicit user approval, the existing GROQ_API_KEY was imported as a Production-only Secret; its value was never displayed or committed. Existing production DATABASE_URL was retained.

Release commit f4ee859a18864ca18067d33ec521662f7ea2ccec deployed successfully and Vercel reported Ready. The public URL was verified with a real Groq package question, grounded THB prices, Neon session/transcript persistence, foreign-session rejection, desktop/mobile reload restoration and the aggregate-only dashboard. Evidence: output/verification/production-smoke.json and production-1440.png / production-375.png. No real booking or callback was submitted during this production smoke check; those write semantics were verified by the isolated service and mocked browser tests above.

The release includes a concise README, setup guides, source evidence, original assignment PDF, preserved AI records, new honest release notes and executable verification scripts. Git history retains the original first commit and the subsequent implementation/release commits without rewriting history. The production code is the verified runtime; the follow-up documentation commit records these deployment results.

## Thirty-minute walkthrough

1. 0–5 minutes: assignment, incremental SPECS, original AI guidance and honest log-completeness caveat. intent.md records founder approval for Codex instead of the PDF's Claude Code/Cursor requirement.
2. 5–10 minutes: responsive homepage, first-time-jumper question, native-currency package cards and in-chat video.
3. 10–20 minutes: canonical catalog, read-only tools, explicit Confirm Booking gate, idempotency, session-cookie isolation, restored receipt and usage dashboard.
4. 20–25 minutes: an unknown medical/policy question, human callback form, failed-save retry and no automatic external messaging.
5. 25–30 minutes: a small live edit to PackageCard typography or a system-prompt grounding rule, then relevant verification plus TypeScript/lint. Explain catalog/model/prompt cache invalidation.

## Current boundaries

No payment processing, live operator inventory, availability guarantee, automatic WhatsApp delivery, distributed cache/queue or customer authentication is claimed. A confirmed row records the user's confirmed request and still needs operator acceptance. TTL caches reset on cold starts and cannot prevent shared Groq organization rate limits across many users.

The existing ai-log files are immutable. ai-log/release-notes-2026-12-07.md is a new process note disclosing missing later raw prompt history, not a reconstructed log. Existing records were not tidied or rewritten.

## Chat pricing and currency update — 7 December 2026

Commit `853fd66` deployed successfully to the production site. Assistant text now renders safe Markdown; broad price questions use an untruncated price list rather than limited package cards. Package actions have a spaced source link and a right-aligned rounded Book Now button. Before the first question, visitors choose their country/region and display currency or opt into original currencies. Original prices remain canonical; sourced, dated estimates are presentation only.

The full release suite passed, including type-check, lint, production build, booking/callback safety, persistence, response reading position and new Markdown/price/currency tests. The deployed app passed the same controlled desktop/mobile price UI checks. A separate real Groq request returned all 12 canonical price rows, no package cards, a restored Neon transcript and live INR estimates from Frankfurter dated 7 December 2026. No booking or callback was submitted. Evidence: `output/verification/live-prices.json`, `live-prices.png`, `chat-prices-1440.png`, `chat-prices-375.png` and `release-checks.json`.

See [currency and price setup](currency-and-prices.md). No additional secret or database migration is needed. Native prices remain available during exchange-rate outages. Existing AI logs and the assignment PDF were verified unchanged; staged files were scanned for credentials before publication.
