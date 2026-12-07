# SPEC 1–3 verification

## SPEC 01 — Ground truth

Captured the homepage and eighteen linked public pages. The catalog contains six destinations, six experiences, twelve package variants, three guides, scoped FAQs, policies, media and homepage value propositions. Each record has a source URL and verification date. Null values represent missing facts. `npm run verify:catalog` validates IDs, relationships, currencies, positive prices, inclusions, asset paths and a verified playable video.

Representative original photos were inspected visually, then local assets were checked by the browser. A Thailand tandem video advanced beyond one second, reached readyState 4, and paused successfully on desktop and mobile. Captured media not individually played remains explicitly unverified. Source contradictions and design conflicts are documented in `source-review.md`.

## SPEC 02 — Application foundation

Next.js App Router, React, TypeScript, Tailwind, ESLint, npm scripts and lockfile are configured. Git is initialized. Environment files, dependency/build outputs, temporary files and npm cache are ignored. No credentials are required, and `.env.example` contains no secret values.

Required checks: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `npm run verify:catalog`. Build output contains only `/` and the framework not-found route. `npm run dev` was loaded successfully at http://127.0.0.1:3000.

## SPEC 03 — Homepage

`scripts/verify-browser.mjs` runs a fresh anonymous Edge context against source and local pages at 1440×900 and 375×900. It captures full-page screenshots and writes `output/verification/browser-results.json`.

The local page has no horizontal overflow, broken images, empty `#` links, or browser runtime errors at either width. Body text resolves to Inter; display headings resolve to League Gothic. The skip link receives first keyboard focus; destination navigation reaches its target. Photos retain their aspect ratio with intentional card crops. Source and local screenshots were visually reviewed. Palette and layout differences are intentional and recorded in the source review.

Manual reproduction: run `npm run dev`, inspect both widths, Tab through navigation and CTAs, play/pause a Memories reel, and follow source experience and guide links. Browser verification assumes Microsoft Edge is installed and requires public internet access.

## Scope and integrity

No chat, model provider, database, booking, callback writes, session storage or usage telemetry was added. Their write-gate and telemetry checks are not applicable until their implementation specs. Existing `ai-log/prompts.md` was not edited. Existing planning documents were preserved. No secrets were staged; no commit or remote publication was performed.

The machine's C: drive was full. npm cache and execution temporary storage were redirected to ignored workspace `tmp/`. No unrelated files were deleted.
