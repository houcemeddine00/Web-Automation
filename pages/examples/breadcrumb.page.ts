import { expect, type Locator, type Page } from '@playwright/test';
import { exampleSites } from '../../config/environments';
import { BasePage } from '../base.page';

export class BreadcrumbPage extends BasePage {
  protected readonly path = `${exampleSites.ariaPatterns}/breadcrumb/examples/breadcrumb/`;

  private readonly links: Locator;

  constructor(page: Page) {
    super(page);
    this.links = page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link');
  }

  async followCrumb(name: string): Promise<void> {
    await this.links.filter({ hasText: name }).click();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.links.first()).toBeVisible();
  }

  async expectTrail(names: string[]): Promise<void> {
    await expect(this.links).toHaveText(names);
  }

  async expectCurrentPage(name: string): Promise<void> {
    await expect(this.links.filter({ hasText: name })).toHaveAttribute('aria-current', 'page');
  }
}
