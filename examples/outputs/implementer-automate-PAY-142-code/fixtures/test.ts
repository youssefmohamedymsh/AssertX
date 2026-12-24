import { test as base } from '@playwright/test';
import { env } from '../config/env';
import { data } from '../data/testData';
import { LoginPage } from '../pages/LoginPage';
import { TransferPage } from '../pages/TransferPage';
import { ReviewPage } from '../pages/ReviewPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';
import { apiLogin } from '../api/auth';
import { AccountsApi } from '../api/accounts';
import { TransfersApi } from '../api/transfers';
import { resetTestData } from '../api/testHooks';

type Fixtures = {
  resetData: void;
  token: string;
  accountsApi: AccountsApi;
  transfersApi: TransfersApi;
  loginPage: LoginPage;
  transferPage: TransferPage;
  reviewPage: ReviewPage;
  confirmationPage: ConfirmationPage;
  signedInPage: TransferPage;
};

export const test = base.extend<Fixtures>({
  // Every test starts from reset QA data, so no test depends on another or on run order.
  resetData: [async ({ request }, use) => { await resetTestData(request); await use(); }, { auto: true }],
  token: async ({ request }, use) => { await use(await apiLogin(request)); },
  accountsApi: async ({ request, token }, use) => { await use(new AccountsApi(request, token)); },
  transfersApi: async ({ request }, use) => { await use(new TransfersApi(request)); },
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
  transferPage: async ({ page }, use) => { await use(new TransferPage(page)); },
  reviewPage: async ({ page }, use) => { await use(new ReviewPage(page)); },
  confirmationPage: async ({ page }, use) => { await use(new ConfirmationPage(page)); },
  signedInPage: async ({ loginPage, transferPage }, use) => {
    await loginPage.goto();
    await loginPage.signIn(env.user, env.password);
    await use(transferPage);
  },
});

export { expect } from '@playwright/test';
export { env, data };
