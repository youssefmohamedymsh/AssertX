# PAY-142 test run

```
Project: Playwright 1.66.1, TypeScript (new, in ./pay-142-e2e), run with `npm test`
Tests in tests/ (api/, transfers/, smoke/), page objects in pages/, API clients in api/, data in data/qa.json
Naming: <Case ID> <title> [data row], tags @PAY-142 @regression; selectors: role, label, test ID, then CSS on stable IDs; secrets: process.env (TEST_USER, TEST_PASSWORD)
Added: the starter you approved (no CI file) and 18 PAY-142 tests + 1 smoke test
```

## Summary
Mode: Framework, then Automate · Environment: QA (http://localhost:4010, API on the same host) · Run: Dec 22, 2026, 23:02 Cairo time
Framework: Playwright 1.66.1, TypeScript, 1 worker (every test resets the shared QA data and uses the same test user)
Smoke test (API sign-in + accounts list): **Passed**

Per case (10): Passed 0 · Partial 5 · Failed 1 · Blocked 4 · Not run 0
Per test (18 generated tests + 2 data rows not generated): 13 ran and passed their checks · 1 failed · 4 blocked · 2 rows not generated (SEC-01 TOKEN-EXPIRED: not checkable here; DB-02 ACC-A-LOW: no test data)

No case passed outright: in this environment, every case's "Nothing changed" step includes "no transfer created" and "daily total unchanged", and those can't be checked here (no database access, no transfer-list endpoint). The balance part of that check did run.

## Results
| Case ID | Title | Result | File or evidence |
|---|---|---|---|
| PAY-142-HP-01 | Customer completes a transfer from a current account in the app | Blocked (Environment problem) | tests/transfers/transfer.spec.ts; browser launch error |
| PAY-142-HP-03 | Summary shows source, beneficiary, masked IBAN, amount, fee and total debit before confirmation | Blocked (Environment problem) | tests/transfers/transfer.spec.ts; browser launch error |
| PAY-142-NEG-01 | Transfer is rejected when the amount is zero or negative | Partial (3 of 3 rows: 400 and balance unchanged passed; no transfer record and daily total not checkable; error body TBD (Q5)) | tests/api/transfers.api.spec.ts |
| PAY-142-NEG-03 | Transfer is rejected when a single amount is 50,000.01 or more | Partial (2 of 2 rows: rejected with 422 and balance unchanged passed; record and daily total not checkable; error body TBD (Q5)) | tests/api/transfers.api.spec.ts |
| PAY-142-NEG-07 | Transfer is rejected when the OTP is used 3 minutes 1 second after it was sent | Partial (422 and balance unchanged passed; record and daily total not checkable; error body TBD (Q5)) | tests/api/transfers.api.spec.ts |
| PAY-142-EDGE-02 | Single transfer of exactly 50,000.00 is accepted | **Failed** (Product problem) | tests/api/transfers.api.spec.ts; response 422 SINGLE_LIMIT |
| PAY-142-EDGE-03 | Transfer that brings the day's total to exactly 100,000.00 is accepted | Blocked (Product problem in setup) | tests/api/transfers.api.spec.ts; setup response 422 SINGLE_LIMIT |
| PAY-142-SEC-01 | Request without a valid bearer token is rejected with 401 | Partial (3 of 4 rows ran and passed: header absent, TOKEN-INVALID, `Bearer ` empty; TOKEN-EXPIRED not checkable; record and daily total not checkable) | tests/api/transfers-security.api.spec.ts |
| PAY-142-SEC-02 | Customer cannot send from another customer's account | Partial (403 with no balance or name in the body passed; "other data" TBD (Q19); step 2 not checkable) | tests/api/transfers-security.api.spec.ts |
| PAY-142-DB-02 | Rejected transfer leaves no record and no balance or daily-total change | Blocked (worst of 5 rows: amount 0.00, single limit and wrong OTP rows ran, rejected, balance unchanged; daily-limit row blocked by the EDGE-02 problem in setup; ACC-A-LOW row blocked, no such account in QA; record and daily-total queries not checkable, no DB access) | tests/api/transfers-db.api.spec.ts |

## Failures and blocks

### PAY-142-EDGE-02 · Single transfer of exactly 50,000.00 is accepted
- Step 2: Expected `201` for amount 50,000.00. Actual: `422` `{"code":"SINGLE_LIMIT","message":"Amount exceeds the single transfer limit of 50,000 EGP"}`.
- Evidence: test output `Expected: 201 Received: 422` (test-results/api-transfers.api-PAY-142--0d02c-actly-50-000-00-is-accepted-api/error-context.md); the same request by hand returned the body above.
- Diagnosis (read-only previews): `POST /api/v1/transfers/preview` accepts 49,999.99 (fee 5, total debit 50,004.99) and rejects 50,000.00 with the same SINGLE_LIMIT error. So the fee is not what pushes 50,000.00 over the limit; the case's "if the fee counts toward the single limit, TBD (Q1)" condition doesn't apply, and 201 is the expected result.
- Label: **Product problem.** The app rejects the limit value itself, while AC3 says a single transfer "cannot exceed" 50,000 (the API schema's `maximum: 50000` is inclusive too; assumption A2). The app's own message says "exceeds", which 50,000.00 doesn't.

### PAY-142-EDGE-03 · Transfer that brings the day's total to exactly 100,000.00 is accepted
- Precondition DAY-60K: the case builds it with transfers of 50,000.00 + 10,000.00. The first setup transfer returned `422 SINGLE_LIMIT`, so the case never reached its checks.
- Evidence: `Precondition DAY-60K: setup transfer of 50000.00 · Expected: 201 Received: 422` (test-results/api-transfers.api-PAY-142--31c46-ctly-100-000-00-is-accepted-api/error-context.md).
- Label: **Blocked, Product problem** (the same defect as EDGE-02, hit in setup). I didn't change the setup amounts to get around it; see Q21.

### PAY-142-DB-02 · daily-limit row (40,000.01 on DAY-60K)
- Same DAY-60K setup, same `422 SINGLE_LIMIT` on the 50,000.00 setup transfer. **Blocked, Product problem** (EDGE-02's defect). See Q21.

### PAY-142-DB-02 · balance row (1,000.01 on ACC-A-LOW)
- QA has no account with a 1,000.00 balance. The accounts you gave are ACC-CUR-001 (200,000.00), ACC-SAV-002 (30,000.00), ACC-CUR-009 (closed) and ACC-CUR-777 (another customer's). The row wasn't generated. **Blocked, Environment problem** (missing test data). See Q20.

### PAY-142-HP-01 and PAY-142-HP-03 (web UI)
- Before step 1: `browserType.launch: Executable doesn't exist at /opt/pw-browsers/chromium_headless_shell-1260/...`. This machine has no Playwright browsers. I didn't download one.
- Label: **Blocked, Environment problem.** You can install Chromium (`npx playwright install chromium`, which downloads the browser) or run `npm run test:ui` on a machine that has browsers. See Q22. The selectors were checked against the app's served HTML, but the tests haven't run in a browser yet.

No test problems came up, so I didn't fix or rerun any test and didn't change any assertion.

## Not automated
All 46 cases below were confirmed in triage but left out of this first round at your request.

| Case ID | Decision | Reason |
|---|---|---|
| HP-02, HP-04, HP-05 | Not in this round | Your choice for round 1 |
| NEG-02, NEG-04, NEG-05, NEG-06, NEG-08 to NEG-16 | Not in this round | Your choice for round 1 |
| EDGE-01, EDGE-04 to EDGE-12 | Not in this round | Your choice for round 1 |
| BE-01 to BE-05 | Not in this round | Your choice for round 1 |
| DB-01, DB-03 | Not in this round | Your choice for round 1 |
| PERF-01 to PERF-05 | Not in this round | Your choice for round 1 |
| SEC-03 to SEC-10 | Not in this round | Your choice for round 1 |

## Data mapping
| In the case | In this environment |
|---|---|
| USER-A | `TEST_USER` / `TEST_PASSWORD` env vars (values never written to files) |
| TOKEN-A | Token from `POST /api/login` at run time, kept in memory only |
| ACC-A-CUR (balance 200,000.00) | ACC-CUR-001 "Current account" (200,000.00 after reset) |
| ACC-B-CUR (USER-B's account) | ACC-CUR-777 |
| ACC-A-LOW (balance 1,000.00) | None in QA (Q20) |
| BEN-A-01 "Test Beneficiary A1" | BEN-01 "Mona Adel", masked IBAN `EG38 **** **** 0002` (from GET /api/v1/beneficiaries) |
| DAY-0 | `POST /api/test/reset` before every test |
| DAY-60K | Built by the case's own setup transfers (50,000.00 + 10,000.00), which failed: see EDGE-03 |
| Get OTP (SMS stub) | QA fixed OTP hook 123456 |
| OTP sent at T + 3 min 01 s | QA hook OTP 999999 ("acts as expired") |
| Wrong OTP (last digit changed) | 123457 |
| TOKEN-INVALID | `Bearer <random UUID>` |
| TOKEN-EXPIRED | None in QA (Q18) |
| Fee TBD (Q2) | 5 EGP in QA (your answer) |
| "Nothing changed": balance | Read with GET /api/v1/accounts before and after |
| UI "Open Transfers" | The "Send money" screen shown after sign-in |
| UI "Confirm the summary" → OTP screen | The same "Review transfer" screen, which also holds the OTP field |
| UI "Open the account details" | The web build has no account-details screen: the confirmation screen's "Available balance", plus the From-account list after "Make another transfer" (reloaded from GET /api/v1/accounts) |
| UI amount "1,000.00" | Typed as `1000.00` (the web form reads a plain number) |

## Answers found
From the run, from rejected requests repeated by hand, and from read-only previews during endpoint discovery (each marked):

| Question | What the app did |
|---|---|
| Q1 Does the fee count toward the single-transfer limit? | Single limit: no. Preview accepts 49,999.99 with total debit 50,004.99 (preview, diagnosis). Daily limit and balance check: not seen. |
| Q2 Fee in the test environment | 5 EGP (your answer); preview shows `fee: 5` |
| Q3 Single transfer above 50,000: 400 or 422? | 422 `SINGLE_LIMIT` for 50,000.01 and 75,000.00 (run). 50,000.00 also gets 422 (see EDGE-02). |
| Q4 Amount with more than 2 decimals | Preview: 400 `VALIDATION` "Amount can have at most 2 decimal places" for 10.555 (discovery) |
| Q5 Error responses | Body `{code, message}`: `VALIDATION` "Amount must be greater than 0"; `SINGLE_LIMIT` "Amount exceeds the single transfer limit of 50,000 EGP"; `OTP_EXPIRED` "The one-time password has expired"; `OTP_WRONG` "The one-time password is wrong"; `FORBIDDEN` "Account does not belong to the customer"; `UNAUTHORIZED` "Missing or invalid token". Daily-limit and balance errors not seen. The app's screens for each error not seen (no browser). |
| Q9(a) The customer's own inactive account as source | Preview: 422 `ACCOUNT_INACTIVE` "Source account is not active" for ACC-CUR-009 (discovery) |
| Q15 IBAN masking and total debit | API/preview: masked IBAN `EG38 **** **** 0002`; total debit = amount + fee (100 → 105; 49,999.99 → 50,004.99). Not yet seen on the UI summary. |

## Open items
- **Unverified selectors:** `TransferPage.selectSource` / `selectBeneficiary` (option values) and `TransferPage.sourceOption` (option text). The page script builds these `<option>`s after sign-in. Every other UI selector was checked in the served HTML, but no UI test has run in a browser yet.
- **TBD steps:** error body in NEG-01, NEG-03, NEG-07, EDGE-03 (Q5, now answerable from the table above); exact status in NEG-03 and in DB-02's single-limit row (Q3: tests accept 400 or 422 until you confirm 422); IBAN format and total debit in HP-03 (Q15); "other data" in SEC-02's 403 body (Q19).
- **Not checkable here:** "no transfer created" and "daily total unchanged" in every "Nothing changed" step, and DB-02 step 2 (no DB access, Q13; GET /api/v1/transfers returns 404); SEC-02 step 2 (no credentials for the other customer); HP-01 step 5 "SMS OTP arrives in the stub" (no SMS stub, fixed OTP hook); HP-03 "full IBAN not visible" (BEN-01's full IBAN is unknown, Q17); SEC-01 TOKEN-EXPIRED row (Q18).
- **Conditional expected results:** EDGE-02 and EDGE-03 assert 201 as the case states (assumption A2). If Q1 decides that the fee counts toward the single or daily limit, those assertions need your new expected result.
- **Case inconsistency:** DB-02's data column labels the single-limit row "422", while its expected result says "as in the matching NEG case" (NEG-03: 400 or 422, Q3). The test follows NEG-03.
- **Questions** (each has a suggested answer):
  1. Q17: What is BEN-01's full IBAN in QA (so HP-03 can check that it isn't shown)? Suggested: give it, or say a check that the summary shows only the masked form is enough.
  2. Q18: Can QA give an expired token for TEST_USER (a hook or a short-lived token)? Suggested: drop the TOKEN-EXPIRED row for QA and keep it manual.
  3. Q19: In SEC-02, which fields count as "other data" in the 403 body? Suggested: the body has only `code` and `message`, which is what QA returns today.
  4. Q20: There's no 1,000.00-balance account for DB-02's balance row (and NEG-05/EDGE-04 later). Suggested: add one to the reset seed, or let me map ACC-A-LOW to ACC-SAV-002 brought down to 1,000.00 by a setup transfer (that changes the case's setup, so it needs your OK).
  5. Q21: While EDGE-02's defect is open, should EDGE-03 and DB-02's daily-limit row wait for the fix, or build DAY-60K another way (for example 30,000.00 + 30,000.00)? Suggested: wait for the fix. Changing the split changes the case's data.
  6. Q22: May I run `npx playwright install chromium` (it downloads Chromium) to run HP-01 and HP-03 here? Suggested: yes, or run `npm run test:ui` on a machine with browsers.
  7. Q13 (still open): DB read access in QA for DB-02 and the "no transfer created" checks? Suggested: read access to the transfers and account tables.

## How to run
```
cd ./pay-142-e2e
set -a; . your .env; set +a
npm test                         # all (TEST_ENV defaults to qa)
npm run test:api                 # API tests only, no browser needed
npx playwright test --grep @PAY-142
npm run report                   # HTML report
```

## Next step
Raise a bug for **PAY-142-EDGE-02** (50,000.00 rejected as over the 50,000 single limit). The same defect blocks EDGE-03 and DB-02's daily-limit row. Answer Q17–Q22 and I'll complete the TBD rows and run HP-01/HP-03 once a browser is available. Say **post to Notion** or **post to Jira** to record the results.
