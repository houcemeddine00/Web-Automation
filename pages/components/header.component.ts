import { expect, type Locator, type Page } from '@playwright/test';

/** Header and side menu shown on every page after login. */
export class HeaderComponent {
  private readonly openMenuButton: Locator;
  private readonly closeMenuButton: Locator;
  private readonly menu: Locator;
  private readonly cartButton: Locator;

  constructor(private readonly page: Page) {
    this.openMenuButton = page.getByRole('button', { name: 'Open Menu' });
    this.closeMenuButton = page.getByRole('button', { name: 'Close Menu' });
    this.menu = page.getByRole('banner').getByRole('navigation');
    this.cartButton = page.getByRole('button', { name: /^Cart, / });
  }

  async openMenu(): Promise<void> {
    await this.openMenuButton.click();
    await expect(this.closeMenuButton).toBeVisible();
  }

  async closeMenu(): Promise<void> {
    await this.closeMenuButton.click();
  }

  /** Opens the menu with Enter and closes it with Escape. */
  async toggleMenuWithKeyboard(): Promise<void> {
    await this.openMenuButton.press('Enter');
    await this.expectMenuOpen();
    await this.page.keyboard.press('Escape');
  }

  async goToAllItems(): Promise<void> {
    await this.openMenu();
    await this.menu.getByRole('button', { name: 'All Items' }).click();
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.menu.getByRole('button', { name: 'Logout' }).click();
  }

  async openCart(): Promise<void> {
    await this.cartButton.click();
  }

  async expectVisible(): Promise<void> {
    await expect(this.openMenuButton).toBeVisible();
    await expect(this.cartButton).toBeVisible();
  }

  async expectMenuOpen(): Promise<void> {
    await expect(this.menu.getByRole('button', { name: 'All Items' })).toBeVisible();
    await expect(this.menu.getByRole('link', { name: 'About' })).toBeVisible();
    await expect(this.menu.getByRole('button', { name: 'Logout' })).toBeVisible();
  }

  async expectMenuClosed(): Promise<void> {
    await expect(this.menu).toBeHidden();
  }

  async expectCartCount(count: number): Promise<void> {
    await expect(this.cartButton).toHaveAccessibleName(
      count === 0 ? 'Cart, empty' : `Cart, ${count} items`,
    );
  }
}
