import { test as base } from '@playwright/test';
import { authStatePath } from '../data/users';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { DashboardPage } from '../pages/dashboard.page';
import { AddressDialogPage } from '../pages/examples/address-dialog.page';
import { BreadcrumbPage } from '../pages/examples/breadcrumb.page';
import { DataTablePage } from '../pages/examples/data-table.page';
import { DynamicControlsPage } from '../pages/examples/dynamic-controls.page';
import { DynamicLoadingPage } from '../pages/examples/dynamic-loading.page';
import { LoginPage } from '../pages/login.page';
import { ProductPage } from '../pages/product.page';
import type { SessionRole } from '../types';
import { testLifecycle } from './test-hooks';

interface Options {
  /** Who the browser is logged in as. Set it with test.use({ sessionRole: 'standard' }). */
  sessionRole: SessionRole | 'guest';
}

interface Pages {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
}

interface ExamplePages {
  dataTablePage: DataTablePage;
  addressDialogPage: AddressDialogPage;
  breadcrumbPage: BreadcrumbPage;
  dynamicLoadingPage: DynamicLoadingPage;
  dynamicControlsPage: DynamicControlsPage;
}

export const test = base.extend<Options & Pages & ExamplePages & { lifecycle: void }>({
  sessionRole: ['guest', { option: true }],

  storageState: async ({ sessionRole }, use) => {
    await use(sessionRole === 'guest' ? { cookies: [], origins: [] } : authStatePath(sessionRole));
  },

  lifecycle: [testLifecycle, { auto: true }],

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),

  dataTablePage: async ({ page }, use) => use(new DataTablePage(page)),
  addressDialogPage: async ({ page }, use) => use(new AddressDialogPage(page)),
  breadcrumbPage: async ({ page }, use) => use(new BreadcrumbPage(page)),
  dynamicLoadingPage: async ({ page }, use) => use(new DynamicLoadingPage(page)),
  dynamicControlsPage: async ({ page }, use) => use(new DynamicControlsPage(page)),
});

export { expect } from '@playwright/test';
