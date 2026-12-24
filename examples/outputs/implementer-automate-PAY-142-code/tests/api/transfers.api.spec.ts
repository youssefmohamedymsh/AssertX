import { test, expect, data } from '../../fixtures/test';
import { reqBase } from '../../api/transfers';

// Shorthand from the PAY-142 design:
// - Get OTP: QA has no SMS stub; the fixed OTP hook (123456 valid, 999999 expired) stands in for it.
// - Nothing changed: no transfer created, source balance and daily total unchanged.
//   Balance: checked through GET /api/v1/accounts.
//   No transfer created, daily total: ASSERTX: not checkable here (no transfer-list or daily-total endpoint
//   in QA, GET /api/v1/transfers is 404; no DB access, Q13).

const src = data.accounts.current;

test.describe('PAY-142 negative', () => {
  for (const amount of [0.0, -0.01, -100.0]) {
    test(`PAY-142-NEG-01 Transfer is rejected when the amount is zero or negative [amount ${amount.toFixed(2)}]`,
      { tag: ['@PAY-142', '@regression'] }, async ({ token, accountsApi, transfersApi }) => {
        const before = await accountsApi.balanceOf(src.id);
        // Step 1: Get OTP -> OTP received (QA fixed OTP hook)
        // Step 2: Send REQ-BASE with the amount -> 400; error body TBD (Q5)
        const res = await transfersApi.create(reqBase({ amount }), { authorization: `Bearer ${token}` });
        expect(res.status()).toBe(400);
        // ASSERTX: TBD (Q5) error body
        // Step 3: Check state -> nothing changed
        expect(await accountsApi.balanceOf(src.id)).toBe(before);
      });
  }

  for (const amount of [50000.01, 75000.0]) {
    test(`PAY-142-NEG-03 Transfer is rejected when a single amount is 50,000.01 or more [amount ${amount.toFixed(2)}]`,
      { tag: ['@PAY-142', '@regression'] }, async ({ token, accountsApi, transfersApi }) => {
        const before = await accountsApi.balanceOf(src.id);
        // Step 1: Get OTP -> OTP received (QA fixed OTP hook)
        // Step 2: Send REQ-BASE with the amount -> rejected; 400 or 422 (which one TBD (Q3))
        const res = await transfersApi.create(reqBase({ amount }), { authorization: `Bearer ${token}` });
        expect([400, 422]).toContain(res.status());
        // ASSERTX: TBD (Q3) exact status; ASSERTX: TBD (Q5) error identifies the single-transfer limit
        // Step 3: Check state -> nothing changed
        expect(await accountsApi.balanceOf(src.id)).toBe(before);
      });
  }

  test('PAY-142-NEG-07 Transfer is rejected when the OTP is used 3 minutes 1 second after it was sent',
    { tag: ['@PAY-142', '@regression'] }, async ({ token, accountsApi, transfersApi }) => {
      const before = await accountsApi.balanceOf(src.id);
      // Step 1: Get OTP and note the send time T -> QA hook: OTP 999999 acts as an expired OTP (stands in for T + 3:01)
      // Step 2: Send REQ-BASE at T + 3 min 01 s -> 422; error identifies an expired OTP TBD (Q5)
      const res = await transfersApi.create(reqBase({ otp: data.otp.expired }), { authorization: `Bearer ${token}` });
      expect(res.status()).toBe(422);
      // ASSERTX: TBD (Q5) error identifies an expired OTP
      // Step 3: Check state -> nothing changed
      expect(await accountsApi.balanceOf(src.id)).toBe(before);
    });
});

test.describe('PAY-142 edge', () => {
  test('PAY-142-EDGE-02 Single transfer of exactly 50,000.00 is accepted',
    { tag: ['@PAY-142', '@regression'] }, async ({ token, accountsApi, transfersApi }) => {
      // Precondition: ACC-A-CUR balance 200,000.00, DAY-0 (reset hook)
      expect(await accountsApi.balanceOf(src.id), 'Precondition: source balance').toBe(200000);
      // Step 1: Get OTP -> OTP received (QA fixed OTP hook)
      // Step 2: Send REQ-BASE amount 50,000.00 -> 201
      // The case adds "(if the fee counts toward the single limit, TBD (Q1))"; A2: the limit value itself is allowed.
      const res = await transfersApi.create(reqBase({ amount: 50000.0 }), { authorization: `Bearer ${token}` });
      expect(res.status()).toBe(201);
    });

  test('PAY-142-EDGE-03 Transfer that brings the day\'s total to exactly 100,000.00 is accepted',
    { tag: ['@PAY-142', '@regression'] }, async ({ token, accountsApi, transfersApi }) => {
      const auth = { authorization: `Bearer ${token}` };
      // Precondition: ACC-A-CUR balance 200,000.00 and DAY-60K = 50,000.00 + 10,000.00 already transferred today
      expect(await accountsApi.balanceOf(src.id), 'Precondition: source balance').toBe(200000);
      for (const amount of [50000.0, 10000.0]) {
        const setup = await transfersApi.create(reqBase({ amount }), auth);
        expect(setup.status(), `Precondition DAY-60K: setup transfer of ${amount.toFixed(2)}`).toBe(201);
      }
      // Step 1: Get OTP -> OTP received (QA fixed OTP hook)
      // Step 2: Send REQ-BASE amount 40,000.00 -> 201 (case: "if the fee counts toward the daily limit, TBD (Q1)")
      const res = await transfersApi.create(reqBase({ amount: 40000.0 }), auth);
      expect(res.status()).toBe(201);
      // Step 3: Get a new OTP and send REQ-BASE amount 0.01 -> 422; daily limit reached
      const over = await transfersApi.create(reqBase({ amount: 0.01 }), auth);
      expect(over.status()).toBe(422);
      // ASSERTX: TBD (Q5) error identifies the daily limit
    });
});
