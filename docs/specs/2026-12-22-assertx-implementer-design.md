# AssertX Implementer design, v0.2

Date: Dec 22, 2026 · Status: built in v0.2

## Purpose

The Implementer is AssertX's third role, after the Planner and the Designer. It takes designed test cases and makes them run: it sets up automation frameworks, turns cases into automated tests, and runs cases live through a connected browser or device tool. It reports what passed and what really failed.

It keeps AssertX's existing promises: one skill in the same plugin, works in Claude chat and Claude Code, needs no hook, script or connector to install. It uses tools such as Claude in Chrome, a Playwright tool or an Appium tool when they are connected.

## Decisions (from the brainstorm)

| Topic | Decision |
|---|---|
| Framework | Match whatever the existing project uses. |
| No project yet | Ask which framework, then write a small runnable starter project. |
| After writing tests | In Claude Code: write, run, fix its own test-code mistakes, report. In Claude chat: write code only and say it could not run it. No bug-report drafting. |
| Which cases to automate | Recommend automate, keep manual or later for each case, with a reason. Write code only for the cases the user confirms. |
| Selectors | Look at the running app (browser, or API calls). If it can't be reached, ask for page HTML or screenshots. Never guess silently. |
| Packaging | One `implementer` skill with a reference guide per framework and per topic. |
| Modes | Framework, Automate, Execute. |

## Not in v0.2

- Drafting bug reports from failures.
- Guides for Cypress, Selenium, WebdriverIO, REST Assured outside Appium projects, k6. These are still matched from an existing project, without a guide.
- Scheduling runs or wiring results back into Jira, Xray or Azure DevOps automatically. A CI job file is written in Framework mode; running it is the user's.

## Package changes

```
skills/
  implementer/SKILL.md
  implementer/references/
    detect-project.md      read an existing project: language, runner, config, folders, page objects, fixtures, naming, data, how secrets are loaded
    framework-setup.md     what a framework contains: folder layout, config per environment, test data, reporting, CI job; smoke test
    automation-triage.md   rules for automate / keep manual / later, with reasons
    selectors.md           selector priority, checking selectors in the running app, HTML or screenshot fallback, API endpoint discovery
    execute-live.md        running cases step by step through a connected browser or device tool; evidence; when to stop and ask
    run-and-report.md      run commands, failure triage, retry limit, report format
    playwright-ts.md       starter layout, page objects, fixtures, API tests with the request fixture
    playwright-python.md   starter layout with pytest-playwright, page objects, API tests with APIRequestContext
    appium-java.md         starter layout with Maven, TestNG, Appium Java client and UiAutomator2, page objects, Allure; API tests with REST Assured
skills/using-assertx/SKILL.md   role table gains "implementer"; order becomes planner, designer, implementer
README.md                       describes the third role
.claude-plugin/plugin.json      version 0.2.0, description and keywords updated
examples/demo-app/              a small offline money-transfer web app with an API, used for testing the Implementer
examples/outputs/               sample Implementer outputs
```

Each skill folder stays self-contained. No top-level `bin/`, no scripts the skill depends on.

## Shared start (every mode)

1. Gather inputs: test cases (AssertX Designer format, or pasted from Jira, Xray, Azure DevOps, Notion or a spreadsheet), the app's address or build, the environment, and where logins and keys are kept.
2. Read the existing project with `detect-project.md`. With no project, ask which framework, suggesting the one that fits the app (web or API: Playwright; Android or iOS: Appium).
3. Ask about gaps in one batch, numbered, each with a suggested answer. Unknown values stay TBD.

Cases in another format are mapped to the Designer's fields (ID, title, preconditions, steps as Action, Data, Expected Result). A missing expected result becomes `TBD (Q#)` and a question, never an invented check.

## Framework mode

Triggers: set up, build or extend an automation framework or test project.

1. Propose the structure from `framework-setup.md` and the framework guide: folders, config per environment, test data handling, page objects or screens, reporting, a CI job file. For an existing project, propose only what is missing.
2. Wait for the user's OK.
3. Build it, naming every package before installing it and asking first.
4. Run one smoke test to prove it works (Claude Code). In chat, give the run command and say it was not run.

## Automate mode

Triggers: automate these test cases, write automated tests, convert cases to Playwright or Appium.

1. Triage with `automation-triage.md`: a table of case ID, decision (automate, keep manual, later) and reason. Wait for the user's confirmation or edits.
2. Find selectors and endpoints in the running app with `selectors.md`. Fallback: ask for HTML or screenshots. A selector that could not be checked is marked in the code with a comment `// ASSERTX: unverified selector` and listed in the report.
3. Write tests that follow the project's conventions. Each test is named after its case ID and title. Each Action, Data and Expected Result maps to code, and each Expected Result becomes an assertion. Test data comes from the case or the project's data files.
4. Run the tests (Claude Code). Fix mistakes in the test code, up to three tries per test. Never change an assertion to match the app.
5. Report with `run-and-report.md`.

## Execute mode

Triggers: run, execute or test these cases now, through Claude in Chrome, a Playwright tool, an Appium tool or another connected browser or device tool.

1. Check which browser or device tool is connected. With none, say so and offer Automate mode, or give the steps for the user to run.
2. Confirm the environment, the cases and the test accounts.
3. Run each case step by step through the tool, comparing what the app shows with the Expected Result. The user signs in themselves when a login is needed.
4. Take a screenshot at every failure and at each case's final check.
5. Stop and ask before any step with a real-world effect (see Safety).
6. Report with `run-and-report.md`. Execute mode writes no code.

## Report format (Automate and Execute)

- Summary: counts of passed, failed, blocked and not run.
- One row per case: ID, title, result, and for Automate the test file.
- For each failure: the step, expected versus actual, evidence (screenshot or error output), and a label:
  - **Product problem**: the app does not do what the case expects.
  - **Environment problem**: the app, data or service was unavailable or not as described.
  - **Test problem**: the test itself is wrong and could not be fixed in three tries.
- Unverified selectors, TBD expected results and open questions.
- Chat first. Notion or Jira only when the user asks, following the shared rules.

## Safety rules (in the skill, in addition to AssertX's shared rules)

1. **No production.** Run only against the environment the user names. Production only when the user names it and confirms.
2. **Real effects wait for the user.** In Execute mode, ask before a step that moves real money, sends a message to a real person, or deletes shared data. Prefer test accounts and test data.
3. **Logins stay out.** Never write a password, token or key into code, reports or test data files. Load them from environment variables or the project's existing secret setup. In Execute mode the user signs in.
4. **No faked passes.** Never delete or loosen an assertion, change an expected result, skip a test or add long fixed waits to get a pass. A product problem is reported, not worked around.
5. **Installs and commits are the user's.** Name any package before installing it and ask first. Leave changes uncommitted for the user to review.

## How the skill gets tested

- Demo app: a small offline money-transfer web page with an API (`examples/demo-app/`), built for these tests, with one known bug planted so the report must label a product problem.
- Framework mode: Playwright TypeScript starter for the demo app; smoke test passes.
- Automate mode: the PAY-142 transfer cases from the Designer example, triaged, confirmed, automated and run against the demo app; the planted bug is reported as a product problem, no assertion loosened.
- Execute mode: a few PAY-142 cases run live through a browser tool; plus one run with no browser tool connected, which must say so and offer Automate mode.
- Detect-project: a small existing Playwright Python project; new tests must follow its layout and naming.
- Runs are done by subagents with the plugin's skill text, checked against a checklist: asks first, triage before code, case IDs in test names, no secrets in code, no loosened assertions, correct failure labels, report format.
- `claude plugin validate` passes.

## Delivery

- Updated zip `assertx-v0.2.0.zip` for Claude, and the same folder for Claude Code.
