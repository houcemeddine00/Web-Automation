import { products } from '../../data/test-data';
import { test } from '../../hooks/fixtures';

test.describe('Navigation', { tag: '@readonly' }, () => {
  test.use({ sessionRole: 'standard' });

  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.open();
    await dashboardPage.expectLoaded();
  });

  test('side menu opens and closes', async ({ dashboardPage }) => {
    await dashboardPage.header.expectMenuClosed();

    await dashboardPage.header.openMenu();
    await dashboardPage.header.expectMenuOpen();

    await dashboardPage.header.closeMenu();
    await dashboardPage.header.expectMenuClosed();
  });

  test('side menu works with the keyboard', async ({ dashboardPage }) => {
    await dashboardPage.header.toggleMenuWithKeyboard();

    await dashboardPage.header.expectMenuClosed();
  });

  test('menu item "All Items" returns to the dashboard', async ({ dashboardPage, productPage }) => {
    await dashboardPage.openProduct(products.backpack);
    await productPage.expectLoaded();

    await productPage.header.goToAllItems();

    await dashboardPage.expectLoaded();
  });

  test('product page opens and links back to the dashboard', async ({
    dashboardPage,
    productPage,
  }) => {
    await dashboardPage.openProduct(products.bikeLight);
    await productPage.expectLoaded();
    await productPage.expectProduct(products.bikeLight);

    await productPage.backToProducts();

    await dashboardPage.expectLoaded();
  });

  test(
    'browser back and forward keep the right page',
    { tag: '@cross-browser' },
    async ({ dashboardPage, productPage }) => {
      await dashboardPage.openProduct(products.backpack);
      await productPage.expectLoaded();

      await productPage.goBack();
      await dashboardPage.expectLoaded();

      await dashboardPage.goForward();
      await productPage.expectLoaded();
      await productPage.expectProduct(products.backpack);
    },
  );
});
