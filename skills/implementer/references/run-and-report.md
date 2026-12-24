# Run and report

## Running

- Use the project's own command (`npx playwright test`, `pytest`, `mvn test`), limited to the new or changed tests first, then the whole related folder.
- Point it at the environment the user named, through the project's environment switch.
- Credentials come from environment variables. If they're missing, stop and ask the user to set them; don't fill in values.
- Keep the raw output. Note the date and time of the run.

## Triage each failure

| Label | Signs | What to do |
|---|---|---|
| **Test problem** | Selector not found, wrong wait, typo, wrong import, test data the test set up wrongly, order dependency | Fix the test code, rerun. Up to 3 tries per test. After 3, report it with what you tried |
| **Product problem** | The app runs and responds, but the result differs from the case's Expected Result | Don't change the test. Report: step, expected, actual, evidence |
| **Environment problem** | App down, 5xx from a dependency, missing test account or data, certificate or network error | Don't change the test. Report what failed and what the user can check |

How to tell a test problem from a product problem: look at the app's actual behavior (screenshot, trace, response body). If the app clearly did something and that something contradicts the case, it's a product problem, even when it happened in the case's own setup. A case that never reached its checks is **Blocked**, with the label of whatever stopped it. Don't change the case's data to get around a blocked setup; ask.

Read-only calls that explain a failure (a GET, a preview, the same request by hand) are allowed. Report them under the failure as diagnosis.

Never "fix" by: removing or weakening an assertion, changing an expected value to what the app returned, adding `skip`, `fixme`, `xfail` or `@Test(enabled = false)`, raising timeouts past the project's normal values, or adding fixed sleeps. If the user asks for one of these, explain that it hides the failure, and do it only if they confirm.

A flaky pass (fails, then passes on rerun with no change) is reported as flaky, with the failure output.

## Before sharing results

Traces, HAR files, videos, request logs and HTML reports can hold passwords, tokens and test data. Playwright's HTML report shows the value of every `fill()` and packs its data, so a plain text search finds nothing: use the check in `playwright-ts.md`. Before sharing, check the report and any output you attach for the secret values, by comparing against the environment variables without printing them. Keep trace and HAR files out of the report.

## Results

| Result | Meaning |
|---|---|
| Passed | Every check ran and passed |
| Partial | The checks that ran passed; some couldn't run here (named) |
| Failed | At least one check failed |
| Blocked | No check of the case was reached (label and reason given) |
| Not run | Not attempted in this run |

A case with data rows: **Failed** if any row failed. **Blocked** if no row reached its checks. **Partial** if some rows passed and others were blocked or couldn't run here; name them. **Passed** only if every row passed. Count per case, and also per test when the numbers differ.

## Report

```
# <FEATURE or STORY> test run

## Summary
Mode: Automate · Environment: QA (http://...) · Run: Dec 22, 2026, 22:50 Cairo time
Framework: Playwright 1.x, TypeScript · Passed 8 · Partial 1 · Failed 1 · Blocked 0 · Not run 0

## Results
| Case ID | Title | Result | File or evidence |
|---|---|---|---|
| PAY-142-HP-01 | Transfer succeeds within limits | Passed | tests/transfers/transfer.spec.ts |

## Failures
### PAY-142-EDGE-02 · Transfer of exactly 50,000.00 is accepted
- Step 3: Expected "Review transfer screen shows 50,000.00 EGP". Actual: error "Amount exceeds the single transfer limit of 50,000 EGP".
- Evidence: test-results/.../screenshot.png; response 422 SINGLE_LIMIT
- Label: Product problem. The app rejects the boundary value the story allows (AC3).

## Not automated
| Case ID | Decision | Reason |

## Data mapping
| In the case | In this environment |
|---|---|
| ACC-A-CUR | ACC-CUR-001 |
| SMS OTP | QA fixed OTP hook |

## Answers found
| Question | What the app did |
|---|---|
| Q1 Does the fee count toward the limit? | No: 49,995.01 (total 50,000.01) is accepted |

## Open items
- Unverified selectors: ...
- TBD and not-checkable steps: ...

## How to run
`TEST_ENV=qa npx playwright test tests/transfers`
```

Keep failure entries factual. Quote the app's message exactly. Name the acceptance criterion the failure breaks when the case has one.
