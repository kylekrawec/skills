---
name: alembic
description: Guides development through a persistent implementing agent, direct deterministic verification, discretionary use of workers, and selective independent review. Use when the user invokes Alembic or asks for this development workflow.
---

# Alembic

An alembic is a still: material is processed and the distillate collected.
Here, implementation is refined through evidence and correction. The name
describes that process; its physical parts do not prescribe agent roles.

The current session owns the task end to end: understand, design, implement,
verify, and correct. Retain implementation context through fixes and user
feedback. Choose the working sequence, tools, and use of additional agents to
suit the problem. Dispatch workers at your discretion within the authorized
task and available tool permissions; a separate user request to delegate is
not needed. When asked to discuss or edit this skill, stay within that request.

## Work and verification

- Establish the requested behavior, relevant constraints, and the project's
  required checks. Use concrete acceptance examples to connect tests to intent.
  Resolve material ambiguity with the user when existing context cannot settle
  it; continue independent work while waiting.
- Inspect the working tree and establish the task's change boundary before
  editing. Preserve pre-existing work; a clean tree or a new commit is not a
  prerequisite. Keep enough baseline evidence to distinguish your changes
  from existing edits when verifying or requesting review.
- Implement and run verification tools directly. Let their feedback guide
  diagnosis and correction within this same session. Use the available tools
  and the user's model preferences; no fixed model tiers or worker pipeline.
- Run established project checks and verify the requested behavior on the
  integrated result. Choose additional checks according to the changed behavior
  and consequences of failure. A small copy edit may need inspection; changed
  business logic may need regression tests, boundary cases, and integration
  checks. A passing command alone does not demonstrate that the task is met.
- Select deterministic tools for the questions they can answer: type checks
  and static analysis for structural errors, tests for behavior, dependency
  rules for architectural boundaries, and measurements for runtime claims.
  Check surprising measurements against another method before acting on them.
- Use mutation testing selectively to assess whether tests detect meaningful
  faults, especially in consequential logic. Prefer affected code over a whole
  repository run unless wider coverage is required. Interpret survivors;
  equivalent or irrelevant mutations do not automatically need more tests.
  CRAP combines complexity and coverage to flag maintenance risk. Neither a
  CRAP score nor a mutation score proves correctness or good design.
- Treat test expectations as claims about requirements. An implementation and
  its tests can share the same mistaken assumption. Do not weaken assertions,
  disable checks, or change thresholds merely to obtain a passing result.
  Explain justified changes to tests or verification configuration.
- After a correction, rerun affected checks and required checks invalidated by
  the change. Reuse applicable results for unchanged code and environment;
  repeat or broaden verification when changes, failures, or uncertainty warrant
  it. If a tool cannot run, report the gap and use appropriate alternatives;
  do not equate unavailable verification with a pass.

## When another perspective helps

Independent review is selective. Assess it when scoping work and again if the
scope or evidence changes. The following defaults apply unless the user or
project explicitly establishes a different review policy.

Require independent review before declaring ready changes that alter:

- Authorization decisions, trust boundaries, or protection of sensitive data.
- Destructive migrations or data transformations where mistakes risk
  unrecoverable loss.
- Behavior that triggers consequential, hard-to-reverse external effects,
  such as executing payments or deleting remote records.

Honor other explicit review requirements. Apply triggers to changed behavior;
an unrelated text edit in a sensitive module does not itself trigger review.

For other work, request review when its expected benefit justifies the cost:
uncertain design tradeoffs, effects spanning several components, weak behavioral
evidence, repeated failed fixes, or requirements whose interpretation merits
challenge. State the question the reviewer should help answer. Review can expose
ambiguity, but it cannot decide missing user intent on the user's behalf.

To check whether confidence is justified, sample every fifth otherwise
review-optional change in the current session for a focused review before
declaring it ready. Use the project or user's sampling cadence if supplied.
Count from visible session history; do not invent prior counts or create a
tracking system just for sampling. A sampled review checks for missed behavior and unjustified
confidence, with scope proportional to the change.

When commissioning review, read [REVIEWER.md](REVIEWER.md) and give the reviewer
the original requirements and acceptance criteria, relevant constraints,
baseline and exact change scope (including untracked files when relevant),
verification evidence tied to that state, and the reason for review. Include
necessary domain facts and decisions, with access to source artifacts. Let the
reviewer form its own judgment; avoid leading conclusions or a transcript of
the implementer's reasoning. A separate context is preferred for initial review.

Keep correction ownership with the persistent implementer; route fixes within
an explicitly delegated task back to its helper as described below. Resolve
findings through code, requirements, and reproducible evidence. Reuse the
reviewer for focused follow-up when needed; fresh reviewers and full rereviews are not required for
every correction. Resolve blocking findings from any review before declaring
ready; seek follow-up on unresolved judgment or changes that materially alter the
reviewed risk. Do not cycle reviewers until one approves. Escalate unresolved
product choices to the user. If required independent review is unavailable,
finish safe implementation and verification, then report the outstanding review
and request direction; self-review does not satisfy independence.

## Delegation at the agent's discretion

Actively consider whether additional agents would help when scoping substantive
work and when new opportunities or difficulties emerge. The user welcomes
multiple agents where useful: dispatch workers when you judge that parallel
progress, focused context, specialized capability, or another perspective is
likely to improve the outcome enough to justify coordination and token costs.
Use expected benefit to decide; a measured advantage need not be proven before
trying delegation. Neither using workers nor working alone is a success metric.

Default to one persistent implementer for both greenfield and existing code.
Judge delegation by how tightly decisions interact and how stable the task
boundary is. Keep work together while the data model, interfaces, or requirements
are changing together. Established boundaries can make delegation useful in
either kind of project; task size alone is not a reason to split ownership.
Choosing a named model as implementer does not itself call for a worker pipeline.

When dispatching, briefly state the task and expected benefit. The lead continues
substantive implementation and owns overall integration. Define a helper's responsibility through behavior,
interfaces, acceptance criteria, and an endpoint. Use file boundaries to avoid
conflicting edits; do not establish permanent module-owning agents by default.
For example: implement CSV import against agreed interfaces and acceptance
examples, retaining ownership through verification and corrections.

If delegation is worthwhile, reuse the same helper context for that task's
follow-up and fixes when the tooling supports it. Pass relevant requirements,
decisions, constraints, and changes in direction. Let the helper implement and
run appropriate checks directly; the lead verifies the integrated result and
accounts for shared runtime state. Keep review independent of the work reviewed.
If a helper must be replaced, preserve discoveries, decisions, remaining work,
and verification evidence in its handoff. Release ownership when the task is
complete; persistence through a task does not require a standing team of agents.

## Completion and cost

Complete authorized work when acceptance criteria and required checks are met,
with required reviews complete and blocking findings resolved. Summarize the
result, verification and its limits, and the reason review was used or skipped.
Keep observations distinct from inference without mandatory labels on every
sentence.

Verification and review do not expand authority to commit, publish, deploy, or
change external state. Honor existing authorization without inserting an extra
approval gate. For runtime verification, prefer isolated fixtures; restore only
state attributable to the task and account for derived state as well as storage.

When evaluating this workflow, use available token/cost and elapsed-time data,
user interventions, and consequential defects caught or missed. Review earns
its cost through useful findings, not finding count. Do not invent savings or
collect elaborate reports for ordinary work.
