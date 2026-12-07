# SPEC 06–08 implementation and verification

## SPEC 06 — Streaming grounded chat

Implemented AI SDK `useChat`, server `streamText`, Vercel Gateway and the specified DeepSeek model. Server-issued HTTP-only session cookies associate Neon message/usage records. The route bounds request size, validates history, rejects system roles, discards client-authored tool outputs, passes only the last 16 text messages to model conversion and limits model steps/output. Model and stream errors are explicit; Stop and Retry are available. Completion usage is recorded in `onFinish`, with aggregate tokens, cached input, completion latency, finish reason, invoked tools and the required cost estimate. Server assistant UI parts are persisted.

No API key was configured during implementation. Missing-key requests return 503 before creating a session or invoking a model. Live responses, medical/unknown-question behavior, actual provider tool selection and live usage rows remain unverified until `docs/setup-ai.md` is completed. Reload restoration, callback submission and booking remain future work.

## SPEC 07 — Package cards

`showPackages` filters canonical IDs and returns prices/inclusions from server-loaded catalog data. `PackageCard` shows package/experience, image, native currency, duration, known altitude and inclusions, plus a source link. No booking action or mutation is introduced. Unknown selections return an empty result rather than fabricated packages.

## SPEC 08 — Inline media

`showMedia` resolves catalog experiences to photos and includes only videos with verified playback flags. No-match selections explicitly report unavailable media. `MediaCard` provides alt text, inline native video controls, no forced autoplay, allowlisted media hosts and a source-page fallback for failed assets. Package-scoped requests do not attach unrelated country reels.

## Checks

`verify:ai-tools` passed canonical filtering, unknown IDs, image/video selection and verified-video gating. `verify:ai-ui` passed mocked AI SDK stream rendering of package/photo/video cards at 1440px and 375px with no horizontal overflow. These deterministic tests are explicitly not live-model evidence. Type-check, lint and production build passed. The existing shell test was updated to check an enabled composer and controlled provider-error behavior rather than the previous disabled-send requirement.

The original prompt log remains untouched. No secrets were written to source, no booking/callback mutation endpoints were added and no remote push/deployment was performed for this change. Provider key setup is the outstanding external dependency.
