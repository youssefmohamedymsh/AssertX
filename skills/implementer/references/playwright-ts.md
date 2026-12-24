# Playwright, TypeScript

## Starter layout

In a folder made only for tests, put these files at its root. Inside an app's repository, put them under `e2e/`.

```
e2e/
  package.json            scripts: test, test:headed, report
  playwright.config.ts
  .env.example            BASE_URL=<qa url>, API_URL=, TEST_USER=, TEST_PASSWORD= (secrets empty)
  .gitignore              node_modules, test-results, playwright-report, .env
  config/env.ts           reads process.env, fails fast on missing values; add a TEST_ENV switch for more than one environment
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
  apiUrl: process.env.API_URL || required('BASE_URL'),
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
    await this.username.fill(user);
    await setSecret(this.password, password);
    await this.submit.click();
  }
}

// Not fill(): Playwright writes a filled value into the HTML report as the step's title.
export async function setSecret(field: Locator, value: string) {
  await field.evaluate((el, v) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }, value);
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
import { send } from '../../api/send';

test('PAY-142-NEG-02 Amount 0 is rejected', async ({ request }) => {
  const login = await send(request, 'POST', `${env.apiUrl}/api/login`, { data: { username: env.user, password: env.password } });
  const { token } = await login.json();
  const res = await send(request, 'POST', `${env.apiUrl}/api/v1/transfers/preview`, {
    headers: { Authorization: `Bearer ${token}` },
    data: { sourceAccountId: 'ACC-CUR-001', beneficiaryId: 'BEN-01', amount: 0, currency: 'EGP' },
  });
  expect(res.status()).toBe(400);
});
```

Put repeated API calls (sign-in, reset) in `api/` clients or a fixture. Send every signed request through one helper. When a connection fails, Playwright's error lists the request headers, the bearer token included, and `expect(response).toBeOK()` prints them on a wrong status:

```ts
export async function send(request: APIRequestContext, method: string, url: string, options: object = {}) {
  try {
    return await request.fetch(url, { method, ...options });
  } catch (e) {
    throw new Error(`${method} ${url} got no response: ${String((e as Error).message).split('\n')[0]}`);
  }
}
```

Assert on `res.status()`, not `toBeOK()`. Call something that needs no token first in each test (a reset, a health check, the sign-in), so an app that is down fails before a token is sent.

## Secrets in the report

The helper keeps the token out of the console and the JUnit file. The HTML report can still hold it when a signed request got no connection, because Playwright records the original error with the step. Before sharing `playwright-report/`, check it with a script. A text search of `index.html` finds nothing, because the data inside is zipped:

```js
// node check-report.mjs   (reads the secret names below from the environment, prints only yes or no)
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
try { await import('dotenv/config'); } catch { /* no .env support here: use the shell's variables */ }
const secrets = ['TEST_PASSWORD'].map((n) => process.env[n]).filter(Boolean);
if (!secrets.length) { console.error('No secret is set in the environment, so nothing was checked'); process.exit(2); }
const html = readFileSync('playwright-report/index.html', 'utf8');
const packed = html.match(/data:application\/zip;base64,([A-Za-z0-9+/=]+)/);
if (!packed) { console.error('No packed data found in the report, so nothing was checked'); process.exit(2); }
const z = Buffer.from(packed[1], 'base64');
let text = html;
for (let p = z.indexOf('PK\x01\x02', 0, 'latin1'); p >= 0 && z.readUInt32LE(p) === 0x02014b50; ) {
  const [method, size, name, extra, comment, at] = [z.readUInt16LE(p + 10), z.readUInt32LE(p + 20), z.readUInt16LE(p + 28), z.readUInt16LE(p + 30), z.readUInt16LE(p + 32), z.readUInt32LE(p + 42)];
  const start = at + 30 + z.readUInt16LE(at + 26) + z.readUInt16LE(at + 28);
  const data = z.subarray(start, start + size);
  text += (method === 8 ? inflateRawSync(data) : data).toString('utf8');
  p += 46 + name + extra + comment;
}
const found = secrets.some((s) => text.includes(s)) || /Authorization: Bearer [\w.-]{8,}/i.test(text);
console.log(found ? 'YES: the report holds a password or token. Do not share it.' : 'No password or token found in the report.');
process.exit(found ? 1 : 0);
```

## Run

`npx playwright test`, one file: `npx playwright test tests/transfers/transfer.spec.ts`, by tag: `--grep @PAY-142`, report: `npx playwright show-report`.

CI on Azure DevOps: `azure-pipelines.yml` with `npm ci`, `npx playwright install --with-deps chromium`, `npx playwright test`, then publish `test-results/junit.xml` with `PublishTestResults@2` and the `playwright-report` folder as an artifact.
