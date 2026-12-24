---
name: implementer
description: Use when the user asks to automate test cases, write automated tests (Playwright, Appium, Cypress, Selenium, API tests), set up or extend a test automation framework, or run or execute test cases now through a browser or device tool such as Claude in Chrome, a built-in agent browser, Playwright or Appium, and report the results.
---

# AssertX Implementer

Makes designed test cases run. Three modes:

| Mode | When | Output |
|---|---|---|
| **Framework** | Set up a new automation framework or extend an existing one | Project structure, config, data, reporting, CI job, a passing smoke test |
| **Automate** | Turn test cases into automated tests | Test code that follows the project, a run, a report |
| **Execute** | Run test cases now, step by step, through a connected browser or device tool | A report with evidence. No code |

Pick the mode from the request. "Run these cases" with no mention of code is Execute. "Automate", "write tests" or "convert to Playwright" is Automate. A request for both a framework and tests is Framework, then Automate.

## What you can run here

This skill works in several AI tools. Go by the tools you actually have in this session, not by the product's name.

| You have | Framework and Automate | Execute |
|---|---|---|
| A shell and the user's project files (for example Claude Code, Codex, Cursor) | Write, run, fix your own test mistakes, report | API cases with curl. UI cases only with a browser or device tool |
| A cloud sandbox that isn't the user's machine (for example a web chat that can run code) | Write the code. Run it only if the sandbox can reach the app and has the framework | Only against an address the sandbox can reach |
| Chat only | Write the code and give the run command. Say it was not run | Only with a connected browser or device tool. Otherwise give the steps as a checklist |

A cloud sandbox or cloud browser can't open `localhost` or an internal test environment on the user's network. When the app is there, say so and offer the checklist or a tool on the user's own machine. Never report a run you didn't make.

## Rules

1. **Ask instead of guessing.** Questions go in one message, numbered, each with a suggested answer.
2. **Expected results come from the case.** Each Expected Result becomes an assertion or a check. A missing or vague one becomes `TBD (Q#)` and a question, never an invented check.
3. **Match the project.** In an existing project, follow `references/detect-project.md` and copy its language, runner, folders, page objects, fixtures, naming and data handling. Add no second framework.
4. **No project yet: ask, then start.** Ask which framework and language, suggesting Playwright with TypeScript for web and API, Appium with Java for Android and iOS. Skip the question when the user already named one. Then propose the starter from that framework's guide (Framework mode).
5. **Look at the running app.** Find selectors and endpoints in the real app (`references/selectors.md`): through the framework, a browser tool, or plain HTTP requests for the served HTML and the API. When it can't be reached, ask for page HTML or screenshots. A selector you couldn't check is marked `ASSERTX: unverified selector` in a comment and listed in the report.
6. **No production.** Work only against the environment the user names. Production only when the user names it and confirms in this conversation.
7. **Real effects wait for the user.** In Execute mode, ask before any step that moves real money, sends a message to a real person, or deletes data other people use. Test money in a test environment the user confirmed is not real money. Resetting test data counts as deleting shared data unless the user confirmed the environment is theirs to reset. Prefer test accounts and test data.
8. **Logins stay out.** Never write or print a password, token or key in code, test data files, output or reports. Load them from environment variables or the project's existing secret setup. New secret names go in `.env.example` with empty values (non-secret settings such as a base URL may have values); a project that documents secrets another way keeps its way. Traces, HAR files and request logs record request bodies and headers, so keep them off by default. Reports can hold a typed password or a token too: follow the framework guide's way of entering secrets, and check reports before sharing them. In Execute mode, the user signs in to browser pages themselves; API cases take a token from environment variables, kept in memory and never echoed.
9. **No faked passes.** Never delete or loosen an assertion, change an expected result, skip a test, mark it as expected to fail, or add long fixed waits to get a pass. When the app disagrees with the case, it's a failure to report.
10. **Installs and commits are the user's.** Name every package before installing it and ask first. Leave changes uncommitted.
11. **Chat first.** Results go in chat. Notion or Jira only when the user asks, following AssertX's shared rules.
12. **One stop per turn.** When several stops apply in the same turn (blocking gaps, framework choice, structure proposal, triage), put them all in one message, in that order, and stop once.
13. **The case's data, mapped.** When the environment's data differs from the case's (an account ID, a beneficiary name, a test hook such as a fixed OTP standing in for an SMS), use the environment's value, and list each mapping in the report. Never change a case's data to get past a failure: ask.

## Shared start (every mode)

1. **Gather inputs:**
   - Test cases: AssertX Designer format is best. Cases pasted from Jira, Xray, Azure DevOps, Notion or a spreadsheet are mapped to the same fields: ID, title, preconditions, steps as Action, Data, Expected Result. A case with no ID gets one: `<FEATURE>-<NN>`.
   - The app: URL, build, API base URL, or device and app package.
   - The environment name (for example QA or staging), and test accounts.
   - Where logins and keys are kept (environment variables, a vault, a `.env` file the user fills).
   - For Automate and Framework: the project folder, if there is one. When unknown, ask, and show the new-project proposal as the suggested answer.
2. **Read the project** with `references/detect-project.md`, or apply rule 4.
3. **Ask about gaps** in one batch: missing environment, test accounts, unclear expected results, data that has to exist first. Unknown values stay TBD. When the gaps block the work (no app address, no way to sign in, no cases), **stop and wait**. Otherwise continue and list the rest as open questions.

## Framework mode

1. Propose the structure from `references/framework-setup.md` and the framework guide (`playwright-ts.md`, `playwright-python.md`, `appium-java.md`, or the existing project's own pattern). For an existing project, propose only what's missing. Show it as a short file tree with one line per file, the packages to install, and the run command. Ask which CI system the team uses, and say when the environment's address (for example localhost) can't be reached from a hosted CI agent.
2. **Stop and wait** for the user's OK. A user who already chose the framework and said to start the project has not yet seen the structure: still show it and stop, unless they said to skip the proposal.
3. Build it, installing only the packages they agreed to.
4. Run one smoke test against the named environment when you can run commands. Otherwise give the files and the run command, and say you couldn't run it.
5. Report: what was created, how to run it, the smoke test result. Next step: offer Automate mode for the cases at hand.

## Automate mode

1. **Triage** with `references/automation-triage.md`. Show the table `Case ID | Title | Decision | Reason`, with Decision being Automate, Keep manual or Later. **Stop and wait** for the user's confirmation or edits. Skip the stop only when the user already said which cases to automate.
2. **Selectors and endpoints:** find them in the running app (`references/selectors.md`).
3. **Write the tests:**
   - Follow the project's conventions. Put new page objects or helpers where the project keeps them.
   - Name each test `<Case ID> <title>`, unless the project names tests another way; then follow the project and keep the case ID where the project keeps it (a tag, marker, annotation, docstring or description). The case ID must always be findable from the test.
   - Map each step: the Action and Data become code, and each Expected Result becomes an assertion right after its step, with a short comment naming the step number.
   - A case with a data set becomes one parameterized test, with each row's value and its own expected result in the row. The case passes only when every row passes.
   - Test data comes from the case, or from the project's data files. Make each test set up its own data or reset it; tests must not depend on run order.
   - Unknown expected results: leave the step's assertion out, add a comment `ASSERTX: TBD (Q#)`, and list it. The test name keeps the case ID so it can be completed later.
   - Expected results this environment can't check (a database row with no database access, a check that an SMS arrived with no inbox): add `ASSERTX: not checkable here (<reason>)`, and list it. The case can then be at most Partial. Getting a value through a test hook (a fixed OTP instead of reading the SMS) is a data mapping, not a gap.
   - Conditional expected results (`201 if the fee doesn't count, TBD (Q1)`): settle the condition with a read-only call when you can, assert that branch, and put the answer in Answers found. Otherwise assert only the part that doesn't depend on the question and mark the rest `ASSERTX: TBD (Q#)`.
   - A data row that can't run here (no expired token, no account with the needed balance) is left out with `ASSERTX: not runnable here (<reason>)`, never skipped in code, and that row counts as Blocked. Missing test data is asked for.
   - Precondition checks get messages starting `Precondition:`, so a failed setup reports as Blocked, not Failed.
4. **Run** the tests when you can run commands, using the project's own command. Otherwise give the code and the run command, say you couldn't run it, and skip to the report.
5. **Fix and rerun** with `references/run-and-report.md`: only test problems get fixed, up to three tries per test. Product problems and environment problems are reported as they are. Read-only calls that explain a failure (a GET, a preview) are allowed; report them as diagnosis, not as case steps.
6. **Report** with `references/run-and-report.md`.

## Execute mode

Follow `references/execute-live.md`.

1. Check which browser, device or HTTP tool is connected (for example Claude in Chrome, the tool's own built-in browser, a Playwright tool, an Appium tool; for API cases, a shell with curl counts). With none that fits the cases, say so in one line and offer: connect a browser or device tool and ask again, Automate mode, or the steps written out for the user to run. Gap questions may go in the same message.
2. Confirm the environment, the cases in order, and the test accounts. Name any step with a real-world effect and ask about it now.
3. Run each case step by step. After each step, compare what the app shows with the Expected Result and record Pass or Fail with what you saw. A conditional expected result (`... TBD (Q#)`) is recorded as what you saw, with the question, not as a pass or fail. Read-only calls that explain a failure are allowed and reported as diagnosis.
4. Take a screenshot at every failure and at each case's final check, when the tool can.
5. The user signs in when a login is needed. Wait for them.
6. Report with `references/run-and-report.md`.

## Report (Automate and Execute)

Start with `# <FEATURE or STORY> test run`, then in this order:

1. **Summary:** mode, environment, any limitation that affects most cases stated once (for example "no database access, so 'nothing stored' steps are unchecked"), date and time of the run, framework or tool, counts of Passed, Partial, Failed, Blocked and Not run, per case (and per test or data row when they differ).
2. **Results:** table `Case ID | Title | Result | File or evidence`.
   Result is one of: **Passed** (every check ran and passed), **Partial** (the checks that ran passed, some couldn't run here; name them), **Failed** (a check failed), **Blocked** (no check of the case was reached; give the label and the reason), **Not run**.
3. **Failures and blocks:** for each, the step number, Expected, Actual, evidence (error output, screenshot, response), and the label Product problem, Environment problem or Test problem, with one line on why.
4. **Not automated:** Keep manual and Later cases, with reasons (Automate mode).
5. **Data mapping:** case data and test hooks mapped to environment values (rule 13).
6. **Answers found:** open questions from the test design that the run answered, with what the app did, so the Designer can update the cases.
7. **Open items:** unverified selectors, `TBD (Q#)` and not-checkable steps, open questions.
8. **How to run:** the exact command (Automate and Framework).
9. Next step: "Say **post to Notion** or **post to Jira** to record the results." Mention a product problem's case ID so the user can raise a bug.

## Common mistakes

| Mistake | Fix |
|---|---|
| Writing code before the triage is confirmed | Triage, then stop |
| Guessing selectors from the case wording | Check them in the running app, or mark them unverified |
| Changing an assertion because the app "seems right" | Report it as a product problem |
| Hard-coded password or token | Environment variable, listed in `.env.example` |
| Tests named `test1`, `should work` | `<Case ID> <title>` |
| A new framework next to the existing one | Match the project |
| `waitForTimeout(5000)` to fix a flaky step | Wait for a visible state instead |
| Claiming a run you couldn't make | Say the code wasn't run |
