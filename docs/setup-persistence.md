# SPEC 11–12 setup and verification

## Setup

No new credentials, schema push or seed are required. Existing Neon tables, DATABASE_URL and GROQ_API_KEY are used. Restart npm run dev if necessary. Use only approved accounts in service consoles.

## SPEC 11 — Session restoration

Chat loads GET /api/sessions/current on startup. localStorage stores only ga_session_id, not credentials or contact fields. The unguessable credential stays in an HTTP-only SameSite cookie. GET /api/sessions/[id] verifies cookie ownership; copied IDs cannot read another session. Responses are private/no-store. Expired/missing cookies start a fresh session while existing server records are retained. Database restoration errors block sending rather than silently discarding history.

Full UIMessage parts are persisted as JSONB under stable session-scoped message IDs. Reads order by creation time and a stable secondary ID. Full stored history is retained; only the last 16 server messages, further bounded by the existing byte budget, reach the model. Trusted tool state is summarized without contact fields. Client-authored assistant/tool outputs are not authoritative model history.

Cards reconcile stable idempotency keys through GET /api/confirmations before submission is enabled. After a lost HTTP response or refresh, a saved booking/callback displays its existing receipt with zero automatic POSTs. Model-generated booking-card cancellation is saved through a session-authenticated, cancellation-only PATCH, which cannot manufacture a confirmation or cancel an already saved booking. Package buttons use stable message/tool/package keys so re-opening them also checks the saved request.

Partially streamed tool inputs restore as interrupted rather than an endless loader. Stopped streams save partial content with an interruption label. Unsaved form fields may clear on reload: names and phones are never persisted in localStorage. A visible form does not imply a saved request.

### Manual check

1. Send a question, reload, and reopen chat. Messages and package/media cards should remain.
2. Open a booking and reload before confirming. No booking row should exist; the pending card returns.
3. Confirm a legitimate request, reload, and reopen: the existing reference returns without a duplicate. Repeat for callback submission.
4. Cancel an unsaved model-generated card, reload, and check the cancelled state.
5. Use another browser profile: it must not read the first session even with its ID.
6. Stop a stream and reload: partial saved content is marked interrupted without auto-retry or submission.

## SPEC 12 — Usage and dashboard

Open /admin/observability locally or after deployment. It is a read-only public aggregate view: request/error counts, token and cached-input totals, estimated cost, completion latency and tool counts. No customer contact tables, raw messages, session identifiers, raw provider errors or secrets are rendered. Refresh updates the figures.

A usage row starts before inference. Finish/error/abort hooks share one terminal write to prevent duplicate lifecycle rows. Completed turns use aggregate provider usage; cached input is a subset, not extra tokens. Missing metrics remain null, distinct from measured zero. Errors/aborts have safe status and nullable usage. The assistant message is linked by foreign key after persistence. If the process dies midstream, a row may remain in-progress: that means incomplete, not measured success.

Cost uses current configured GPT OSS rates: $0.33/M uncached input, $0.17/M cached input, $0.71/M output. Historical estimates stay unchanged. Completion latency is not TTFT; no TTFT target achievement is claimed. Telemetry write failures produce a sanitized server error and propagate, rather than claiming a successful log write.

## Verification

With npm run dev in another terminal, run npm run verify:persistence, npm run verify:usage, npm run verify:restoration, npm run verify:submissions, npx tsc --noEmit, npm run lint and npm run build.

PGlite tests cover 30-message retention, stable IDs, session-scoped queries and full tool JSONB. Mocked desktop/mobile tests restore receipts and callbacks across reload with zero submission POSTs. Usage tests cover cache/cost math, null versus zero, concurrent terminal-hook deduplication and failed-write propagation.

A live check verified one Groq greeting, saved transcript, browser refresh, isolation between independent cookie contexts and aggregate-only dashboard rendering. Only synthetic session/chat/usage records were created, no booking or callback records. Physical keyboard behavior, real customer confirmation/reload and a forced production-process crash were not exercised. Screenshots: output/verification/restored-1440.png, restored-375.png and observability.png.

Existing secrets and original AI logs remain unchanged. No migration, destructive cleanup, commit or push is required for this implementation.
