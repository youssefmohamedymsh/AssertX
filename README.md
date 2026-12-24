# AssertX

AssertX is a QA crew for Claude. It plans testing, designs test cases, then automates them or runs them, and it asks about what's missing before it writes.

It works from the same folder in **Claude** (web, desktop) and in **Claude Code**. It needs no agent setup. When Jira, Figma, Notion or a browser tool is connected, AssertX uses it. When none is, paste or attach your story, design or spec.

<!-- Demo GIF goes here once the browser run is recorded: ![AssertX running PAY-142 in Chrome](docs/demo.gif) -->

## The problem

Ask a general assistant for test cases and you usually get a long list quickly. The trouble shows up later: limits nobody stated, steps with no expected result, a different format each time, and automated tests that pass because an assertion was loosened.

## The approach

AssertX gives Claude a role and a set of rules a careful tester would recognize:

- **Ask first.** Gaps go in one batch of numbered questions, each with a suggested answer.
- **Invent nothing.** A requirement traces to a source, or it is written as an assumption or an open question. Unknown numbers stay `TBD`.
- **One format.** Every case has the same fields, with steps as **Action | Data | Expected Result**, ready for Xray or another test management tool.
- **No faked passes.** When the app disagrees with the case, that is a failure to report. The test is not changed to match the app.

These are instructions to a language model, not guarantees. Review the output as you would a colleague's.

## Roles

| Skill | Ask it for |
|---|---|
| `planner` | A test plan or strategy for a sprint, feature or release. It asks about scope, dates, environments and risks, proposes test types, methods and tools for your OK, then writes a one-page or full plan. |
| `designer` | Test cases from a story, acceptance criteria, Figma, a web page, an API spec or a database schema, plus test data and regression picks. It also reviews existing tests: keep, merge, rewrite or drop. |
| `implementer` | Making test cases run. **Framework** sets up or extends an automation project. **Automate** recommends which cases to automate, writes tests that match your project, runs them in Claude Code and reports. **Execute** runs cases live through a connected browser, device or HTTP tool, with no code. |
| `using-assertx` | Picking the right role, and the shared rules. |

Cases come in seven groups: happy path, negative scenario, edge case, backend validation, database validation, performance and basic security.

## Results on the sample story

The repo has one sample story, [PAY-142](examples/inputs/story-transfer-limits.md) (send money to a saved beneficiary), an [API spec](examples/inputs/api-create-transfer.yaml) and a small [demo app](examples/demo-app/) with **one bug planted on purpose**. These are the recorded runs, and each links to its full output.

| Run | What came out |
|---|---|
| [Design](examples/outputs/designer-PAY-142.md) | 56 cases across all seven groups, with 16 open questions and 6 assumptions listed instead of guessed |
| [Review](examples/outputs/review-PAY-142.md) of 10 weak draft tests | Keep 3, merge 1, rewrite 4, drop 2, and a cleaned set of 38 cases |
| [Automate](examples/outputs/implementer-automate-PAY-142.md), 10 of the 56 cases, Playwright TypeScript | 18 tests: 13 passed their checks, 1 failed on the planted bug, 2 were blocked by that same bug, 2 were blocked because the machine had no browser |
| [Execute](examples/outputs/implementer-execute-PAY-142.md), 5 API cases over HTTP | 4 passed, 1 failed on the planted bug |

Both implementer runs found the planted bug, labeled it a product problem and left the assertion alone.

The [generated test project](examples/outputs/implementer-automate-PAY-142-code/) was run again on Dec 24, 2026, against the demo app:

| Demo app | API tests, including one smoke test |
|---|---|
| As shipped, with the planted bug | 14 passed, 3 failed: the bug itself, and two tests whose setup needs a 50,000 transfer |
| With the one-character fix | 17 passed |

### What this doesn't show

- It is one small story and a demo app built for it, not a benchmark. There is no comparison with other tools and no claim about time saved.
- "Passed their checks" is not "fully verified". The demo app has no database access, so checks such as "no transfer record was created" are reported as not checkable. That is why the run report calls those cases Partial.
- The roles were run on Dec 22, 2026 by Claude given the skill files. The design example was made before a few later wording changes to the designer.

### Not tested yet

- Browser tests in a real browser, and Execute through Claude in Chrome or another browser tool.
- Appium and mobile. The guide exists, but no run has been made.
- Cowork.

## Install

**Claude Code**

```
/plugin marketplace add youssefmohamedymsh/AssertX
/plugin install assertx@assertx
```

To try it for one session from a local copy instead, run `claude --plugin-dir ./AssertX`.

**Claude (web or desktop)**

Go to **Customize > Plugins > Add > Add marketplace** and give this repository's address. Or zip the folder and use **Add > Upload plugin**.

## Try it

- "Design test cases for this story and its API spec." (attach both)
- "Review my draft tests for this story."
- "Plan testing for the Transfers v2 release: PAY-142, PAY-143 and PAY-150."
- "Set up a Playwright TypeScript framework for our web app."
- "Automate these test cases in our existing project."

## Demo walkthrough

You need [Node.js](https://nodejs.org). The demo app has no dependencies, and all its data is made up.

**1. Start the demo app** from the repository folder, and leave it running:

```
node examples/demo-app/server.js
```

**2. Look at it.** Open http://localhost:4010 and sign in as `customer.a` with the password `demo-pass`. Send 1,000 EGP to a beneficiary, with `123456` as the one-time password. You get a reference number, and the balance goes from 200,000.00 to 198,995.00, because the fee is 5 EGP.

**3. Let AssertX find the bug.** In a second terminal, in the same folder:

```
claude --plugin-dir .
```

Then paste:

```
Use the AssertX implementer in Execute mode. Run PAY-142-NEG-03, PAY-142-EDGE-01 and
PAY-142-EDGE-02 from examples/outputs/designer-PAY-142.md over HTTP with curl against
http://localhost:4010. It is a local demo app with test money, and it is mine to reset
with POST /api/test/reset. User: customer.a. The password is the demo default in
examples/demo-app/README.md. Valid OTP hook: 123456. Fee: 5 EGP. Change no files.
```

**4. Compare.** The story allows a single transfer of exactly 50,000 EGP. The report should show `PAY-142-EDGE-02` as failed, with `422 SINGLE_LIMIT` where `201` was expected, labeled a product problem. The other two should pass.

## Data

AssertX sends nothing anywhere by itself. It reads from the tools you have connected, and is told to write to Notion or Jira only when you ask. The implementer is told to run only against the environment you name, to keep passwords and keys out of code and reports, and to ask before a step with a real-world effect.

Playwright traces record typed passwords and request headers, so the generated projects keep them off by default.

## Roadmap

- Bug reports from failed runs.
- More framework guides (Cypress, Selenium, k6).
- More roles as the project grows.

## License

MIT
