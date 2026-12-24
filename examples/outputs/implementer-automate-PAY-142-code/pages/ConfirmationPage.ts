import { Page, Locator } from '@playwright/test';

// "Transfer completed" section. Static selectors checked in the served HTML.
export class ConfirmationPage {
  readonly heading: Locator; readonly reference: Locator; readonly availableBalance: Locator; readonly again: Locator;
  constructor(private page: Page) {
    this.heading = page.getByRole('heading', { name: 'Transfer completed' });
    this.reference = page.getByTestId('reference');
    this.availableBalance = page.getByTestId('available-balance');
    this.again = page.getByRole('button', { name: 'Make another transfer' });
  }
}
