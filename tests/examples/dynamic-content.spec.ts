import { test } from '../../hooks/fixtures';

test.describe('Dynamic content', { tag: '@readonly' }, () => {
  test('a loading indicator is shown until the result arrives', async ({ dynamicLoadingPage }) => {
    await dynamicLoadingPage.open();
    await dynamicLoadingPage.expectLoaded();

    await dynamicLoadingPage.start();

    await dynamicLoadingPage.expectLoading();
    await dynamicLoadingPage.expectFinished();
  });

  test('an input changes between disabled and enabled', async ({ dynamicControlsPage }) => {
    await dynamicControlsPage.open();
    await dynamicControlsPage.expectLoaded();
    await dynamicControlsPage.expectInputDisabled();

    await dynamicControlsPage.enableInput();
    await dynamicControlsPage.expectInputEnabled();

    await dynamicControlsPage.disableInput();
    await dynamicControlsPage.expectInputDisabled();
  });
});
