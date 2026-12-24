<!-- Made by scripts/build.mjs from skills/planner. Edit the skill, not this file. -->

Where this file says `references/<name>.md`, read the part below headed "Reference: <name>.md".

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

---

# Reference: approach-catalog.md

# Approach catalog

Pick what fits the work. Every recommendation in the plan carries a one-line reason tied to a risk or requirement.

## Test levels
| Level | Fits when |
|---|---|
| Unit | Logic-heavy code; usually owned by developers |
| Component / API | Business rules live in services; fastest feedback, starts before UI is ready |
| Integration | Third parties, queues, other internal services |
| System / end-to-end | User journeys across UI and backend |
| Acceptance (UAT) | Business sign-off is required |

## Test types
| Type | Fits when |
|---|---|
| Functional | Always |
| Negative and boundary | Inputs, limits, validation rules |
| Backend and database validation | UI actions change persisted state, money or records |
| Regression | Existing features touched or shared code changed |
| Performance (load, stress, soak) | A target exists, traffic is high, or the flow is critical. Ask for targets |
| Basic security | Auth, personal or financial data, user-supplied input |
| Compatibility | Several browsers, OS versions or devices |
| Accessibility | Public-facing UI or a legal requirement |
| Localization | More than one language or right-to-left layout |
| Usability / exploratory | New UX, unclear requirements, time-boxed discovery |

## Methods
| Method | Fits when |
|---|---|
| Risk-based testing | Limited time or people; depth follows likelihood × impact |
| Shift-left (requirements review, three amigos) | High developer-to-tester ratio; catch gaps before code |
| Exploratory sessions with charters | New features, fuzzy requirements |
| API-first testing | UI builds arrive late; logic lives in services |
| Pairwise / combinatorial | Many configuration combinations |
| Regression selection by impact | Large suites, short release windows |

## Tools (suggest only; the user decides)
| Need | Common options |
|---|---|
| Test management | Jira with Xray, Zephyr, TestRail, Azure Test Plans |
| API testing | Postman, Insomnia, REST Assured, Playwright API |
| UI automation | Playwright, Selenium, Cypress, Appium (mobile) |
| Performance | k6, JMeter, Gatling |
| Security basics | OWASP ZAP, Burp Suite Community |
| Network and traffic | Charles, Proxyman, browser dev tools |
| Device coverage | BrowserStack, Firebase Test Lab, physical devices |
| Test data | SQL scripts, API seeding, Python scripts |

---

# Reference: plan-templates.md

# Plan templates

Keep every heading, in this order. Unknowns say `TBD` with the open question. Assumptions are marked `[Assumption]`.

## One-page plan (sprint, story, feature)

```
# <Feature> test plan
Sources: <Jira keys, docs, links used> · Version: <date>

## Objective
<What this testing must prove, in one or two sentences>

## Scope
| In scope | Out of scope |

## Approach
| Area | Decision | Why |
(levels, types, methods, tools as agreed)

## Environments and test data

## Schedule
| Milestone | Date |   (TBD when unknown)

## Top risks
| Risk | Impact | Mitigation |   (up to 5)

## Entry and exit criteria

## Open questions and assumptions
```

## Full plan (release, epic, project)

```
# <Release> test plan
Sources · Version · Owner

## 1. Objective
## 2. Scope
   | Feature / story | Priority | In scope | Notes |
   Out of scope
## 3. Approach
   | Area | Decision | Why |
## 4. Features to test
   | Feature | Risk level | Test types | Owner |
## 5. Environments and test data
## 6. Tools
## 7. Roles and responsibilities
   | Person / role | Owns |
## 8. Schedule and milestones
   | Milestone | Date | Output |
## 9. Risk register
   | Risk | Likelihood (H/M/L) | Impact (H/M/L) | Mitigation | Owner |
## 10. Entry, exit, suspension and resumption criteria
## 11. Deliverables
## 12. Defect management
   Severity scheme and workflow (the team's, or TBD)
## 13. Assumptions
## 14. Open questions
```

---

# Reference: question-bank.md

# Planner question bank

Ask only what is missing and would change the plan. Group by heading. Each question carries a suggested answer.

## Scope
- Which stories, features or components are in scope? Anything explicitly out?
- Is an existing version replaced or kept alongside (affects regression scope)?

## Dates and milestones
- Code freeze, QA window, UAT, release date. Sprint length and number of sprints.
- Fixed external deadlines (regulator, client demo, marketing launch)?

## People and capacity
- Number of testers, their availability, who owns what.
- Do developers write unit and API contract tests?

## Environments and data
- Which environments exist (dev, QA, staging, UAT)? Who controls deployments?
- Stubs or sandboxes for third parties (payments, SMS/OTP, email)?
- Test data: masked production copy, seeded data, or created per test? Database read access?

## Platforms
- Web browsers, mobile OS versions and devices, API consumers. Device farm or physical devices?
- Languages and right-to-left layouts?

## Risks and quality targets
- What failure would hurt most (money, data, legal, reputation)?
- Performance targets (response time, throughput) and expected load. Never assume them.
- Security expectations: basic checks only, or a separate penetration test?
- Accessibility or compliance requirements?

## Process and tools
- Test management tool (Jira with Xray or another), defect workflow, severity scheme.
- Existing automation and CI. Tools already licensed.

## Criteria
- Entry criteria (build ready, acceptance criteria signed off, data ready).
- Exit criteria (pass rate, open defects by severity, coverage of acceptance criteria).
