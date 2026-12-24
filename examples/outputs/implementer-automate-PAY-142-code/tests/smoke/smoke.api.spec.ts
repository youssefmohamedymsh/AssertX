import { test, expect, data } from '../../fixtures/test';

// Smoke: config, API sign-in, an authenticated call and reporting work.
test('SMOKE API sign-in and accounts list', { tag: ['@smoke'] }, async ({ accountsApi }) => {
  const accounts = await accountsApi.list();
  expect(accounts.map((a) => a.id)).toContain(data.accounts.current.id);
});
