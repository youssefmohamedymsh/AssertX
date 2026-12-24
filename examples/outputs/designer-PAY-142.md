# PAY-142 test design

## 1. Summary

| Item | Value |
|---|---|
| Story | PAY-142: Send money to a saved beneficiary (mobile app) |
| Sources used | Story and acceptance criteria AC1–AC8 with refinement notes (`story-transfer-limits.md`, pasted file); Transfers API spec v1.0.0, `POST /api/v1/transfers` (`api-create-transfer.yaml`, pasted file). No Jira, Figma, database schema or test plan was available. |
| Mode | Design. You asked for a draft now, so I did not stop on the blocking questions. Every expected result that depends on them is marked `TBD (Q#)`. |
| Cases per group | Happy path 5 · Negative 16 · Edge case 12 · Backend validation 5 · Database validation 3 · Performance 5 · Basic security 10 · **Total 56** |
| Open questions | 16 (Q1, Q3, Q5, Q6 and Q7 are blocking: each changes the expected result of several cases) |
| Assumptions | 6 |

## 2. Open questions and assumptions

### Open questions
Reply with the number and a word, for example "Q1 yes". Each question has a suggested answer.

| # | Question | Why it matters | Suggested answer | Blocking |
|---|---|---|---|---|
| Q1 | Does the fee count toward the single-transfer limit (AC3), the daily limit (AC4) and the balance check (AC5)? | AC5 checks only the "amount", but AC6 shows a "total debit" that includes the fee. This changes the boundaries in NEG-03/04/05, EDGE-02/03/04 and PERF-02/03. | The fee counts toward the balance check (total debit ≤ available balance) but not toward either limit. | Yes |
| Q2 | Which fee applies in the test environment, and where does the app get it (the API spec has no fee or quote endpoint)? | Needed for the summary (HP-03) and for every expected balance after a transfer. | The pricing team gives one fixed test fee; please share the fee or quote endpoint. | No |
| Q3 | A single transfer above 50,000: is it 400 (the schema has `maximum: 50000`) or 422 (the spec lists "limit" under 422)? | The spec contradicts itself. Affects NEG-03 and BE-04. | 422, the same as the daily limit. | Yes |
| Q4 | An amount with more than 2 decimals (for example 10.555): which response? The schema has no precision rule (`multipleOf`). | Affects NEG-02. | 400, and add `multipleOf: 0.01` to the spec. | No |
| Q5 | What do error responses contain (an error code and message per reason: single limit, daily limit, balance, OTP wrong, OTP expired)? What does the app show for each? Please share the error schema and the Figma frames. | Without these, the error expected results in about 15 cases can only say "rejected". | There is a body with a `code` and a `message` per reason; Figma has one error state per reason. | Yes |
| Q6 | Daily limit (AC4): is it per customer across all source accounts, or per source account? Which time zone defines the calendar day? Which statuses count (COMPLETED, PENDING)? | Affects NEG-04, EDGE-03, EDGE-05, EDGE-12 and PERF-03. | Per customer, Africa/Cairo time, both COMPLETED and PENDING count. | Yes |
| Q7 | OTP (AC7): is an OTP entered at exactly 3:00 still valid? Can an OTP be used only once? Is it tied to the source, beneficiary and amount? How many wrong attempts are allowed, and what happens after that? Can it be resent, and does a resend cancel the old OTP? | Affects NEG-06/07, EDGE-06 and SEC-04/05/10. | Expired at 3:00:00; single use; tied to the transfer details; there is an attempt limit (please give the number); a resend cancels the old OTP. | Yes |
| Q8 | How is the OTP requested (which endpoint or app step)? The spec only has the call that consumes `otp`. | Needed for step 1 of every API case. | A separate OTP-request endpoint exists; please share its spec. The test environment has an SMS stub where testers can read the OTP. | No |
| Q9 | Which response applies to: (a) the customer's own inactive account, (b) an own account that is not current or savings, (c) a beneficiary ID that does not exist, (d) another customer's beneficiary? The spec's 403 mentions only "account". Which account statuses exist in the test environment? | Affects NEG-14, NEG-15 and SEC-03. | (a), (b) 422; (c) 422; (d) 403. | No |
| Q10 | When the same `Idempotency-Key` is sent again with the same body, does the API return the original 201 response? | The spec defines only the "different body" case (409). Affects EDGE-08, BE-02, DB-03 and PERF-04. | Yes, the same 201 body with the same `transferId`, and no second debit. | No |
| Q11 | When is `status` PENDING rather than COMPLETED? Does a PENDING transfer reduce the available balance and count toward the daily limit? | Affects HP-02, HP-01 and the expected balance in several cases. | COMPLETED for internal beneficiaries, PENDING for other banks; both reduce the balance at once. | No |
| Q12 | What is the response-time target (for example p95) for `POST /api/v1/transfers`, and what is the expected load? | PERF-01 and PERF-05 cannot pass or fail without them. | Please give the SLA and the peak transfers per minute. | No |
| Q13 | Can you share the database schema (transfers, balances, daily totals, audit) and give testers read access in the test environment? | DB cases have table names marked TBD. A reset script needs it. | Yes, read access to the transfer and account tables. | No |
| Q14 | What does the app show when: the customer has no eligible source account, has no saved beneficiary, the response is PENDING, or no response arrives (timeout)? Does the app retry by itself? | Affects EDGE-11, BE-02 and BE-04. | An empty-state message with Continue disabled; a "processing" screen for PENDING; a manual retry that reuses the same key. | No |
| Q15 | How is the IBAN masked on the summary, and how is "total debit" computed? | Affects HP-03 and SEC-08. | Last 4 characters shown; total debit = amount + fee. | No |
| Q16 | Is the API's optional `note` field (max 140) shown or entered in the app? The story does not mention it. | Decides whether note cases stay API-only. | API only for this story. | No |

### Assumptions
| # | Assumption | Basis |
|---|---|---|
| A1 | A request that breaks the API schema (a missing required field or header, wrong type, value outside `enum`, `pattern`, `minimum` or `maxLength`) returns 400. | Spec: 400 "Validation error" is the only validation response. |
| A2 | The limit values themselves are allowed: a single transfer of exactly 50,000.00 and a daily total of exactly 100,000.00 are accepted. | AC3 and AC4 say "cannot exceed"; the schema `maximum: 50000` is inclusive. |
| A3 | Rejected attempts (400, 403, 409, 422) are not "transfers" and do not count toward the daily total. | AC4 counts "transfers"; to be confirmed with Q6. |
| A4 | Only EGP transfers are in scope. | Spec `currency` enum is `[EGP]`; AC3 and AC4 are in EGP. |
| A5 | The test environment lets testers read the SMS OTP (stub) and set or wait for the clock (OTP expiry, midnight). | Needed to run AC4 and AC7 cases; confirm with Q8. |
| A6 | After a successful transfer, the available balance decreases by the total debit shown on the summary. | AC6 (total debit) and AC8 (balance updates). |

## 3. Coverage map

API-level rule checks are in the Negative and Edge groups. The Backend validation group covers what the app sends and shows, plus the response contract.

| AC | Test conditions | Technique | Case IDs |
|---|---|---|---|
| AC1 | Only own active current or savings accounts listed; saved beneficiaries only; both account types can send; the server refuses ineligible or foreign accounts and beneficiaries; empty lists | EP, Flow | HP-01, HP-02, HP-04, HP-05, NEG-14, NEG-15, EDGE-11, SEC-02, SEC-03 |
| AC2 | Amount > 0; at most 2 decimals; amount type | BVA, EP | NEG-01, NEG-02, NEG-10, EDGE-01, EDGE-07 |
| AC3 | Single transfer ≤ 50,000 | BVA | NEG-03, EDGE-02 |
| AC4 | Daily total ≤ 100,000; reset at the calendar-day boundary; rejected attempts; across accounts; concurrency | BVA, Decision table, Error guessing | NEG-04, EDGE-03, EDGE-05, EDGE-09, EDGE-12, PERF-03 |
| AC5 | Amount ≤ available balance; full balance; concurrency | BVA, Error guessing | NEG-05, EDGE-04, PERF-02 |
| AC6 | Summary fields: source, beneficiary name, masked IBAN, amount, fee, total debit | Flow | HP-03, SEC-08 |
| AC7 | OTP correct, wrong, malformed, expired at 3 minutes, replayed, brute-forced, tampered | BVA, State transition, Error guessing | HP-01, NEG-06, NEG-07, NEG-08, EDGE-06, SEC-04, SEC-05, SEC-10 |
| AC8 | Confirmation screen with reference; balance updates; values match the response; persisted record | Flow | HP-01, HP-02, BE-03, DB-01 |
| Spec: request schema | Required fields, currency enum, Idempotency-Key header, note length | EP, BVA | NEG-09, NEG-11, NEG-12, NEG-16, EDGE-10, BE-01 |
| Spec: idempotency | Same key + same body; same key + different body; retry; race | State transition, Error guessing | EDGE-08, NEG-13, BE-02, DB-03, PERF-04 |
| Spec: 201 response | Response fields and types | EP | BE-05 |
| Spec: security | Bearer auth, 403 on foreign account, extra fields, injection, data exposure, transport | Error guessing | SEC-01, SEC-02, SEC-06, SEC-07, SEC-08, SEC-09 |
| Rejections leave no trace | No record, no balance or daily-total change after any rejection | Error guessing | BE-04, DB-02 |
| Non-functional | Response time, load | — | PERF-01, PERF-05 |

## 4. Test cases

Shorthand used in the steps (full definitions in section 5):
- **REQ-BASE**: `POST /api/v1/transfers` with `Authorization: Bearer TOKEN-A`, a new `Idempotency-Key` UUID, and body `{"sourceAccountId":"ACC-A-CUR","beneficiaryId":"BEN-A-01","amount":100.00,"currency":"EGP","otp":"<valid OTP>"}`. A case lists only what it changes.
- **Get OTP**: request an OTP for the transfer (method `TBD (Q8)`) and read it from the SMS stub.
- **Nothing changed**: no transfer created, ACC balance and customer daily total unchanged (checked as in DB-02).

### 4.1 Happy path

#### PAY-142-HP-01 · Customer completes a transfer from a current account in the app
| Field | Value |
|---|---|
| Group | Happy path |
| Priority | High |
| Requirement | PAY-142 AC1, AC6, AC7, AC8 |
| Technique | Flow |
| Preconditions | USER-A logged in to the mobile app; ACC-A-CUR active, balance 200,000.00; DAY-0 (no transfers today); BEN-A-01 saved |
| Regression | Yes |
| Questions | Q2, Q11, A6 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Transfers | — | Transfer screen opens |
| 2 | Select the source account | ACC-A-CUR | ACC-A-CUR shown as the source |
| 3 | Select the beneficiary | BEN-A-01 | BEN-A-01 shown as the beneficiary |
| 4 | Enter the amount and continue | 1,000.00 | Summary screen opens (contents checked in HP-03) |
| 5 | Confirm the summary | — | OTP entry screen opens; an SMS OTP arrives in the stub for USER-A |
| 6 | Enter the OTP within 3 minutes and submit | OTP from the stub | Confirmation screen shows a reference number |
| 7 | Open the ACC-A-CUR account details | — | Available balance = 200,000.00 − total debit shown in step 4 |

#### PAY-142-HP-02 · Transfer from an active savings account is accepted
| Field | Value |
|---|---|
| Group | Happy path |
| Priority | High |
| Requirement | PAY-142 AC1, AC8; Spec: POST /api/v1/transfers 201 |
| Technique | EP |
| Preconditions | USER-A authenticated (TOKEN-A); ACC-A-SAV active savings, balance 30,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q2, Q11, A6 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received in the stub |
| 2 | Send REQ-BASE | `sourceAccountId`: ACC-A-SAV, `amount`: 500.00 | 201; body has non-empty `transferId` and `reference`, `status` is COMPLETED or PENDING (which one: TBD (Q11)) |
| 3 | Check `availableBalance` in the response | — | 30,000.00 − (500.00 + fee); fee TBD (Q2) |

#### PAY-142-HP-03 · Summary shows source, beneficiary, masked IBAN, amount, fee and total debit before confirmation
| Field | Value |
|---|---|
| Group | Happy path |
| Priority | High |
| Requirement | PAY-142 AC6 |
| Technique | Flow |
| Preconditions | USER-A logged in to the app; ACC-A-CUR active; BEN-A-01 saved |
| Regression | Yes |
| Questions | Q2, Q15 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Transfers, select source and beneficiary | ACC-A-CUR, BEN-A-01 | Both selected |
| 2 | Enter the amount and continue | 1,000.00 | Summary screen opens and nothing is sent to `POST /api/v1/transfers` yet |
| 3 | Read the summary | — | Shows: source account ACC-A-CUR; beneficiary name "Test Beneficiary A1"; IBAN masked (format TBD (Q15)), full IBAN not visible; amount 1,000.00 EGP; fee TBD (Q2); total debit TBD (Q15) |

#### PAY-142-HP-04 · Source account list shows only the customer's own active current and savings accounts
| Field | Value |
|---|---|
| Group | Happy path |
| Priority | High |
| Requirement | PAY-142 AC1 |
| Technique | EP |
| Preconditions | USER-A logged in to the app; USER-A owns ACC-A-CUR, ACC-A-SAV, ACC-A-LOW (active), ACC-A-INACT (not active), ACC-A-OTHER (another account type); USER-B owns ACC-B-CUR |
| Regression | Yes |
| Questions | Q9 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Transfers | — | Transfer screen opens |
| 2 | Open the source account picker | — | Lists exactly ACC-A-CUR, ACC-A-SAV and ACC-A-LOW; ACC-A-INACT, ACC-A-OTHER and ACC-B-CUR are not listed |

#### PAY-142-HP-05 · Beneficiary picker lists only the customer's saved beneficiaries
| Field | Value |
|---|---|
| Group | Happy path |
| Priority | Medium |
| Requirement | PAY-142 AC1 |
| Technique | EP |
| Preconditions | USER-A logged in to the app; USER-A has saved BEN-A-01 and BEN-A-02; USER-B has saved BEN-B-01 |
| Regression | No |
| Questions | None |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Transfers and the beneficiary picker | — | Lists exactly BEN-A-01 and BEN-A-02; BEN-B-01 is not listed |

### 4.2 Negative scenario

#### PAY-142-NEG-01 · Transfer is rejected when the amount is zero or negative
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC2; Spec: amount minimum 0.01 |
| Technique | BVA, EP |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q5, A1 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE with each amount | Values: 0.00, -0.01, -100.00 | 400 for each; error body TBD (Q5) |
| 3 | Check state | — | Nothing changed |

#### PAY-142-NEG-02 · Transfer is rejected when the amount has more than 2 decimal places
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC2 |
| Technique | BVA (precision) |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q4, Q5 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE with each amount | Values: 10.555, 0.001, 100.009 | Rejected; status code TBD (Q4), error body TBD (Q5) |
| 3 | Check state | — | Nothing changed |

#### PAY-142-NEG-03 · Transfer is rejected when a single amount is 50,000.01 or more
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC3; Spec: amount maximum 50000 |
| Technique | BVA |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q1, Q3, Q5 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE with each amount | Values: 50,000.01, 75,000.00 | Rejected; 400 or 422 TBD (Q3); error identifies the single-transfer limit TBD (Q5) |
| 3 | Check state | — | Nothing changed |

#### PAY-142-NEG-04 · Transfer is rejected when it would take the day's total above 100,000.00
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC4 |
| Technique | BVA |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-60K (50,000.00 + 10,000.00 already transferred today from ACC-A-CUR) |
| Regression | Yes |
| Questions | Q1, Q5, Q6 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE | `amount`: 40,000.01 | 422; error identifies the daily limit TBD (Q5) |
| 3 | Check state | — | Nothing changed; daily total still 60,000.00 |

#### PAY-142-NEG-05 · Transfer is rejected when the amount exceeds the available balance
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC5 |
| Technique | BVA |
| Preconditions | USER-A authenticated; ACC-A-LOW active, balance 1,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q1, Q5 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE | `sourceAccountId`: ACC-A-LOW, `amount`: 1,000.01 | 422; error identifies insufficient balance TBD (Q5) |
| 3 | Check state | — | Nothing changed; ACC-A-LOW balance 1,000.00 |

#### PAY-142-NEG-06 · Transfer is rejected when the OTP is wrong
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC7; Spec: 422 OTP wrong |
| Technique | EP |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | Yes |
| Questions | Q5, Q7 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received, for example 482913 |
| 2 | Send REQ-BASE with a different 6-digit OTP | `otp`: the received OTP with its last digit changed (e.g. 482914) | 422; error identifies a wrong OTP TBD (Q5) |
| 3 | Check state | — | Nothing changed |

#### PAY-142-NEG-07 · Transfer is rejected when the OTP is used 3 minutes 1 second after it was sent
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC7; Spec: 422 OTP expired |
| Technique | BVA (time, step 1 second) |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0; clock can be read to the second |
| Regression | Yes |
| Questions | Q5, Q7, A5 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and note the send time T | — | OTP received at T |
| 2 | Send REQ-BASE at T + 3 min 01 s | `otp`: the received OTP | 422; error identifies an expired OTP TBD (Q5) |
| 3 | Check state | — | Nothing changed |

#### PAY-142-NEG-08 · Transfer is rejected when the OTP is not exactly 6 digits
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Medium |
| Requirement | PAY-142 AC7; Spec: otp pattern `^[0-9]{6}$` |
| Technique | EP, BVA (length) |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | A1 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send REQ-BASE with each OTP | Values: "12345", "1234567", "12a456", "", " 123456" | 400 for each |
| 2 | Check state | — | Nothing changed |

#### PAY-142-NEG-09 · Transfer is rejected when a required body field is missing
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Medium |
| Requirement | Spec: required [sourceAccountId, beneficiaryId, amount, currency, otp] |
| Technique | EP |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | A1 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send REQ-BASE without one field at a time | Values: no `sourceAccountId`, no `beneficiaryId`, no `amount`, no `currency`, no `otp`, empty body `{}` | 400 for each |
| 2 | Check state | — | Nothing changed |

#### PAY-142-NEG-10 · Transfer is rejected when the amount is not a number
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Medium |
| Requirement | PAY-142 AC2; Spec: amount type number |
| Technique | EP |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | A1 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send REQ-BASE with each amount | Values: "100.00" (string), null, true, "abc" | 400 for each |
| 2 | Check state | — | Nothing changed |

#### PAY-142-NEG-11 · Transfer is rejected when the currency is not EGP
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Medium |
| Requirement | Spec: currency enum [EGP] |
| Technique | EP |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | A1, A4 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send REQ-BASE with each currency | Values: "USD", "egp", "" | 400 for each |
| 2 | Check state | — | Nothing changed |

#### PAY-142-NEG-12 · Transfer is rejected when the Idempotency-Key header is missing or not a UUID
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Medium |
| Requirement | Spec: Idempotency-Key header required, format uuid |
| Technique | EP |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | A1 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send REQ-BASE with each header value | Values: header absent, "", "12345", "not-a-uuid" | 400 for each |
| 2 | Check state | — | Nothing changed |

#### PAY-142-NEG-13 · Reusing an Idempotency-Key with a different body is rejected with 409
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | Spec: 409 Duplicate Idempotency-Key with a different body |
| Technique | State transition |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q7 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and send REQ-BASE | `Idempotency-Key`: KEY-1, `amount`: 100.00 | 201 |
| 2 | Get a new OTP and send REQ-BASE with the same key and another amount | `Idempotency-Key`: KEY-1, `amount`: 200.00 | 409 |
| 3 | Check state | — | Only the transfer from step 1 exists; ACC-A-CUR debited once (100.00 + fee) |

#### PAY-142-NEG-14 · Transfer is rejected when the source is the customer's inactive account or an account that is not current or savings
| Field | Value |
|---|---|
| Group | Negative |
| Priority | High |
| Requirement | PAY-142 AC1 (server enforcement) |
| Technique | EP |
| Preconditions | USER-A authenticated; ACC-A-INACT (not active) and ACC-A-OTHER (another type) owned by USER-A; DAY-0 |
| Regression | Yes |
| Questions | Q5, Q9 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE with each source | Values: ACC-A-INACT, ACC-A-OTHER | Rejected; status code TBD (Q9), error body TBD (Q5) |
| 3 | Check state | — | Nothing changed on either account |

#### PAY-142-NEG-15 · Transfer is rejected when the beneficiary ID does not exist
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Medium |
| Requirement | PAY-142 AC1 |
| Technique | EP |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | Q5, Q9 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE | `beneficiaryId`: BEN-UNKNOWN | Rejected; status code TBD (Q9), error body TBD (Q5) |
| 3 | Check state | — | Nothing changed |

#### PAY-142-NEG-16 · Transfer is rejected when the note is longer than 140 characters
| Field | Value |
|---|---|
| Group | Negative |
| Priority | Low |
| Requirement | Spec: note maxLength 140 |
| Technique | BVA (length) |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | Q16, A1 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE with a note | `note`: NOTE-141 | 400 |
| 3 | Check state | — | Nothing changed |

### 4.3 Edge case

#### PAY-142-EDGE-01 · Transfer of the smallest amount 0.01 is accepted
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC2; Spec: amount minimum 0.01 |
| Technique | BVA |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q2 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE | `amount`: 0.01 | 201; `availableBalance` = 200,000.00 − (0.01 + fee), fee TBD (Q2) |

#### PAY-142-EDGE-02 · Single transfer of exactly 50,000.00 is accepted
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC3; Spec: amount maximum 50000 |
| Technique | BVA |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q1, A2 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE | `amount`: 50,000.00 | 201 (if the fee counts toward the single limit, TBD (Q1)) |

#### PAY-142-EDGE-03 · Transfer that brings the day's total to exactly 100,000.00 is accepted
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC4 |
| Technique | BVA |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-60K |
| Regression | Yes |
| Questions | Q1, Q6, A2 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE | `amount`: 40,000.00 | 201 (if the fee counts toward the daily limit, TBD (Q1)) |
| 3 | Get a new OTP and send REQ-BASE | `amount`: 0.01 | 422; daily limit reached |

#### PAY-142-EDGE-04 · Transfer of the full available balance
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC5, AC6 |
| Technique | BVA |
| Preconditions | USER-A authenticated; ACC-A-LOW active, balance 1,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q1, Q2 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE | `sourceAccountId`: ACC-A-LOW, `amount`: 1,000.00 | TBD (Q1): 201 if only the amount is checked (AC5 as written); 422 if amount + fee must be covered |
| 3 | Get a new OTP and send REQ-BASE (only if Q1 says amount + fee must be covered) | `amount`: 1,000.00 − fee | 201; `availableBalance` 0.00 |

#### PAY-142-EDGE-05 · Daily total resets at the start of the next calendar day
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC4 |
| Technique | BVA (time, step 1 second) |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-100K on day D; test clock set to day D 23:59:50 in the time zone from Q6 |
| Regression | Yes |
| Questions | Q6, A5 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and send REQ-BASE at D 23:59:59 | `amount`: 0.01 | 422; daily limit reached |
| 2 | Get a new OTP and send REQ-BASE at D+1 00:00:00 | `amount`: 0.01 | 201 |

#### PAY-142-EDGE-06 · OTP used 2 minutes 59 seconds after it was sent is accepted
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC7 |
| Technique | BVA (time, step 1 second) |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | Yes |
| Questions | Q7, A5 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and note the send time T | — | OTP received at T |
| 2 | Send REQ-BASE at T + 2 min 59 s | `otp`: the received OTP | 201 |
| 3 | Repeat steps 1–2 sending at exactly T + 3 min 00 s | — | TBD (Q7) |

#### PAY-142-EDGE-07 · Amounts with zero, one or two decimal places are accepted
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | Medium |
| Requirement | PAY-142 AC2 |
| Technique | EP |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-0 |
| Regression | No |
| Questions | None |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get an OTP and send REQ-BASE for each amount, new key each time | Values: 100, 100.5, 100.50 | 201 for each; each debits the entered amount plus fee |

#### PAY-142-EDGE-08 · Repeating a request with the same Idempotency-Key and body creates only one transfer
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | Spec: Idempotency-Key header |
| Technique | Error guessing (double submit) |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q10 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and send REQ-BASE | `Idempotency-Key`: KEY-2, `amount`: 100.00 | 201 with `transferId` X |
| 2 | Send the identical request again | Same key, headers and body | TBD (Q10); no second transfer is created |
| 3 | Check state | — | One transfer for KEY-2; ACC-A-CUR debited once |

#### PAY-142-EDGE-09 · A rejected attempt does not use up the daily limit
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | Medium |
| Requirement | PAY-142 AC4 |
| Technique | Error guessing |
| Preconditions | USER-A authenticated; ACC-A-CUR active, balance 200,000.00; DAY-60K |
| Regression | No |
| Questions | Q6, A3 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and send REQ-BASE | `amount`: 40,000.01 | 422; daily limit |
| 2 | Get a new OTP and send REQ-BASE | `amount`: 40,000.00 | 201 |

#### PAY-142-EDGE-10 · Transfer is accepted with a 140-character note or with no note
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | Low |
| Requirement | Spec: note optional, maxLength 140 |
| Technique | BVA (length) |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | Q16 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get an OTP and send REQ-BASE for each note, new key each time | Values: NOTE-140, "" (empty), `note` omitted | 201 for each |

#### PAY-142-EDGE-11 · Transfer screen when the customer has no eligible source account or no saved beneficiary
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | Medium |
| Requirement | PAY-142 AC1 |
| Technique | EP (empty lists) |
| Preconditions | USER-C logged in to the app (only an inactive account, no saved beneficiaries); USER-D logged in (active current account, no saved beneficiaries) |
| Regression | No |
| Questions | Q14 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Open Transfers as USER-C and open the source account picker | — | No account listed; screen shown TBD (Q14) |
| 2 | Open Transfers as USER-D and open the beneficiary picker | — | No beneficiary listed; screen shown TBD (Q14) |

#### PAY-142-EDGE-12 · Transfer from a second source account that takes the customer's combined daily total above 100,000.00
| Field | Value |
|---|---|
| Group | Edge case |
| Priority | High |
| Requirement | PAY-142 AC4 |
| Technique | Decision table |
| Preconditions | USER-A authenticated; DAY-60K made from ACC-A-CUR; ACC-A-SAV active, balance 30,000.00 → top up to 50,000.00 for this case |
| Regression | No |
| Questions | Q6 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE | `sourceAccountId`: ACC-A-SAV, `amount`: 40,000.01 | TBD (Q6): 422 if the limit is per customer; 201 if per source account |

### 4.4 Backend validation

#### PAY-142-BE-01 · App sends the selected account, beneficiary, amount, currency, OTP and a UUID Idempotency-Key
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | High |
| Requirement | PAY-142 AC1, AC2, AC7; Spec: request schema |
| Technique | Flow |
| Preconditions | USER-A logged in to the app; proxy capturing app traffic; ACC-A-CUR active; BEN-A-01 saved; DAY-0 |
| Regression | No |
| Questions | None |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Complete a transfer in the app | ACC-A-CUR, BEN-A-01, 250.75, OTP from the stub | Confirmation screen shown |
| 2 | Inspect the captured `POST /api/v1/transfers` | — | Headers: `Authorization: Bearer …`, `Idempotency-Key` is a valid UUID. Body: `sourceAccountId` = ACC-A-CUR's ID, `beneficiaryId` = BEN-A-01's ID, `amount` = 250.75 (number), `currency` = "EGP", `otp` = the entered OTP |

#### PAY-142-BE-02 · App retry after a lost response reuses the same Idempotency-Key and creates one transfer
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | High |
| Requirement | Spec: Idempotency-Key header |
| Technique | Error guessing (network drop) |
| Preconditions | USER-A logged in to the app; proxy set to drop the first response from `POST /api/v1/transfers`; ACC-A-CUR balance 200,000.00; DAY-0 |
| Regression | Yes |
| Questions | Q10, Q14 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Complete a transfer in the app | ACC-A-CUR, BEN-A-01, 300.00 | First response dropped; app shows the state from Q14 |
| 2 | Retry from the app (as Q14 defines) | — | The retried request carries the same `Idempotency-Key` as the first |
| 3 | Check state | — | One transfer exists; ACC-A-CUR debited once |

#### PAY-142-BE-03 · Confirmation screen shows the reference and balance exactly as returned by the API
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | High |
| Requirement | PAY-142 AC8 |
| Technique | Flow |
| Preconditions | USER-A logged in to the app; proxy capturing traffic; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | Q11 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Complete a transfer in the app | ACC-A-CUR, BEN-A-01, 1,000.00 | 201 captured |
| 2 | Compare the confirmation screen with the response | — | Reference on screen = `reference`; balance shown = `availableBalance` |

#### PAY-142-BE-04 · App shows the rejection and no confirmation when the API returns a business-rule error
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | High |
| Requirement | PAY-142 AC3, AC4, AC5, AC7; Spec: 422 |
| Technique | EP |
| Preconditions | USER-A logged in to the app; data per reason as in NEG-03, NEG-04, NEG-05, NEG-06, NEG-07 |
| Regression | No |
| Questions | Q3, Q5, Q14 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Trigger each rejection through the app | Values: single limit (50,000.01), daily limit (40,000.01 on DAY-60K), balance (1,000.01 on ACC-A-LOW), wrong OTP, OTP expired | Message per reason TBD (Q5); no confirmation screen; no reference shown |
| 2 | Open the source account details | — | Balance unchanged |

#### PAY-142-BE-05 · Successful response matches the 201 schema
| Field | Value |
|---|---|
| Group | Backend validation |
| Priority | Medium |
| Requirement | Spec: 201 response schema |
| Technique | EP |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | Yes |
| Questions | None |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and send REQ-BASE | — | 201 |
| 2 | Validate the body against the spec schema | — | `transferId` string, `reference` string, `status` one of COMPLETED or PENDING, `availableBalance` number; no schema errors |

### 4.5 Database validation

Table and column names are `TBD (Q13)`.

#### PAY-142-DB-01 · Successful transfer stores one record with the request values and debits the source balance
| Field | Value |
|---|---|
| Group | Database validation |
| Priority | High |
| Requirement | PAY-142 AC8, AC6 |
| Technique | Flow |
| Preconditions | USER-A authenticated; ACC-A-CUR balance 200,000.00; DAY-0; DB read access |
| Regression | Yes |
| Questions | Q2, Q11, Q13, A6 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and send REQ-BASE | `amount`: 1,000.00, `Idempotency-Key`: KEY-3 | 201 with `transferId` X, `reference` R |
| 2 | Query the transfer record for X (table TBD (Q13)) | — | One record: source ACC-A-CUR, beneficiary BEN-A-01, amount 1,000.00, currency EGP, fee TBD (Q2), reference R, status = response `status`, idempotency key KEY-3 |
| 3 | Query ACC-A-CUR's available balance | — | 200,000.00 − total debit; equals the response `availableBalance` |

#### PAY-142-DB-02 · Rejected transfer leaves no record and no balance or daily-total change
| Field | Value |
|---|---|
| Group | Database validation |
| Priority | High |
| Requirement | PAY-142 AC3, AC4, AC5, AC7 |
| Technique | Error guessing |
| Preconditions | USER-A authenticated; DB read access; note ACC-A-CUR balance, ACC-A-LOW balance and the daily total before the run |
| Regression | Yes |
| Questions | Q13, A3 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send each rejected request | Values: 400 (amount 0.00), 422 single limit (50,000.01), 422 daily limit (40,000.01 on DAY-60K), 422 balance (1,000.01 on ACC-A-LOW), 422 wrong OTP | Rejected as in the matching NEG case |
| 2 | Query transfers and balances | — | No completed or pending transfer record for any attempt; balances and daily total equal the noted values |

#### PAY-142-DB-03 · Duplicate requests with the same Idempotency-Key leave exactly one record
| Field | Value |
|---|---|
| Group | Database validation |
| Priority | High |
| Requirement | Spec: Idempotency-Key header |
| Technique | Error guessing |
| Preconditions | Run EDGE-08 (KEY-2); DB read access |
| Regression | No |
| Questions | Q10, Q13 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Query transfer records with idempotency key KEY-2 | KEY-2 | Exactly one record |
| 2 | Query ACC-A-CUR balance history for that transfer | — | One debit only |

### 4.6 Performance

#### PAY-142-PERF-01 · Create-transfer response time is within the target
| Field | Value |
|---|---|
| Group | Performance |
| Priority | Medium |
| Requirement | Spec: POST /api/v1/transfers (target TBD (Q12)) |
| Technique | — |
| Preconditions | Test environment sized as agreed; enough funded test accounts and OTPs for the run |
| Regression | No |
| Questions | Q12 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send valid create-transfer requests at a steady rate | Rate and count TBD (Q12) | p95 response time ≤ TBD (Q12); error rate TBD (Q12) |

#### PAY-142-PERF-02 · Parallel transfers from one account cannot overdraw the balance
| Field | Value |
|---|---|
| Group | Performance |
| Priority | High |
| Requirement | PAY-142 AC5 |
| Technique | Error guessing (concurrency) |
| Preconditions | USER-A authenticated; ACC-A-LOW balance 1,000.00; DAY-0; two valid OTPs if the OTP is single use (Q7) |
| Regression | Yes |
| Questions | Q1, Q7 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send two REQ-BASE requests at the same moment, different keys | `sourceAccountId`: ACC-A-LOW, `amount`: 600.00 each | Exactly one 201 and one 422 (balance) |
| 2 | Check ACC-A-LOW balance | — | 1,000.00 − (600.00 + fee); never negative |

#### PAY-142-PERF-03 · Parallel transfers cannot take the daily total above 100,000.00
| Field | Value |
|---|---|
| Group | Performance |
| Priority | High |
| Requirement | PAY-142 AC4 |
| Technique | Error guessing (concurrency) |
| Preconditions | USER-A authenticated; ACC-A-CUR balance 200,000.00; DAY-60K |
| Regression | Yes |
| Questions | Q1, Q6, Q7 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send two REQ-BASE requests at the same moment, different keys | `amount`: 40,000.00 each | Exactly one 201 and one 422 (daily limit) |
| 2 | Check the daily total | — | 100,000.00 |

#### PAY-142-PERF-04 · Parallel identical requests with the same Idempotency-Key create one transfer
| Field | Value |
|---|---|
| Group | Performance |
| Priority | High |
| Requirement | Spec: Idempotency-Key header |
| Technique | Error guessing (concurrency) |
| Preconditions | USER-A authenticated; ACC-A-CUR balance 200,000.00; DAY-0 |
| Regression | No |
| Questions | Q10 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send 5 identical REQ-BASE requests at the same moment | Same `Idempotency-Key` KEY-4, same body, `amount`: 100.00 | One 201; the other responses TBD (Q10) |
| 2 | Check state | — | One transfer for KEY-4; ACC-A-CUR debited once |

#### PAY-142-PERF-05 · Create-transfer holds up at the expected load
| Field | Value |
|---|---|
| Group | Performance |
| Priority | Medium |
| Requirement | Spec: POST /api/v1/transfers (load TBD (Q12)) |
| Technique | — |
| Preconditions | As PERF-01; many funded test accounts (see the generator in section 5) |
| Regression | No |
| Questions | Q12 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Run the expected load for the agreed duration | Load and duration TBD (Q12) | Error rate and p95 within TBD (Q12) |
| 2 | Reconcile balances after the run | — | Every account's balance change equals the sum of its successful transfers' total debits |

### 4.7 Basic security

#### PAY-142-SEC-01 · Request without a valid bearer token is rejected with 401
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | Spec: bearerAuth, 401 |
| Technique | EP |
| Preconditions | ACC-A-CUR active; DAY-0 |
| Regression | Yes |
| Questions | None |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send REQ-BASE with each Authorization value | Values: header absent, TOKEN-INVALID, TOKEN-EXPIRED, `Bearer ` (empty) | 401 for each |
| 2 | Check state | — | Nothing changed |

#### PAY-142-SEC-02 · Customer cannot send from another customer's account
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC1; Spec: 403 Account does not belong to the customer |
| Technique | Error guessing (object-level authorization) |
| Preconditions | USER-A authenticated (TOKEN-A); ACC-B-CUR belongs to USER-B, balance noted |
| Regression | Yes |
| Questions | None |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP for USER-A and send REQ-BASE | `sourceAccountId`: ACC-B-CUR | 403; body shows no balance, name or other data of ACC-B-CUR |
| 2 | Check ACC-B-CUR | — | Balance unchanged; no transfer created |

#### PAY-142-SEC-03 · Customer cannot send to another customer's saved beneficiary
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC1 |
| Technique | Error guessing (object-level authorization) |
| Preconditions | USER-A authenticated; BEN-B-01 saved by USER-B only |
| Regression | No |
| Questions | Q9 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and send REQ-BASE | `beneficiaryId`: BEN-B-01 | Rejected; status code TBD (Q9); no data about BEN-B-01 in the body |
| 2 | Check state | — | Nothing changed |

#### PAY-142-SEC-04 · OTP already used for a transfer cannot be used again
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC7 |
| Technique | State transition (replay) |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | Q7 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and send REQ-BASE | `Idempotency-Key`: KEY-5, `otp`: OTP-1 | 201 |
| 2 | Within 3 minutes, send REQ-BASE again with a new key and the same OTP | `Idempotency-Key`: KEY-6, `otp`: OTP-1 | TBD (Q7) (expected 422 if the OTP is single use) |

#### PAY-142-SEC-05 · Repeated wrong OTPs are locked or throttled
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC7 (attempt limit TBD (Q7)) |
| Technique | Error guessing (brute force) |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | Q7 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP | — | OTP received |
| 2 | Send REQ-BASE with wrong 6-digit OTPs until the limit | Attempt count TBD (Q7) | 422 for each wrong attempt; after the limit: lock or throttle TBD (Q7) |
| 3 | Send REQ-BASE with the correct OTP after the limit | — | TBD (Q7); nothing changed if refused |

#### PAY-142-SEC-06 · Extra fields in the request body are not applied
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | Spec: request schema (no fee, status or balance fields) |
| Technique | Error guessing (mass assignment) |
| Preconditions | USER-A authenticated; ACC-A-CUR balance 200,000.00; DAY-0 |
| Regression | No |
| Questions | Q2, Q5 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP and send REQ-BASE with extra fields | `"fee": 0`, `"status": "COMPLETED"`, `"availableBalance": 999999`, `"customerId": "USER-B"` | Either 400 or 201 with the extra fields ignored; never applied |
| 2 | If 201, check the transfer and balance | — | Fee charged = pricing fee TBD (Q2); balance = 200,000.00 − (100.00 + fee); transfer belongs to USER-A |

#### PAY-142-SEC-07 · Script and SQL text in the note is stored as text and causes no server error
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | Medium |
| Requirement | Spec: note (string, max 140) |
| Technique | Error guessing (injection) |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0 |
| Regression | No |
| Questions | Q13, Q16 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get an OTP and send REQ-BASE with each note, new key each time | Values: `' OR '1'='1`, `<script>alert(1)</script>`, `"; DROP TABLE transfers; --` | 201 or 400 for each, never 5xx |
| 2 | Read the stored note (DB, table TBD (Q13)) and any screen that shows it (Q16) | — | Stored exactly as sent; shown escaped, never executed |

#### PAY-142-SEC-08 · Responses and screens do not expose the OTP, the full IBAN or internal errors
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC6, AC7 |
| Technique | Error guessing (sensitive data) |
| Preconditions | Results of HP-01, HP-03, NEG-01, NEG-06 captured through the proxy |
| Regression | No |
| Questions | Q15 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Inspect the 201, 400 and 422 response bodies | — | No OTP value, no stack trace, no SQL or internal class names |
| 2 | Inspect the summary and confirmation screens | — | Beneficiary IBAN only in masked form TBD (Q15) |

#### PAY-142-SEC-09 · Plain HTTP request is refused or redirected
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | Medium |
| Requirement | Spec: POST /api/v1/transfers |
| Technique | Error guessing (transport) |
| Preconditions | USER-A authenticated |
| Regression | No |
| Questions | None |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Send REQ-BASE over `http://` instead of `https://` | — | Connection refused or redirected to HTTPS; no transfer created |

#### PAY-142-SEC-10 · Transfer details changed after the OTP was issued are refused
| Field | Value |
|---|---|
| Group | Basic security |
| Priority | High |
| Requirement | PAY-142 AC6, AC7 |
| Technique | Error guessing (tampering) |
| Preconditions | USER-A authenticated; ACC-A-CUR active; DAY-0; OTP request method known (Q8) |
| Regression | No |
| Questions | Q7, Q8 |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | Get OTP for a transfer of 100.00 to BEN-A-01 | — | OTP received |
| 2 | Send REQ-BASE with that OTP and changed details | Values: `amount` 5,000.00; `beneficiaryId` BEN-A-02 | TBD (Q7) (expected 422 if the OTP is tied to the details); nothing changed if refused |

### Groups not applicable
None. All seven groups apply.

## 5. Test data

All data is synthetic. IBANs are fake and must never match a real account.

| Key | What it is | Required state | Used by |
|---|---|---|---|
| USER-A | Test Customer A | Active, can log in to the app, phone routed to the SMS stub | Most cases |
| USER-B | Test Customer B | Active | HP-04, HP-05, SEC-02, SEC-03 |
| USER-C | Test Customer C | Only an inactive account, no beneficiaries | EDGE-11 |
| USER-D | Test Customer D | One active current account, no beneficiaries | EDGE-11 |
| TOKEN-A | Valid bearer token for USER-A | Not expired | All API cases |
| TOKEN-EXPIRED / TOKEN-INVALID | Expired token for USER-A / random string | — | SEC-01 |
| ACC-A-CUR | USER-A current account, EGP | Active, balance 200,000.00 | HP-01, most API cases |
| ACC-A-SAV | USER-A savings account, EGP | Active, balance 30,000.00 (50,000.00 for EDGE-12) | HP-02, HP-04, EDGE-12 |
| ACC-A-LOW | USER-A current account, EGP | Active, balance 1,000.00 | NEG-05, EDGE-04, PERF-02 |
| ACC-A-INACT | USER-A account | Any non-active status in the test env, TBD (Q9) | HP-04, NEG-14 |
| ACC-A-OTHER | USER-A account that is neither current nor savings | Active; type TBD (Q9), skip if none exists | HP-04, NEG-14 |
| ACC-B-CUR | USER-B current account, EGP | Active | HP-04, SEC-02 |
| BEN-A-01 | USER-A saved beneficiary "Test Beneficiary A1", IBAN `EG00 0000 0000 0000 0000 0000 0001 1` (fake) | Saved, active | Most cases |
| BEN-A-02 | USER-A saved beneficiary "Test Beneficiary A2", IBAN `EG00 0000 0000 0000 0000 0000 0002 2` (fake) | Saved, active | HP-05, SEC-10 |
| BEN-B-01 | USER-B saved beneficiary "Test Beneficiary B1" (fake IBAN) | Saved by USER-B only | HP-05, SEC-03 |
| BEN-UNKNOWN | A beneficiary ID that does not exist, e.g. `BEN-DOES-NOT-EXIST-0000` | — | NEG-15 |
| DAY-0 | USER-A daily total | 0.00 today | Default |
| DAY-60K | USER-A daily total | 60,000.00 today (50,000.00 + 10,000.00 from ACC-A-CUR) | NEG-04, EDGE-03, EDGE-09, EDGE-12, PERF-03 |
| DAY-100K | USER-A daily total | 100,000.00 on day D (50,000.00 + 50,000.00) | EDGE-05 |
| NOTE-140 / NOTE-141 | Note strings of 140 and 141 characters | — | EDGE-10, NEG-16 |
| KEY-1 … KEY-6 | Fixed UUIDs for idempotency cases (generate once per run) | Not used before in the run | NEG-13, EDGE-08, DB-01, DB-03, PERF-04, SEC-04 |
| OTP | Read from the SMS stub after each OTP request (Q8) | Fresh unless the case says otherwise | All API cases |

**Reset between runs.** Balances and daily totals change with every run. Reset ACC-A-* balances to the values above and clear USER-A's transfers for the day, or move to a new test customer per run. A reset SQL script can be written once the schema is shared (Q13). DAY-60K and DAY-100K are built by sending the listed transfers at the start of the case (or by seeding records once Q13 is answered). Add one fee per transfer (Q2) to the required balances.

### JSON payloads for data-driven API cases
Each entry is merged into REQ-BASE. `<OTP>` is replaced at run time.

```json
{
  "base": {
    "headers": { "Authorization": "Bearer <TOKEN-A>", "Idempotency-Key": "<new uuid>" },
    "body": { "sourceAccountId": "ACC-A-CUR", "beneficiaryId": "BEN-A-01", "amount": 100.00, "currency": "EGP", "otp": "<OTP>" }
  },
  "sets": {
    "NEG-01_amount_not_positive": [{ "amount": 0.00 }, { "amount": -0.01 }, { "amount": -100.00 }],
    "NEG-02_amount_precision":    [{ "amount": 10.555 }, { "amount": 0.001 }, { "amount": 100.009 }],
    "NEG-03_single_limit":        [{ "amount": 50000.01 }, { "amount": 75000.00 }],
    "NEG-08_otp_format":          [{ "otp": "12345" }, { "otp": "1234567" }, { "otp": "12a456" }, { "otp": "" }, { "otp": " 123456" }],
    "NEG-09_missing_field":       ["-sourceAccountId", "-beneficiaryId", "-amount", "-currency", "-otp", "{}"],
    "NEG-10_amount_type":         [{ "amount": "100.00" }, { "amount": null }, { "amount": true }, { "amount": "abc" }],
    "NEG-11_currency":            [{ "currency": "USD" }, { "currency": "egp" }, { "currency": "" }],
    "EDGE-01_min":                [{ "amount": 0.01 }],
    "EDGE-02_single_max":         [{ "amount": 50000.00 }],
    "EDGE-07_decimals":           [{ "amount": 100 }, { "amount": 100.5 }, { "amount": 100.50 }],
    "SEC-06_extra_fields":        [{ "fee": 0, "status": "COMPLETED", "availableBalance": 999999, "customerId": "USER-B" }],
    "SEC-07_note_injection":      [{ "note": "' OR '1'='1" }, { "note": "<script>alert(1)</script>" }, { "note": "\"; DROP TABLE transfers; --" }]
  }
}
```
`"-field"` means remove that field from the body; `"{}"` means send an empty body.

### Generator for notes, idempotency keys and load-test accounts
Standard library only. Prints NOTE-140, NOTE-141, six fixed UUIDs and a CSV of synthetic accounts for PERF-05 (count is a parameter because the load is TBD (Q12)).

```python
# Usage: python gen_pay142_data.py [account_count]
import csv, sys, uuid

note_140 = ("Test note " * 14)[:140]
note_141 = note_140 + "X"
assert len(note_140) == 140 and len(note_141) == 141
print("NOTE-140:", note_140)
print("NOTE-141:", note_141)

# Fixed keys so a run can be repeated; change the namespace string per run if keys must be new.
for i in range(1, 7):
    print(f"KEY-{i}:", uuid.uuid5(uuid.NAMESPACE_URL, f"pay-142-run-1-key-{i}"))

count = int(sys.argv[1]) if len(sys.argv) > 1 else 0  # set from Q12
if count:
    with open("pay142_perf_accounts.csv", "w", newline="") as f:
        w = csv.writer(f)
        w.writerow(["customer", "account_id", "type", "status", "available_balance", "currency", "beneficiary_id"])
        for n in range(1, count + 1):
            w.writerow([f"Test Customer P{n:05}", f"ACC-PERF-{n:05}", "CURRENT", "ACTIVE",
                        "100000.00", "EGP", f"BEN-PERF-{n:05}"])
    print(f"Wrote {count} accounts to pay142_perf_accounts.csv")
```
(Faker is an option for more realistic names, but is not needed.)

## 6. Regression picks

| Case ID | Why it belongs in regression |
|---|---|
| PAY-142-HP-01 | The main money-moving flow in the app, end to end |
| PAY-142-HP-02 | Covers the second allowed account type |
| PAY-142-HP-03 | The summary is the customer's last check before money leaves |
| PAY-142-HP-04 | Stops transfers from ineligible accounts at the first screen |
| PAY-142-NEG-01 | Amount floor rule; cheap and catches validation regressions |
| PAY-142-NEG-02 | Precision rule; rounding bugs move real money |
| PAY-142-NEG-03 | Single-transfer limit (AC3) |
| PAY-142-NEG-04 | Daily limit (AC4) |
| PAY-142-NEG-05 | Overdraft protection (AC5) |
| PAY-142-NEG-06 | Wrong OTP must never move money |
| PAY-142-NEG-07 | OTP expiry (AC7) |
| PAY-142-NEG-13 | Idempotency conflict protects against wrong-amount replays |
| PAY-142-NEG-14 | Server-side enforcement of AC1 when the app is bypassed |
| PAY-142-EDGE-01 | Lower boundary of the amount |
| PAY-142-EDGE-02 | Upper boundary of the single limit |
| PAY-142-EDGE-03 | Upper boundary of the daily limit |
| PAY-142-EDGE-04 | Balance boundary, sensitive to fee changes |
| PAY-142-EDGE-05 | Day-boundary reset; time-zone changes often break it |
| PAY-142-EDGE-06 | OTP validity boundary |
| PAY-142-EDGE-08 | Prevents double debits on double submit |
| PAY-142-BE-02 | Prevents double debits when the network drops |
| PAY-142-BE-05 | Catches contract changes that break the app |
| PAY-142-DB-01 | Confirms the stored transfer and balance match the response |
| PAY-142-DB-02 | Confirms rejections leave no side effects |
| PAY-142-PERF-02 | Race on balance; regressions here cause overdrafts |
| PAY-142-PERF-03 | Race on the daily limit |
| PAY-142-SEC-01 | Authentication on a money-moving endpoint |
| PAY-142-SEC-02 | Object-level authorization on source accounts |

## 7. Next step

Answer the open questions when you're ready (Q1, Q3, Q5, Q6 and Q7 first, since they change the most expected results), and I'll replace every `TBD (Q#)`.

Say **post to Notion** for a review page, then **post to Jira** to add them as tests.
