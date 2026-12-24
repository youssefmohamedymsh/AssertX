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
    await this.password.fill(password);
    await this.submit.click();
  }
}
