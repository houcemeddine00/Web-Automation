import { catalogueSize, products, viewports } from '../../data/test-data';
import { sessionRoles } from '../../data/users';
import { test } from '../../hooks/fixtures';
import type { SortOption } from '../../types';
import { sortNumbers, sortTexts } from '../../utils/test-helpers';

test.describe('Dashboard access by role', { tag: '@readonly' }, () => {
  for (const role of sessionRoles) {
    test.describe(role, () => {
      test.use({ sessionRole: role });

      test(`${role} user sees the full catalogue`, async ({ dashboardPage }) => {
        await dashboardPage.open();

        await dashboardPage.expectLoaded();
        await dashboardPage.expectProductCount(catalogueSize);
      });
    });
  }
});

test.describe('Dashboard', () => {
  test.use({ sessionRole: 'standard' });

  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.open();
    await dashboardPage.expectLoaded();
  });

  test(
    'shows the header with an empty cart',
    { tag: ['@smoke', '@readonly'] },
    async ({ dashboardPage }) => {
      await dashboardPage.header.expectVisible();
      await dashboardPage.header.expectCartCount(0);
    },
  );

  const nameSorts: { option: SortOption; order: 'asc' | 'desc' }[] = [
    { option: 'Name (A to Z)', order: 'asc' },
    { option: 'Name (Z to A)', order: 'desc' },
  ];
  for (const { option, order } of nameSorts) {
    test(`sorts by ${option}`, { tag: '@readonly' }, async ({ dashboardPage }) => {
      const expected = sortTexts(await dashboardPage.getProductNames(), order);

      await dashboardPage.sortBy(option);

      await dashboardPage.expectSortOption(option);
      await dashboardPage.expectProductNames(expected);
    });
  }

  const priceSorts: { option: SortOption; order: 'asc' | 'desc' }[] = [
    { option: 'Price (low to high)', order: 'asc' },
    { option: 'Price (high to low)', order: 'desc' },
  ];
  for (const { option, order } of priceSorts) {
    test(`sorts by ${option}`, { tag: '@readonly' }, async ({ dashboardPage }) => {
      const expected = sortNumbers(await dashboardPage.getProductPrices(), order);

      await dashboardPage.sortBy(option);

      await dashboardPage.expectSortOption(option);
      await dashboardPage.expectProductPrices(expected);
    });
  }

  test(
    'adds and removes a product from the cart',
    { tag: ['@smoke', '@cross-browser'] },
    async ({ dashboardPage }) => {
      await dashboardPage.expectNotInCart(products.backpack);

      await dashboardPage.addToCart(products.backpack);
      await dashboardPage.expectInCart(products.backpack);
      await dashboardPage.header.expectCartCount(1);

      await dashboardPage.removeFromCart(products.backpack);
      await dashboardPage.expectNotInCart(products.backpack);
      await dashboardPage.header.expectCartCount(0);
    },
  );
});

test.describe('Dashboard on small screens', { tag: ['@readonly', '@cross-browser'] }, () => {
  test.use({ sessionRole: 'standard' });

  for (const { device, viewport } of viewports) {
    test.describe(device, () => {
      test.use({ viewport });

      test(`fits a ${device} screen and keeps the menu usable`, async ({ dashboardPage }) => {
        await dashboardPage.open();

        await dashboardPage.expectLoaded();
        await dashboardPage.expectNoHorizontalOverflow();
        await dashboardPage.header.openMenu();
        await dashboardPage.header.expectMenuOpen();
      });
    });
  }
});
