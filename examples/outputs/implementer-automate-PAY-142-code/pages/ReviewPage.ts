import { Page, Locator } from '@playwright/test';

// "Review transfer" section: summary plus the one-time password form (same screen in the web build).
// The <dd> elements are static (checked in the served HTML); their text is filled by script.
export class ReviewPage {
  readonly heading: Locator; readonly source: Locator; readonly beneficiary: Locator; readonly iban: Locator;
  readonly amount: Locator; readonly fee: Locator; readonly totalDebit: Locator;
  readonly otp: Locator; readonly confirm: Locator; readonly error: Locator;
  constructor(private page: Page) {
    this.heading = page.getByRole('heading', { name: 'Review transfer' });
    this.source = page.locator('#s-source');
    this.beneficiary = page.locator('#s-beneficiary');
    this.iban = page.locator('#s-iban');
    this.amount = page.locator('#s-amount');
    this.fee = page.locator('#s-fee');
    this.totalDebit = page.locator('#s-total');
    this.otp = page.getByLabel('One-time password');
    this.confirm = page.getByRole('button', { name: 'Confirm transfer' });
    this.error = page.locator('#otp-error');
  }
  async submitOtp(otp: string) {
    await this.otp.fill(otp);
    await this.confirm.click();
  }
}
