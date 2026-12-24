# PAY-142 test review

## 1. Summary

- **Story:** PAY-142 Send money to a saved beneficiary (AC1–AC8, numbered as in the story).
- **Sources used:**
  - `story-transfer-limits.md`: the story, AC1–AC8 and the refinement notes.
  - `draft-tests-transfer.md`: your 10 draft tests.
  - `api-create-transfer.yaml`: the OpenAPI spec for POST /api/v1/transfers. The story's refinement notes point to "the API spec" and the file was available, so I used it for status codes, the request schema and the Idempotency-Key header.
  - No Jira, Figma or Notion tool was connected, so nothing came from there. There is no Figma frame or copy deck, so every app error message is `TBD (Q7)`.
- **Verdicts:** Keep 3 · Merge 1 · Rewrite 4 · Drop 2 (10 drafts).
- **Cleaned set:** 38 cases. Happy path 3 · Negative 9 · Edge case 7 · Backend validation 7 · Database validation 2 · Performance 3 · Basic security 7.
- **Open questions:** 17, of which 7 are blocking (Q1–Q7). 5 assumptions (A1–A5). The cleaned set is complete, with `TBD (Q#)` wherever an answer is still missing.

## 2. Verdicts

| # | Draft | Verdict | Reason | Becomes |
|---|---|---|---|---|
| 1 | Verify transfer works. | Rewrite | Right intent (the main flow, AC1, AC6–AC8), but "works" has no data, no steps and nothing a tester can check | PAY-142-HP-01 |
| 2 | Verify user can transfer 50,000 EGP. | Keep | Exact upper boundary of AC3, and acceptance follows directly from "cannot exceed 50,000". Minor fixes: preconditions (balance high enough, nothing sent today), the value written as 50,000.00, and the observable outcome (reference, balance) | PAY-142-EDGE-01 |
| 3 | Verify transfer of 50,001 EGP fails. | Rewrite | Wrong boundary. Amounts have 2 decimals (AC2), so the first invalid value is 50,000.01, not 50,001. "Fails" also needs the rejection the tester should see, and the API code is in conflict in the spec (Q1) | PAY-142-NEG-04 |
| 4 | Verify user can send money to beneficiary. | Merge | Same behavior as draft 1: a successful transfer to a saved beneficiary. Merges into draft 1 | PAY-142-HP-01 |
| 5 | Verify error when amount is empty. | Keep | One AC2 rule (an empty amount isn't greater than 0; the spec also makes `amount` required) and the rejection follows from it. Minor fixes: steps, the check that no transfer happens, and the message, which no source gives (`TBD (Q7)`) | PAY-142-NEG-01 |
| 6 | Verify OTP. | Rewrite | Several behaviors in one line and none of them stated: OTP sent and accepted, wrong OTP, expiry after 3 minutes (AC7). Split into one case per behavior | PAY-142-HP-01 (correct OTP), PAY-142-NEG-07, PAY-142-NEG-08, PAY-142-EDGE-06 |
| 7 | Verify the transfer appears in transaction history and the user gets a push notification. | Drop | Out of scope: no acceptance criterion of PAY-142 mentions transaction history or push notifications (AC8 asks only for the confirmation screen and the balance update). It also tests two things. Belongs to the history and notification stories, if they exist; raised as Q15 | — (Q15) |
| 8 | Verify transfer of 0 fails. | Keep | Exact lower boundary of AC2 (0.00 is the first invalid value below 0.01), and the rejection follows from "greater than 0". Minor fixes: add a negative value to the data set, steps, and the check that nothing changes | PAY-142-NEG-02 |
| 9 | Check that the app looks good. | Drop | Can't be tested ("looks good"). Visual checks belong in a UI review against the Figma frames, if there are any. What AC6 requires on screen is checked in PAY-142-HP-01 | — |
| 10 | Verify transfer of 100,000 EGP in one day. | Rewrite | Right rule (AC4), but no expected outcome, and 100,000 can't be sent as one transfer (AC3 caps one transfer at 50,000), so the setup is missing. Needs the accepted case at exactly 100,000.00 and the rejected case at 100,000.01 | PAY-142-EDGE-03, PAY-142-NEG-05 |

**Totals:** Keep 3 · Merge 1 · Rewrite 4 · Drop 2.

## 3. Gaps

### By acceptance criterion

| AC | What the drafts cover | Missing, now in the cleaned set |
|---|---|---|
| AC1 Source account and saved beneficiary | Nothing specific (drafts 1, 4 are vague) | Source list shows only own active current and savings accounts (HP-03); savings account as source (HP-02); API refuses own inactive account (NEG-09), another customer's account (SEC-02) and another customer's beneficiary (SEC-03) |
| AC2 Amount > 0, at most 2 decimals | Empty (draft 5), 0 (draft 8) | Negative amount (NEG-02); more than 2 decimals (NEG-03); smallest valid amount 0.01 (EDGE-02); API rejects schema violations (BE-04) |
| AC3 Single transfer ≤ 50,000 | 50,000 (draft 2), 50,001 (draft 3, wrong boundary) | 50,000.01 rejected (NEG-04), API-level check included |
| AC4 Daily total ≤ 100,000 | Vague (draft 10) | Exactly 100,000.00 accepted (EDGE-03); 100,000.01 rejected (NEG-05); reset at the next calendar day (EDGE-04); concurrent transfers (PERF-02) |
| AC5 Amount ≤ available balance | Nothing | Balance + 0.01 rejected (NEG-06); amount equal to the balance (EDGE-05); concurrent transfers (PERF-03) |
| AC6 Summary before confirming | Nothing | All six items shown (HP-01); IBAN masked, no OTP exposed (SEC-07) |
| AC7 OTP by SMS, expires after 3 minutes | Vague (draft 6) | Correct OTP (HP-01); wrong OTP (NEG-07); expired OTP (NEG-08); accepted just before expiry (EDGE-06); OTP reuse (SEC-05); wrong-attempt limit (SEC-06) |
| AC8 Confirmation with reference, balance updates | Vague (drafts 1, 4) | Reference and new balance shown (HP-01, BE-03); stored transfer and debited balance (DB-01) |
| Spec POST /api/v1/transfers | Nothing | Request sent by the app (BE-01); response contract (BE-02); schema violations (BE-04); note length (BE-05); Idempotency-Key retry and 409 (BE-06, BE-07, EDGE-07); 401 and 403 (SEC-01, SEC-02); extra fields (SEC-04) |

### By group

| Group | Drafts | Missing, now in the cleaned set |
|---|---|---|
| Happy path | Drafts 1, 4 (vague) | Full end-to-end flow (HP-01), savings source (HP-02), source list (HP-03) |
| Negative | Drafts 3, 5, 8 | More than 2 decimals, daily limit, balance, wrong OTP, expired OTP, inactive account (NEG-03, NEG-05 to NEG-09) |
| Edge case | Drafts 2, 10 | 0.01, midnight reset, amount equal to balance, OTP just before expiry, double tap on Confirm (EDGE-02, EDGE-04 to EDGE-07) |
| Backend validation | None | BE-01 to BE-07 |
| Database validation | None | DB-01, DB-02 |
| Performance | None | PERF-01 to PERF-03 |
| Basic security | None | SEC-01 to SEC-07 |

## 4. Open questions and assumptions

### Open questions

| # | Question | Why it matters | Suggested answer | Blocking |
|---|---|---|---|---|
| Q1 | Through the API, is a single transfer of 50,000.01 rejected with **400** (the schema says `amount` maximum 50000, a validation error) or **422** (the spec lists "limit" under business-rule failures)? The spec supports both readings. | Expected result of NEG-04 and DB-02 | 400, because schema validation runs before business rules; 422 then covers the daily limit and balance only | Yes |
| Q2 | Does the fee count toward the 50,000 single-transfer limit (AC3) and the 100,000 daily total (AC4)? | Decides whether 50,000.00 and a 100,000.00 day are accepted (EDGE-01, EDGE-03) and where the rejections start (NEG-04, NEG-05, PERF-02) | No, the limits apply to the amount only | Yes |
| Q3 | Does the balance check (AC5) compare the **amount** or the **total debit** (amount + fee) with the available balance? | Decides EDGE-05 (amount equal to the balance) and the balances in PERF-03 | Total debit, so the account can't go below zero | Yes |
| Q4 | What fee applies in the test environment? Fees come from the pricing team and aren't in the story. | Needed for the summary's fee and total debit, and the expected balance after every successful transfer (HP-01, HP-02, DB-01, SEC-04) | Share the test-environment fee table, or a fixed fee for the test customers | Yes |
| Q5 | AC7 says the OTP "expires after 3 minutes". Is an OTP entered at exactly 3:00 still valid? | Inclusive or exclusive boundary for EDGE-06 | Expired at 3:00 (valid only below 180 seconds) | Yes |
| Q6 | AC4's "calendar day": which time zone, and which transfers count toward the daily total (COMPLETED only, or PENDING too)? | EDGE-03, EDGE-04, NEG-05, PERF-02 | Africa/Cairo local time; COMPLETED and PENDING count, rejected attempts don't | Yes |
| Q7 | What does the app show for each rejection (empty amount, 0 or negative, more than 2 decimals, single limit, daily limit, balance, wrong OTP, expired OTP), and at which step (amount entry, summary, or after the OTP)? How is the IBAN masked on the summary? | Expected result of every Negative case and of HP-01 and SEC-07. Figma frames or the copy deck would answer it | Share the copy deck or Figma frames; limit and balance errors shown when the amount is entered, OTP errors on the OTP screen | Yes |
| Q8 | For an amount with more than 2 decimals: does the app block the third decimal, and does the API return 400 or 422? The schema has no precision rule. | NEG-03 | App blocks the third decimal; API returns 400 | No |
| Q9 | What does the API return when the same Idempotency-Key is sent again with the **same** body? The spec defines only the different-body case (409). | BE-06, EDGE-07 | The original 201 response, with no second transfer | No |
| Q10 | When does the API return `status: PENDING`, and what does the app show then (confirmation screen, balance update)? | BE-02, BE-03, HP-01 | Test environment returns COMPLETED; PENDING shows the confirmation screen with a pending status | No |
| Q11 | What does the API return for the customer's own **inactive** account, and for **another customer's beneficiary**? The spec's 403 mentions accounts only. | NEG-09, SEC-03 | 403 for another customer's beneficiary, 422 for an inactive own account | No |
| Q12 | Is there a limit on wrong OTP attempts, and what happens when it's reached? | SEC-06 | The OTP is invalidated after a set number of wrong tries; please give the number | No |
| Q13 | What are the response-time target (for example p95) and the expected load for POST /api/v1/transfers? | PERF-01 | Share the non-functional requirement; no default is used | No |
| Q14 | Which tables and columns hold transfers, balances and the daily total? Are rejected attempts stored (for example with status FAILED)? How can the daily total be reset between runs? | DB-01, DB-02 and data reset | Share the schema; rejected attempts aren't stored as transfers; reset through a test-environment script | No |
| Q15 | Are transaction history and push notifications (draft 7) part of PAY-142, or of other stories? | Draft 7 was dropped as out of scope | Other stories | No |
| Q16 | Does the app show the optional `note` field (spec: max 140 characters)? | BE-05, and whether a UI case is needed | No, API only for now | No |
| Q17 | How is the OTP requested and read for API-level tests? The spec has no OTP endpoint. | Every API step that sends an `otp` | An OTP endpoint or a test-environment SMS stub that exposes the code | No |

### Assumptions

| # | Assumption | Basis |
|---|---|---|
| A1 | Requests that break the schema (missing required field or header, amount below 0.01, currency other than EGP, OTP not 6 digits, note over 140 characters, Idempotency-Key not a UUID) return 400. | 400 "Validation error" is the spec's only validation response |
| A2 | Total debit = amount + fee. | AC6 lists amount, fee and total debit as separate items |
| A3 | After a successful transfer, the available balance drops by the total debit. | AC8 ("available balance updates") with A2; the exact figure depends on Q3 and Q4 |
| A4 | A daily-limit or balance failure through the API returns 422. | Spec: 422 "Business rule failed (limit, balance, …)"; neither rule is in the schema |
| A5 | An expired token and an OTP already used for a completed transfer are refused like an invalid token (401) and a wrong OTP (422). | Spec: 401 "Missing or invalid token"; 422 "OTP expired or wrong" |

## 5. Cleaned set

The work is mixed UI and API. API-level rule checks sit in Negative and Edge case, as a last API step in the same case. Backend validation covers what the app sends and shows, plus the response contract.

Shorthand used in Data: "POST" means `POST /api/v1/transfers` with a valid bearer token for the named customer, a new UUID Idempotency-Key and a valid OTP (Q17), unless the step says otherwise. Data keys (CUST-A, ACC-A-CUR…) are defined in Test data.

### Happy path

#### PAY-142-HP-01 · Customer completes a transfer from an active current account to a saved beneficiary
| Field | Value |
|---|---|
| Group | Happy path |
| Priority | High |
| Requirement | PAY-142 AC1, AC6, AC7, AC8 |
| Technique | Flow |
| Preconditions | CUST-A logged in to the mobile app; ACC-A-CUR available balance 300,000.00; CUST-A's transfers today total 0.00; BEN-A-01 saved |
| Regression | Yes |
| Questions | Q4, Q7, Q10, A2, A3 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the transfer screen | — | Transfer screen opens with source account and beneficiary selection |
| 2 | Select the source account | ACC-A-CUR | ACC-A-CUR is selected |
| 3 | Select the beneficiary | BEN-A-01 | BEN-A-01 is selected |
| 4 | Enter the amount and continue | 100.00 | Summary screen opens |
| 5 | Check the summary | — | Shows source account ACC-A-CUR, beneficiary name Test Beneficiary A1, IBAN masked as TBD (Q7), amount 100.00, fee TBD (Q4), total debit 100.00 + fee (A2) |
| 6 | Confirm the summary | — | OTP screen opens; an SMS with a 6-digit OTP reaches CUST-A's test phone |
| 7 | Enter the OTP from the SMS within 3 minutes | OTP from SMS | Confirmation screen shows a reference number |
| 8 | Open ACC-A-CUR's details | — | Available balance is 300,000.00 − (100.00 + fee) = TBD (Q4) (A3) |

#### PAY-142-HP-02 · Customer completes a transfer from an active savings account
| Field | Value |
|---|---|
| Group | Happy path |
| Priority | High |
| Requirement | PAY-142 AC1, AC8 |
| Technique | EP |
| Preconditions | CUST-A logged in; ACC-A-SAV available balance 10,000.00; CUST-A's transfers today total 0.00; BEN-A-01 saved |
| Regression | Yes |
| Questions | Q4, A3 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start a transfer from the savings account to the beneficiary | ACC-A-SAV, BEN-A-01 | ACC-A-SAV and BEN-A-01 are selected |
| 2 | Enter the amount, continue and confirm the summary | 250.00 | OTP screen opens; SMS with OTP received |
| 3 | Enter the OTP from the SMS | OTP from SMS | Confirmation screen shows a reference number |
| 4 | Open ACC-A-SAV's details | — | Available balance is 10,000.00 − (250.00 + fee) = TBD (Q4) |

#### PAY-142-HP-03 · Source account list shows only the customer's own active current and savings accounts
| Field | Value |
|---|---|
| Group | Happy path |
| Priority | High |
| Requirement | PAY-142 AC1 |
| Technique | EP |
| Preconditions | CUST-A logged in and owns ACC-A-CUR, ACC-A-SAV, ACC-A-LOW, ACC-A-INACT and, if the test environment has one, ACC-A-OTH; ACC-B-CUR belongs to CUST-B |
| Regression | Yes |
| Questions | None |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the transfer screen | — | Transfer screen opens |
| 2 | Open the source account list | — | List shows exactly ACC-A-CUR, ACC-A-SAV and ACC-A-LOW |
| 3 | Look for the excluded accounts in the list | ACC-A-INACT, ACC-A-OTH, ACC-B-CUR | None of them appears |

### Negative scenario

#### PAY-142-NEG-01 · Transfer is rejected when the amount is empty
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Medium |
| Requirement | PAY-142 AC2; Spec: requestBody required [amount] |
| Technique | EP |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; BEN-A-01 saved |
| Regression | No |
| Questions | Q7, A1 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Select source account and beneficiary | ACC-A-CUR, BEN-A-01 | Both selected |
| 2 | Leave the amount empty and try to continue | amount: (empty) | App doesn't open the summary; message TBD (Q7) |
| 3 | Send the request without an amount | POST as CUST-A, body without `amount` | 400; ACC-A-CUR balance stays 300,000.00; no transfer created |

#### PAY-142-NEG-02 · Transfer is rejected when the amount is 0 or negative
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Medium |
| Requirement | PAY-142 AC2; Spec: amount minimum 0.01 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; BEN-A-01 saved |
| Regression | Yes |
| Questions | Q7, A1 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Select source account and beneficiary | ACC-A-CUR, BEN-A-01 | Both selected |
| 2 | Enter each amount and try to continue | Values: 0.00, -0.01 | App doesn't open the summary; message TBD (Q7) |
| 3 | Send each amount to the API | POST as CUST-A, Values: amount 0, 0.00, -0.01 | 400 for each; ACC-A-CUR balance stays 300,000.00; no transfer created |

#### PAY-142-NEG-03 · Transfer is rejected when the amount has more than 2 decimal places
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Medium |
| Requirement | PAY-142 AC2 |
| Technique | EP |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; BEN-A-01 saved |
| Regression | No |
| Questions | Q7, Q8 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Select source account and beneficiary | ACC-A-CUR, BEN-A-01 | Both selected |
| 2 | Enter each amount and try to continue | Values: 10.555, 0.001 | Third decimal blocked, or message shown: TBD (Q7, Q8); summary doesn't open |
| 3 | Send each amount to the API | POST as CUST-A, Values: amount 10.555, 0.001 | TBD (Q8); ACC-A-CUR balance stays 300,000.00; no transfer created |

#### PAY-142-NEG-04 · Single transfer is rejected when the amount is 50,000.01
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC2, AC3; Spec: amount maximum 50000, 422 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; CUST-A's transfers today total 0.00; BEN-A-01 saved |
| Regression | Yes |
| Questions | Q1, Q2, Q7 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Select source account and beneficiary | ACC-A-CUR, BEN-A-01 | Both selected |
| 2 | Enter the amount and continue | 50,000.01 | Transfer refused at step TBD (Q7) with message TBD (Q7) |
| 3 | Send the amount to the API | POST as CUST-A, amount 50000.01 | 400 or 422: TBD (Q1); ACC-A-CUR balance stays 300,000.00; no transfer created |

#### PAY-142-NEG-05 · Transfer is rejected when it would take the day's total above 100,000.00
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC4 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; CUST-A has sent 2 × 50,000.00 today (total 100,000.00); BEN-A-01 saved |
| Regression | Yes |
| Questions | Q2, Q6, Q7, A4 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start a transfer and enter the amount | ACC-A-CUR, BEN-A-01, 0.01 | Transfer refused at step TBD (Q7) with message TBD (Q7) |
| 2 | Send the same amount to the API | POST as CUST-A, amount 0.01 | 422; ACC-A-CUR balance unchanged from before step 1; today's total stays 100,000.00 |

#### PAY-142-NEG-06 · Transfer is rejected when the amount exceeds the available balance
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC5 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-LOW available balance 1,000.00; CUST-A's transfers today total 0.00; BEN-A-01 saved |
| Regression | Yes |
| Questions | Q7, A4 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start a transfer and enter the amount | ACC-A-LOW, BEN-A-01, 1,000.01 | Transfer refused at step TBD (Q7) with message TBD (Q7) |
| 2 | Send the same amount to the API | POST as CUST-A, sourceAccountId ACC-A-LOW, amount 1000.01 | 422; ACC-A-LOW balance stays 1,000.00; no transfer created |

#### PAY-142-NEG-07 · Transfer is rejected when the OTP is wrong
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC7; Spec: 422 |
| Technique | EP |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; BEN-A-01 saved; a transfer of 100.00 is on the OTP screen and an OTP was sent |
| Regression | Yes |
| Questions | Q7, Q17 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Enter a 6-digit code that differs from the OTP sent | The sent OTP with its last digit changed | Transfer refused on the OTP screen with message TBD (Q7); no confirmation screen |
| 2 | Send a transfer to the API with a wrong OTP | POST as CUST-A, amount 100.00, otp = a 6-digit code that isn't the current OTP | 422; ACC-A-CUR balance stays 300,000.00; no transfer created |

#### PAY-142-NEG-08 · Transfer is rejected when the OTP is entered after it has expired
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC7; Spec: 422 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; BEN-A-01 saved; a transfer of 100.00 is on the OTP screen |
| Regression | Yes |
| Questions | Q7, Q17 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Note the time the OTP SMS was sent | — | SMS with OTP received |
| 2 | Enter the correct OTP 3 minutes 1 second after it was sent | OTP from SMS, at 3:01 | Transfer refused with message TBD (Q7); no confirmation screen |
| 3 | Send a transfer to the API with an OTP 3:01 after it was sent | POST as CUST-A, amount 100.00, otp sent 3:01 earlier | 422; ACC-A-CUR balance stays 300,000.00; no transfer created |

#### PAY-142-NEG-09 · API rejects a transfer from the customer's own inactive account
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Medium |
| Requirement | PAY-142 AC1 |
| Technique | EP |
| Preconditions | CUST-A owns ACC-A-INACT (not active) with balance 5,000.00 |
| Regression | No |
| Questions | Q11 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a transfer from the inactive account | POST as CUST-A, sourceAccountId ACC-A-INACT, beneficiaryId BEN-A-01, amount 100.00 | TBD (Q11); ACC-A-INACT balance stays 5,000.00; no transfer created |

### Edge case

#### PAY-142-EDGE-01 · Single transfer of exactly 50,000.00 is accepted
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC3 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; CUST-A's transfers today total 0.00; BEN-A-01 saved |
| Regression | Yes |
| Questions | Q2, Q4, A3 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start a transfer, enter the amount and confirm the summary | ACC-A-CUR, BEN-A-01, 50,000.00 | Summary shows amount 50,000.00; OTP screen opens |
| 2 | Enter the OTP from the SMS | OTP from SMS | Confirmation screen shows a reference number |
| 3 | Open ACC-A-CUR's details | — | Available balance is 300,000.00 − (50,000.00 + fee) = TBD (Q4) |

#### PAY-142-EDGE-02 · Smallest amount and a two-decimal amount are accepted
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | Medium |
| Requirement | PAY-142 AC2 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; BEN-A-01 saved |
| Regression | No |
| Questions | Q4 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Complete a transfer with each amount, confirming with the OTP from the SMS | Values: 0.01, 99.99 | Each transfer shows the confirmation screen with a reference number; the summary showed the amount exactly as entered |

#### PAY-142-EDGE-03 · Day's total of exactly 100,000.00 is accepted
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC3, AC4 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; CUST-A's transfers today total 0.00; BEN-A-01 saved |
| Regression | Yes |
| Questions | Q2, Q4, Q6 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Complete a first transfer | ACC-A-CUR, BEN-A-01, 50,000.00 | Confirmation screen with a reference number |
| 2 | Complete a second transfer on the same calendar day | ACC-A-CUR, BEN-A-01, 50,000.00 | Confirmation screen with a second, different reference number; today's total is 100,000.00 |
| 3 | Open ACC-A-CUR's details | — | Available balance is 300,000.00 − (100,000.00 + 2 × fee) = TBD (Q4) |

#### PAY-142-EDGE-04 · Daily total resets at the start of the next calendar day
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | Medium |
| Requirement | PAY-142 AC4 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; CUST-A has sent 100,000.00 today; test-environment clock can be set, or the run happens around midnight in the time zone from Q6 |
| Regression | No |
| Questions | Q6, Q7 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start a transfer at 23:59:59 and confirm it | ACC-A-CUR, BEN-A-01, 0.01 | Transfer refused with the daily-limit message TBD (Q7) |
| 2 | Start a transfer at 00:00:00 the next day and confirm it with the OTP | ACC-A-CUR, BEN-A-01, 0.01 | Confirmation screen with a reference number |

#### PAY-142-EDGE-05 · Transfer of an amount equal to the available balance
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC5 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-LOW available balance 1,000.00; CUST-A's transfers today total 0.00; BEN-A-01 saved |
| Regression | No |
| Questions | Q3, Q4, Q7 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start a transfer for the full balance and confirm it with the OTP | ACC-A-LOW, BEN-A-01, 1,000.00 | TBD (Q3): accepted with balance 0.00 if only the amount is checked; refused with the balance message TBD (Q7) if the fee is included and is above 0.00 |

#### PAY-142-EDGE-06 · OTP is accepted when entered just before it expires
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC7 |
| Technique | BVA |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; BEN-A-01 saved |
| Regression | Yes |
| Questions | Q5 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Start a 100.00 transfer, confirm the summary and enter the OTP 2 minutes 59 seconds after it was sent | ACC-A-CUR, BEN-A-01, 100.00, OTP at 2:59 | Confirmation screen with a reference number |
| 2 | Start a new 100.00 transfer, confirm the summary and enter the OTP exactly 3 minutes after it was sent | ACC-A-CUR, BEN-A-01, 100.00, OTP at 3:00 | TBD (Q5) |

#### PAY-142-EDGE-07 · Tapping Confirm twice creates only one transfer
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC7, AC8; Spec: Idempotency-Key header |
| Technique | Error guessing |
| Preconditions | CUST-A logged in; ACC-A-CUR balance 300,000.00; BEN-A-01 saved; a 100.00 transfer is on the OTP screen with the OTP entered |
| Regression | Yes |
| Questions | Q4, Q9 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Tap Confirm twice quickly | — | One confirmation screen with one reference number |
| 2 | Open ACC-A-CUR's details | — | Available balance is 300,000.00 − (100.00 + fee) once, not twice: TBD (Q4) |

### Backend validation

#### PAY-142-BE-01 · App sends the confirmed values and a UUID Idempotency-Key in the transfer request
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | High |
| Requirement | PAY-142 AC1, AC6, AC7; Spec: POST /api/v1/transfers request |
| Technique | Flow |
| Preconditions | CUST-A logged in; app traffic visible through a proxy; ACC-A-CUR balance 300,000.00; BEN-A-01 saved |
| Regression | No |
| Questions | None |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Complete a transfer in the app | ACC-A-CUR, BEN-A-01, 100.00, OTP from SMS | One POST /api/v1/transfers request is sent |
| 2 | Inspect the request | — | Body has sourceAccountId = ACC-A-CUR's ID, beneficiaryId = BEN-A-01's ID, amount 100.00, currency "EGP", otp = the 6-digit code entered; headers have a bearer token and an Idempotency-Key in UUID format |

#### PAY-142-BE-02 · Successful transfer response matches the contract
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | Medium |
| Requirement | PAY-142 AC8; Spec: 201 response schema |
| Technique | EP |
| Preconditions | CUST-A has a valid token; ACC-A-CUR balance 300,000.00 |
| Regression | No |
| Questions | Q10 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a valid transfer | POST as CUST-A, ACC-A-CUR, BEN-A-01, amount 100.00, currency EGP | 201; body has transferId (string), reference (string), status COMPLETED or PENDING, availableBalance (number) |

#### PAY-142-BE-03 · Confirmation screen shows the reference and balance from the response
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | Medium |
| Requirement | PAY-142 AC8; Spec: 201 response |
| Technique | Flow |
| Preconditions | CUST-A logged in; app traffic visible through a proxy; ACC-A-CUR balance 300,000.00 |
| Regression | No |
| Questions | Q10 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Complete a transfer in the app and capture the 201 response | ACC-A-CUR, BEN-A-01, 100.00 | 201 response captured |
| 2 | Compare the screens with the response | — | Confirmation screen's reference equals `reference`; ACC-A-CUR's displayed available balance equals `availableBalance` |

#### PAY-142-BE-04 · API rejects requests that break the request schema
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | Medium |
| Requirement | PAY-142 AC1, AC7; Spec: POST /api/v1/transfers parameters and requestBody |
| Technique | EP |
| Preconditions | CUST-A has a valid token; ACC-A-CUR balance 300,000.00 |
| Regression | No |
| Questions | A1 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send each invalid request (payloads in Test data, script S1) | POST as CUST-A, Values: no sourceAccountId; no beneficiaryId; no currency; currency "USD"; no otp; otp "12345"; otp "12a456"; no Idempotency-Key header; Idempotency-Key "abc" | 400 for each; ACC-A-CUR balance stays 300,000.00; no transfer created |

#### PAY-142-BE-05 · API accepts a 140-character note and rejects a 141-character note
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | Low |
| Requirement | Spec: note maxLength 140 |
| Technique | BVA |
| Preconditions | CUST-A has a valid token; ACC-A-CUR balance 300,000.00 |
| Regression | No |
| Questions | Q16, A1 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a transfer with a 140-character note | POST as CUST-A, amount 10.00, note = 140 × "a" | 201 |
| 2 | Send a transfer with a 141-character note | POST as CUST-A, amount 10.00, note = 141 × "a" | 400; no second transfer created |

#### PAY-142-BE-06 · App reuses the same Idempotency-Key when it retries after a network drop
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | High |
| Requirement | PAY-142 AC8; Spec: Idempotency-Key header |
| Technique | Error guessing |
| Preconditions | CUST-A logged in; app traffic visible through a proxy that can drop a response; ACC-A-CUR balance 300,000.00 |
| Regression | Yes |
| Questions | Q4, Q9 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Confirm a transfer and drop the response to the first POST | ACC-A-CUR, BEN-A-01, 100.00 | App shows a retry or loading state, not a confirmation |
| 2 | Let the app retry, or tap its retry action | — | The retried POST carries the same Idempotency-Key and body as the first |
| 3 | Open ACC-A-CUR's details | — | Available balance dropped once: 300,000.00 − (100.00 + fee) = TBD (Q4); one transfer with one reference |

#### PAY-142-BE-07 · Same Idempotency-Key with a different body returns 409
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | Medium |
| Requirement | Spec: 409 |
| Technique | EP |
| Preconditions | CUST-A has a valid token; ACC-A-CUR balance 300,000.00 |
| Regression | No |
| Questions | Q4 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a valid transfer with a chosen key | POST as CUST-A, Idempotency-Key K1, amount 100.00 | 201 |
| 2 | Send the same key with a different amount | POST as CUST-A, Idempotency-Key K1, amount 200.00 | 409; balance shows only the first transfer: 300,000.00 − (100.00 + fee) = TBD (Q4) |

### Database validation

#### PAY-142-DB-01 · Successful transfer stores one transfer record and debits the source balance by the total debit
| Field | Value |
|---|---|
| Group | Database validation |
| Priority | High |
| Requirement | PAY-142 AC6, AC8 |
| Technique | Flow |
| Preconditions | DB read access in the test environment; ACC-A-CUR balance 300,000.00; CUST-A's transfers today total 0.00 |
| Regression | Yes |
| Questions | Q4, Q14, A2, A3 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Complete a transfer and note the reference | ACC-A-CUR, BEN-A-01, 100.00 | Confirmation with a reference |
| 2 | Query the transfer table TBD (Q14) by the reference | reference from step 1 | Exactly one row: source ACC-A-CUR, beneficiary BEN-A-01, amount 100.00, fee TBD (Q4), status COMPLETED or PENDING |
| 3 | Query ACC-A-CUR's balance TBD (Q14) | — | Available balance is 300,000.00 − (100.00 + fee) = TBD (Q4) |

#### PAY-142-DB-02 · Rejected transfers store no transfer and leave the balance unchanged
| Field | Value |
|---|---|
| Group | Database validation |
| Priority | High |
| Requirement | PAY-142 AC3, AC4, AC5, AC7 |
| Technique | EP |
| Preconditions | DB read access; the setup of each referenced Negative case |
| Regression | Yes |
| Questions | Q1, Q14 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run each rejected transfer and then query the transfer and balance tables TBD (Q14) | Values: amount 50,000.01 (NEG-04); daily total over 100,000.00 (NEG-05); 1,000.01 from ACC-A-LOW (NEG-06); wrong OTP (NEG-07); expired OTP (NEG-08) | No new transfer row (or, per Q14, only a rejected-attempt row); source balance equals its value before the attempt; CUST-A's daily total unchanged |

### Performance

#### PAY-142-PERF-01 · Transfer request responds within the target time
| Field | Value |
|---|---|
| Group | Performance |
| Priority | Medium |
| Requirement | Spec: POST /api/v1/transfers |
| Technique | EP |
| Preconditions | Load-test accounts and tokens per Test data; target and load from Q13 |
| Regression | No |
| Questions | Q13 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send valid transfers at the expected load for the agreed duration | Load and duration TBD (Q13) | p95 response time within TBD (Q13); error rate TBD (Q13); every 201 has a matching balance debit |

#### PAY-142-PERF-02 · Concurrent transfers can't take the day's total above 100,000.00
| Field | Value |
|---|---|
| Group | Performance |
| Priority | High |
| Requirement | PAY-142 AC4 |
| Technique | Error guessing |
| Preconditions | CUST-A has a valid token; ACC-A-CUR balance 300,000.00; CUST-A has sent 60,000.00 today |
| Regression | Yes |
| Questions | Q2, Q6, A4 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send two transfers at the same moment, each with its own Idempotency-Key | 2 × POST as CUST-A, amount 30,000.00 each | Exactly one 201 and one 422 |
| 2 | Check CUST-A's daily total | — | 90,000.00, never above 100,000.00 |

#### PAY-142-PERF-03 · Concurrent transfers can't overdraw the source account
| Field | Value |
|---|---|
| Group | Performance |
| Priority | High |
| Requirement | PAY-142 AC5 |
| Technique | Error guessing |
| Preconditions | CUST-A has a valid token; ACC-A-LOW balance 1,000.00; CUST-A's transfers today total 0.00 |
| Regression | Yes |
| Questions | Q3, Q4, A4 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send two transfers from ACC-A-LOW at the same moment, each with its own Idempotency-Key | 2 × POST as CUST-A, sourceAccountId ACC-A-LOW, amount 600.00 each | Exactly one 201 and one 422 |
| 2 | Check ACC-A-LOW's balance | — | 1,000.00 − (600.00 + fee) = TBD (Q4); never below 0.00 |

### Basic security

#### PAY-142-SEC-01 · Requests without a valid token are rejected with 401
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | Spec: bearerAuth, 401 |
| Technique | EP |
| Preconditions | ACC-A-CUR balance 300,000.00 |
| Regression | Yes |
| Questions | A5 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a valid transfer body with each token | Values: no Authorization header; malformed token TOKEN-BAD; expired token TOKEN-A-EXP | 401 for each; ACC-A-CUR balance stays 300,000.00; no transfer created |

#### PAY-142-SEC-02 · Customer can't transfer from another customer's account
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC1; Spec: 403 |
| Technique | EP |
| Preconditions | CUST-A has a valid token; ACC-B-CUR belongs to CUST-B with balance 50,000.00 |
| Regression | Yes |
| Questions | None |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a transfer from CUST-B's account using CUST-A's token | POST as CUST-A, sourceAccountId ACC-B-CUR, beneficiaryId BEN-A-01, amount 100.00 | 403; response holds no data about ACC-B-CUR; ACC-B-CUR balance stays 50,000.00; no transfer created |

#### PAY-142-SEC-03 · Customer can't transfer to another customer's saved beneficiary
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC1 |
| Technique | EP |
| Preconditions | CUST-A has a valid token; BEN-B-01 is saved by CUST-B only; ACC-A-CUR balance 300,000.00 |
| Regression | No |
| Questions | Q11 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a transfer to CUST-B's beneficiary using CUST-A's token | POST as CUST-A, sourceAccountId ACC-A-CUR, beneficiaryId BEN-B-01, amount 100.00 | TBD (Q11); response holds no data about BEN-B-01; ACC-A-CUR balance stays 300,000.00; no transfer created |

#### PAY-142-SEC-04 · Extra fields in the request can't change the fee, status or balance
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC6; Spec: requestBody schema |
| Technique | Error guessing |
| Preconditions | CUST-A has a valid token; ACC-A-CUR balance 300,000.00 |
| Regression | No |
| Questions | Q4 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a valid transfer with extra fields | POST as CUST-A, amount 100.00, plus "fee": 0, "status": "COMPLETED", "availableBalance": 999999 | Either 400, or 201 where the fee charged equals the test-environment fee TBD (Q4) and availableBalance = 300,000.00 − (100.00 + fee) |

#### PAY-142-SEC-05 · An OTP already used for a completed transfer can't be reused
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC7; Spec: 422 |
| Technique | State transition |
| Preconditions | CUST-A has a valid token; one transfer of 100.00 just completed with OTP X |
| Regression | Yes |
| Questions | Q17, A5 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send a new transfer with the used OTP and a new Idempotency-Key | POST as CUST-A, amount 100.00, otp = X | 422; ACC-A-CUR balance shows only the first transfer; no second transfer created |

#### PAY-142-SEC-06 · Repeated wrong OTPs are blocked once the attempt limit is reached
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC7 |
| Technique | Error guessing |
| Preconditions | CUST-A logged in; a 100.00 transfer is on the OTP screen |
| Regression | No |
| Questions | Q12 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Enter wrong 6-digit codes up to the attempt limit | Number of attempts TBD (Q12) | Each refused with the wrong-OTP message TBD (Q7) |
| 2 | Enter the correct OTP after the limit | OTP from SMS | TBD (Q12); no transfer created |

#### PAY-142-SEC-07 · OTP and full IBAN aren't exposed in screens or responses
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | Medium |
| Requirement | PAY-142 AC6, AC7; Spec: responses |
| Technique | Error guessing |
| Preconditions | CUST-A logged in; app traffic visible through a proxy |
| Regression | No |
| Questions | Q7 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open the summary for a 100.00 transfer to BEN-A-01 | ACC-A-CUR, BEN-A-01, 100.00 | IBAN shown masked as TBD (Q7), never in full |
| 2 | Complete the transfer and inspect the 201 response | — | Response has no otp, no full IBAN and no stack trace |
| 3 | Trigger a 422 (wrong OTP) and inspect the response | Wrong OTP | Response has no otp, no full IBAN and no stack trace |

## 6. Test data

All values are synthetic. The IBANs are all-zero and marked FAKE; replace them with the test environment's documented test range if it has one.

| Key | What it is | Required state | Used by |
|---|---|---|---|
| CUST-A | Test Customer A, retail customer | Can log in; OTP SMS goes to a test phone or SMS stub (Q17) | All UI cases |
| CUST-B | Test Customer B, retail customer | Can log in | SEC-02, SEC-03 |
| ACC-A-CUR | CUST-A current account, EGP | Active; available balance 300,000.00 at start of each case; reset after cases that debit it | Most cases |
| ACC-A-SAV | CUST-A savings account, EGP | Active; balance 10,000.00 | HP-02, HP-03 |
| ACC-A-LOW | CUST-A current account, EGP | Active; balance 1,000.00 | HP-03, NEG-06, EDGE-05, PERF-03, DB-02 |
| ACC-A-INACT | CUST-A current account, EGP | Any non-active status the test environment has (for example dormant or closed); balance 5,000.00 | HP-03, NEG-09 |
| ACC-A-OTH | CUST-A account of a type other than current or savings | Only if the test environment has such a type; active | HP-03 |
| ACC-B-CUR | CUST-B current account, EGP | Active; balance 50,000.00 | HP-03, SEC-02 |
| BEN-A-01 | Saved beneficiary of CUST-A, name "Test Beneficiary A1", IBAN EG000000000000000000000000000 (FAKE) | Saved and usable | Most cases |
| BEN-B-01 | Saved beneficiary of CUST-B only, name "Test Beneficiary B1", IBAN EG000000000000000000000000000 (FAKE) | Saved by CUST-B, not by CUST-A | SEC-03 |
| DAILY-A | CUST-A's transfers today | 0.00 at start; 60,000.00 for PERF-02; 100,000.00 for NEG-05 and EDGE-04 (set up with 50,000.00 transfers); reset method TBD (Q14) | EDGE-03, EDGE-04, NEG-05, PERF-02 |
| TOKEN-A | Valid bearer token for CUST-A | Not expired | API steps |
| TOKEN-A-EXP | Expired bearer token for CUST-A | Expired | SEC-01 |
| TOKEN-BAD | Malformed token, for example the string `not-a-token` | — | SEC-01 |
| FEE | Test-environment fee | TBD (Q4) | Every expected balance |

### Amount values

| Value | Expected | Case |
|---|---|---|
| (empty) | Rejected | NEG-01 |
| 0.00, -0.01 | Rejected | NEG-02 |
| 10.555, 0.001 | Rejected | NEG-03 |
| 0.01, 99.99 | Accepted | EDGE-02 |
| 50,000.00 | Accepted (Q2) | EDGE-01 |
| 50,000.01 | Rejected (Q1) | NEG-04 |
| 1,000.00 on ACC-A-LOW | TBD (Q3) | EDGE-05 |
| 1,000.01 on ACC-A-LOW | Rejected | NEG-06 |

### Script S1: API payloads (Python, standard library only)

Prints one JSON line per request for BE-04, BE-05, NEG-02, NEG-03, NEG-04 and SEC-04. Replace the account and beneficiary IDs and the OTP with the test environment's values (Q17).

```python
# Generates API test payloads for PAY-142. Standard library only.
import json, uuid

BASE = {
    "sourceAccountId": "ACC-A-CUR",   # replace with the real test ID
    "beneficiaryId": "BEN-A-01",      # replace with the real test ID
    "amount": 100.00,
    "currency": "EGP",
    "otp": "000000",                  # replace with the current OTP (Q17)
}

def case(case_id, label, body_changes=None, drop=None, headers=None):
    body = dict(BASE)
    body.update(body_changes or {})
    for field in drop or []:
        body.pop(field, None)
    hdrs = {"Idempotency-Key": str(uuid.uuid4())}
    hdrs.update(headers or {})
    hdrs = {k: v for k, v in hdrs.items() if v is not None}
    return {"case": case_id, "label": label, "headers": hdrs, "body": body}

cases = [
    case("BE-04", "no sourceAccountId", drop=["sourceAccountId"]),
    case("BE-04", "no beneficiaryId", drop=["beneficiaryId"]),
    case("BE-04", "no currency", drop=["currency"]),
    case("BE-04", "currency USD", {"currency": "USD"}),
    case("BE-04", "no otp", drop=["otp"]),
    case("BE-04", "otp 5 digits", {"otp": "12345"}),
    case("BE-04", "otp with letter", {"otp": "12a456"}),
    case("BE-04", "no Idempotency-Key", headers={"Idempotency-Key": None}),
    case("BE-04", "Idempotency-Key not a UUID", headers={"Idempotency-Key": "abc"}),
    case("BE-05", "note 140 chars", {"amount": 10.00, "note": "a" * 140}),
    case("BE-05", "note 141 chars", {"amount": 10.00, "note": "a" * 141}),
    case("NEG-01", "no amount", drop=["amount"]),
    case("NEG-02", "amount 0", {"amount": 0}),
    case("NEG-02", "amount -0.01", {"amount": -0.01}),
    case("NEG-03", "amount 10.555", {"amount": 10.555}),
    case("NEG-03", "amount 0.001", {"amount": 0.001}),
    case("NEG-04", "amount 50000.01", {"amount": 50000.01}),
    case("SEC-04", "extra fields", {"fee": 0, "status": "COMPLETED", "availableBalance": 999999}),
]

for c in cases:
    print(json.dumps(c))
```

## 7. Regression picks

| Case ID | Why it belongs in regression |
|---|---|
| PAY-142-HP-01 | The main money flow end to end, including summary, OTP and balance update |
| PAY-142-HP-02 | Second allowed source account type |
| PAY-142-HP-03 | Wrong accounts in the source list would let customers move money from ineligible accounts |
| PAY-142-NEG-02 | Lower bound of the amount rule |
| PAY-142-NEG-04 | Single-transfer limit, a money rule |
| PAY-142-NEG-05 | Daily limit, a money rule |
| PAY-142-NEG-06 | Overdraft protection |
| PAY-142-NEG-07 | Wrong OTP must never move money |
| PAY-142-NEG-08 | Expired OTP must never move money |
| PAY-142-EDGE-01 | Exact single-limit boundary is accepted |
| PAY-142-EDGE-03 | Exact daily-limit boundary is accepted |
| PAY-142-EDGE-06 | OTP expiry boundary |
| PAY-142-EDGE-07 | Double tap must not debit twice |
| PAY-142-BE-06 | Retries must not create duplicate transfers |
| PAY-142-DB-01 | Stored transfer and balance match what the customer saw |
| PAY-142-DB-02 | Rejections leave no side effects |
| PAY-142-PERF-02 | Race on the daily limit |
| PAY-142-PERF-03 | Race on the balance |
| PAY-142-SEC-01 | Authentication on a money endpoint |
| PAY-142-SEC-02 | Object-level authorization on source accounts |
| PAY-142-SEC-05 | OTP replay |

## Next step

Answer the blocking questions Q1–Q7 (a word each is enough; the suggested answers are ready to accept), and I'll replace the matching `TBD (Q#)` values. Then say **post to Notion** for a review page, then **post to Jira** to add them as tests.
