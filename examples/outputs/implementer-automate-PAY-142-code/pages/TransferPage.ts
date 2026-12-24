import { Page, Locator } from '@playwright/test';

// "Send money" section. Static selectors checked in the served HTML.
export class TransferPage {
  readonly heading: Locator; readonly source: Locator; readonly beneficiary: Locator;
  readonly amount: Locator; readonly continueButton: Locator; readonly error: Locator;
  constructor(private page: Page) {
    this.heading = page.getByRole('heading', { name: 'Send money' });
    this.source = page.getByLabel('From account');
    this.beneficiary = page.getByLabel('To beneficiary');
    this.amount = page.getByLabel('Amount (EGP)');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.error = page.locator('#transfer-error');
  }
  // ASSERTX: unverified selector. The <option> elements are built by script after sign-in
  // (value = account or beneficiary id from the API); not yet seen in a browser.
  async selectSource(accountId: string) { await this.source.selectOption(accountId); }
  async selectBeneficiary(beneficiaryId: string) { await this.beneficiary.selectOption(beneficiaryId); }
  sourceOption(accountId: string): Locator { return this.source.locator(`option[value="${accountId}"]`); } // ASSERTX: unverified selector
  async enterAmountAndContinue(amount: string) {
    await this.amount.fill(amount);
    await this.continueButton.click();
  }
}
