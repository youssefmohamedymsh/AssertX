# Playwright, TypeScript

## Starter layout

In a folder made only for tests, put these files at its root. Inside an app's repository, put them under `e2e/`.

```
e2e/
  package.json            scripts: test, test:headed, report
  playwright.config.ts
  .env.example            BASE_URL=<qa url>, API_URL=, TEST_USER=, TEST_PASSWORD= (secrets empty)
  .gitignore              node_modules, test-results, playwright-report, .env
  config/env.ts           reads TEST_ENV and process.env, fails fast on missing values
  pages/                  one class per page
  api/                    small API clients
  fixtures/test.ts        extends `test` with page objects, an API client and a signed-in page
  data/                   JSON test data
  tests/<area>/*.spec.ts  UI tests
  tests/api/*.api.spec.ts API tests
  README.md
```

Packages (ask first): `@playwright/test`, `dotenv`; then `npx playwright install chromium` (browsers download; name it).

## playwright.config.ts

```ts
import { defineConfig, devices } from '@playwright/test';
import 'dotenv/config';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,            // set workers: 1 when tests share one user or reset shared data
  retries: process.env.CI ? 1 : 0,
  reporter: [['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]],
  use: {
    baseURL: process.env.BASE_URL,
    trace: 'off',                  // traces record request bodies, headers and typed passwords; turn on locally only, never share
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
```

## config/env.ts

```ts
function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var ${name}. See .env.example`);
  return v;
}
export const env = {
  baseUrl: required('BASE_URL'),
  apiUrl: process.env.API_URL ?? required('BASE_URL'),
  user: required('TEST_USER'),
  password: required('TEST_PASSWORD'),
};
```

## Page object

```ts
import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly username: Locator; readonly password: Locator; readonly submit: Locator;
  constructor(private page: Page) {
    this.username = page.getByLabel('Username');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }
  async goto() { await this.page.goto('/'); }
  async signIn(user: string, password: string) {
    await this.username.fill(user); await this.password.fill(password); await this.submit.click();
  }
}
```

## Fixture

```ts
import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { env } from '../config/env';

export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
});
export { expect } from '@playwright/test';
export { env };
```

## A UI test from a case

```ts
import { test, expect, env } from '../../fixtures/test';

test('PAY-142-HP-01 Transfer succeeds within limits', { tag: ['@PAY-142', '@regression'] }, async ({ page, loginPage }) => {
  await loginPage.goto();
  await loginPage.signIn(env.user, env.password);
  // Step 1: Open transfer form -> accounts listed
  await expect(page.getByLabel('From account')).toBeVisible();
  // Step 2: Enter 100.00 and continue -> summary shows amount
  await page.getByLabel('Amount (EGP)').fill('100.00');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByText('100.00 EGP', { exact: true })).toBeVisible();
});
```

Data sets: loop over an array and create one `test()` per value, with the value in the title.

## API test

```ts
import { test, expect } from '@playwright/test';
import { env } from '../../config/env';

test('PAY-142-NEG-02 Amount 0 is rejected', async ({ request }) => {
  const login = await request.post(`${env.apiUrl}/api/login`, { data: { username: env.user, password: env.password } });
  const { token } = await login.json();
  const res = await request.post(`${env.apiUrl}/api/v1/transfers/preview`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { sourceAccountId: 'ACC-CUR-001', beneficiaryId: 'BEN-01', amount: 0, currency: 'EGP' },
  });
  expect(res.status()).toBe(400);
});
```

Put repeated API calls (sign-in, reset) in `api/` clients or a fixture.

## Run

`npx playwright test`, one file: `npx playwright test tests/transfers/transfer.spec.ts`, by tag: `--grep @PAY-142`, report: `npx playwright show-report`.

CI on Azure DevOps: `azure-pipelines.yml` with `npm ci`, `npx playwright install --with-deps chromium`, `npx playwright test`, then publish `test-results/junit.xml` with `PublishTestResults@2` and the `playwright-report` folder as an artifact.
