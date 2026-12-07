# Unedited Prompt Log

> Chronological, unedited record of all prompts sent during SDK research, requirement analysis, model selection, database architecture, and technical specification.

---

### Prompt 1
all the in-app/in-website open source chat sdk?

---

### Prompt 2
*[Attached PDF: Take-home assignment: AI booking assistant — Greedy Adventures · Full-Stack AI Intern]*

Based on this task, evaluate all the options that you gave and score them out of 10

---

### Prompt 3
Compare assistant-ui vs. Vercel AI SDK vs. Chatscope specifically for building the interactive date-picker booking card?
Yes

---

### Prompt 4
*[Attached Webpage: greedyadventures.com homepage]*

Yes Ill tell you to go through the greedyadventures.com website, but before that I want you to give me the files (ai-log) requrired till our discussion on the sdk to be used. I will be going ahead with Vercel AI SDK (useChat).
Also one change i got approved from the founder is, I can use Codex as it is already installed and set up in my laptop.

So give the following files:

---

### Prompt 5
*[Attached Webpage: greedyadventures.com homepage]*

Yes Ill tell you to go through the greedyadventures.com website, but before that I want you to give me the files (ai-log) requrired till our discussion on the sdk to be used. I will be going ahead with Vercel AI SDK (useChat).
Also one change i got approved from the founder is, I can use Codex as it is already installed and set up in my laptop.

So give the following files:
- Detailed intent.md file --> Explaining the requirements, whats and Whys along with decisions made via research and confirmations
- ai-log/prompts.md

That is it, just these 2 files, nothing else

---

### Prompt 6
Now are framework is decided, lets decide the model now, requirements are it has to be free for demonstartion of this take home task. My options are either Kimi K3.1 Pro or Deepseek V4.1 flash. Compare these and, i would be open to learn about other model too for the task.

---

### Prompt 7
Compare DeepSeek V4.1 Flash (deepseek-flash via @ai-sdk/deepseek or deepseek/deepseek-v4.1-flash-1017 via Vercel AI Gateway) with Llama 3.3 70B / Qwen / GPT-OSS via Groq (@ai-sdk/groq) on the basis of connection with entire architecture, rate limits and capability of models mentioned for Groq

---

### Prompt 8
Okay i am locking in DeepSeek V4.1 Flash. Dont give updated intent.md and ai-log/prompts.md yet. I want you to give spec.md containing the specification related to design choices and guardrails (matching the website theme scraped from the code), architectural design and expected file structure.

Dont write any code other than the spec.md file. Development would be using Codex

---

### Prompt 9
Okay i am locking in DeepSeek V4.1 Flash. Dont give updated intent.md and ai-log/prompts.md yet. I want you to give spec.md containing the specification related to design choices and guardrails (matching the website theme scraped from the code), architectural design and expected file structure.

Dont write any code other than the detailed spec.md file in markdown format. Development would be using Codex

---

### Prompt 10
Now give the updated intent.md and ai-log/prompts.md files

---

### Prompt 11
*[Attached PDF: Take-home assignment: AI booking assistant — Greedy Adventures · Full-Stack AI Intern]*

Now give me a detailed agent.md 
An AGENTS.md file should contain concise, high-signal, repository-specific instructions—like build/test commands, key invariants, boundaries, and completion checks—rather than long overviews or rules your tooling already enforces. There is no fixed schema, so write plain Markdown aimed at roughly under 150 lines.


What to Include

• Operational commands: Exact commands to install dependencies, run builds, lint, type-check, and execute unit or integration tests (including single-test flags).
• Non-obvious conventions & invariants: Architecture rules, naming/API patterns, or data invariants that aren't obvious from reading one file.
• Boundaries & "never touch" rules: Protected directories, generated files, secrets/env rules, and scope limits (e.g., don't refactor unrelated code during a bug fix).
• Definition of done: Validation steps expected before finishing a task, such as running tests, checking diffs, or updating specific docs.
• Pointers to deeper docs: Links or path/to/file.md references for specialized topics (like auth, migrations, or architecture) so agents load them only when needed.

What to Leave Out

• Full directory trees or generic overviews: Agents can search the repo directly, and static trees quickly go stale or waste context.
• Formatting/lint rules already enforced by tools: Let ESLint, Prettier, Ruff, or CI handle style instead of burning prompt tokens on it.
• Bloated, auto-generated dumps: Avoid pasting huge generated summaries or repeating README.md word for word.
• Secrets or credentials: Never put API keys, tokens, or sensitive values in the file.

Structure Tips

• Keep it lean: Aim for short, direct bullets (<150 lines total; often 40–100 lines works best).
• Use nested files in monorepos: Put shared rules at the root AGENTS.md and package-specific commands or rules in subdirectory AGENTS.md files (closer files typically take precedence).
• Iterate from real mistakes: Add a rule only when an agent repeatedly gets something wrong, and trim rules that no longer apply

Give it based on the take home document attached, intent.md and spec.md

---

### Prompt 12
*[Attached PDF: Take-home assignment: AI booking assistant — Greedy Adventures · Full-Stack AI Intern]*

Now give me a detailed agent.md 
An AGENTS.md file should contain concise, high-signal, repository-specific instructions—like build/test commands, key invariants, boundaries, and completion checks—rather than long overviews or rules your tooling already enforces. There is no fixed schema, so write plain Markdown aimed at roughly under 200 lines.


What to Include

• Operational commands: Exact commands to install dependencies, run builds, lint, type-check, and execute unit or integration tests (including single-test flags).
• Non-obvious conventions & invariants: Architecture rules, naming/API patterns, or data invariants that aren't obvious from reading one file.
• Boundaries & "never touch" rules: Protected directories, generated files, secrets/env rules, and scope limits (e.g., don't refactor unrelated code during a bug fix).
• Definition of done: Validation steps expected before finishing a task, such as running tests, checking diffs, or updating specific docs.
• Pointers to deeper docs: Links or path/to/file.md references for specialized topics (like auth, migrations, or architecture) so agents load them only when needed.

What to Leave Out

• Full directory trees or generic overviews: Agents can search the repo directly, and static trees quickly go stale or waste context.
• Formatting/lint rules already enforced by tools: Let ESLint, Prettier, Ruff, or CI handle style instead of burning prompt tokens on it.
• Bloated, auto-generated dumps: Avoid pasting huge generated summaries or repeating README.md word for word.
• Secrets or credentials: Never put API keys, tokens, or sensitive values in the file.

Structure Tips

• Keep it lean: Aim for short, direct bullets (<150 lines total; often 40–100 lines works best).
• Use nested files in monorepos: Put shared rules at the root AGENTS.md and package-specific commands or rules in subdirectory AGENTS.md files (closer files typically take precedence).
• Iterate from real mistakes: Add a rule only when an agent repeatedly gets something wrong, and trim rules that no longer apply

Give it based on the take home document attached, intent.md and spec.md

---

### Prompt 13
Now lets decide on our database schema and the choice(s) of database to be used based on the specs and requirements. take account for storing ground truth, user queries, context management, logging, responses, costs of tokens and observability

---

### Prompt 14
Yes update the intent.md, ai-log/prompts.md and spec.md.
