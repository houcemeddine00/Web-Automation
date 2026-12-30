import { expect, type Locator, type Page } from '@playwright/test';
import type { Credentials } from '../types';
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  protected readonly path = '/';

  private readonly usernameInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;
  private readonly dismissErrorButton: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByRole('textbox', { name: 'Username' });
    this.passwordInput = page.getByRole('textbox', { name: 'Password' });
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorMessage = page.getByRole('alert');
    this.dismissErrorButton = page.getByRole('button', { name: 'Dismiss error' });
  }

  async login({ username, password }: Credentials): Promise<void> {
    await this.usernameInput.fill(username);
    await this.fillSecret(this.passwordInput, password);
    await this.loginButton.click();
  }

  /** Same as login(), using only the keyboard. */
  async loginWithKeyboard({ username, password }: Credentials): Promise<void> {
    await this.usernameInput.focus();
    await this.usernameInput.fill(username);
    await this.pressKey('Tab');
    await expect(this.passwordInput).toBeFocused();
    await this.fillSecret(this.passwordInput, password);
    await this.pressKey('Enter');
  }

  async dismissError(): Promise<void> {
    await this.dismissErrorButton.click();
  }

  async expectLoaded(): Promise<void> {
    await this.expectAllVisible(this.usernameInput, this.passwordInput, this.loginButton);
    await expect(this.loginButton).toBeEnabled();
  }

  async expectPasswordMasked(): Promise<void> {
    await expect(this.passwordInput).toHaveAttribute('type', 'password');
  }

  async expectError(message: string): Promise<void> {
    await expect(this.errorMessage).toContainText(message);
  }

  async expectNoError(): Promise<void> {
    await expect(this.errorMessage).toBeHidden();
  }
}
