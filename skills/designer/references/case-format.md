# Case format

Every case uses exactly this layout. No other columns, no missing fields.

```
#### <ID> · <Title>
| Field | Value |
|---|---|
| Group | Happy path · Negative · Edge case · Backend validation · Database validation · Performance · Basic security |
| Priority | High · Medium · Low |
| Requirement | <Story key> AC<n>[, AC<m>…][; Spec: <section>][; User answer: <topic>][; Existing: <test key>] |
| Technique | EP · BVA · Decision table · State transition · Pairwise · Flow · Error guessing |
| Preconditions | <state needed before step 1> |
| Regression | Yes · No |
| Questions | <Q#, A# this case depends on, or "None">[. Risk: <doubt about the expected result>] |

| # | Action | Data | Expected Result |
|---|---|---|---|
| 1 | <imperative verb + object> | <exact values, or "—"> | <observable outcome> |
```

## Field rules
- **ID**: `<STORY>-<PREFIX>-<NN>`, for example `PAY-142-NEG-03`. Without a story key, use a short feature code. Prefixes: HP, NEG, EDGE, BE, DB, PERF, SEC.
- **Title**: the behavior and the condition, for example "Transfer is rejected when the amount is 50,000.01". Never "Verify X".
- **Priority**: High = money, data, security or a main flow breaks; Medium = a rule or secondary flow; Low = cosmetic or rare.
- **Action**: one action per step, imperative ("Enter", "Send", "Open").
- **Data**: concrete values. A data set is written as `Values: a, b, c` when they share one expected result.
- **Every step has an expected result**, setup steps included ("Job ends with status SUCCEEDED"). Never "—".
- **Expected Result**: something a tester can see or query: a status code, a message, a value, a record. Never "works correctly" or "nothing changed": name the value that stays the same and the record that isn't created. When unknown: `TBD (Q#)`.
- **Requirement**: list every acceptance criterion the case covers, and spec sections when the rule comes from the spec.

## Delivery (only when the user asks)

### Notion
One page per story, titled `<STORY> test design`. Sections in order: Summary, Open questions and assumptions, Coverage map, one heading per group with its cases, Test data, Regression picks. Confirm the parent page if it isn't obvious.

### Jira
1. Confirm the project key, the story key and the test issue type (Xray uses "Test").
2. With a Jira tool: create one Test issue per case. Summary = `<ID> <Title>`. Steps = the step table (Action, Data, Expected Result). Priority, labels `assertx` and the group name, and a "Tests" link to the story.
3. Without a Jira tool, if a browser tool is available and the user asks: enter the cases through the Jira page the same way, one case at a time, and report each created key.
4. Otherwise: give a CSV.

### CSV (generic, maps to Xray Cloud, Xray Data Center and most importers)
One row per step. Repeat the case ID on each of its rows so the importer groups the steps.

```
Test ID,Summary,Priority,Labels,Requirement,Preconditions,Action,Data,Expected Result
PAY-142-HP-01,Transfer succeeds from a current account,High,assertx;happy-path,PAY-142,Customer A logged in,Open Transfers,,Transfer screen opens
PAY-142-HP-01,,,,,,Enter amount,100.00,Summary screen shows 100.00
```
Tell the user to map these columns in their importer.
