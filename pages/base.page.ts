import { expect, type Locator, type Page } from '@playwright/test';

/** Behaviour every page shares. Anything specific to one page belongs in its own class. */
export abstract class BasePage {
  /** Path relative to baseURL, or an absolute URL for pages on another site. */
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  /** Asserts the element that proves this page is ready to use. */
  abstract expectLoaded(): Promise<void>;

  async open(): Promise<void> {
    // The locator assertions that follow wait for the UI, so there is no need
    // to also wait for every image and third-party script.
    await this.page.goto(this.path, { waitUntil: 'domcontentloaded' });
  }

  async reload(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }

  async goBack(): Promise<void> {
    await this.page.goBack();
  }

  async goForward(): Promise<void> {
    await this.page.goForward();
  }

  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  async expectUrl(url: string | RegExp = this.path): Promise<void> {
    await expect(this.page).toHaveURL(url);
  }

  /**
   * Types a password or other secret. Playwright prints the value of fill() in
   * the report's step list, even for passing tests, so secrets must not use it.
   */
  protected async fillSecret(input: Locator, secret: string): Promise<void> {
    await expect(input).toBeEditable();
    await input.evaluate((element, value) => {
      // React only notices the change when the native setter is used.
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(
        element,
        value,
      );
      element.dispatchEvent(new Event('input', { bubbles: true }));
    }, secret);
  }

  protected async expectAllVisible(...locators: Locator[]): Promise<void> {
    for (const locator of locators) {
      await expect(locator).toBeVisible();
    }
  }
}
