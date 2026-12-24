# Test design techniques

Name the technique in each case's `Technique` field.

| Technique | Use for | How |
|---|---|---|
| Equivalence partitioning (EP) | Inputs with ranges or categories | Split into valid and invalid classes; one value per class |
| Boundary value analysis (BVA) | Numeric, length, date and time limits | Test the boundary and the next step on each side. The step is the input's precision: 0.01 for 2-decimal money, 1 for integers, 1 second or 1 minute for time |
| Decision table | Rules that combine conditions | One column per combination that leads to a distinct outcome; collapse combinations with the same outcome |
| State transition | Objects with statuses (order, transfer, OTP, account) | Valid transitions, plus invalid transitions attempted from each state |
| Pairwise | Many independent parameters (device × OS × language) | Cover every pair of values, not every combination |
| Use case / flow | End-to-end journeys | Main flow, then each alternate and exception flow |
| Error guessing | Known failure patterns | Double submit, network drop, stale data, timezone, rounding, special characters, concurrency |

## Boundary example
Rule: amount greater than 0, at most 50,000, 2 decimals.
- Valid: 0.01, 50,000.00
- Invalid: 0.00, 50,000.01, 10.555 (precision)
50,001 is not the first invalid value; 50,000.01 is.

## Decision table example
Rule: transfer allowed when amount ≤ balance and today's total ≤ daily limit.

| Amount ≤ balance | Within daily limit | Outcome |
|---|---|---|
| Yes | Yes | Allowed |
| No | Yes | Rejected: balance |
| Yes | No | Rejected: limit |
| No | No | Rejected (ask which message wins) |
