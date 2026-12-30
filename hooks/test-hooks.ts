import type { Page, TestInfo } from '@playwright/test';
import { logger, redactSecrets } from '../utils/logger';

/**
 * Playwright saves the page's content, typed passwords included, with every
 * failure. This runs before that file is written.
 */
async function removeSecrets(page: Page, testInfo: TestInfo): Promise<void> {
  for (const error of testInfo.errors) {
    for (const [key, value] of Object.entries(error)) {
      if (typeof value === 'string') Object.assign(error, { [key]: redactSecrets(value) });
    }
  }

  if (page.isClosed()) return;
  await page
    .evaluate(() => {
      for (const input of document.querySelectorAll<HTMLInputElement>('input[type="password"]')) {
        input.value = '';
      }
    })
    .catch((error: Error) => logger.warn(`Password fields were not cleared: ${error.message}`));
}

/**
 * Runs around every test. Playwright already handles screenshots, traces and
 * videos, so this only adds the browser's own errors and keeps secrets out.
 */
export async function testLifecycle(
  { page }: { page: Page },
  use: () => Promise<void>,
  testInfo: TestInfo,
): Promise<void> {
  const label = `[${testInfo.project.name}] ${testInfo.titlePath.slice(1).join(' > ')}`;
  const browserErrors: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') browserErrors.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => browserErrors.push(`uncaught: ${error.message}`));

  await use();

  if (testInfo.status === testInfo.expectedStatus) return;

  await removeSecrets(page, testInfo);

  logger.error(`${testInfo.status}: ${label} (attempt ${testInfo.retry + 1})`);
  if (browserErrors.length > 0) {
    await testInfo.attach('browser-errors', {
      body: redactSecrets(browserErrors.join('\n')),
      contentType: 'text/plain',
    });
  }
}
