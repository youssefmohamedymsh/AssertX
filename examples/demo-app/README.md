# Demo app

A tiny money-transfer site built from the PAY-142 story in `examples/inputs/`, for trying the Implementer. It has no dependencies and keeps everything in memory.

```
node examples/demo-app/server.js
```

Then open http://localhost:4010. Set `DEMO_PORT` to use another port.

## Test accounts and hooks (demo only)

| What | Value |
|---|---|
| Username | `customer.a` |
| Password | the `DEMO_PASSWORD` environment variable, or `demo-pass` when it isn't set |
| OTP that works | `123456` |
| OTP that acts expired | `999999` |
| Fee | 5 EGP per transfer |
| Reset all data | `POST /api/test/reset` |

Accounts: `ACC-CUR-001` (current, 200,000.00), `ACC-SAV-002` (savings, 30,000.00), `ACC-CUR-009` (closed, not listed), `ACC-CUR-777` (another customer's).

API: `POST /api/login`, `GET /api/v1/accounts`, `GET /api/v1/beneficiaries`, `POST /api/v1/transfers/preview`, `POST /api/v1/transfers` (needs `Idempotency-Key`).

The app has one known bug, on purpose, so you can check that the Implementer reports a product problem instead of changing the test to pass. A comment in `server.js` marks it; try finding it with the tests first.
