import { Page, Locator } from '@playwright/test';

// Selectors checked in the served HTML of http://localhost:4010 (static markup).
export class LoginPage {
  readonly username: Locator; readonly password: Locator; readonly submit: Locator; readonly error: Locator;
  constructor(private page: Page) {
    this.username = page.getByLabel('Username');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
    this.error = page.locator('#login-error');
  }
  async goto() { await this.page.goto('/'); }
  async signIn(user: string, password: string) {
    await this.username.fill(user);
    // Not fill(): Playwright writes a filled value into the HTML report as the step's title.
    await this.password.evaluate((el, v) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(el, v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }, password);
    await this.submit.click();
  }
}
