import { deliveryAddress } from '../../data/test-data';
import { test } from '../../hooks/fixtures';

test.describe('Modal dialog', { tag: '@readonly' }, () => {
  test.beforeEach(async ({ addressDialogPage }) => {
    await addressDialogPage.open();
    await addressDialogPage.expectLoaded();
    await addressDialogPage.openDialog();
  });

  test('submitting the form shows a confirmation', async ({ addressDialogPage }) => {
    await addressDialogPage.addAddress(deliveryAddress);

    await addressDialogPage.expectConfirmation();
  });

  test('Cancel closes it', async ({ addressDialogPage }) => {
    await addressDialogPage.cancel();

    await addressDialogPage.expectClosed();
  });

  test('Escape closes it and returns focus to the button', async ({ addressDialogPage }) => {
    await addressDialogPage.pressKey('Escape');

    await addressDialogPage.expectClosed();
    await addressDialogPage.expectFocusReturned();
  });

  test('Tab cannot leave it', async ({ addressDialogPage }) => {
    await addressDialogPage.expectFirstFieldFocused();

    await addressDialogPage.pressKey('Shift+Tab');
    await addressDialogPage.expectCancelFocused();

    await addressDialogPage.pressKey('Tab');
    await addressDialogPage.expectFirstFieldFocused();
  });
});
