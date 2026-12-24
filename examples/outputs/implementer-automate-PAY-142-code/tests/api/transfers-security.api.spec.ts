import { randomUUID } from 'node:crypto';
import { test, expect, data } from '../../fixtures/test';
import { reqBase } from '../../api/transfers';

const src = data.accounts.current;

// SEC-01 data set. Each row is one test; the case passes only when every row passes.
const authRows: { label: string; header: () => string | null; notCheckable?: string }[] = [
  { label: 'header absent', header: () => null },
  { label: 'TOKEN-INVALID', header: () => `Bearer ${randomUUID()}` }, // random string, as in the design's test data
  { label: 'TOKEN-EXPIRED', header: () => null,
    notCheckable: 'no way to get an expired token for TEST_USER in QA (no token-expiry hook), Q18' },
  { label: 'Bearer (empty)', header: () => 'Bearer ' },
];

test.describe('PAY-142 security', () => {
  for (const row of authRows) {
    // ASSERTX: not checkable here (TOKEN-EXPIRED: no expired-token hook in QA). Row not generated; listed in the report.
    if (row.notCheckable) continue;
    test(`PAY-142-SEC-01 Request without a valid bearer token is rejected with 401 [${row.label}]`,
      { tag: ['@PAY-142', '@regression'] }, async ({ accountsApi, transfersApi }) => {
        const before = await accountsApi.balanceOf(src.id);
        // Step 1: Send REQ-BASE with the Authorization value -> 401
        const res = await transfersApi.create(reqBase(), { authorization: row.header() });
        expect(res.status()).toBe(401);
        // Step 2: Check state -> nothing changed (balance via GET /api/v1/accounts;
        // no transfer created and daily total: ASSERTX: not checkable here (no endpoint, no DB access, Q13))
        expect(await accountsApi.balanceOf(src.id)).toBe(before);
      });
  }

  test('PAY-142-SEC-02 Customer cannot send from another customer\'s account',
    { tag: ['@PAY-142', '@regression'] }, async ({ token, transfersApi }) => {
      // Step 1: Get OTP for USER-A (QA fixed OTP hook) and send REQ-BASE from ACC-B-CUR (QA: ACC-CUR-777)
      // -> 403; body shows no balance, name or other data of ACC-B-CUR
      const res = await transfersApi.create(reqBase({ sourceAccountId: data.accounts.otherCustomer.id }),
        { authorization: `Bearer ${token}` });
      expect(res.status()).toBe(403);
      const keys: string[] = [];
      const walk = (v: unknown) => {
        if (v && typeof v === 'object') for (const [k, child] of Object.entries(v)) { keys.push(k); walk(child); }
      };
      walk(await res.json().catch(() => ({})));
      expect(keys.filter((k) => /balance/i.test(k)), 'no balance in the 403 body').toEqual([]);
      expect(keys.filter((k) => /name/i.test(k)), 'no name in the 403 body').toEqual([]);
      // "or other data": ASSERTX: TBD (Q19) which fields count as other account data
      // Step 2: Check ACC-B-CUR -> balance unchanged; no transfer created
      // ASSERTX: not checkable here (no credentials for the other customer and no DB access, Q13)
    });
});
