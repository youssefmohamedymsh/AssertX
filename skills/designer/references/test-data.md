# Test data

## Rules
- Synthetic data only. Never real names, IDs, card numbers or phone numbers. Use clearly fake values (`Test Customer A`; IBANs and card numbers from the system's documented test ranges, otherwise all-zero digits marked FAKE).
- Data follows the cases: every boundary, state and role the cases need has a row.
- Name records so cases can refer to them: `ACC-A-CUR`, `BEN-A-01`, `USER-LOCKED`.
- Say what state each record must be in and how to reset it between runs.

## Data table
| Key | What it is | Required state | Used by |
|---|---|---|---|

## When to add a script
Add one when there are more than about 10 records, many combinations, or state that must be reset each run. Pick the form that matches the system:
- **SQL** when the tester has database write access in the test environment.
- **JSON payloads** for API-driven setup or data-driven API cases.
- **Python (standard library only)** for generating many records or CSV files. Mention Faker only as an option.

## Python example
```python
# Generates synthetic test accounts as CSV. Standard library only.
import csv, random, sys

random.seed(42)  # same data every run
rows = []
for i, (acc_type, status, balance) in enumerate([
    ("CURRENT", "ACTIVE", 200000.00),
    ("SAVINGS", "ACTIVE", 30000.00),
    ("CURRENT", "DORMANT", 5000.00),
    ("CURRENT", "ACTIVE", 1000.00),   # low balance, for balance limits
], start=1):
    rows.append({"account_id": f"ACC-TEST-{i:03}", "type": acc_type,
                 "status": status, "available_balance": f"{balance:.2f}",
                 "currency": "EGP"})

writer = csv.DictWriter(sys.stdout, fieldnames=rows[0].keys())
writer.writeheader()
writer.writerows(rows)
```
