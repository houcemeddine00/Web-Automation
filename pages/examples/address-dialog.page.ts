import { expect, type Locator, type Page } from '@playwright/test';
import { exampleSites } from '../../config/environments';
import type { DeliveryAddress } from '../../types';
import { BasePage } from '../base.page';

export class AddressDialogPage extends BasePage {
  protected readonly path = `${exampleSites.ariaPatterns}/dialog-modal/examples/dialog/`;

  private readonly openButton: Locator;
  private readonly dialog: Locator;
  private readonly streetInput: Locator;
  private readonly cancelButton: Locator;
  private readonly confirmation: Locator;

  constructor(page: Page) {
    super(page);
    this.openButton = page.getByRole('button', { name: 'Add Delivery Address' });
    this.dialog = page.getByRole('dialog', { name: 'Add Delivery Address' });
    this.streetInput = this.dialog.getByLabel('Street:');
    this.cancelButton = this.dialog.getByRole('button', { name: 'Cancel' });
    this.confirmation = page.getByRole('dialog', { name: 'Address Added' });
  }

  async openDialog(): Promise<void> {
    await this.openButton.click();
    await expect(this.dialog).toBeVisible();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }

  async addAddress({ street, city, state, zip }: DeliveryAddress): Promise<void> {
    await this.streetInput.fill(street);
    await this.dialog.getByLabel('City:').fill(city);
    await this.dialog.getByLabel('State:').fill(state);
    await this.dialog.getByLabel('Zip:').fill(zip);
    await this.dialog.getByRole('button', { name: 'Add', exact: true }).click();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.openButton).toBeVisible();
  }

  async expectFirstFieldFocused(): Promise<void> {
    await expect(this.streetInput).toBeFocused();
  }

  async expectCancelFocused(): Promise<void> {
    await expect(this.cancelButton).toBeFocused();
  }

  async expectClosed(): Promise<void> {
    await expect(this.dialog).toBeHidden();
  }

  async expectFocusReturned(): Promise<void> {
    await expect(this.openButton).toBeFocused();
  }

  async expectConfirmation(): Promise<void> {
    await expect(this.confirmation).toBeVisible();
  }
}
