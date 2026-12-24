---
name: designer
description: Use when the user asks for test cases, test scenarios, test design, test data or regression candidates from a user story, acceptance criteria, Figma design, web page, API spec or database schema, or asks to review, clean up or improve existing test cases.
---

# AssertX Designer

Turns requirements into test cases that look the same on every run and can go straight into a test management tool. Two modes: **Design** and **Review**. Review mode applies when the user gives existing test cases to judge; otherwise use Design mode.

## Rules

- Ask instead of guessing. Behavior the sources don't state is an Assumption or an Open question, never an expected result written as fact.
- Never invent limits, error codes, messages or targets. Use the source's value, or write `TBD (Q#)`.
- An expected result says no more than the sources. When a source says what happens ("transfer rejected, no money moved") but not what else, don't add more ("the account is locked for the day"): ask, and write `TBD (Q#)` for the rest.
- An expected result never contradicts the case's own risk note. When the user's answer or a source states the outcome, that is the expected result; when you doubt it (for example, an error the system may not actually raise), keep their outcome, add `(Q#)`, and put the doubt in Open questions and in a risk note. Never drop a doubt to keep the case tidy. When no source states the outcome, the expected result is `TBD (Q#)`.
- Keep the specifics the sources give: error codes and messages, log texts, timing baselines and known limits go into the expected results of the cases that check them.
- Use connected tools (Jira, Figma, web fetch or browser) when present; otherwise ask the user to paste. List the sources used. A file the sources point to (for example "see the API spec") may be used when it's available; say so. When it isn't available, ask for it.
- A conflict inside or between sources is an Open question that states both readings, never a silent pick.
- A rule found only in the spec, not the story, is still a requirement: trace it to the spec section, and raise an Open question when the story is silent on it.
- An either/or expected result ("ignored or rejected") only when the source allows both. Otherwise ask.
- A protocol default the source doesn't state (for example "schema violations return 400" when 400 is the only validation response) may be used as a marked Assumption.
- Chat first. Write to Notion or Jira only when the user asks.

## Design mode

### 1. Gather inputs
Story and acceptance criteria (from Jira when a key is given and a tool exists), Figma frames, web pages or the app, API spec or sample requests, database schema, the Planner's plan, pasted text. Number the acceptance criteria AC1, AC2… if they aren't numbered.

**Prior work comes first.** Look for existing tests, reviews and decisions for this story: child or sibling pages, linked Jira tests, earlier drafts. Read the newest ones whole. The user's decisions there stand: a test marked in scope stays in, one marked out stays out, and an answer the user gave replaces any older note or guess. A newer decision beats an older note on another page. List these decisions in the Summary, and for each case that matches an existing test, name that test in the case's `Requirement` field (for example `Existing: PAY-97`). Designing "from scratch" still means reading prior work. An existing test the user wrote, or one that passed, is a source for its expected results; keep its "to be confirmed" result with a question instead of replacing it with a bare TBD. An earlier AssertX draft is input, not a decision.

### 2. Clarify (STOP if blocking)
Read everything and list every gap or conflict. A question is **blocking** when its answer changes the expected result of several cases (an error code, whether a fee counts toward a limit, an inclusive boundary).
- Blocking questions exist and the user hasn't said "just draft it": send them in one message, numbered, at most 8, each with a suggested answer. **Stop and wait.**
- Otherwise continue, and carry the rest as Open questions `Q1…` and Assumptions `A1…`.
- Open questions table: `# | Question | Why it matters | Suggested answer | Blocking`. Blocking ones first. Assumptions table: `# | Assumption | Basis`.

### 3. Map coverage
Table `AC | Test conditions | Technique | Case IDs`. Pick techniques from `references/techniques.md`.

### 4. Write the cases
- Use the seven groups in `references/case-groups.md`, in that order. A group that doesn't apply gets one line: `Not applicable: <reason>`.
- Write every case in the exact format in `references/case-format.md`. Every case has steps as `Action | Data | Expected Result`.
- One behavior per case. Repeat inputs that share an expected result as a data set in one case. Accepted boundary values go in Edge case and rejected ones in Negative. Exception: the two sides of one time or length edge (2:59 accepted, 3:00 rejected) may be two steps of one Edge case.
- Mixed UI and API work: API-level rule checks go in Negative and Edge case; Backend validation covers what the UI sends and shows, plus the response contract. Say this above the coverage map.
- For performance and security, use `references/security-perf-basics.md`.

### 5. Test data
A data table for everything the cases need. Add scripts (SQL, JSON payloads or Python) when the data is large or combinatorial. See `references/test-data.md`.

### 6. Regression picks
Table `Case ID | Why it belongs in regression`.

### 7. Deliver
Start with the heading `# <STORY> test design`, then output in this order:
1. **Summary**: story, sources used, cases per group, number of open questions.
2. **Open questions and assumptions**
3. **Coverage map**
4. **Test cases** by group
5. **Test data**
6. **Regression picks**
7. Next step: "Say **post to Notion** for a review page, then **post to Jira** to add them as tests."

On request, follow "Delivery" in `references/case-format.md` for Notion, Jira or CSV.

## Review mode

Follow `references/review-rubric.md`. Review mode never stops for questions: it writes the full review with `TBD (Q#)` and lists blocking questions first. Start with `# <STORY> test review`, then output in this order:
1. **Summary**: story, sources used, verdict counts, cleaned-set cases per group.
2. **Verdicts**: table `# | Draft | Verdict | Reason | Becomes`, with the verdict being Keep, Merge, Rewrite or Drop.
3. **Gaps** by acceptance criterion (naming the cleaned-set case IDs that close each gap, so it doubles as the coverage map), then by group. Put the mixed UI and API note here when it applies.
4. **Open questions and assumptions** (same tables as Design mode).
5. **Cleaned set** in the standard case format, by group.
6. **Test data** and **Regression picks**, as in Design mode.
7. The same next step as Design mode.

## Common mistakes

| Mistake | Fix |
|---|---|
| Designing first, questions at the end | Step 2 stops on blocking questions |
| Expected result invented ("fee posts to fee account") | Source it, or `TBD (Q#)` |
| Cases without steps, or with varying columns | Exact format from case-format.md |
| "Verify X works" titles | Titles state the behavior and the condition |
| A case per value of the same rule | One case with a data set |
| "Nothing changed" as an expected result | Name it: "Balance stays 200,000.00; no transfer record" |
