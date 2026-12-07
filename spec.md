# Technical & Design Specification: Greedy Adventures AI Booking Assistant

## 1. Overview & Tooling Stack
- **Application:** Embedded AI Skydiving Booking Assistant hosted on a replica of `greedyadventures.com`.
- **Development Agent:** OpenAI Codex (guided by `AGENTS.md`, `intent.md`, and this specification).
- **Framework & Deployment:** Next.js (App Router), React, TypeScript, Tailwind CSS, deployed on Vercel.
- **Chat SDK & AI Provider:** Vercel AI SDK (`ai` + `@ai-sdk/react` `useChat`) paired with DeepSeek V4.1 Flash (`deepseek/deepseek-v4.1-flash-1017` via Vercel AI Gateway or `@ai-sdk/deepseek`) running in fast non-thinking mode for low-latency tool execution.
- **Database & ORM:** Neon Serverless Postgres (`@neondatabase/serverless`) + Drizzle ORM (`drizzle-orm`).

---

## 2. Design Choices & Strict Visual Guardrails

### 2.1 Brand Aesthetic
The interface mirrors Greedy Adventures' editorial, high-contrast, photo-driven adventure layout:
- **Color Palette:** Crisp White (`#FFFFFF`) and Warm Stone (`#F8F9FA` / `#F4F4F5`) surfaces; Deep Charcoal (`#111827` / `#0F172A`) for primary ink/headings; Neutral Slate (`#4B5563` / `#6B7280`) for metadata; hairline gray (`#E5E7EB`) borders; and Sky/Ocean Blue (`#0284C7` / `#0EA5E9`) reserved strictly for active/verified highlights.
- **Typography & Layout:** Humanist sans-serif (`Inter` / `Plus Jakarta Sans`), tight heading tracking, tabular price numerals, and rounded rectangular cards (`rounded-xl` / `rounded-2xl`) with full-bleed photography and metadata pills.

### 2.2 Strict "No AI Slop" Rules
1. **Forbidden Colors:** No orange, amber, violet, purple, or magenta.
2. **Forbidden Effects:** No multi-color gradients, glowing borders, glassmorphism blur blobs, or animated neon rings.
3. **Forbidden Iconography:** No sparkle icons (`✨`), magic wands, or cartoon robot avatars (use editorial icons and the brand mark at `https://greedyadventures.com`).
4. **No Default Chat Templates:** Chat drawers and message components must inherit the native homepage typography and neutral palette.

---

## 3. Scraped Homepage Content & Knowledge Grounding

### 3.1 Homepage Sections to Replicate (`src/app/page.tsx`)
- **Navigation & Hero:** Brand logo, links (`Destinations`, `Learn`, `Blog`, `Contact us`), full-bleed aerial freefall photography, and *"Find your kind of adventure"* CTA.
- **Destinations Grid:** Pattaya (Thailand), Pokhara (Nepal), Mount Abu (India), Dubai (UAE), Indonesia, and Russia with verified pricing and altitudes.
- **Value Props:** Vetted licensed dropzones, WhatsApp confirmation, transparent pricing, and free weather reschedules.
- **Experiences & Courses:** Palm Tandem (Dubai), Sea View Tandem (Pattaya), Mount Abu Tandem, Pokhara Tandem, plus AFF (8 days / 7 jumps) and A License (16 days / 25 jumps) courses.
- **Memories, Blog & Callback Banner:** Flag-tagged jumper galleries, editorial guides, and a *"Nervous? Good. Ask away"* callback request flow.

### 3.2 Grounding & Human Escalation
- **Strict Grounding:** `data/greedy-adventures.json` acts as the version-controlled source of truth and is seeded into the `destinations` and `packages` tables in Neon Postgres (with automatic JSON fallback if `DATABASE_URL` is absent in local dev).
- **Uncertainty & Handoff:** Unlisted queries trigger an honest limitation statement and invoke `offerHumanContact` to log a lead in `callback_requests` and present WhatsApp / phone callback options.

---

## 4. Architectural Design

### 4.1 Generative UI, Context & Observability Flow
1. **Session Persistence:** Client generates/reads a `sessionId` in `localStorage` and loads prior messages from `GET /api/sessions/[sessionId]` so context survives page reloads.
2. **Sliding Context Window:** `POST /api/chat` persists every incoming user message and outgoing assistant/tool message to `chat_messages`, while passing only the most recent **16 messages** (`messages.slice(-16)`) to `streamText` to control token cost and maximize DeepSeek prefix caching.
3. **Telemetry (`onFinish`):** Every model completion logs `promptTokens`, `completionTokens`, `cachedTokens`, `latencyMs`, `finishReason`, `toolsInvoked`, and calculated `estimatedCostUsd` (`$0.30/1M` input, `$1.20/1M` output) into `llm_usage_logs`.

### 4.2 Vercel AI SDK Tool Contracts (`src/lib/ai/tools.ts`)
- **`showPackages`**: Server-executed; queries `packages` (with JSON fallback) and returns verified package details for `<PackageCard />`.
- **`showMedia`**: Server-executed; returns verified dropzone photos/videos for inline `<MediaCard />` rendering.
- **`openBookingCard`**: Client-executed gate; mounts `<BookingCard />` with package summary, date picker, jumper count, name, and phone fields. Persists to `bookings` via `POST /api/bookings` **only** when the user clicks *"Confirm Booking"*, then resolves state via `addToolOutput`.
- **`offerHumanContact`**: Server-executed; renders `<HumanContactCard />` and saves callback requests to `callback_requests` via `POST /api/callbacks`.

### 4.3 Database Schema (`src/db/schema.ts` — Neon Postgres + Drizzle ORM)
1. **`destinations`**: `slug` (PK), `name`, `country`, `country_code`, `altitude_ft`, `starting_price_display`, `hero_image_url`, `updated_at`.
2. **`packages`**: `id` (PK), `destination_slug` (FK -> `destinations.slug`), `title`, `category` (`'tandem' | 'course'`), `duration`, `altitude_ft`, `freefall_seconds`, `price_amount`, `currency`, `price_display`, `inclusions` (`jsonb`), `image_url`, `video_url`, `is_first_timer_friendly`.
3. **`chat_sessions`**: `id` (UUID PK), `user_agent`, `created_at`, `last_active_at`.
4. **`chat_messages`**: `id` (UUID PK), `session_id` (FK -> `chat_sessions.id`), `role`, `content`, `parts` (`jsonb` storing Vercel AI SDK `UIMessage` parts), `created_at`.
5. **`bookings`**: `id` (UUID PK), `session_id` (FK), `package_id` (FK -> `packages.id`), `package_title`, `destination`, `price_display`, `jump_date` (`YYYY-MM-DD`), `jumpers_count`, `customer_name`, `customer_phone`, `status` (`'confirmed' | 'cancelled'`), `confirmed_at`.
6. **`callback_requests`**: `id` (UUID PK), `session_id` (FK), `customer_name`, `customer_phone`, `unanswered_question`, `status`, `created_at`.
7. **`llm_usage_logs`**: `id` (UUID PK), `session_id` (FK), `message_id` (FK), `model_id`, `prompt_tokens`, `completion_tokens`, `cached_tokens`, `total_tokens`, `estimated_cost_usd`, `latency_ms`, `finish_reason`, `tools_invoked` (`jsonb`), `error_message`, `created_at`.

---

## 5. Expected File Structure

```text
greedy-adventures-assistant/
├── AGENTS.md                            # Codex system instructions & guardrails
├── intent.md                            # Project goals, research & SDK/model/DB rationale
├── spec.md                              # Technical design & architecture specification
├── README.md                            # Setup steps, SDK/model/DB choices & documentation
├── drizzle.config.ts                    # Drizzle Kit configuration for Neon Postgres
├── ai-log/
│   ├── prompts.md                       # Chronological unedited log of prompts sent
│   ├── planning-and-architecture.md     # Planning notes & structure rationale
│   └── AGENTS.md                        # Copy of Codex agent configuration
├── data/
│   └── greedy-adventures.json           # Scraped destinations, packages, prices, media, FAQs
├── src/
│   ├── db/
│   │   ├── index.ts                     # Neon serverless client + Drizzle instance
│   │   ├── schema.ts                    # 7-table Drizzle Postgres schema
│   │   └── seed.ts                      # Idempotent seed script from greedy-adventures.json
│   ├── app/
│   │   ├── layout.tsx                   # Root layout and fonts
│   │   ├── globals.css                  # Tailwind tokens & custom theme styles
│   │   ├── page.tsx                     # Cloned homepage + ChatWidget
│   │   ├── admin/
│   │   │   └── observability/page.tsx   # Read-only view of token costs, latency & bookings
│   │   └── api/
│   │       ├── chat/route.ts            # Vercel AI SDK streamText + DeepSeek V4.1 Flash + telemetry
│   │       ├── bookings/route.ts        # POST endpoint saving confirmed bookings to Neon
│   │       ├── callbacks/route.ts       # POST endpoint saving human escalation requests
│   │       └── sessions/[id]/route.ts   # GET endpoint restoring session messages
│   ├── components/
│   │   ├── homepage/                    # Navbar, Hero, DestinationsGrid, WhyGreedy, ExperiencesSection, MemoriesSection, BlogSection, Footer
│   │   └── chat/                        # ChatWidget, MessageList, PackageCard, MediaCard, BookingCard, HumanContactCard
│   └── lib/
│       ├── data.ts                      # DB-first + JSON-fallback query helpers
│       └── ai/                          # system-prompt.ts & tools.ts
├── .env.example                         # Environment variables template
├── package.json
└── tsconfig.json
```

---

## 6. Acceptance Criteria Checklist
- [ ] Homepage visually mirrors `greedyadventures.com` without forbidden colors, gradients, or sparkle icons.
- [ ] Floating chat widget launches smoothly on desktop and mobile matching site aesthetics and restores session context on reload.
- [ ] Jump queries render `<PackageCard />` with pricing and inclusions from grounded data.
- [ ] Media requests render inline playable `<MediaCard />` elements.
- [ ] Package/booking selections render `<BookingCard />`; Neon `bookings` rows are written only upon clicking *"Confirm Booking"*.
- [ ] Out-of-scope questions trigger transparent fallback responses and log human callback leads to `callback_requests`.
- [ ] Every chat turn logs token counts, latency, and estimated USD cost to `llm_usage_logs`.
- [ ] Live Vercel deployment, GitHub commit history, `README.md`, and `ai-log/` are finalized for review.
