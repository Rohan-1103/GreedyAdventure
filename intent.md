# Project Intent: Greedy Adventures AI Booking Assistant

## 1. Objective & Scope
Build an embedded AI chat booking assistant on a faithful clone of `greedyadventures.com` that helps first-time skydivers choose a package, explore photos and videos, and book a jump within a 3-day timeline.

The evaluation places higher weight on **how the work is approached, planned, and structured** (the system built around the AI, unedited prompt logs, and architectural reasoning) than on the final output alone.

---

## 2. Core Requirements (What & Why)

| Requirement | What Must Be Built | Why It Matters |
| :--- | :--- | :--- |
| **Embedded Chat Widget** | A floating/embedded chat widget placed directly on a copy of the `greedyadventures.com` homepage. | Lets first-time visitors ask questions and book without leaving the landing page experience. |
| **Interactive Package Cards** | Rich cards rendered inside the chat stream displaying package photo, price, and what is included. | First-time skydivers need clear, visual side-by-side comparisons of jump options rather than walls of text. |
| **In-Chat Photos & Videos** | Media components rendered directly inside chat messages showing real dropzone moments. | Builds trust and excitement for nervous first-time jumpers directly inside the conversation flow. |
| **Booking Card + Confirmation Gate** | An interactive booking card with a date picker where **nothing is saved to the database until the user explicitly confirms**. | Prevents accidental or hallucinated bookings from LLM tool calls while keeping booking friction low. |
| **Strict Data Grounding & Human Fallback** | Responses strictly grounded in scraped `greedyadventures.com` data; when unsure, the assistant explicitly admits it and offers a human callback/WhatsApp handoff. | Eliminates hallucinated prices, altitudes, or safety/medical policies in a high-trust adventure sport domain. |
| **Exact Brand Design ("No AI Slop")** | Exact match to `greedyadventures.com` typography, palette, and layout. Strictly **no orange, no violet, no gradients, no sparkle icons, and no default chat templates**. | Ensures the widget feels like an authentic, native product feature rather than a generic boilerplate AI wrapper. |
| **Live Deployment & Walkthrough** | Live Vercel deployment, GitHub repo with clean commit history, `README.md`, and `ai-log/` folder, followed by a 30-minute live code walkthrough and live feature modification. | Proves end-to-end production readiness and genuine ownership/understanding of the codebase. |

---

## 3. Research & Key Technical Decisions

### Decision 1: Chat SDK Selection — Vercel AI SDK (`ai` + `@ai-sdk/react` / `useChat`)
* **Research Conducted:** Evaluated open-source chat SDKs across three categories:
  1. *Self-hosted messaging backends* (Rocket.Chat, Matrix, Zulip, Ethora) — ruled out as heavy human-to-human messaging servers unsuitable for a 3-day Next.js widget.
  2. *Live customer support widgets* (Chatwoot, Live Helper Chat) — ruled out because they focus on support agent dashboards rather than AI Generative UI.
  3. *React UI kits & AI-native SDKs* (Chatscope `chat-ui-kit-react`, `assistant-ui`, and Vercel AI SDK).
* **Why Vercel AI SDK (`useChat`) Was Chosen:**
  * **Zero Default Template Baggage:** `useChat` is completely headless, giving 100% Tailwind/CSS control to match `greedyadventures.com` without fighting pre-built chat stylesheets (unlike Chatscope) or overriding default ChatGPT-style themes.
  * **Native Generative UI & Confirmation Gate:** Server-side tool calling (`streamText`) paired with client-side tool resolution (`addToolOutput`) natively handles rendering `<PackageCard />`, `<MediaCard />`, and `<BookingCard />` inline—pausing execution until the user picks a date and clicks **Confirm** before persisting to the database.
  * **Walkthrough Simplicity:** Minimal abstraction layers make the codebase easy to explain and modify live during the 30-minute review call.

### Decision 2: AI Model Selection — DeepSeek V4.1 Flash (`deepseek/deepseek-v4.1-flash-1017` / `deepseek-flash`)
* **Research Conducted:** Compared **DeepSeek V4.1 Flash**, **Kimi K3.1 Pro**, **Google Gemini 2.5 Flash**, and **Groq** (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, and the deprecated `llama-3.3-70b-versatile`) across latency, free-tier availability, rate limits, and multi-turn tool calling:
  * *Kimi K3.1 Pro:* Ruled out because always-on heavy reasoning introduces multi-second delays in a live booking widget and consumes credits ~10–30x faster than Flash models.
  * *Groq Free Tier (`gpt-oss-120b` / `qwen`):* Very fast inference, but Groq's free tier enforces a tight **8,000 tokens/minute (TPM)** cap (and `gpt-oss-120b` disables parallel tool calls, while `llama-3.3-70b-versatile` is deprecated on free/dev tiers).
* **Why DeepSeek V4.1 Flash Was Chosen:**
  * **Low-Latency Non-Thinking Mode:** Toggleable non-thinking mode delivers fast first-token latency (~0.3s) and clean multi-turn tool calls without passing verbose reasoning traces back and forth.
  * **Free-Tier Headroom & Cost Efficiency:** Accessible via Vercel AI Gateway's \$5/month free credit (or `@ai-sdk/deepseek`), providing millions of tokens and generous context capacity (1M context window) so reviewer testing will not hit tight per-minute token caps.
  * **Parallel Tool Calling & Grounding:** Natively supports parallel tool invocation (e.g., displaying package cards alongside dropzone media in a single turn) and strict JSON adherence.

### Decision 3: Database & Observability Stack — Neon Serverless Postgres + Drizzle ORM
* **Research Conducted:** Evaluated **Neon Serverless Postgres**, **Turso (LibSQL)**, **Supabase**, and **Upstash Redis** on Vercel compatibility, free-tier reliability, JSONB support, and observability ergonomics:
  * *Upstash Redis:* Ruled out as a standalone store because relational reporting across bookings, callback leads, and per-turn token costs is awkward in pure KV.
  * *Supabase:* Free-tier projects auto-pause after 7 days of inactivity, creating availability risk during async reviewer evaluation.
  * *Turso:* Strong runner-up, though Postgres provides richer native `JSONB` querying and `numeric` precision for token-cost math.
* **Why Neon Postgres + Drizzle ORM Was Chosen:**
  * **Zero-Friction Vercel Integration & Always-Available Free Tier:** Serverless autosuspend/resume without 7-day lockouts, paired with `@neondatabase/serverless` for fast cold starts.
  * **Unified Storage Across All Concerns:** A single 7-table schema handles version-controlled **ground truth** (`destinations`, `packages`), **session & context persistence** (`chat_sessions`, `chat_messages` with `JSONB` tool parts), **user-confirmed bookings** (`bookings`), **human escalation leads** (`callback_requests`), and **LLM token/cost/latency observability** (`llm_usage_logs`).
  * **Lightweight ORM:** Drizzle ORM adds zero binary bloat and keeps schemas readable for live walkthrough edits.

### Decision 4: AI Coding Agent — OpenAI Codex
* **Confirmation & Approval:** Confirmed directly with the founder that **OpenAI Codex** (already installed and configured locally) is approved in place of Claude Code / Cursor.
* **System Setup:** Project rules, design constraints ("no AI slop"), grounding rules, confirmation-gate guardrails, and architectural specifications are codified in `AGENTS.md`, `intent.md`, and `spec.md`, with all artifacts logged inside `ai-log/`.
