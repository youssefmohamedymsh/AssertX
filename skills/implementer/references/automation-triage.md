# Automation triage

Every case gets one decision and a one-line reason that names the deciding factor.

## Automate

Pick when most of these hold:
- It will run again: regression flag Yes, a main flow, or a rule that changes often.
- The expected result can be checked by code: a value, a status code, a message, a record, an element's state.
- The steps are stable and the data can be set up by code or a test account.
- API or database level checks, boundary and negative data sets: these are cheap to automate and should be.

## Keep manual

Pick when one of these holds:
- The check needs human judgment: layout, look and feel, readability, usability.
- It needs something code can't reach in this environment: a real SMS or email inbox, a physical device action, a third-party site with captchas.
- It runs once: a migration check, a one-off data fix.
- Automating costs much more than running it, for example a long setup used by a single low-priority case.

## Later

Pick when it should be automated but can't be yet:
- The feature or environment isn't ready, or test data can't be created yet.
- The case's main pass or fail check is `TBD` or hangs on a blocking open question. When only some steps are TBD, it's still Automate: those steps get `ASSERTX: TBD (Q#)` and the rest are checked.
- It needs a test hook that doesn't exist (for example an OTP or time control): name the hook the team would need. When many cases need the same missing hook, say so once above the table and ask it as a blocking question.

## Rules

- A case with a step that would cause a real-world effect (real money, a real message) is Automate only against a test environment with test accounts; otherwise Keep manual.
- Split a mixed case when part of it is automatable: say "Automate steps 1–4, keep step 5 (visual check) manual".
- Performance cases: a few parallel requests (for example 2 to 10, to check a race or idempotency) are Automate with the normal framework. A response-time target under load or a load test is Automate only when a load tool is in the project or the user agreed to add one; otherwise Later with that reason.
- Don't decide on priority alone: a Low priority boundary case on an API is still cheap to automate.

## Table

```
| Case ID | Title | Decision | Reason |
|---|---|---|---|
| PAY-142-HP-01 | Transfer succeeds within limits | Automate | Main flow, regression Yes, all checks visible |
| PAY-142-NEG-07 | OTP expired after 3 minutes | Later | Needs an OTP or clock hook in QA |
| PAY-142-SEC-03 | Summary hides full IBAN | Automate | Masking is checkable text |
```

End with the counts per decision, then stop for the user's confirmation.
