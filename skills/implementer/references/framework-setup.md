# Framework setup

A framework is ready when a new tester can clone it, fill in `.env`, run one command and get a report.

## What every framework has

| Part | Contents |
|---|---|
| Tests | One folder per area or feature, test files named after the feature |
| Page objects or screens | One class per page or screen (per section in a single-page app): selectors plus actions, no assertions about business rules |
| API clients | One small client per API area, with the base URL and auth from config |
| Fixtures and hooks | Sign-in, test data setup and cleanup, screenshots on failure |
| Test data | Static data in JSON or CSV, plus builders for data that must be unique |
| Config per environment | Base URLs and settings per environment (for example `qa`, `staging`), chosen by one variable such as `TEST_ENV` |
| Secrets | Read from environment variables only. `.env.example` lists the names, with empty values for secrets. `.env`, traces and HAR files are in `.gitignore` |
| Reporting | An HTML report, plus JUnit XML for CI. Allure only when the team already uses it |
| CI job | One file for the team's CI (GitHub Actions, Azure Pipelines or GitLab CI, asked when unknown) that installs, runs and keeps the report |
| README | How to install, set env vars, run all tests, run one test, open the report |
| Smoke test | One fast test that proves config, sign-in and reporting work. It may be API-only when browsers aren't available yet; say so |

## Rules

- Keep it small. Start with the parts above, nothing extra (no custom logger, no retry wrapper, no base class unless there's real shared code).
- Retries: 0 locally and at most 1 in CI, so flaky tests show up.
- Screenshots kept on failure only. Traces, videos and HAR files off by default, because they record request bodies, headers and typed passwords.
- Parallel runs share data: when tests use one test user or reset shared data, run with one worker and say why.
- Parallel runs on, unless the app's data can't support it; then say why.
- Tests must not depend on run order. Each test creates or resets the data it needs.
- Ask which CI system the team uses before writing a CI file. Azure DevOps teams get `azure-pipelines.yml`. A hosted CI agent can't reach a localhost or private address: say so and ask where CI should run (a self-hosted agent, or a reachable QA address).
- `data/` starts with the data the first tests need. With no cases yet, leave it out until they come.

## Extending an existing framework

Compare the project with the table. Propose only the missing parts, for example "no environment config: base URL is hard-coded in 4 files". Keep the project's patterns.

## Proposal format

```
<root>/
  tests/transfers/transfer.spec.ts     transfer UI tests
  tests/api/transfers.api.spec.ts      transfer API tests
  pages/LoginPage.ts                   sign-in page
  ...
Packages to install: <name> (why), <name> (why)
Run: <command>
```

Then stop for the user's OK.
