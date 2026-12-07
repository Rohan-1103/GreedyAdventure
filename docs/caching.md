# Cache design and limits

Public answers are eligible only for an exact allowlist of first-turn package/media/AFF questions. No arbitrary user text, private/follow-up question, booking/card confirmation or callback result is shared. Only successful text and read-only package/media tool results are stored. Reasoning is omitted; errors, incomplete generations and mutation cards are excluded.

Every replay uses fresh per-session message/tool IDs, persists a separate transcript and logs cache-hit with zero provider tokens/cost. Stored and streamed tool IDs match, preserving booking reconciliation. The dashboard exposes only aggregate cache-hit counts. X-Answer-Cache identifies HIT, MISS or BYPASS on chat streams.

Answers expire after five minutes, capacity 100, with cloned reads and LRU eviction. Keys fingerprint catalog, model, grounding prompt and tool-contract version. Catalog reads are coalesced and cached for 30 seconds. Preview and booking-confirmation reads explicitly bypass this cache; failed loads are not cached. Verified data may be served within its TTL, but no stale cache is used to pretend a booking write succeeded.

Both caches are instance-local memory: no new secret, service or eighth table is required. Restart/cold start clears them. They are not synchronized across Vercel instances and do not enforce aggregate organization TPM limits. A distributed cache/queue is future scaling work.

npm run verify:cache checks expiry, LRU, clone isolation, exact eligibility, model/catalog invalidation and exclusion of booking/callback state. node scripts/verify-live-cache.mjs tests real Groq output, separate cookie sessions, shared reuse and consistent persisted tool IDs. Measured evidence is in output/verification/live-cache.json.
