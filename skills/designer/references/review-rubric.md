# Review rubric

Judge each draft against the requirements, then give one verdict.

| Verdict | When |
|---|---|
| **Keep** | Tests one behavior from the requirements with the right boundary, and its outcome (accepted or rejected) follows directly from an acceptance criterion. Adding data and wording is a minor fix |
| **Merge** | Duplicates or overlaps another draft. Say which one it merges into |
| **Rewrite** | The intent is valid but it's vague, tests several things, uses the wrong boundary, or its expected result needs a message or value the draft doesn't give |
| **Drop** | Can't be tested ("looks good"), or is out of scope for these requirements. Say where it belongs if anywhere. Out of scope wins over every other verdict |

## Tie-breaks
- A rejection draft whose rejection follows from an acceptance criterion is **Keep**, even when the error message is unknown: add the message as `TBD (Q#)`.
- Several drafts covering the same behavior: the clearest one gets its own verdict (Keep or Rewrite) and becomes the base; the rest **Merge** into it.
- Out of scope beats every other verdict.

## Checks for every draft
1. Traces to an acceptance criterion or spec rule.
2. One behavior only.
3. Concrete data, including the exact boundary value.
4. Observable expected result.
5. Not a duplicate.
6. In scope. Behavior not in the requirements becomes an Open question, not a test.

## Common defects to call out
- Wrong boundary (for example 50,001 instead of 50,000.01 for 2-decimal amounts)
- "Verify X works" with no expected result
- Two checks in one case (history and notification)
- Untestable wording ("looks good", "fast")
- Happy path only for a rule, no rejection case

## Gaps
After the verdicts, list missing coverage by acceptance criterion, then by the seven groups. Fill the gaps in the cleaned set.
