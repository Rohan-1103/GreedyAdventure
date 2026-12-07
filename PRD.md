# Product Requirements Document (PRD): Greedy Adventures AI Booking Assistant

---

## 1. Overview & Context

| Field | Details |
| :--- | :--- |
| **Product / Feature** | Greedy Adventures Embedded AI Skydiving Booking Assistant |
| **Owner** | Full-Stack AI Intern Candidate |
| **Status** | Approved for Build (Technical Architecture, SDK, Model & DB Locked) |
| **Target Release** | 3-Day Take-Home Delivery (Live Vercel Deployment + GitHub Repository + 30-Minute Walkthrough) |
| **Supporting Specs** | `intent.md`, `spec.md`, `AGENTS.md`, `ai-log/prompts.md` |

### Background & Strategic Fit

Greedy Adventures curates vetted skydiving experiences across international and domestic dropzones, including Pattaya (Thailand), Dubai (UAE), Pokhara (Nepal), Mount Abu (India), Indonesia, and Russia. The brand already removes major booking friction through transparent upfront pricing, free weather rescheduling, and WhatsApp confirmation, but first-time jumpers still face high pre-purchase anxiety. Embedding an interactive AI booking assistant on a replica of `greedyadventures.com` bridges the gap between passive browsing and confirmed jump dates, while showcasing disciplined AI engineering, grounding, and human-in-the-loop safety.

---

## 2. Problem & Target Audience

### 2.1 Business Context vs. Core Problem Statement

* **Business Context:** Greedy Adventures relies on static destination cards, blog guides, and manual callback/WhatsApp follow-ups to convert website visitors. For high-consideration adventure experiences priced between ₹35,400 (~$400) and ฿155,800 (~$4,500), visitors who cannot quickly compare jump options or verify beginner questions bounce before initiating WhatsApp confirmation.
* **Core Problem Statement:** First-time skydivers landing on `greedyadventures.com` have no interactive, trustworthy way to compare tandem packages across locations, inspect real jump photos and videos in context, and reserve a jump date without risking accidental bookings or receiving unverified safety/pricing claims.
* **Why Solving It Matters Now:**
  * Every listed destination varies in altitude (10,000 ft vs. 13,000 ft), duration (3 hours vs. 16-day courses), currency (`฿`, `AED`, `₹`, `US$`), and media inclusions, creating comparison friction across **6 destinations and 6+ distinct packages/courses**.
  * Conversational Generative UI collapses multi-page comparison into a single guided thread while keeping humans in the loop for both booking confirmation and unverified safety/medical questions.

### 2.2 Target Personas

| Persona | Profile & Motivation | Key Pain Points | What Success Looks Like |
| :--- | :--- | :--- | :--- |
| **1. Nervous First-Time Jumper** *(Primary)* | Ages 18–35; booking their first tandem jump in Pattaya, Dubai, Mount Abu, or Pokhara. | Anxious about safety, weather cancellations, hidden desk fees, and what the jump actually looks like. | Sees visual package cards with clear inclusions, views real freefall photos/videos in-chat, and locks in a preferred date with explicit confirmation. |
| **2. Aspiring Solo Skydiver** *(Secondary)* | Adventure traveler researching structured training (8-day AFF Course or 16-day USPA A License Course in Pattaya). | Needs clear jump counts (7 vs. 25 jumps), duration, and equipment inclusions before committing. | Compares AFF vs. A License side-by-side and requests a callback or books a start date. |
| **3. Technical Evaluator / Founder** *(Review Persona)* | Engineering and product leadership evaluating take-home quality and live system mastery. | Looking for authentic design ("no AI slop"), strict anti-hallucination guardrails, clean code structure, and transparent AI logs (`ai-log/`). | Tests edge cases live on Vercel, inspects token/cost telemetry, and walks through modular code in 30 minutes. |

---

## 3. Goals & Success Metrics

| Objective | Key Performance Indicator (KPI) | Target | Measurement Method |
| :--- | :--- | :--- | :--- |
| **Zero-Hallucination Grounding** | Share of factual claims (prices, altitudes, durations, locations) strictly backed by ground truth | **100%** (0% fabricated facts) | Manual QA suite against `data/greedy-adventures.json` + Neon `packages` |
| **Human-Confirmed Booking Integrity** | Unconfirmed or auto-executed database writes triggered by LLM tool calls | **0** accidental writes | `bookings` table audit (all rows require explicit user click on **Confirm Booking**) |
| **Safe Human Escalation** | Out-of-scope questions handled with transparent limitation + human callback offer | **100%** of unlisted queries | Prompt evaluation tests + `callback_requests` table entries |
| **Snappy Conversational UX** | Time-to-First-Token (TTFT) and interactive UI card rendering | **< 1.0s TTFT** | `llm_usage_logs.latency_ms` via DeepSeek V4.1 Flash non-thinking mode |
| **Cost & Token Efficiency** | Average inference cost per conversational turn | **< $0.002 / turn** | `llm_usage_logs.estimated_cost_usd` (`$0.30/1M` in, `$1.20/1M` out) |
| **Brand & Design Fidelity** | Adherence to `greedyadventures.com` visual system ("No AI Slop") | **0 violations** | Visual inspection against `spec.md` forbidden-element checklist |

---

## 4. Scope (In vs. Out)

### 4.1 In Scope (MVP)

* **Homepage Replica (`/`):** Responsive clone of `greedyadventures.com` featuring navigation, aerial hero banner, destinations grid, value propositions, tandem/course cards, memories gallery, blog highlights, and callback footer.
* **Custom-Themed Chat Widget (`<ChatWidget />`):** Floating bottom-right launcher and drawer built on headless Vercel AI SDK `useChat`, styled identically to `greedyadventures.com`.
* **Interactive Package Cards (`<PackageCard />`):** Inline Generative UI cards showing photo, destination, duration, altitude/freefall specs, price, and inclusions.
* **In-Chat Photos & Videos (`<MediaCard />`):** Inline gallery cards rendering verified dropzone photography and playable video assets inside the chat stream.
* **Date-Picker Booking Card with Confirmation Gate (`<BookingCard />`):** Interactive card with date picker, jumper count, name, and phone fields; writes to Neon Postgres **only** when the user clicks **Confirm Booking**.
* **Human Fallback & Lead Capture (`<HumanContactCard />`):** Honest uncertainty handling with WhatsApp / callback phone capture persisted to `callback_requests`.
* **Context Persistence & Observability:** Session restoration across reloads (`chat_sessions`, `chat_messages`), sliding 16-message context window, token/cost logging (`llm_usage_logs`), and a read-only `/admin/observability` dashboard.
* **Submission Deliverables:** Live Vercel URL, GitHub repository with clean commit history, `README.md`, `AGENTS.md`, `intent.md`, `spec.md`, `PRD.md`, and unedited `ai-log/`.

### 4.2 Out of Scope (Non-Goals)

* **Online Payment Processing:** No Stripe/Razorpay payment capture; confirmed bookings hand off to WhatsApp confirmation per Greedy Adventures' actual model ("Confirmed on WhatsApp").
* **Customer Accounts / Authentication:** No login wall required to browse, chat, or submit a booking request.
* **External Messaging Integrations:** No live WhatsApp Business API webhook, Slack, or Discord bot integrations.
* **Dynamic Third-Party Inventory:** No flights, hotels, or unverified third-party dropzones outside `greedyadventures.com`.

---

## 5. User Journeys & UX

### 5.1 Core User Flows

1. **Flow A: Discovery & Package Comparison**
   * *Trigger:* User opens the chat widget and asks "Which jump is best for a first-timer under $500?"
   * *System Action:* Model invokes `showPackages`, querying grounded packages and rendering `<PackageCard />` components inline (e.g., Pattaya Sea View Tandem at `฿9,500` and Mount Abu Tandem at `₹35,400`) with concise beginner guidance.
2. **Flow B: Visual Reassurance (Photos & Videos in Chat)**
   * *Trigger:* User asks "Show me photos or videos from the Dubai Palm dropzone."
   * *System Action:* Model invokes `showMedia`, rendering `<MediaCard />` components directly inside the conversation with verified dropzone visuals and captions.
3. **Flow C: Two-Step Booking with Explicit User Confirmation**
   * *Trigger:* User clicks **Book Now** on a `<PackageCard />` or types "Book the Pattaya tandem jump."
   * *Step 1, Preview:* Model calls client-side `openBookingCard` (zero DB writes). `<BookingCard />` renders inline with package summary, date picker (`YYYY-MM-DD`), jumper count, name, and phone inputs.
   * *Step 2, Confirm:* User picks a jump date, enters their name and WhatsApp phone number, and clicks **Confirm Booking**.
   * *Step 3, Persist & Sync:* Client calls `POST /api/bookings`, which inserts a confirmed row into Neon `bookings`, locks the card into a **Confirmed** receipt state, and calls `addToolOutput` so the assistant acknowledges the confirmed date and next steps.
4. **Flow D: Out-of-Scope Question & Human Handoff**
   * *Trigger:* User asks an unlisted policy/medical question (e.g., "Can I jump with a recent shoulder dislocation?").
   * *System Action:* Model explicitly states it does not have verified medical clearance information, avoids guessing, and invokes `offerHumanContact` to render `<HumanContactCard />` for callback capture (`POST /api/callbacks`).

### 5.2 UX & Visual Design Guardrails

* Full design tokens, typography, and component layouts are defined in **`spec.md` (Section 2)**.
* **Strict Visual Constraints:** Crisp `#FFFFFF` / `#F8F9FA` surfaces, `#111827` charcoal headings, `#4B5563` slate metadata, `#E5E7EB` hairline borders, and `#0284C7` sky-blue active accents. **Zero** orange, amber, violet, or purple hues; **zero** gradients, glassmorphism blurs, sparkle icons, or default chat library templates.

---

## 6. Functional & Non-Functional Requirements

### 6.1 Functional Requirements

| ID | Requirement | User Story | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| FR-01 | Homepage Replica | As a visitor, I see the authentic Greedy Adventures homepage with an embedded chat launcher. | `/` renders all core sections and verified imagery from greedyadventures.com across desktop and mobile viewports. |
| FR-02 | Streaming AI Chat | As a user, I receive fast, natural responses in a branded chat drawer. | Powered by Vercel AI SDK `useChat` (`@ai-sdk/react`) streaming from `POST /api/chat` via DeepSeek V4.1 Flash. |
| FR-03 | In-Chat Package Cards | As a first-timer, I can view structured package cards inside the chat. | `showPackages` renders `<PackageCard />` displaying photo, title, location, duration, price, and inclusions strictly from grounded data. |
| FR-04 | In-Chat Photos & Videos | As a user, I can preview real dropzone photos and videos inside the chat. | `showMedia` renders `<MediaCard />` supporting both high-res images and inline playable `<video>` elements. |
| FR-05 | Confirmed Date-Picker Booking | As a user, I can pick a jump date and review my booking before anything is saved. | `openBookingCard` renders `<BookingCard />` with a date picker; the `bookings` DB insert executes only upon clicking **Confirm Booking**. |
| FR-06 | Strict Grounding & Human Fallback | As a user, I never receive fabricated pricing or safety advice. | Unlisted questions trigger an honest disclaimer and `offerHumanContact` (`<HumanContactCard />` → `POST /api/callbacks`). |
| FR-07 | Context & Reload Persistence | As a user, refreshing the page preserves my conversation and confirmed booking state. | `sessionId` stored in `localStorage` restores messages and tool parts via `GET /api/sessions/[id]`. |
| FR-08 | Token & Cost Observability | As an evaluator, I can inspect token usage, latency, and estimated USD cost per turn. | `onFinish` in `POST /api/chat` writes metrics to `llm_usage_logs`, viewable on `/admin/observability`. |

### 6.2 Non-Functional Requirements

* **Performance & Latency:** DeepSeek V4.1 Flash configured in non-thinking mode (`deepseek/deepseek-v4.1-flash-1017`); serverless Postgres via `@neondatabase/serverless` to eliminate cold-start bottlenecks; context window capped at the last 16 messages (`messages.slice(-16)`) to keep latency low and maximize prefix caching.
* **Reliability & Graceful Degradation:** `src/lib/data.ts` reads from Neon Postgres (`destinations`, `packages`) with automatic fallback to `data/greedy-adventures.json` so package discovery never breaks even if database connectivity is degraded.
* **Security & Data Validation:** All secrets (`AI_GATEWAY_API_KEY` / `DEEPSEEK_API_KEY`, `DATABASE_URL`) stored exclusively in environment variables; server-side payload validation on `POST /api/bookings` and `POST /api/callbacks`.
* **Walkthrough Modifiability:** Generative UI cards isolated in `src/components/chat/` with clean TypeScript interfaces so any single card or prompt rule can be modified live in under 5 minutes during the 30-minute review call.

---

## 7. Assumptions, Constraints & Dependencies

* **Timeline Constraint:** 3-day fixed window from initial research to live Vercel URL and documentation handoff.
* **Budget Constraint:** Zero-cost execution using Vercel Hobby tier, Vercel AI Gateway $5/month free credit (or `@ai-sdk/deepseek`), and Neon Serverless Postgres free tier.
* **Development Tooling:** Built using OpenAI Codex (founder-approved) guided by `AGENTS.md` and `spec.md`, with all prompts logged raw and unedited in `ai-log/prompts.md`.
* **External Dependencies:** Vercel AI Gateway / DeepSeek API availability, Neon Serverless Postgres availability, and Greedy Adventures CDN/Unsplash media URLs remaining accessible.

---

## 8. Risks & Rollout Plan

### 8.1 Risk Matrix

| Risk | Likelihood | Impact | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| Model hallucinates unlisted medical, weight, or pricing rules | Medium | High | Strict system prompt grounding + DB-backed lookup tools + mandatory `offerHumanContact` escalation rule. |
| Premature DB write before user confirms booking date | Low | High | Client-side `openBookingCard` tool has no server `execute` write; `POST /api/bookings` fires exclusively on the **Confirm Booking** button click. |
| Reviewer hits API quota or DB pause during async evaluation | Low | High | DeepSeek V4.1 Flash keeps per-turn cost < $0.002; Neon Postgres has no 7-day inactivity pause; JSON fallback protects catalog queries. |
| Visual drift into generic AI chat styling ("AI slop") | Medium | Medium | Hard design guardrails in `AGENTS.md` and `spec.md` checked prior to every build completion. |

### 8.2 Release Milestones & QA Plan

1. **Milestone 1: Ground Truth & Database Seed.** Scrape and structure `data/greedy-adventures.json` from greedyadventures.com; push the 7-table Drizzle schema (`src/db/schema.ts`) to Neon and run `src/db/seed.ts`.
2. **Milestone 2: Homepage Clone & Branded Chat Shell.** Build `src/app/page.tsx` and `<ChatWidget />` matching exact greedyadventures.com colors, fonts, and layout.
3. **Milestone 3: Streaming AI & Generative UI Tools.** Implement `/api/chat/route.ts`, `showPackages`, `showMedia`, `openBookingCard`, `offerHumanContact`, session restoration, and `llm_usage_logs` telemetry.
4. **Milestone 4: End-to-End QA & Vercel Launch.**
   * Verify zero DB rows written before clicking **Confirm Booking**.
   * Verify reload persistence of chat messages and confirmed booking cards.
   * Verify out-of-scope questions trigger honest fallback + `callback_requests` capture.
   * Verify desktop + mobile responsiveness and zero forbidden colors/gradients/icons.
   * Deploy to Vercel and finalize `README.md` and `ai-log/`.

---

## 9. Open Questions & Appendix

### Open Questions

1. **Subpage Media & FAQ Depth:** During `data/greedy-adventures.json` extraction, include subpage package details and any hosted video URLs so `<MediaCard />` demonstrates both image and video playback in chat.
2. **Observability Visibility:** Keep `/admin/observability` accessible without login during the review window so evaluators can immediately verify live token counts, latency, and confirmed bookings.

### Appendix: Supporting Project Documents

* **`intent.md`:** Executive summary of assignment goals, SDK (`useChat`), model (DeepSeek V4.1 Flash), and database (Neon + Drizzle) selection rationale.
* **`spec.md`:** Detailed UI design tokens, scraped homepage inventory, Vercel AI SDK tool contracts, 7-table Postgres schema, and target file tree.
* **`AGENTS.md`:** Operational commands, architectural invariants, and definition-of-done rules for OpenAI Codex.
* **`ai-log/prompts.md`:** Unedited chronological record of every prompt sent during research, planning, and implementation.