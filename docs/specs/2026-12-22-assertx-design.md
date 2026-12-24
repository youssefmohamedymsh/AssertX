# AssertX design, v0.1

Date: Dec 22, 2026 · Status: built in v0.1

## Purpose

AssertX is one QA plugin that works in Claude (web, desktop, Cowork) and in Claude Code. It is built for daily QA work first, then shared as a public repo.

It grows over time, like superpowers: every QA role from this project becomes a new skill in the same plugin. v0.1 has two roles, Planner and Designer.

It works on its own. It needs no agent framework, startup hook or MCP setup. It uses Jira, Figma, Notion and web pages when they are connected, and works from pasted or attached input when they are not.

## Not in v0.1

- Automation code and test execution. A later Implementer skill covers these.
- Bug reports, exploratory charters, regression selection from a code diff, test summary reports.
- A startup hook. Claude chat ignores hooks, and the shell script is unreliable on Windows.

## Package layout

```
assertx/
  .claude-plugin/plugin.json     name "assertx", displayName "AssertX", version 0.1.0, license MIT
  .claude-plugin/marketplace.json  so the repo can be added as a marketplace later
  README.md
  LICENSE
  skills/
    using-assertx/SKILL.md       entry skill: roles, order, shared rules
    planner/SKILL.md
    planner/references/plan-templates.md     one-page and full plan
    planner/references/approach-catalog.md   test types, methods, tools, when each fits
    planner/references/question-bank.md      gap questions with suggested defaults
    designer/SKILL.md
    designer/references/case-groups.md       the seven groups: meaning, when they apply, examples
    designer/references/techniques.md        EP, BVA, decision table, state transition, pairwise, error guessing
    designer/references/case-format.md       case fields, Xray mapping, CSV columns, Notion layout
    designer/references/test-data.md         data tables and data-generation script patterns
    designer/references/review-rubric.md     keep, merge, rewrite, drop rules
    designer/references/security-perf-basics.md  basic security and performance checks
  examples/                      a sample story, API spec and draft tests, with the outputs
  docs/specs/                    this file
```

Each skill folder is self-contained, because Claude loads each skill on its own. No top-level `bin/` folder, since that stops Claude from installing the plugin.

In Claude Code the skills show as `assertx:planner`, `assertx:designer` and `assertx:using-assertx`.

## Shared rules (in using-assertx, repeated briefly in each skill)

1. Ask instead of guessing. Ask questions in one batch, each with a suggested answer, so the user can reply in a word.
2. Invent nothing. Every requirement traces to a source. Anything else is labeled Assumption or Open question.
3. Never invent dates, numbers or limits. Unknown values are written as TBD and asked about.
4. Use connected tools when present, otherwise ask the user to paste. Say which source each fact came from.
5. Show output in chat first. Write to Notion only when the user asks. Write to Jira only when the user asks, and confirm the project and story keys first. Default flow: a Notion review page, then Jira with Xray steps.
6. Use the same output format on every run.
7. Hand off in order: Planner, then Designer, then (later) Implementer.

## Planner

Triggers: test plan, test strategy, planning testing for a sprint, release or feature, testing estimates.

1. Gather inputs: epic, stories or sprint from Jira when connected, plus anything pasted or linked.
2. Ask about gaps in one batch with suggested answers: scope, dates and milestones, environments, team and capacity, risks, dependencies, entry and exit criteria. Unknown dates stay TBD.
3. Suggest test types, methods (such as risk-based testing or exploratory sessions) and tools (such as Xray, Postman, k6), each with a reason. The user confirms or edits before the plan is written.
4. Write the plan in one of two sizes, chosen from the input or by asking:
   - One page (sprint or feature): objective, scope in and out, test types and approach, environments and data, schedule, top risks, entry and exit criteria, open questions.
   - Full (release or project): all of the above, plus features to test with priority, a risk register (likelihood, impact, mitigation), roles, tools, deliverables, suspension and resumption criteria, assumptions.
5. Show the plan in chat, put it in Notion on the user's word, and offer to hand each feature in scope to the Designer.

## Designer

Triggers: test cases, test scenarios, test design from a story, acceptance criteria, Figma, a web page or an API spec; test data; regression candidates; reviewing test cases.

### Design mode

1. Gather inputs: the story and acceptance criteria from Jira, Figma frames, a web page or the app, an API spec or sample request, a database schema, the Planner's plan, or anything pasted.
2. Ask until the requirements are clear, in one batch with suggested answers. Unstated behavior becomes an Assumption or Open question, never a requirement.
3. Map coverage: each acceptance criterion gets its test conditions and the technique behind them.
4. Write cases in seven groups. A group that doesn't apply is skipped with a one-line reason.
   - Happy path
   - Negative scenario
   - Edge case
   - Backend validation (for UI tests, when needed)
   - Database validation (for UI and backend tests, when needed)
   - Performance
   - Basic security
5. Every case has the same fields: ID, title, group, priority, linked story and criterion, preconditions, test data, steps as Action, Data and Expected Result, technique, regression flag.
6. Make test data: value tables, plus SQL, JSON or Python data scripts when volume or variety is needed.
7. List regression candidates with the reason for each.
8. Deliver: chat first; one Notion page per story on the user's word; Jira Xray Test issues linked to the story on the user's word. Without a Jira connection, give an Xray import CSV.

Notion page layout: title "<STORY-KEY> test design", summary, open questions, coverage map, cases by group, test data, regression picks.

### Review mode

The user pastes draft tests. Each gets keep, merge, rewrite or drop with a reason. The Designer flags duplicates, lists gaps per group, and returns a cleaned set in the standard format.

## How the skills get tested

- Sample inputs: a fintech money-transfer story with limits, an API spec for creating a transfer, and ten weak draft tests.
- Run each skill in Claude Code with the plugin loaded, and check the output against a checklist: asks when information is missing, marks assumptions, uses the seven groups or gives skip reasons, fills every field, uses the Xray columns, and writes nothing to Notion or Jira unasked.
- `claude plugin validate` passes.
- The zip is uploaded to Claude and tried on one story.

## Delivery

- A zip for Claude (Customize > Plugins > Upload plugin).
- The same folder for Claude Code (`claude --plugin-dir ./assertx`).
- A GitHub repo that also works as a plugin marketplace.

## Decided after this draft

- The output stays general rather than tied to one Xray edition. Steps are Action, Data and Expected Result, which map to Xray Cloud, Xray Data Center and other tools.
