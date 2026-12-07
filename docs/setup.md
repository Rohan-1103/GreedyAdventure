# SPEC 04–05 setup guide

## 1. Run in local JSON mode

Use Node.js 20.9+ and npm. Run `npm ci`, then `npm run dev`. Open http://127.0.0.1:3000. Leave `DATABASE_URL` unset: no credentials are needed for the homepage or chat shell.

The machine's C: drive was full during development. npm uses ignored workspace `tmp/` for its cache. If temporary-file operations fail, set these for the current PowerShell session:

```powershell
$env:TEMP = Join-Path (Get-Location) 'tmp'
$env:TMP = $env:TEMP
New-Item -ItemType Directory -Force $env:TEMP | Out-Null
```

## 2. Configure the Neon development database

1. Open the [Neon console](https://console.neon.tech/). Verify the signed-in email is exactly `rohangoswami1134@gmail.com` or `thefragrancetake@gmail.com` before using it. Switch away from any other account. If neither approved account is available, sign in with an approved account.
2. Create/select the intended Greedy Adventures project and development branch. Do not use an unrelated or production database for initial setup.
3. Select **Connect**. Copy the PostgreSQL connection string with TLS enabled; use the pooled endpoint for serverless application traffic when available.
4. Create a private `.env.local` in the repository root. Copy the `DATABASE_URL` placeholder from `.env.example`, then replace it with the actual string. Never commit it, paste it into chat, or show it in screenshots. Do not use a `NEXT_PUBLIC_` prefix.

The example placeholder is not a working connection. Copying it unchanged deliberately causes a database error. Process environment variables take precedence over `.env.local`.

Official references: [Neon connections](https://neon.com/docs/get-started/connect-neon), [Drizzle Neon driver](https://orm.drizzle.team/docs/connect-neon).

## 3. Apply the schema

Confirm the selected development project/branch, then run:

```powershell
npm run db:push
```

Review the proposed schema changes before accepting. Never accept destructive changes to an existing populated database without reviewing them. The generated initial SQL in `drizzle/` is also available for review; do not apply it manually after pushing the same schema.

Expected tables: `destinations`, `packages`, `chat_sessions`, `chat_messages`, `bookings`, `callback_requests`, `llm_usage_logs`. Additional source content is preserved in destination JSONB metadata, retaining exactly seven tables. Constraints protect references, statuses, positive counts and future confirmation idempotency.

## 4. Seed twice and verify

```powershell
npm run db:seed
npm run db:seed
npm run verify:neon
```

Both seed runs should succeed with six destination rows and twelve package rows. The seed uses an atomic Neon HTTP batch to upsert stable IDs; it never deletes visitor records or rewrites sessions, messages, bookings, callbacks or usage logs. Unknown country and beginner-suitability fields remain null rather than inferred.

The read-only live verifier checks counts and complete canonical-catalog equivalence without printing credentials or customer records. Restart `npm run dev` after changing `.env.local`. A configured outage, invalid connection, or unseeded database displays a catalog error, with no silent JSON fallback. Remove the variable and restart to deliberately return to local mode.

Live Neon remains unverified by the agent because no credentials were present. Local PGlite tests do not prove live Neon connectivity.

## 5. Run local checks

```powershell
npm run verify:catalog
npm run verify:database
npm run verify:chat
npx tsc --noEmit
npm run lint
npm run build
```

Keep `npm run dev` running in another terminal for `verify:chat`. It uses installed Microsoft Edge in a fresh anonymous context. The database test applies the actual SQL migration to isolated in-memory PGlite, seeds twice, preserves a test booking, checks DB/JSON equivalence and rejects invalid foreign keys, statuses, jumper counts and duplicate confirmations. The test booking never reaches Neon.

## 6. Check the drawer manually

1. Open **Ask about your jump** at desktop and mobile widths.
2. Confirm focus moves into **Your question**, the unavailable notice is visible, and Send stays disabled even after typing.
3. Select an example prompt. It populates the draft without sending anything.
4. Close with Escape and reopen. The draft remains; closing returns focus to the launcher.
5. Tab through the drawer: focus remains inside. On a physical phone, open the software keyboard and confirm the composer stays accessible.

Automated tests include a reduced 375×520 viewport as a keyboard-height approximation, not a physical-device keyboard test. Refreshing clears the draft intentionally. No fake responses, POST requests, session storage, bookings or callbacks occur in SPEC 05.

## Troubleshooting

| Symptom | Action |
| --- | --- |
| Catalog unavailable | Check the Neon branch, connection, TLS, schema push and seed; restart the server. Never share the URL. |
| Seed fails | Confirm the private URL exists and schema is applied. Raw driver details are intentionally hidden to avoid exposing credentials. |
| Local page works but live verifier fails | JSON mode only proves the local catalog. Complete the Neon steps above. |
| Browser test cannot launch | Install Microsoft Edge or manually verify the documented interactions. |
| Send is disabled | Expected until SPEC 06 connects the real AI model. |

## Deploy on Vercel

1. Sign in to Vercel with an approved account (`rohangoswami1134@gmail.com` or `thefragrancetake@gmail.com`). Verify the email before using the service.
2. Import `Rohan-1103/GreedyAdventure`, choose the Next.js framework preset, and leave the root directory as the repository root. Use Node.js 24, `npm ci` to install, and `npm run build` to build. No custom output directory is needed.
3. For an initial homepage/chat-shell preview, leave `DATABASE_URL` unset. JSON catalog mode requires no external credentials.
4. To enable Neon, first complete steps 2–4 of this guide against the intended Neon branch. Add its real `DATABASE_URL` as a private server-side Vercel environment variable for the intended environment. Do not paste it into source code or use a `NEXT_PUBLIC_` name.
5. Deploy or redeploy after changing environment variables. Schema push and seed are deliberate setup commands; they do not run automatically during the Vercel build.
6. Verify the public homepage, package images, chat opening/closing, and draft retention. Send remains disabled until SPEC 06. Configuring Neon does not activate AI or booking submission.

Use a separate Neon development branch for previews if production data exists. Do not point preview deployments at unrelated databases. A configured but unavailable/unseeded database displays a catalog error; remove the variable and redeploy to intentionally return to JSON mode.
