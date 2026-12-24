# PAY-142 automated tests (Playwright, TypeScript)

API and web UI tests for PAY-142 (send money to a saved beneficiary), against the QA environment.

## Install

```
npm install
npx playwright install chromium   # UI tests only; downloads Chromium
```

## Environment variables

Copy `.env.example` to `.env` (never commit it) or export the variables from your shell:

| Name | Secret | Meaning |
|---|---|---|
| `TEST_ENV` | no | Environment, default `qa`. Base URLs per environment are in `config/env.ts` |
| `BASE_URL` | no | Optional override of the environment's web URL |
| `API_URL` | no | Optional API URL; defaults to `BASE_URL` |
| `TEST_USER` | yes | QA test user |
| `TEST_PASSWORD` | yes | QA test user's password |

QA test data (accounts, beneficiaries, fee, OTP hooks) is in `data/qa.json`.
Every test calls the QA reset hook (`POST /api/test/reset`) first, so tests run with one worker and in any order.
The reset hook is refused for any environment other than `qa`.

## Run

| What | Command |
|---|---|
| All tests | `npm test` |
| API tests only (no browser needed) | `npm run test:api` |
| UI tests only | `npm run test:ui` |
| One file | `npx playwright test tests/api/transfers.api.spec.ts` |
| One case | `npx playwright test -g "PAY-142-NEG-07"` |
| By tag | `npx playwright test --grep @PAY-142` |
| Open the HTML report | `npm run report` |
| Check the report for a password or token before sharing it | `node check-report.mjs`, with `TEST_PASSWORD` set |

JUnit XML is written to `test-results/junit.xml`. Screenshots are kept on failure only; traces are off
because they record request bodies, headers and typed passwords.

This project was generated on Dec 22, 2026. On Dec 24 the password entry, the request helper (`api/send.ts`)
and `check-report.mjs` were changed by hand to keep the password and token out of reports.

## Layout

```
config/env.ts      environment switch (TEST_ENV) and env var access
data/              QA test data (qa.json) and typed access (testData.ts)
api/               small API clients: auth, accounts, transfers, QA test hooks
pages/             page objects: Login, Transfer, Review, Confirmation
fixtures/test.ts   test fixtures: data reset, API token, API clients, page objects, signed-in page
tests/smoke/       smoke test
tests/api/         PAY-142 API tests (negative, edge, security, database validation)
tests/transfers/   PAY-142 web UI tests
```

Test names start with the case ID (`PAY-142-NEG-01 ...`). Comments marked `ASSERTX:` flag
unverified selectors, `TBD (Q#)` expected results and checks that can't run in QA.
