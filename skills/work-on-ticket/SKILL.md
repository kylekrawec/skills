---
name: work-on-ticket
description: Use when the user says "work on ticket <id>", "pull ticket <id>", or similar. Pulls the ticket, assesses risk, reviews understanding and implementation plan before any code is written, and hard-stops for the user's approval when risk is above low.
---

# Work on Ticket

Purpose: the ticket's problem statement, acceptance criteria and implementation approach can't be checked by any CI gate. This skill makes the agent review everything before writing code, and puts a human checkpoint exactly where a mistake would be costly.

Flow: **Pull → Understand → Assess risk → Plan → (Human review if needed) → Build → Report**

Rule of thumb: if a ticket isn't worth the user reading carefully, it isn't worth building.

---

## Step 1 — Pull the ticket

- Fetch the ticket by ID from the connected task manager (Asana, Jira, etc.). If no connector is available, ask the user to paste it.
- Read the parts of the codebase needed to understand it. Do not edit anything yet.

---

## Step 2 — Understanding review (agent prepares)

Be concrete: nouns, types and file paths, not verbs like "handle" or "manage".

1. **Restatement** — In 2–4 sentences, what problem this solves and for whom. Flag anything ambiguous.

2. **Contract** — The interface being created or changed:
   - Inputs (types/shapes)
   - Outputs (types/shapes)
   - Side effects (DB writes, network calls, emails, files, state changes)
   - Any change to existing behavior

3. **Blast radius and file estimate**
   - List the files, modules, tables, routes and external systems expected to be touched.
   - State the expected number of files changed (e.g., "~4 files").
   - Mark anything outside the obvious area and explain why it's needed.
   - Purpose: a sprawling estimate is an early sign the task has been misunderstood. It's cheaper to catch that now than after the work is done.

4. **Edge and failure cases** — For each, state the planned behavior:
   - Empty / missing input
   - Malformed / invalid input
   - Duplicates / already exists
   - Concurrency or ordering (if relevant)
   - Permission / auth failures (if relevant)
   - Downstream failure (DB down, API error)
   Mark any case the ticket is silent on as **ASSUMED**.

5. **Inversion check** — Describe 1–3 concrete implementations that would satisfy every acceptance criterion as written but would still be wrong or unwanted. Propose the missing criterion that would rule each out.

6. **Why now** — One sentence on whether the ticket still makes sense given other in-flight work, and any conflict noticed.

---

## Step 3 — Risk assessment

The risk tier is the **higher** of two independent checks. The open-ended check can only raise the tier, never lower it below the keyword floor.

### 3a. Deterministic keyword floor (always run)

Check the ticket text, the blast radius and the files to be touched against the keyword list. Use the project's list if one exists (`.claude/risk-keywords.md` or similar); otherwise use this default. Any match sets the tier to at least **High**.

Default high-risk areas:
- Authentication, authorization, sessions, tokens, passwords, roles, permissions
- Secrets, API keys, environment variables, credentials
- Database schema, migrations, `ALTER`, `DROP`, bulk updates or deletes
- Payments, billing, invoices, pricing
- Personal or sensitive data (PII), data export, data retention or deletion
- Outbound email, SMS or notifications to real users
- Scheduled jobs, cron, queues, background workers
- CI/CD, deployment, infrastructure, Docker or hosting config
- Writes to external APIs or third-party systems
- Security headers, CORS, CSP, input sanitization

Also set at least **Medium** if:
- The file estimate is more than ~10 files, or
- The blast radius includes anything outside the obvious area.

### 3b. Open-ended assessment (always run)

Independently assess risk for *this* codebase and *this* change. Consider:
- Cost of a mistake: who or what is affected if this is wrong?
- Reversibility: can it be undone with a revert, or does it change data or external state?
- Complexity: how many moving parts, how much existing behavior depends on this?
- Confidence: how well do you understand the surrounding code?

Assign **Low / Medium / High** with one or two sentences of reasoning.

### 3c. Final tier

- Final tier = the higher of 3a and 3b.
- If 3b rated something High that the keyword list did **not** catch, say so explicitly and suggest adding that area to the project's keyword list. (Novel risks found by judgment should become deterministic over time.)

Tier guide:
- **Low** — Cheap and easily reversible (e.g., copy, styling, isolated UI changes).
- **Medium** — Moderate cost or breadth, but reversible with a revert.
- **High** — Expensive, hard to reverse, touches a high-risk area, or affects real users' data.

---

## Step 4 — Implementation plan (agent prepares)

Before writing code, describe how the change will be built:

- **Approach** — The shape of the solution in a few sentences.
- **Components** — Key functions, modules, routes, components or tables to be created or changed, and what each does.
- **Key decisions** — The non-obvious choices (data model, library use, where logic lives, error handling strategy), the options considered, and which one you'd pick and why.
- **Verification plan** — Which gates apply and what new tests will be added:
  - Unit tests
  - Property-based tests (name the invariants)
  - Playwright tests (name the user flows)
  - Expected effect on CRAP score and mutation score
- **Branch** — The base this ticket branches off and merges back into: the project's integration branch for a standalone ticket, or the long-lived branch of the larger piece of work it belongs to. Follow the project's naming for the ticket's branch (usually the ticket id plus a short description). If the base is unclear, it becomes a decision in Step 5.
- **Rollback** — How to undo this if it goes wrong (revert only, or data/state cleanup needed?).

---

## Step 5 — Human review (conditional on tier)

Steps 2–4 are your working, done in full. The user sees a short version that
puts **their decisions first** and keeps the analysis brief behind them. A
review the user has to dig through for its questions gets skimmed, and a
skimmed approval is no approval. Keep the full analysis to hand: give any part
of it when the user asks.

### How to write it

1. **Decisions** first. Each one is a numbered question with your recommended
   answer and a one-line reason, so a reply can be "yes to all" or a number and
   a change:
   > 1. **Exported time locks for good after 48 hours?** I'd say yes — long
   >    enough to catch a failed import, short enough that nobody returns time
   >    already imported.

   Ask only what the user must decide: assumptions you made, inversion cases
   that need a new criterion, key decisions with real alternatives, anything
   outside the obvious blast radius, and the rollback if it is not a plain
   revert. Merge related points into one question. Never ask the user to
   confirm what is obvious or already decided.
2. **Summary**, a few lines, plain language:
   - what the ticket does, in one or two sentences;
   - risk tier, with the one reason that sets it;
   - files touched (about how many) and anything surprising in that list;
   - the plan as three to five bullets.
3. **Details on request**: one line offering the rest (edge cases, inversion
   cases, components, verification plan, rollback). Do not paste them unless
   the user asks, except an item that a decision above depends on.

Use tables only where they make a list shorter. No headings for sections that
have one line in them.

### Low
Post the summary and proceed. The user can interrupt at any time.

### Medium
Post decisions and summary. **Hard stop** until the user has answered the
decisions (a "yes to all" is fine).

### High
Post decisions and summary. **Hard stop.** Every decision needs an explicit
answer; do not proceed on silence or a generic "looks good" that does not
address the questions. High-tier decisions always include the rollback and any
inversion case that would change the acceptance criteria.

In both Medium and High: if the user changes anything, update the ticket's
acceptance criteria in the task manager (or show the revised text to paste) and
revise the plan before implementing.

---

## Step 6 — Build

- Create the ticket's branch off the base from Step 4 before the first edit; its PR goes back into that same base.
- Stay within the approved blast radius. If you need to touch something outside it, stop and ask — even on Low.
- If the actual change grows well beyond the file estimate, stop and explain before continuing.
- Write tests from the approved contract and edge cases, not from the implementation.
- Run local checks (lint, format, tests, CRAP, mutation where available) before pushing. CI is the final gate.

---

## Step 7 — Report

Summarize for review at the boundaries rather than the lines:
- What changed, mapped to each acceptance criterion
- Estimated vs. actual files changed
- Any deviation from the approved plan, and why
- Gate results (CRAP, coverage, mutation score, test suite)
- Any risk-keyword suggestions from Step 3c
- The few spots the user should look at by hand
