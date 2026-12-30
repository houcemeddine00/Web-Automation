import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';
import { HeaderComponent } from './components/header.component';

export class ProductPage extends BasePage {
  protected readonly path = '/inventory-item.html';

  readonly header: HeaderComponent;

  private readonly name: Locator;
  private readonly backButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.name = page.getByTestId('inventory-item-name');
    this.backButton = page.getByRole('button', { name: 'Back to products' });
  }

  async backToProducts(): Promise<void> {
    await this.backButton.click();
  }

  async expectLoaded(): Promise<void> {
    await this.expectUrl(/\/inventory-item\.html\?id=\d+$/);
    await expect(this.backButton).toBeVisible();
  }

  async expectProduct(product: string): Promise<void> {
    await expect(this.name).toHaveText(product);
  }
}
