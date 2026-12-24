# AssertX

AssertX is a QA crew for your AI assistant. It plans testing, designs test cases, then automates them or runs them, and it asks about what's missing before it writes.

One set of skills works in **ChatGPT**, **Codex**, **Cursor**, **Claude** and **Claude Code**. It needs no agent setup. When Jira, Figma, Notion or a browser tool is connected, AssertX uses it. When none is, paste or attach your story, design or spec.

<!-- Demo GIF goes here once the browser run is recorded: ![AssertX running PAY-142 in Chrome](docs/demo.gif) -->

## The problem

Ask a general assistant for test cases and you usually get a long list quickly. The trouble shows up later: limits nobody stated, steps with no expected result, a different format each time, and automated tests that pass because an assertion was loosened.

## The approach

AssertX gives the assistant a role and a set of rules a careful tester would recognize:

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
| `implementer` | Making test cases run. **Framework** sets up or extends an automation project. **Automate** recommends which cases to automate, writes tests that match your project, runs them when the tool can run commands, and reports. **Execute** runs cases live through a connected browser, device or HTTP tool, with no code. |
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
- The recorded runs are from Dec 22, 2026, by Claude given the skill files. The skills have had small wording changes since.
- Counts vary between runs. On Dec 24 the planner, designer and implementer were checked again on version 0.3.0: the designer wrote 65 cases with 21 open questions, and every implementer run found the planted bug again.

### Not tested yet

- **A full run in ChatGPT, Codex or Cursor.** All recorded runs above were made with Claude. What has been checked is in the table under [Install](#install).
- **Browser runs.** No browser test and no Execute run through a browser tool yet, in any assistant.
- **Appium and mobile.** The guide exists, but no run has been made.

## Install

| Tool | How you add it | Planner, designer | Implementer: write and run tests | Implementer: run cases in a browser | Checked so far |
|---|---|---|---|---|---|
| ChatGPT (web) | Plugin upload, or a Project | Yes | Writes the code, you run it | Public or reachable sites only, with its cloud browser | Package and files only |
| ChatGPT desktop app and Codex | Plugin | Yes | Yes | Yes, in the desktop app's browser. Codex CLI has no browser, so API cases only | Codex CLI 0.180.0 installs it and lists all 4 skills |
| Cursor | Plugin folder, or skills folder | Yes | Yes | Yes, with Cursor's browser | Manifests pass Cursor's published schemas |
| Claude (web, desktop) | Plugin upload | Yes | Writes the code, you run it | With Claude in Chrome | An earlier version was uploaded and loaded |
| Claude Code | Plugin | Yes | Yes | With Claude in Chrome | Installed from GitHub, all 4 skills load |

"Yes" means the tool has what the role needs, going by its documentation on Dec 24, 2026. A web chat can't open `localhost` or a test environment on your company network. For those, use a tool that runs on your own computer.

### ChatGPT

**With plugin upload.** Uploads depend on your account, so look for the button first.

1. Download `assertx-plugin-0.3.0.zip` from this repository's [Releases](https://github.com/youssefmohamedymsh/AssertX/releases) page.
2. On the web, open **Plugins**, then **Add**, then **Upload plugin**, and choose the zip.
3. Start a chat, type `@`, pick an AssertX role, and paste your story.

In a Business, Enterprise or Edu workspace, uploading may be limited to admins. An admin can add it for everyone under **Admin console > Plugins > Add**, by uploading the zip or by importing this repository as a marketplace.

**Without plugin upload.** Use a Project. It has the same roles and rules, but you start your chats inside that project.

1. Download `assertx-chatgpt-project-0.3.0.zip` from the same page and unzip it. It has the 4 files of the [`chatgpt-project`](chatgpt-project/) folder.
2. In ChatGPT, create a project named AssertX.
3. Paste the text of `instructions.txt` into the project's instructions.
4. Add the three `assertx-*.md` files to the project.
5. Start a chat in the project and paste your story.

### Codex and the ChatGPT desktop app

```
codex plugin marketplace add youssefmohamedymsh/AssertX
codex plugin add assertx@assertx
```

Then start a request with the role's name, such as `$assertx:designer`. Codex shows its model only the skill names by default, so naming the role is more reliable than hoping it picks one.

The Codex IDE extension doesn't load plugins. Copy the folders inside `skills/` to `.agents/skills/` in your project, or to `~/.agents/skills/` for every project, and use `$designer`.

### Cursor

1. Download this repository and unzip it.
2. Copy the whole folder to `~/.cursor/plugins/local/assertx` (on Windows, `%USERPROFILE%\.cursor\plugins\local\assertx`).
3. Restart Cursor, or run **Developer: Reload Window**.
4. In Agent chat, type `/designer`, `/planner` or `/implementer`.

If your company blocks local plugins, copy the folders inside `skills/` to `.agents/skills/` in your project instead. On a Teams or Enterprise plan, an admin can import this repository under **Dashboard > Plugins & MCPs > New marketplace**.

### Claude

Go to **Customize > Plugins > Add > Upload plugin** and choose `assertx-plugin-0.3.0.zip`. Or choose **Add marketplace** and give this repository's address.

### Claude Code

```
/plugin marketplace add youssefmohamedymsh/AssertX
/plugin install assertx@assertx
```

To try it for one session from a local copy instead, run `claude --plugin-dir ./AssertX`.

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

**3. Let AssertX find the bug.** This needs a tool that runs commands on your computer. Open Claude Code, Codex or Cursor in this folder, with AssertX installed, and paste:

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

Playwright traces and HTML reports can hold a typed password or a request token. Generated projects keep traces off and enter passwords in a way the report doesn't show, and the Playwright guide has a check to run before you share a report. Treat test reports as private all the same.

## Changing it

Edit only the files in `skills/`. Everything else is packaging. Then run:

```
node scripts/build.mjs
node scripts/build.mjs --check
```

The first command rebuilds `chatgpt-project/` from the skills. The second fails if a manifest's version, or a built file, is out of step.

## Roadmap

- Bug reports from failed runs.
- More framework guides (Cypress, Selenium, k6).
- More roles as the project grows.

## License

MIT
