import { expect, type Locator, type Page } from '@playwright/test';
import type { CustomerInformation } from '../types';
import { BasePage } from './base.page';

/** The "Your Information" form, first step of checkout. */
export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout-step-one.html';

  private readonly title: Locator;
  private readonly firstNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly postalCodeInput: Locator;
  private readonly continueButton: Locator;
  private readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('title');
    this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
    this.postalCodeInput = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.errorMessage = page.getByRole('alert');
  }

  async submit({ firstName, lastName, postalCode }: CustomerInformation): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
    await this.continueButton.click();
  }

  async expectLoaded(): Promise<void> {
    await this.expectUrl();
    await expect(this.title).toHaveText('Checkout: Your Information');
  }

  async expectError(message: string): Promise<void> {
    await expect(this.errorMessage).toContainText(message);
  }

  async expectOverview(): Promise<void> {
    await this.expectUrl('/checkout-step-two.html');
    await expect(this.title).toHaveText('Checkout: Overview');
  }
}
