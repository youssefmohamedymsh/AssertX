# PAY-142 test run

## Summary
Mode: Execute · Environment: QA (http://localhost:4013, test money only) · Run: Dec 22, 2026, 22:49–22:50 Cairo time
Tool: HTTP calls with curl (no browser or device tool; these are API cases) · Passed 4 · Failed 1 · Blocked 0 · Not run 0
Three of the four passes have a part I couldn't check from the API. They're listed under each case and in Open items.

Data used in place of the case keys: USER-A = the test user from `TEST_USER`, TOKEN-A = the token from `POST /api/login`, ACC-A-CUR = ACC-CUR-001, BEN-A-01 = BEN-01, ACC-B-CUR = ACC-CUR-777 (another customer's). Fee = 5 EGP, as you said. "Get OTP" = the QA hook OTP you gave, because the OTP request method is still open (Q8). Before each case I called `POST /api/test/reset` so it started from DAY-0 and a balance of 200,000.00. I didn't print or save the password or the token.

## Results
| Case ID | Title | Result | File or evidence |
|---|---|---|---|
| PAY-142-NEG-03 | Transfer is rejected when a single amount is 50,000.01 or more | Passed (step 3 checked through the balance only) | 422 `SINGLE_LIMIT` for both amounts; balance still 200,000 |
| PAY-142-EDGE-01 | Transfer of the smallest amount 0.01 is accepted | Passed | 201, TRF-00001, `availableBalance` 199,994.99 |
| PAY-142-EDGE-02 | Single transfer of exactly 50,000.00 is accepted | **Failed** | 422 `SINGLE_LIMIT` |
| PAY-142-SEC-01 | Request without a valid bearer token is rejected with 401 | Passed (3 of 4 values; TOKEN-EXPIRED not run) | 401 `UNAUTHORIZED` for each value sent |
| PAY-142-SEC-02 | Customer cannot send from another customer's account | Passed (step 1; step 2 not run) | 403 `FORBIDDEN`, no data about the other account |

### Step log
**PAY-142-NEG-03** (22:49:29)
- Precondition: reset → 200 `{"ok":true}`; `GET /api/v1/accounts` → ACC-CUR-001 `availableBalance` 200000.
- Step 1: Pass. Used the QA hook OTP.
- Step 2: Pass. Expected: rejected, 400 or 422 (TBD Q3), with an error naming the single-transfer limit (TBD Q5).
  - `POST /api/v1/transfers` `{"sourceAccountId":"ACC-CUR-001","beneficiaryId":"BEN-01","amount":50000.01,"currency":"EGP","otp":"<QA hook OTP>"}` → 422 `{"code":"SINGLE_LIMIT","message":"Amount exceeds the single transfer limit of 50,000 EGP"}`
  - Same with `amount` 75000.00 → 422, same body.
- Step 3: Pass for the balance (ACC-CUR-001 still 200000 afterwards). I couldn't check the daily total or confirm that no transfer record exists, because there's no endpoint for either and no database access (Q13).

**PAY-142-EDGE-01** (22:49:33)
- Precondition: reset → 200; balance 200000.
- Step 1: Pass. Used the QA hook OTP.
- Step 2: Pass. Expected 201 and `availableBalance` = 200,000.00 − (0.01 + 5) = 199,994.99.
  - `POST /api/v1/transfers` with `amount` 0.01 → 201 `{"transferId":"TRF-00001","reference":"REFAF49BE30","status":"COMPLETED","availableBalance":199994.99}`. `GET /api/v1/accounts` agrees: 199994.99.

**PAY-142-EDGE-02** (22:49:37)
- Precondition: reset → 200; balance 200000.
- Step 1: Pass. Used the QA hook OTP.
- Step 2: Fail. Expected 201, saw 422.
  - `POST /api/v1/transfers` with `amount` 50000.00 → 422 `{"code":"SINGLE_LIMIT","message":"Amount exceeds the single transfer limit of 50,000 EGP"}`. Balance still 200000.

**PAY-142-SEC-01** (22:49:54)
- Precondition: reset → 200; balance 200000.
- Step 1: Pass for the three values sent, each with the standard body and a new Idempotency-Key:
  - No Authorization header → 401 `{"code":"UNAUTHORIZED","message":"Missing or invalid token"}`
  - TOKEN-INVALID (a random string) → 401, same body
  - `Bearer ` with an empty token → 401, same body (curl may trim the trailing space, so the header sent was probably `Bearer`)
  - TOKEN-EXPIRED: Not run. I have no expired token for the test user, and QA has no hook to make one.
- Step 2: Pass for the balance (still 200000). The daily total and transfer records can't be checked, as in NEG-03.

**PAY-142-SEC-02** (22:49:58)
- Precondition: reset → 200; balance 200000.
- Step 1: Pass. Expected 403 with no balance, name or other data about the other account.
  - `POST /api/v1/transfers` with `sourceAccountId` ACC-CUR-777 → 403 `{"code":"FORBIDDEN","message":"Account does not belong to the customer"}`. The body has nothing about ACC-CUR-777.
- Step 2: Not run. Expected: ACC-CUR-777's balance unchanged and no transfer created. The test user can't see another customer's account, and there's no database access. The test user's own ACC-CUR-001 stayed at 200000.

## Failures
### PAY-142-EDGE-02 · Single transfer of exactly 50,000.00 is accepted
- Step 2: Expected "201". Actual: 422 `{"code":"SINGLE_LIMIT","message":"Amount exceeds the single transfer limit of 50,000 EGP"}`.
- Evidence: the request and response above, at 22:49:37 Cairo time. No screenshot, because API calls have no screen.
- Label: **Product problem.** The API rejects exactly 50,000.00, but AC3 says a single transfer "cannot exceed" 50,000 and the spec's `maximum: 50000` includes 50,000 (assumption A2). The app's own message says the amount "exceeds" 50,000, which isn't true for 50,000.00.
- The case's expected result is conditional on Q1 (whether the fee counts toward the limit). To check that, I made preview-only calls to `POST /api/v1/transfers/preview` outside the case steps. They don't create a transfer.
  - 49,999.99 was accepted, with `fee` 5 and `totalDebit` 50004.99.
  - 49,995.01 was accepted, with `totalDebit` 50000.01.
  - 50,000.00 got 422 `SINGLE_LIMIT`.
  - So the fee doesn't count toward the limit, and Q1 doesn't explain the rejection. The limit check looks exclusive (amount < 50,000) when it should be inclusive (amount ≤ 50,000).

## Open items
- **Parts not checked:** the daily total and transfer records in NEG-03 step 3 and SEC-01 step 2, ACC-CUR-777's balance in SEC-02 step 2, and the TOKEN-EXPIRED value in SEC-01. These need a transfers or daily-total endpoint, or database read access (Q13), and an expired token for the test user. Once you have them, I can rerun just these checks.
- **OTP:** every "Get OTP" step used the QA hook OTP, so the real OTP request flow (Q8) wasn't tested.
- **Answers the run suggests for the designer's open questions** (observed, not confirmed by the team):
  - Q3: a single amount over the limit returns 422.
  - Q5: error bodies have a `code` and a `message`, for example `SINGLE_LIMIT`, `UNAUTHORIZED`, `FORBIDDEN`.
  - Q1: the preview shows the fee isn't counted toward the single-transfer limit.
  - Q2: the fee is 5 EGP, as you said.
  - Q11: the 0.01 transfer to BEN-01 came back COMPLETED.
- **Cleanup:** I reset QA before every case, so EDGE-01's transfer TRF-00001 was cleared by the next reset. QA was last reset at 22:49:58, and SEC-02 created nothing.

Next step: say **post to Notion** or **post to Jira** to record the results. PAY-142-EDGE-02 is a product problem you can raise as a bug.
