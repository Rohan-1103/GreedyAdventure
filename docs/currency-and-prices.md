# Price display and currency setup

No new API key, database migration or environment variable is required. Install dependencies with `npm install`, then run `npm run dev`. Existing Groq and Neon configuration still applies to chat.

1. Open **Ask about your jump**. Before sending the first question, select a country/region and display currency, or choose **Use original currencies**.
2. Ask **Prices of all**. The assistant lists all 12 verified packages across priced destinations, rather than limiting the answer to four package cards. Destinations without verified prices are named in the response note. Specific destination questions filter the list.
3. Original prices and currencies always remain visible. Converted amounts are marked approximate, identify the reference date and Frankfurter source, and state the original charge currency. Actual bank rates and fees may differ. Booking confirmation continues to use canonical native prices.
4. Use **Change currency** to revise or remove the preference. It is stored only in this browser's `ga_currency_preference` localStorage entry. The selected country is not sent to the model or exchange-rate provider. Only the currency code is used by the conversion endpoint; no geolocation permission is requested.

Requests such as **Just need pricing for AFF** filter by the verified experience as well as any named destination. AFF, A License and tandem filters are independent; **all AFF prices** still means only AFF packages. **Can you show prices in INR** switches the display preference to INR automatically, without asking which currency again. Native amounts stay visible. Ambiguous requests naming multiple currencies require a choice rather than an assumed conversion.

A currency-only follow-up retains the preceding price selection from the session's recent questions: AFF prices followed by **show prices in INR** remains AFF-only. An explicit **show all prices in INR** resets the selection to all verified packages.

Explicit conversions such as **Convert 100 AED → USD** use the validated reference-rate service directly. With no amount, **AED to USD conversion rate** displays a one-unit reference conversion. The result includes its date, source and approximate status; failures show a retry/contact option rather than an invented rate. An arrow/“to” currency pair sets the display preference to the target currency. Explicit conversions and contact-consent responses do not call the model or enter the shared answer cache; they still persist session messages and zero-provider-token telemetry.

## Exchange-rate service

`GET /api/exchange-rates?currency=INR` fetches public reference rates from [Frankfurter v2](https://frankfurter.dev/). Supported display currencies: INR, USD, AED, THB, NPR, GBP, EUR, CAD, AUD and SGD. The server requests pairs for the four canonical native currencies, validates positive rates and dates, and caches successful results for five minutes with concurrent request deduplication. Rates older than seven days, missing pairs and service failures produce an explicit native-price fallback. There is no fixed or model-generated exchange rate.

If estimates are unavailable, check outbound HTTPS access to `api.frankfurter.dev`; original prices and booking actions continue working. No additional Vercel secret is needed. The public service has no uptime guarantee. Exchange estimates are presentation only: shared answer caches retain native business facts and never visitor currency preferences.

## Verification

Run `npx tsx scripts/verify-prices.ts` for canonical completeness, destination filtering and rate validation. With the local app running, run `node scripts/verify-chat-prices.mjs` for Markdown rendering, unsafe-link/HTML protection, location onboarding, preference restoration, converted/native prices, service failure and desktop/mobile button layout. These use mocked model/FX responses. Run `npm run verify:release` for the full regression suite, type-check, lint and build.

The live Frankfurter endpoint was separately checked on 7 December 2026 and returned dated INR-to-USD/AED/THB reference rates. No credentials or visitor details were sent. Reference rates are fetched dynamically at runtime, not copied into the business catalog.

The AFF/INR fixes were verified against real Groq and Neon on 8 December 2026: both **Just need pricing for AFF** and its **Can you show prices in INR** follow-up returned only the canonical AFF package, without asking which currency. `node scripts/verify-live-price-scope.mjs` repeats this live check (uses the configured model key and creates a chat session/usage records, but no booking or callback). `TEST_BASE_URL` can target a deployment. The original all-price smoke check remains in `scripts/verify-live-prices.mjs`.
