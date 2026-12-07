# Release process notes — 7 December 2026

This is a new note, not a reconstructed prompt log. Existing `ai-log/prompts.md` and `ai-log/AGENTS.md` remain byte-for-byte unchanged. The historical prompt log does not contain every later implementation conversation. Missing raw prompts were not fabricated; completeness is not claimed.

Work followed the numbered SPECS: source capture and homepage; Neon/schema/chat shell; grounded streaming/tools; explicit booking/callback gates; session restoration and telemetry; public-answer caching; release checks and handoff. Under direct user instruction, the provider/model changed from DeepSeek/Gateway (blocked by account billing verification) to Groq Qwen, Llama and finally GPT OSS 120B. Original plans remain as historical records; current configuration is in code and README.

The structure keeps database/schema/seed in `src/db`, grounding/tools/context/cache/usage in `src/lib/ai`, read/submission services in `src/lib`, and isolated generative cards in `src/components/chat`. Booking and callback writes never run in model tool handlers. Session cookies authenticate server history; localStorage stores only an ID. Full history is retained, with bounded model input. Cache reuse excludes private and mutation state.

Deterministic submission tests use the actual SQL migration/services with isolated PGlite. UI tests explicitly mock model streams/endpoints. Live provider checks are separate. Release notes distinguish these rather than claiming mocked checks prove live inference or production persistence. Existing public source assets and the immutable PDF/logs are preserved. Only approved service accounts may be used for publication.

Walkthrough edits should be small and local: change a card label/layout or grounding rule, then rerun the relevant check and lint/type-check. Cache fingerprints include grounding/catalog/model, so revised facts do not reuse old answers after invalidation.
