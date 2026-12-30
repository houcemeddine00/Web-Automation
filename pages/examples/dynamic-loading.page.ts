import { expect, type Locator, type Page } from '@playwright/test';
import { exampleSites } from '../../config/environments';
import { BasePage } from '../base.page';

export class DynamicLoadingPage extends BasePage {
  protected readonly path = `${exampleSites.theInternet}/dynamic_loading/1`;

  private readonly startButton: Locator;
  private readonly loadingIndicator: Locator;
  private readonly result: Locator;

  constructor(page: Page) {
    super(page);
    this.startButton = page.getByRole('button', { name: 'Start' });
    this.loadingIndicator = page.getByText('Loading...');
    this.result = page.getByRole('heading', { name: 'Hello World!' });
  }

  async start(): Promise<void> {
    await this.startButton.click();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.startButton).toBeVisible();
    await expect(this.result).toBeHidden();
  }

  async expectLoading(): Promise<void> {
    await expect(this.loadingIndicator).toBeVisible();
  }

  async expectFinished(): Promise<void> {
    await expect(this.result).toBeVisible();
    await expect(this.loadingIndicator).toBeHidden();
  }
}
