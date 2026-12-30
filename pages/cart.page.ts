import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  protected readonly path = '/cart.html';

  private readonly title: Locator;
  private readonly itemNames: Locator;
  private readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('title');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async startCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  async expectLoaded(): Promise<void> {
    await this.expectUrl();
    await expect(this.title).toHaveText('Your Cart');
  }

  async expectItems(products: string[]): Promise<void> {
    await expect(this.itemNames).toHaveText(products);
  }

  async expectEmpty(): Promise<void> {
    await expect(this.itemNames).toHaveCount(0);
  }
}
