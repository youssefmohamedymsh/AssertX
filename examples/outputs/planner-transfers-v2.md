Thanks, that fills the main gaps. Here's the full plan. Anything you didn't answer is marked `[Assumption]` or `TBD`, and the open questions are listed at the end.

# Transfers v2 test plan

Sources: your messages in this conversation (release scope, team, platforms, tools, dates, environment, languages). Story keys PAY-142, PAY-143 and PAY-150 are named only. No Jira tool was connected, so I haven't read their acceptance criteria. · Version: Dec 22, 2026 · Owner: TBD `[Assumption: you]`

## 1. Objective
Show that customers can add a beneficiary with OTP, send money to saved beneficiaries and see their transfer history correctly on Android and iOS, in English and Arabic. Show that money and records are correct in the backend, and that replacing the old transfer flow breaks nothing customers rely on, before the Feb 1 release.

## 2. Scope

| Feature / story | Priority | In scope | Notes |
|---|---|---|---|
| PAY-142 Send money to saved beneficiaries | High `[Assumption]` | Yes | Moves money. Deepest coverage: API, backend and database checks |
| PAY-143 Add a new beneficiary with OTP | High `[Assumption]` | Yes | OTP and beneficiary creation are fraud-sensitive. OTP comes from the QA stub |
| PAY-150 Transfer history screen | Medium `[Assumption]` | Yes | Read-only, but must match stored transfers |
| Removal of the old transfer flow | High `[Assumption]` | Yes, as regression | v2 replaces it (your answer). Entry points, existing beneficiaries and past transfers are affected. See open question 3 |
| Localization: English and Arabic | Medium `[Assumption]` | Yes | Arabic means right-to-left layout and Arabic text in names and amounts |

**Out of scope**
- Performance testing (load, stress, soak). There are no targets yet. It gets added, with k6, once targets exist.
- Real SMS delivery of the OTP. QA uses a stub. See open question 4.
- Penetration testing `[Assumption: basic security checks only]`
- Unit tests `[Assumption: owned by developers]`
- Channels other than the retail mobile app, such as web `[Assumption]`
- Automation code and execution scripts (test cases and data only for now)

## 3. Approach
Agreed in your last message.

| Area | Decision | Why |
|---|---|---|
| Plan size | Full plan | A release with three stories that replaces an existing flow |
| Method | Risk-based testing | Two QA engineers, four developers and a fixed QA window (Jan 15 to Jan 29). Depth follows risk: money movement and OTP first |
| Method | API-first testing | The business rules live in the REST backend. API tests can start before the mobile builds are stable |
| Method | Shift-left: review requirements and acceptance criteria before code freeze | High developer-to-tester ratio. Gaps found before Jan 15 cost nothing in the QA window |
| Method | Regression selection by impact | v2 replaces the old flow. Regress what the removal touches, not the whole app |
| Levels | API / component, integration, system end-to-end on devices | API for the rules, integration for the OTP stub and data flow, end-to-end for the customer journeys |
| Types | Functional, negative and boundary, backend and database validation, basic security, regression, compatibility, localization | Money, OTP and user input (security, boundaries). Android and iOS (compatibility). English and Arabic (localization) |
| Type not used now | Performance | No targets yet (your answer). k6 only if targets arrive |
| Tools | Postman (API), Proxyman (mobile traffic), BrowserStack (devices), Jira with Xray (test management) | Agreed. Xray is already in use |

## 4. Features to test

| Feature | Risk level | Test types | Owner |
|---|---|---|---|
| PAY-142 Send money to saved beneficiaries | High | Functional, negative and boundary, backend and database validation, basic security, compatibility, localization | TBD (open question 1) |
| PAY-143 Add beneficiary with OTP | High | Functional, negative and boundary (OTP wrong, expired, reused), backend and database validation, basic security, compatibility, localization | TBD (open question 1) |
| PAY-150 Transfer history | Medium | Functional, backend and database validation (history matches stored transfers), compatibility, localization (RTL, Arabic names, amounts and dates) | TBD (open question 1) |
| Old transfer flow removed | High | Regression: entry points now open v2, saved beneficiaries and past transfers still visible and usable | TBD (open question 1) |

Risk levels are my proposal. Change them if you see it differently.

## 5. Environments and test data

**Environments**
- QA environment with an OTP stub and read-only database access (your answer).
- Other environments (staging, UAT, pre-production): TBD (open question 4).

**Platforms**
- Android and iOS on BrowserStack. Minimum OS versions and the device list are TBD (open question 2).
- Physical devices: TBD `[Assumption: BrowserStack covers the matrix, with physical devices for spot checks if available]`

**Test data**
- The database is read-only, so data is created through the app or the API, not by inserts. Database access is used to check results (transfer records, balances, beneficiaries).
- Data needed:
  - customers with funded source accounts
  - customers with and without saved beneficiaries
  - beneficiaries with English and Arabic names
  - customers with a transfer history long enough to scroll, plus at least one with none
  - beneficiaries and transfers made through the old flow, if they can still be created before it is removed (open question 3)
- Resetting data between runs: TBD (open question 7).
- The Designer generates the data sets or data scripts per story.

## 6. Tools

| Need | Tool | Status |
|---|---|---|
| Test management | Jira with Xray | In use (your message) |
| API testing | Postman | Agreed |
| Mobile traffic inspection (requests, responses, error and timeout handling) | Proxyman | Agreed |
| Device coverage | BrowserStack | Agreed. Licence and plan TBD `[Assumption: available]` |
| Performance | k6 | Only once targets exist |
| Database checks | Read-only SQL on the QA database | Available (your answer) |

## 7. Roles and responsibilities

| Person / role | Owns |
|---|---|
| QA engineer 1 (you) | Test plan, risk register, exit report. Feature ownership TBD (open question 1) |
| QA engineer 2 | Feature ownership TBD (open question 1) |
| Developers (4) | Defect fixes, QA environment deployments `[Assumption]`, unit tests `[Assumption]`, help with data setup while the database is read-only (open question 7) |
| Product owner | Acceptance criteria sign-off and UAT sign-off `[Assumption]` (open question 5) |

## 8. Schedule and milestones

| Milestone | Date | Output |
|---|---|---|
| Plan reviewed and approved | TBD | Approved plan |
| Requirements and acceptance criteria review (shift-left) | TBD, before Jan 15 | Questions to the team, gaps fixed in the stories |
| Test design per story | TBD, before Jan 15 | Test cases and data in Xray |
| API testing starts on the QA environment | TBD, as endpoints land | Early defects |
| Code freeze | Jan 15 | Build deployed to QA |
| QA window: system, device and localization testing | Jan 15 to Jan 29 | Executions in Xray, defects in Jira |
| Regression of the removed old flow | TBD, inside the QA window | Regression results |
| UAT | TBD (open question 5) | Business sign-off |
| Go / no-go | TBD, between Jan 29 and Feb 1 | Test summary report and recommendation |
| Release | Feb 1 | |

The QA window runs 15 calendar days (Jan 15 to Jan 29, inclusive). Working days depend on your team's week: TBD. I haven't estimated effort because you didn't ask for it. Give me each tester's available days and I'll show the arithmetic.

## 9. Risk register

| Risk | Likelihood (H/M/L) | Impact (H/M/L) | Mitigation | Owner |
|---|---|---|---|---|
| Wrong amount debited, or a double debit on retry or double tap | M | H | API and database checks on every money path. Retry and timeout cases using Proxyman | TBD |
| OTP for a new beneficiary can be bypassed, reused or guessed | M | H | API-level security cases on the OTP stub: wrong, expired, reused, too many attempts | TBD |
| The OTP stub hides real SMS problems (delivery, format, delay) | M | M | One end-to-end check with real SMS in an environment that has it (open question 4), or record as an accepted risk | TBD |
| Removing the old flow breaks entry points, existing beneficiaries or past history | M | H | Impact-based regression. Confirm migration behaviour (open question 3) | TBD |
| Arabic right-to-left layout or formatting errors on amounts, names and dates | M | M | Localization pass on every v2 screen in Arabic on both platforms | TBD |
| Device or OS-specific defects | M | M | BrowserStack matrix agreed before Jan 15 (open question 2) | TBD |
| QA window too tight for two testers if builds arrive late or unstable | M | H | API-first before freeze, risk-based depth, clear suspension criteria | TBD |
| Read-only database slows test-data setup | M | M | API seeding. Ask developers for a reset or seeding script (open question 7) | TBD |
| No performance targets, so performance is untested at release | TBD | TBD | Get targets and add k6, or record as an accepted risk at go / no-go | TBD |

Likelihood and impact are my proposals. Please confirm them or change them.

## 10. Entry, exit, suspension and resumption criteria

**Entry (QA window)**
- Build deployed to the QA environment with the OTP stub working.
- Acceptance criteria for PAY-142, PAY-143 and PAY-150 reviewed and signed off.
- API spec available for the v2 endpoints.
- Test cases reviewed and in Xray. Test data ready.

**Exit (proposed, thresholds TBD)**
- Every acceptance criterion is linked to at least one executed test in Xray.
- All High-risk cases are executed.
- Open defects by severity are within the agreed limit: TBD (open question 6). `[Assumption: no open Critical or High]`
- Pass rate: TBD (open question 6).
- Regression of the removed old flow is complete.

**Suspension**
- The QA environment or the OTP stub is down.
- A blocking defect in login, beneficiary creation or sending money stops most planned cases.
- The build deployed is not the one under test.

**Resumption**
- The cause is fixed and a smoke run of the main journeys passes on both platforms.

## 11. Deliverables
- This test plan.
- Test cases per story in Xray, with Xray steps (from the Designer).
- Test data sets or data scripts.
- Regression picks for the suite (from the Designer).
- Test executions and defects in Jira.
- Test summary report for go / no-go.

## 12. Defect management
- Defects are logged in Jira and linked to the story and the failing Xray test.
- Severity scheme and workflow: TBD (open question 6). `[Assumption: Critical, High, Medium, Low]`
- Triage cadence during the QA window: TBD.

## 13. Assumptions
- A1. The dates are Jan 15 to Feb 1, 2027.
- A2. Priorities, risk levels, likelihood and impact are proposals for you to confirm.
- A3. Security testing is basic checks only. No separate penetration test in this release.
- A4. Developers own unit tests.
- A5. The release covers the retail mobile app only.
- A6. BrowserStack is licensed and available to both testers.
- A7. Exit allows no open Critical or High defects until you set the threshold.
- A8. The product owner signs off acceptance criteria and UAT.

## 14. Open questions
Reply with the number and a word, for example "1 yes". Each question has a suggested answer.

| # | Question | Suggested answer |
|---|---|---|
| 1 | Who owns which story? | You: PAY-142 and the old-flow regression. Second QA: PAY-143 and PAY-150 |
| 2 | Which Android and iOS minimum versions and devices? | The app's current minimum OS on each store, plus the top devices from your analytics |
| 3 | When v2 replaces the old flow: are existing saved beneficiaries carried over? Does the history show old-flow transfers? Is the old flow removed or hidden behind a feature flag, and is there a rollback? | Beneficiaries carried over, history shows all transfers, feature flag with rollback |
| 4 | Is there an environment with real SMS (staging or pre-production) for one OTP check before release? | Yes, staging, for one end-to-end check |
| 5 | Is there a UAT? Who signs off, and when? | Yes, the product owner, between Jan 29 and Feb 1 |
| 6 | Which severity scheme and exit thresholds (open defects by severity, pass rate)? | Your team's existing scheme. No open Critical or High at exit |
| 7 | With read-only database access, can developers provide a data reset or seeding script or endpoint? | Yes, a seeding script for customers, balances and beneficiaries |
| 8 | Do developers write unit or API contract tests for v2? | Unit tests yes, contract tests no |
| 9 | Basic security checks only, or a separate penetration test? | Basic checks only for this release |
| 10 | In Arabic, does the app mirror the full layout, and are amounts shown in Western or Arabic-Indic digits? | Full mirroring, Western digits for amounts |
| 11 | Any accessibility requirement for these screens? | No formal requirement, basic checks only |
| 12 | Performance targets (response time, peak transfers) once known? | Share them when available and I'll add k6 to the plan |

Questions 1, 2 and 3 change the most, so they're the ones to answer first.

Say **post to Notion** for a review page, or **design tests for PAY-142** to hand a feature to the Designer. The Designer will need the acceptance criteria for each story, pasted or through Jira.
