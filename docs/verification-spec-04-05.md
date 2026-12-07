# SPEC 04–05 verification — 7 December 2026

## SPEC 04 — Database layer

Implemented seven Drizzle tables with source metadata, canonical JSONB data, relational references, session/time indexes, valid status/category/currency checks, positive booking counts and scoped idempotency keys. Generated SQL migration: `drizzle/0000_living_orphan.sql`.

The Neon HTTP seed uses parameterized statements in one atomic batch, upserts stable destination/package IDs and never deletes visitor records. Additional media, FAQs, guides, experience details and provenance stay in JSONB metadata. The homepage now uses server-only catalog queries. JSON is used only when `DATABASE_URL` is unset; a configured database failure raises an explicit catalog error.

`npm run verify:database` passed on isolated in-memory PGlite using the real generated migration and seed statements:

- Exactly seven tables created; seed executed twice, leaving six destinations and twelve packages.
- An existing test booking survived reseeding.
- Full database payload matched the canonical JSON, including metadata and ordering.
- JSON-only mode did not call the database loader; configured mode returned DB data and propagated outages.
- Invalid package foreign key, booking status, non-positive jumper count, duplicate confirmation and message role were rejected.

`npm run verify:neon` intentionally reported not configured. No private `.env.local` or `DATABASE_URL` was present. No live Neon schema push, seed or connection verification is claimed. Follow `docs/setup.md` to complete those external steps with an approved account. The local test booking never reached an external service.

## SPEC 05 — Branded chat shell

Implemented isolated `ChatWidget`, `MessageList` and `ChatComposer`. The native modal dialog provides focus containment and inert background behavior. Drafts survive close/reopen during the current page session. Escape and the close button return focus to the launcher. Example prompts only populate the composer. Sending remains disabled with a clear unavailable notice until SPEC 06. Message/composer components include pending/error presentation support without simulating a conversation.

`npm run verify:chat` passed at 1440×900 and 375×900:

- Correct initial input focus and visible focus styling.
- Example prompt selection and retained draft.
- Disabled Send for empty and nonempty drafts; Enter did not issue a request.
- Escape dismissal, launcher focus restoration and keyboard focus containment.
- Drawer fits the viewport, no horizontal overflow and no browser runtime errors.
- No POST requests.
- Composer fits a reduced 375×520 viewport (software-keyboard height approximation).

Screenshots inspected: `output/verification/chat-1440.png`, `chat-375.png`, `chat-mobile-keyboard-height.png`. Machine-readable results: `chat-results.json`. Visual review found neutral branded surfaces, source fonts, visible keyboard focus and no forbidden hues, gradients or glass effects. A physical mobile keyboard was not tested.

## Required checks and integrity

`npx tsc --noEmit`, `npm run lint` and `npm run build` passed with no errors. Production build serves the homepage dynamically so configured catalog queries happen at request time. The production dependency audit reported zero vulnerabilities.

The original prompt log SHA-256 remains `ECE126E7750B17FE43FF830A1F760167E439BEBD5B462F697701DE147778FFC9`, matching the previous verification. Git staging is empty; environment files remain ignored. No external accounts were used, no remote repository/deployment was created, and no original AI logs were edited.

Actual booking submission, callback submission, chat turns and usage logging remain outside these specs. Schema readiness does not mean those product flows are implemented.
