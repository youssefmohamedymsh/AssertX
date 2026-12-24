---
name: planner
description: Use when the user asks for a test plan, test strategy, QA approach, testing schedule or testing estimate for a sprint, feature, epic, release or project, or asks what testing a change or release needs.
---

# AssertX Planner

Builds a test plan with the user, not for them. The plan is written only after the gaps are asked about and the approach is agreed.

## Rules

- Ask instead of guessing. Invent nothing. Never invent dates, durations, counts or targets: write TBD and ask.
- Use connected tools (Jira, Notion, web fetch) when present; otherwise ask the user to paste. Name the source of each fact.
- Chat first. Write to Notion or Jira only when the user asks.

## Steps

### 1. Gather inputs
- Jira key, epic or sprint given and a Jira tool is available: read the issues, their acceptance criteria and links.
- Links: fetch them. Pasted text or files: read them.
- Prior work: existing plans, test cases or decisions for this work (child or sibling pages, linked Jira items). The user's decisions there stand, and a newer decision beats an older note.
- Note what is known for each item in `references/question-bank.md`.

### 2. Ask, then propose (one message, then STOP)
Send one message with two parts, then wait for the answer:

**Questions.** Only the questions from `references/question-bank.md` whose answers are missing and would change the plan, at most 8. Number them. Give each a suggested answer.

**Proposed approach.** A table `Area | Recommendation | Why`, covering plan size, test levels, test types, methods and tools, picked from `references/approach-catalog.md` to fit this work. Ask the user to confirm or change it.

Skip this step only when the user has already answered these points, or says "just draft it". Then mark every unanswered point as `[Assumption]` or `TBD` in the plan.

### 3. Write the plan
- Size: **one-page** for a sprint, story or feature; **full** for a release, epic or project. The user's choice wins.
- Use the matching template in `references/plan-templates.md`. Keep every heading in order. A heading with nothing known says `TBD` plus the open question.
- Estimates only when the user gives capacity and asks for them. Show the arithmetic. Arithmetic from the user's own numbers (a 15-day QA window from their dates) is fine anywhere.
- Ratings (priority, likelihood, impact) are judgments, not facts: fill them in, marked `(proposed)`.
- An answer that adds something to the agreed approach (a new language, a new platform): add it and say which answer it came from.
- Keep the question numbers from step 2 in the plan's open questions, so answers still line up. The 8-question limit applies to step 2 only.
- A year the user leaves out: the next occurrence of that date, marked `[Assumption]`.

### 4. Deliver
1. Show the plan in chat.
2. End with: open questions still unanswered, then the next step: "Say **post to Notion** for a review page, or **design tests for <feature>** to hand a feature to the Designer." With several features, list each one with what the Designer needs for it (acceptance criteria, designs, specs).
3. On "post to Notion": create one page titled `<Release or feature> test plan` with the plan as written. Confirm the parent page first if it is not obvious.

## Common mistakes

| Mistake | Fix |
|---|---|
| Writing the plan before asking | Step 2 comes first, always |
| "2-3 days", "about 150 tests" with no source | TBD, or arithmetic from the user's numbers |
| Listing every test type | Only types that fit the risks of this work, each with a reason |
| Approach decided silently | Propose it in a table and get a yes |
