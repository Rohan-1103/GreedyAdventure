# SPEC 09–10 setup and verification

## Setup

No new secrets or schema changes are required. Existing `DATABASE_URL`, `GROQ_API_KEY` and the SPEC 04 seven-table schema are used. If setting up from scratch, follow `docs/setup.md` for Neon schema/seed and `docs/setup-ai.md` for Groq. Use only the two approved accounts when accessing either service. Restart `npm run dev` after configuration changes.

The existing tables already have scoped unique idempotency keys. There is no need to push the schema again for this change. Do not reseed merely to test a customer submission.

## SPEC 09 — Booking confirmation

1. Send a chat question to establish the server-issued HTTP-only session cookie.
2. Ask for packages. Choose **Book Now**, or ask to book a specific verified package. If the selection is unclear, the assistant should ask you to choose first.
3. The client booking tool opens a form. It has no server write handler. Loading package details is a read-only GET. Check that no booking row has been created.
4. Choose a real date today or later, 1–20 jumpers, your name and valid phone number. Dates use Asia/Kolkata; the form makes no inventory promise.
5. Only **Confirm Booking** posts to `/api/bookings`. The endpoint validates strict payloads, authenticates the session cookie and resolves package title, destination and native-currency price from the server catalog. Client-authored price/title fields are rejected.
6. A successful receipt displays the stored reference, package, date and jumper count, and resolves the AI SDK client tool with `addToolOutput`. It records the user's confirmed booking request, not payment, final availability or dropzone acceptance.
7. Cancel, open, edit, failed validation and model tool calls must not insert a booking. An explicit retry after a failed save retains field values and uses the same idempotency key; concurrent identical requests return the same receipt. Reusing a key with different details returns 409 rather than silently editing a saved request.

Do not send your phone number as chat text: use the card fields. No contact details are passed back to the model in the tool receipt. No automatic model continuation is triggered after confirmation, preserving the Groq request budget.

## SPEC 10 — Human callback

Ask an unverified policy or medical-clearance question. The assistant must state its limitation and offer a human. The tool displays `HumanContactCard` with the unanswered question; displaying the form saves nothing. Edit/review the question, enter your name/phone and click **Request Callback** to write one pending lead. Duplicate requests with the same key return the saved reference. Errors preserve the form and never show success. The website contact link is user-initiated navigation; no WhatsApp/API message is sent automatically, and no direct phone number is invented.

The card is titled **Contact Greedy Adventures**, uses smaller question text, and displays **Thank you for reaching out!** after a successful save. **Does the request reach the official Greedy Adventures website/team? No.** It is stored only in this app's Neon `callback_requests` table. No external delivery integration is configured. The receipt includes a direct official-site contact link and does not promise a team response. An actual notification workflow would require an authorized recipient or operator API, delivery credentials and delivery-failure handling; saving a database row is not proof of delivery.

Both booking and callback forms use an international phone field with a searchable-by-typing native country selector, calling codes, international-number paste recognition and a normalized number preview. Pick the country code and enter the national number, or paste a full number beginning with `+`. Invalid numbers are blocked in the browser and rejected by the server; valid values are stored in E.164 format. Number parsing uses [libphonenumber-js](https://github.com/catamphetamine/libphonenumber-js). No SMS or call is sent by entering or submitting a number. Run `npm install` after pulling this update; no new environment variables or database migration are required.

Phone validation now uses full mobile-number patterns and the selected country's mobile lengths, rather than the general lengths that include service numbers. Letters/extensions and oversized input are rejected before entering the field. Short numbers, invalid prefixes and country mismatches block submission; switching country revalidates the number. India requires 10 national mobile digits and the UAE 9, with valid national dialing prefixes handled by the library. Server validation independently rejects malformed numbers and alphabetic text, including a valid-looking phone embedded in a sentence.

All booking success paths share `BookingThankYou`: after confirmation, a completed tool output, and reload reconciliation. The receipt leads with **Thank you for choosing Greedy Adventures!**, retains the reference and request details, and offers the official contact link. A small note identifies the request as local to this app and pending operator acceptance. It does not promise an actual team callback because no delivery integration exists.

A direct contact request, or a clear **Yes** after a contact offer, opens the reviewable contact card through a server response instead of requiring another model-generated tool call. It still requires **Request Callback** before any lead is stored. Older failed contact-tool parts can render the same safe form on restoration. No customer contact details enter model context. These server responses persist their own transcript and zero-provider-usage telemetry; they bypass the public answer cache.

Additional regressions: `npx tsx scripts/verify-chat-fixes.ts` and, with the app running, `node scripts/verify-chat-fixes.mjs`. These are included in `npm run verify:release`. `node scripts/verify-live-handoff.mjs` checks real reference rates and the reported conversion/contact sequence; it creates chat/usage records, but no booking or callback. Set `TEST_BASE_URL` to target a deployed app.

## Checks

Start `npm run dev` in a separate terminal, then run:

```powershell
npm run verify:submissions
npm run verify:confirmation-ui
npx tsx scripts/verify-context-budget.ts
npx tsc --noEmit
npm run lint
npm run build
```

The submission test applies the real migration and seed to isolated in-memory PGlite. It verifies zero rows after tool display, no booking tool execute handler, invalid/impossible/past dates, strict confirmation flags, forged package/price rejection, canonical receipts, concurrent duplicate prevention, idempotency conflicts, session-scoped keys, callback validation and simulated database failure. No test records are written to live Neon.

The browser test mocks the AI stream and submission endpoints at desktop and mobile widths. It verifies zero POSTs before confirmation, a failed save preserving fields without a false receipt, successful retry, tool-state receipt rendering, callback submission and no overflow/runtime errors. This proves client behavior; the separate database test proves write semantics. Screenshots are in `output/verification/confirmations-1440.png` and `confirmations-375.png`.

The conservative Groq single-request budget remains below 8,000 tokens with the new booking tool. Multiple requests within one minute can still exhaust shared organization limits. Server mutation endpoints reject foreign origins and missing/invalid sessions; arbitrary session IDs from client payloads are not accepted.

## Remaining verification

Live-model booking-tool selection and actual live Neon customer writes were not exercised automatically, to avoid creating unsolicited customer/test bookings. The tests use isolated persistence and mocked UI endpoints. Perform the steps above when ready to save a real request. Reload restoration of pending cards and receipts belongs to SPEC 11; refreshing clears the current chat. A physical phone keyboard was not tested. Previous SPEC 05–08 reports describe their historical stage; this guide supersedes their statements that submission is unavailable.
