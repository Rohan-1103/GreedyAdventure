# Groq GPT OSS 120B setup — SPEC 06–08

The app now calls Groq directly through `@ai-sdk/groq`, using `openai/gpt-oss-120b` with low reasoning effort and sequential tool calls. This replaces DeepSeek/Vercel Gateway at the user's request. Gateway billing verification and `AI_GATEWAY_API_KEY` are no longer required.

## Configure locally

1. Sign into https://console.groq.com with exactly `rohangoswami1134@gmail.com` or `thefragrancetake@gmail.com`. Verify the email before using the service.
2. Create a key for the intended Groq project. Keep it private and confirm that GPT OSS 120B is permitted for the project.
3. Add `GROQ_API_KEY` to your private `.env.local`, keeping the existing `DATABASE_URL`. The placeholders are in `.env.example`. Never paste the real key into chat or commit it. Any old Gateway key is ignored by the application.
4. Stop the dev server with Ctrl+C, then run `npm run dev` again. Refresh the page.
5. Ask “Show Pattaya tandem packages”, then “Show skydiving photos and videos”. Check real cards, text and playback. Ask an unknown medical/policy question and verify honest human escalation.
6. Inspect Neon `llm_usage_logs` for model ID `openai/gpt-oss-120b`, usage, tool names and completion latency. Bookings are written only after Confirm Booking; callback leads only after Request Callback. Merely opening either card must leave these tables unchanged.

## Vercel

Add `GROQ_API_KEY` privately to the intended Vercel environment alongside `DATABASE_URL`, then redeploy. Vercel hosts Next.js; AI calls go directly to Groq. Local `.env.local` is never automatically uploaded.

## Limits and verification

### Groq 8,000 TPM budget

The route no longer sends the full catalog JSON. It supplies compact destination IDs and selected verified FAQs, while packages/media come from server tools. History is capped at 1,800 UTF-8 bytes within the last 16 messages; an oversized current question is rejected before calling Groq. Full incoming messages remain persisted. Detailed package cards show at most four results per lookup. Price questions use the separate `showPrices` tool, which returns every matching price without a card limit. General/all-price questions include all destinations; destinations without verified prices are identified explicitly.

Each turn uses one model generation with an 800-token output cap and no automatic provider retries. Server tool results render directly without another model generation consuming the same minute's allowance. `npx tsx scripts/verify-context-budget.ts` checks a conservative budget including schemas, history, output and framing reserve (under 8,000 tokens). This limits individual request size, not aggregate usage across concurrent requests, users or other applications sharing your Groq organization. After a rate-limit error, wait at least 60 seconds before retrying; do not repeatedly click Retry. Higher throughput requires higher account limits or a shared distributed queue.

Groq lists this model with tool-use support. Its listing and tool-use capability were checked against https://console.groq.com/docs/model/openai/gpt-oss-120b. Your Groq project must have access to this exact model. Account-specific access and rate limits still require a live key. Missing/invalid keys, rate limits and unavailable model permissions produce explicit safe errors. No alternative provider/model is silently substituted.

Cost estimates use the current listed rates per million tokens: $0.33 uncached input, $0.17 cached input, $0.71 output. Cached tokens are not double-counted; unavailable usage produces a null estimate. Existing historical usage rows retain their original model/cost. Earlier planning docs describe the superseded DeepSeek decision; original AI logs remain unchanged.

Run `npx tsc --noEmit`, `npm run lint`, `npm run build`, `npm run verify:ai-tools` and `npm run verify:ai-ui` for deterministic checks. UI tests use mocked streams, not live inference. No `GROQ_API_KEY` was present at provider-switch time, so live Groq responses and telemetry remain pending configuration.

## Current production verification

The Groq key has been configured as a private Production-only Vercel Secret after explicit user approval. The deployed app at https://greedy-adventure.vercel.app passed a real GPT OSS package request and server transcript restoration on 7 December 2026. Earlier missing-key notes describe the historical setup stage. See docs/release.md for final evidence and limits.
