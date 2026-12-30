import { expect, type Locator, type Page } from '@playwright/test';
import { exampleSites } from '../../config/environments';
import { BasePage } from '../base.page';

export class DynamicControlsPage extends BasePage {
  protected readonly path = `${exampleSites.theInternet}/dynamic_controls`;

  private readonly textInput: Locator;
  private readonly enableButton: Locator;
  private readonly disableButton: Locator;

  constructor(page: Page) {
    super(page);
    this.textInput = page.getByRole('textbox');
    this.enableButton = page.getByRole('button', { name: 'Enable' });
    this.disableButton = page.getByRole('button', { name: 'Disable' });
  }

  async enableInput(): Promise<void> {
    await this.enableButton.click();
  }

  async disableInput(): Promise<void> {
    await this.disableButton.click();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.textInput).toBeVisible();
  }

  async expectInputEnabled(): Promise<void> {
    await expect(this.textInput).toBeEnabled();
  }

  async expectInputDisabled(): Promise<void> {
    await expect(this.textInput).toBeDisabled();
  }
}
