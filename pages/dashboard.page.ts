import { expect, type Locator, type Page } from '@playwright/test';
import type { SortOption } from '../types';
import { parsePrice } from '../utils/test-helpers';
import { BasePage } from './base.page';
import { HeaderComponent } from './components/header.component';

/** SauceDemo's landing page after login: the product catalogue. */
export class DashboardPage extends BasePage {
  protected readonly path = '/inventory.html';

  readonly header: HeaderComponent;

  private readonly title: Locator;
  private readonly sortDropdown: Locator;
  private readonly productCards: Locator;
  private readonly productNames: Locator;
  private readonly productPrices: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.title = page.getByTestId('title');
    this.sortDropdown = page.getByRole('combobox', { name: 'Sort products' });
    this.productCards = page.getByTestId('inventory-item');
    this.productNames = page.getByTestId('inventory-item-name');
    this.productPrices = page.getByTestId('inventory-item-price');
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortDropdown.selectOption({ label: option });
  }

  async addToCart(product: string): Promise<void> {
    await this.addButton(product).click();
  }

  async removeFromCart(product: string): Promise<void> {
    await this.removeButton(product).click();
  }

  async openProduct(product: string): Promise<void> {
    await this.productCard(product).getByText(product, { exact: true }).click();
  }

  async getProductNames(): Promise<string[]> {
    return this.productNames.allTextContents();
  }

  async getProductPrices(): Promise<number[]> {
    return (await this.productPrices.allTextContents()).map(parsePrice);
  }

  async expectLoaded(): Promise<void> {
    await this.expectUrl();
    await expect(this.title).toHaveText('Products');
    await this.expectAllVisible(this.sortDropdown, this.productCards.first());
  }

  async expectProductCount(count: number): Promise<void> {
    await expect(this.productCards).toHaveCount(count);
  }

  async expectSortOption(option: SortOption): Promise<void> {
    await expect(this.sortDropdown.getByRole('option', { name: option })).toHaveJSProperty(
      'selected',
      true,
    );
  }

  async expectProductNames(names: string[]): Promise<void> {
    await expect(this.productNames).toHaveText(names);
  }

  async expectProductPrices(prices: number[]): Promise<void> {
    await expect.poll(() => this.getProductPrices()).toEqual(prices);
  }

  async expectInCart(product: string): Promise<void> {
    await expect(this.removeButton(product)).toBeVisible();
    await expect(this.addButton(product)).toBeHidden();
  }

  async expectNotInCart(product: string): Promise<void> {
    await expect(this.addButton(product)).toBeEnabled();
    await expect(this.removeButton(product)).toBeHidden();
  }

  /** Fails when content is wider than the screen and forces sideways scrolling. */
  async expectNoHorizontalOverflow(): Promise<void> {
    await expect
      .poll(() =>
        this.page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      )
      .toBeLessThanOrEqual(0);
  }

  private productCard(product: string): Locator {
    return this.productCards.filter({ has: this.page.getByText(product, { exact: true }) });
  }

  private addButton(product: string): Locator {
    return this.productCard(product).getByRole('button', { name: 'Add to cart' });
  }

  private removeButton(product: string): Locator {
    return this.productCard(product).getByRole('button', { name: 'Remove' });
  }
}
