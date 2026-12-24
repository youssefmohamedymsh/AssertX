<!-- Made by scripts/build.mjs from skills/designer. Edit the skill, not this file. -->

Where this file says `references/<name>.md`, read the part below headed "Reference: <name>.md".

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

---

# Reference: case-format.md

# Case format

Every case uses exactly this layout. No other columns, no missing fields.

```
#### <ID> · <Title>
| Field | Value |
|---|---|
| Group | Happy path · Negative · Edge case · Backend validation · Database validation · Performance · Basic security |
| Priority | High · Medium · Low |
| Requirement | <Story key> AC<n>[, AC<m>…][; Spec: <section>][; User answer: <topic>][; Existing: <test key>] |
| Technique | EP · BVA · Decision table · State transition · Pairwise · Flow · Error guessing |
| Preconditions | <state needed before step 1> |
| Regression | Yes · No |
| Questions | <Q#, A# this case depends on, or "None">[. Risk: <doubt about the expected result>] |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | <imperative verb + object> | <exact values, or "—"> | <observable outcome> |
```

## Field rules
- **ID**: `<STORY>-<PREFIX>-<NN>`, for example `PAY-142-NEG-03`. Without a story key, use a short feature code. Prefixes: HP, NEG, EDGE, BE, DB, PERF, SEC.
- **Title**: the behavior and the condition, for example "Transfer is rejected when the amount is 50,000.01". Never "Verify X".
- **Priority**: High = money, data, security or a main flow breaks; Medium = a rule or secondary flow; Low = cosmetic or rare.
- **Action**: one action per step, imperative ("Enter", "Send", "Open").
- **Data**: concrete values. A data set is written as `Values: a, b, c` when they share one expected result.
- **Every step has an expected result**, setup steps included ("Job ends with status SUCCEEDED"). Never "—".
- **Expected Result**: something a tester can see or query: a status code, a message, a value, a record. Never "works correctly" or "nothing changed": name the value that stays the same and the record that isn't created. When unknown: `TBD (Q#)`.
- **Requirement**: list every acceptance criterion the case covers, and spec sections when the rule comes from the spec.

## Delivery (only when the user asks)

### Notion
One page per story, titled `<STORY> test design`. Sections in order: Summary, Open questions and assumptions, Coverage map, one heading per group with its cases, Test data, Regression picks. Confirm the parent page if it isn't obvious.

### Jira
1. Confirm the project key, the story key and the test issue type (Xray uses "Test").
2. With a Jira tool: create one Test issue per case. Summary = `<ID> <Title>`. Steps = the step table (Action, Data, Expected Result). Priority, labels `assertx` and the group name, and a "Tests" link to the story.
3. Without a Jira tool, if a browser tool is available and the user asks: enter the cases through the Jira page the same way, one case at a time, and report each created key.
4. Otherwise: give a CSV.

### CSV (generic, maps to Xray Cloud, Xray Data Center and most importers)
One row per step. Repeat the case ID on each of its rows so the importer groups the steps.

```
Test ID,Summary,Priority,Labels,Requirement,Preconditions,Action,Data,Expected Result
PAY-142-HP-01,Transfer succeeds from a current account,High,assertx;happy-path,PAY-142,Customer A logged in,Open Transfers,,Transfer screen opens
PAY-142-HP-01,,,,,,Enter amount,100.00,Summary screen shows 100.00
```
Tell the user to map these columns in their importer.

---

# Reference: case-groups.md

# The seven case groups

Always in this order. ID prefix in brackets. Skip a group only with a one-line reason.

## 1. Happy path [HP]
The main flows succeed with valid, typical input. One case per distinct successful flow or variant the requirements name (for example each allowed account type). Include the full end-to-end UI flow once when there is a UI.

## 2. Negative scenario [NEG]
Invalid input or a broken rule is rejected cleanly. Cover every validation rule and business rule in the requirements: missing, wrong type, out of range, not allowed, wrong state, wrong user. Expected result states the rejection and that nothing changed.

## 3. Edge case [EDGE]
Valid input at the limits and unusual but legal situations: exact boundaries, smallest and largest values, empty lists, first and last item, time boundaries (midnight, expiry), resets, retries, double submit, interrupted flows, back navigation.

## 4. Backend validation [BE]
For UI tests, when the UI talks to a backend. Checks what the UI sends and gets: the request carries the right fields and values, the server enforces rules even when the UI is bypassed, the UI shows exactly what the response says, retries reuse idempotency keys. For pure API work, API-level checks go in the other groups and this group covers contract and schema checks. For batch jobs, schedulers and integrations with little or no UI, this group covers what the job sends out: emails and notifications (recipients and content), calls to other systems, files and exports, and what a screen sends when it triggers or repeats the job.

## 5. Database validation [DB]
For UI and backend tests, when state is persisted. Checks rows created, updated or not created; balances and totals; audit or history records; no side effects after a rejection. Write expected results against the schema if known; otherwise describe the record and mark table names `TBD (Q#)`.

## 6. Performance [PERF]
Response time against a stated target, behavior under expected load, and races on shared state (balances, limits, stock, seats). Targets come from the user or the sources, never assumed. Concurrency cases apply whenever two requests can change the same thing.

## 7. Basic security [SEC]
Authentication, authorization (another user's IDs), input injection, sensitive data exposure, brute force and rate limits, replay and tampering. See security-perf-basics.md. Basic means checks a tester can run, not a penetration test.

---

# Reference: review-rubric.md

# Review rubric

Judge each draft against the requirements, then give one verdict.

| Verdict | When |
|---|---|
| **Keep** | Tests one behavior from the requirements with the right boundary, and its outcome (accepted or rejected) follows directly from an acceptance criterion. Adding data and wording is a minor fix |
| **Merge** | Duplicates or overlaps another draft. Say which one it merges into |
| **Rewrite** | The intent is valid but it's vague, tests several things, uses the wrong boundary, or its expected result needs a message or value the draft doesn't give |
| **Drop** | Can't be tested ("looks good"), or is out of scope for these requirements. Say where it belongs if anywhere. Out of scope wins over every other verdict |

## Tie-breaks
- A rejection draft whose rejection follows from an acceptance criterion is **Keep**, even when the error message is unknown: add the message as `TBD (Q#)`.
- Several drafts covering the same behavior: the clearest one gets its own verdict (Keep or Rewrite) and becomes the base; the rest **Merge** into it.
- Out of scope beats every other verdict.

## Checks for every draft
1. Traces to an acceptance criterion or spec rule.
2. One behavior only.
3. Concrete data, including the exact boundary value.
4. Observable expected result.
5. Not a duplicate.
6. In scope. Behavior not in the requirements becomes an Open question, not a test.

## Common defects to call out
- Wrong boundary (for example 50,001 instead of 50,000.01 for 2-decimal amounts)
- "Verify X works" with no expected result
- Two checks in one case (history and notification)
- Untestable wording ("looks good", "fast")
- Happy path only for a rule, no rejection case

## Gaps
After the verdicts, list missing coverage by acceptance criterion, then by the seven groups. Fill the gaps in the cleaned set.

---

# Reference: security-perf-basics.md

# Basic security and performance checks

Basic means a tester can run them with an API client, a proxy and the app. Include the checks that fit the feature.

## Basic security
| Check | Case idea |
|---|---|
| Authentication | Missing, invalid and expired token or session is rejected (401 or login prompt) |
| Authorization (object level) | User A sends user B's account, order or record ID and is refused; no data leaks and nothing changes |
| Function level | A normal user calls an admin or other-role action and is refused |
| Input handling | SQL and script payloads in text fields are stored as text, shown escaped, and never cause a server error |
| Mass assignment | Extra fields (`status`, `price`, `role`, `fee`) in the request are ignored or rejected |
| Sensitive data | Passwords, OTPs, full card or account numbers and stack traces never appear in responses, errors, logs or screens beyond the required masking |
| Brute force and rate limits | Repeated wrong passwords or OTPs lock or throttle, per the stated rule; if no rule is stated, ask |
| Replay and tampering | A reused OTP, token or signed request is refused; values changed between review and confirm are refused |
| Transport | Plain HTTP is refused or redirected |

## Performance
| Check | Case idea |
|---|---|
| Response time | p95 for the key request within the stated target. No target given: ask, and keep the case with `TBD (Q#)` |
| Load | Behavior at the stated expected load for a set time: error rate, response time, data correctness |
| Concurrency | Two or more requests change the same balance, limit, stock or seat at once: the rule still holds |
| Volume | Lists and history with many records: paging, sorting and load time |

Never invent targets, user counts or durations.

---

# Reference: techniques.md

# Test design techniques

Name the technique in each case's `Technique` field.

| Technique | Use for | How |
|---|---|---|
| Equivalence partitioning (EP) | Inputs with ranges or categories | Split into valid and invalid classes; one value per class |
| Boundary value analysis (BVA) | Numeric, length, date and time limits | Test the boundary and the next step on each side. The step is the input's precision: 0.01 for 2-decimal money, 1 for integers, 1 second or 1 minute for time |
| Decision table | Rules that combine conditions | One column per combination that leads to a distinct outcome; collapse combinations with the same outcome |
| State transition | Objects with statuses (order, transfer, OTP, account) | Valid transitions, plus invalid transitions attempted from each state |
| Pairwise | Many independent parameters (device × OS × language) | Cover every pair of values, not every combination |
| Use case / flow | End-to-end journeys | Main flow, then each alternate and exception flow |
| Error guessing | Known failure patterns | Double submit, network drop, stale data, timezone, rounding, special characters, concurrency |

## Boundary example
Rule: amount greater than 0, at most 50,000, 2 decimals.
- Valid: 0.01, 50,000.00
- Invalid: 0.00, 50,000.01, 10.555 (precision)
50,001 is not the first invalid value; 50,000.01 is.

## Decision table example
Rule: transfer allowed when amount ≤ balance and today's total ≤ daily limit.

| Amount ≤ balance | Within daily limit | Outcome |
|---|---|---|
| Yes | Yes | Allowed |
| No | Yes | Rejected: balance |
| Yes | No | Rejected: limit |
| No | No | Rejected (ask which message wins) |

---

# Reference: test-data.md

# Test data

## Rules
- Synthetic data only. Never real names, IDs, card numbers or phone numbers. Use clearly fake values (`Test Customer A`; IBANs and card numbers from the system's documented test ranges, otherwise all-zero digits marked FAKE).
- Data follows the cases: every boundary, state and role the cases need has a row.
- Name records so cases can refer to them: `ACC-A-CUR`, `BEN-A-01`, `USER-LOCKED`.
- Say what state each record must be in and how to reset it between runs.

## Data table
| Key | What it is | Required state | Used by |
|---|---|---|---|

## When to add a script
Add one when there are more than about 10 records, many combinations, or state that must be reset each run. Pick the form that matches the system:
- **SQL** when the tester has database write access in the test environment.
- **JSON payloads** for API-driven setup or data-driven API cases.
- **Python (standard library only)** for generating many records or CSV files. Mention Faker only as an option.

## Python example
```python
# Generates synthetic test accounts as CSV. Standard library only.
import csv, random, sys

random.seed(42)  # same data every run
rows = []
for i, (acc_type, status, balance) in enumerate([
    ("CURRENT", "ACTIVE", 200000.00),
    ("SAVINGS", "ACTIVE", 30000.00),
    ("CURRENT", "DORMANT", 5000.00),
    ("CURRENT", "ACTIVE", 1000.00),   # low balance, for balance limits
], start=1):
    rows.append({"account_id": f"ACC-TEST-{i:03}", "type": acc_type,
                 "status": status, "available_balance": f"{balance:.2f}",
                 "currency": "EGP"})

writer = csv.DictWriter(sys.stdout, fieldnames=rows[0].keys())
writer.writeheader()
writer.writerows(rows)
```
