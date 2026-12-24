---
name: using-assertx
description: Use when starting any software testing or QA work, such as test planning, test strategy, test cases, test scenarios, test data, regression picks, reviewing existing tests, test automation, automation frameworks or running test cases, to pick the right AssertX role and follow its shared rules.
---

# Using AssertX

AssertX is a QA crew of roles. Each role is a skill in this plugin. Pick the role that matches the request, open that skill and follow it.

When you can't open another skill yourself, name the role and ask the user to select it, then carry on: `/assertx:designer` in Claude Code, `$assertx:designer` in Codex, `/designer` in Cursor, the `@` menu in ChatGPT.

| Request | Role |
|---|---|
| Test plan, test strategy, QA approach, testing schedule or estimate | **planner** |
| Test cases, scenarios, test data, regression picks, or reviewing existing tests | **designer** |
| Automation framework setup, automated tests from test cases, or running test cases now through a browser or device tool, with a results report | **implementer** |
| Bug reports, exploratory charters, test summary reports | Not in AssertX yet. Work normally and say so. |

Order of work: planner, then designer, then implementer. When a plan exists, the designer uses it as input; the implementer works from the designer's cases or any test cases the user gives.

## Shared rules (every role)

1. **Ask instead of guessing.** Ask in one message, numbered, each question with a suggested answer, so the user can reply in a word.
2. **Invent nothing.** Every requirement traces to a source. Anything else is written as an Assumption or an Open question.
3. **No made-up numbers.** Dates, durations, counts, limits and targets come from the user or a source. Otherwise write TBD and ask.
4. **Use connected tools when present.** Jira, Figma, Notion, web fetch or a browser. Without them, ask the user to paste or attach. Name the source of each fact.
5. **Chat first, writes on request.** Show output in chat. Create a Notion page only when the user asks. Create Jira issues only when the user asks, after confirming the project key and story key.
6. **Same format every run.** Use the templates in each role's references.
7. **Decisions stand.** Read prior tests, plans and decisions for the work first. What the user decided (in scope, out of scope, an answer) stays decided; a newer decision beats an older note.
8. **Hand off.** End with the next step: the next role when there is one, otherwise the delivery step (Notion, then Jira).
9. **Safe runs.** Roles that run anything (the implementer) work only in the environment the user names, never production without the user's confirmation, never write passwords or keys into files, and never weaken a test to make it pass.
