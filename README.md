# Greedy Adventures

SPEC 01–05: verified catalog, responsive homepage, Neon/Drizzle data layer and accessible chat shell. Live AI, booking and callback submission are not implemented yet.

Follow [the structured setup guide](docs/setup.md) for JSON mode, Neon account/configuration, schema push, seeding and verification.

## Run locally

Use Node.js 20.9+ and npm. Run `npm ci`, then `npm run dev`. Open http://127.0.0.1:3000. No credentials are required.

```sh
npx tsc --noEmit
npm run lint
npm run build
npm run verify:catalog
```

`npm start` serves the production build. `.npmrc` keeps the npm cache in ignored `tmp/` because the development machine's C: drive was full.

## Content and design

`data/greedy-adventures.json` is the canonical catalog. Every record carries its source URL and verification date. Package variants retain their own inclusions and native currency. Null means unknown; it must never be converted into an assumed fact.

Homepage components are isolated in `src/components/homepage/`. The actual source fonts are self-hosted: Inter for text and League Gothic for display headings. Verified source images are stored under `public/images/`, with original URLs retained in the catalog. Package/destination/guide links open the real source pages. Contact opens the source site's contact section; this preview does not submit visitor details.

See `docs/source-review.md` for discrepancies and `docs/verification.md` for SPEC 1–3 results. Desktop/mobile comparison screenshots and machine-readable browser results are under `output/verification/`.

## Manual verification

1. Load the homepage at 1440px and 375px widths. Check all sections, readable cards, intact photos, and no horizontal overflow.
2. Tab from the address bar: the skip link becomes visible. Follow navigation to Destinations, Learn, Blog, and Contact.
3. Follow an experience and compare its package price/inclusions with the original site. Destination starting prices can differ from experience prices.
4. Play and pause a Memories video. Follow a blog guide and contact CTA.

## Scope still pending

Live AI, package/media chat cards, confirmation-gated booking, callback capture, sessions and telemetry belong to later specs. The seven-table database schema is ready, but the current UI cannot write booking rows or log chat turns. Deployment and live Neon checks remain pending private configuration.
