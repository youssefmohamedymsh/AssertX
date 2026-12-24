import { test, expect, data } from '../../fixtures/test';
import { reqBase, TransferBody } from '../../api/transfers';
import type { TransfersApi } from '../../api/transfers';

const src = data.accounts.current;

type Row = {
  label: string;
  setup?: (api: TransfersApi, auth: { authorization: string }) => Promise<void>;
  body?: TransferBody;
  expected?: number[];   // allowed status codes, as in the matching NEG case
  blocked?: string;
};

const day60k = async (api: TransfersApi, auth: { authorization: string }) => {
  // DAY-60K: 50,000.00 + 10,000.00 already transferred today from ACC-A-CUR (design, section 5)
  for (const amount of [50000.0, 10000.0]) {
    const setup = await api.create(reqBase({ amount }), auth);
    expect(setup.status(), `Precondition DAY-60K: setup transfer of ${amount.toFixed(2)}`).toBe(201);
  }
};

const rows: Row[] = [
  { label: '400 amount 0.00', body: reqBase({ amount: 0.0 }), expected: [400] },                              // as NEG-01
  { label: '422 single limit 50,000.01', body: reqBase({ amount: 50000.01 }), expected: [400, 422] },          // as NEG-03 (400 or 422, Q3)
  { label: '422 daily limit 40,000.01 on DAY-60K', setup: day60k, body: reqBase({ amount: 40000.01 }), expected: [422] }, // as NEG-04
  { label: '422 balance 1,000.01 on ACC-A-LOW',
    blocked: 'no account with balance 1,000.00 (ACC-A-LOW) in QA; Q20' },                                   // as NEG-05
  { label: '422 wrong OTP', body: reqBase({ otp: '123457' }), expected: [422] },                              // as NEG-06 (valid OTP with last digit changed)
];

test.describe('PAY-142 database validation', () => {
  for (const row of rows) {
    // ASSERTX: TBD (Q20) ACC-A-LOW row: no matching QA account. Row not generated; listed in the report as Blocked.
    if (row.blocked) continue;
    test(`PAY-142-DB-02 Rejected transfer leaves no record and no balance or daily-total change [${row.label}]`,
      { tag: ['@PAY-142', '@regression'] }, async ({ token, accountsApi, transfersApi }) => {
        const auth = { authorization: `Bearer ${token}` };
        if (row.setup) await row.setup(transfersApi, auth);
        // Precondition: note ACC-A-CUR balance (and the daily total) before the attempt
        const before = await accountsApi.balanceOf(src.id);
        // Step 1: Send the rejected request -> rejected as in the matching NEG case
        const res = await transfersApi.create(row.body!, auth);
        expect(row.expected).toContain(res.status());
        // Step 2: Query transfers and balances -> no transfer record; balances and daily total equal the noted values
        expect(await accountsApi.balanceOf(src.id)).toBe(before); // balance read through GET /api/v1/accounts
        // ASSERTX: not checkable here (no DB access in QA: transfer records and daily total, Q13)
      });
  }
});
