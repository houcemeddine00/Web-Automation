import { invalidCustomers, products, validCustomer } from '../../data/test-data';
import { test } from '../../hooks/fixtures';

test.describe('Cart and checkout', () => {
  test.use({ sessionRole: 'standard' });

  test('a new cart is empty', { tag: '@readonly' }, async ({ cartPage }) => {
    await cartPage.open();

    await cartPage.expectLoaded();
    await cartPage.expectEmpty();
  });

  test.describe('with a product in the cart', () => {
    test.beforeEach(async ({ dashboardPage, cartPage, checkoutPage }) => {
      await dashboardPage.open();
      await dashboardPage.addToCart(products.backpack);
      await dashboardPage.header.openCart();
      await cartPage.expectLoaded();
      await cartPage.expectItems([products.backpack]);
      await cartPage.startCheckout();
      await checkoutPage.expectLoaded();
    });

    test('accepts valid customer information', { tag: '@smoke' }, async ({ checkoutPage }) => {
      await checkoutPage.submit(validCustomer);

      await checkoutPage.expectOverview();
    });

    for (const { scenario, customer, error } of invalidCustomers) {
      test(`shows an error when ${scenario}`, async ({ checkoutPage }) => {
        await checkoutPage.submit(customer);

        await checkoutPage.expectError(error);
        await checkoutPage.expectLoaded();
      });
    }
  });
});
