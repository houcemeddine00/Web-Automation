import { test } from '../../hooks/fixtures';
import { DashboardPage } from '../../pages/dashboard.page';

test.describe('Session', { tag: '@readonly' }, () => {
  test.use({ sessionRole: 'standard' });

  test.beforeEach(async ({ dashboardPage }) => {
    await dashboardPage.open();
    await dashboardPage.expectLoaded();
  });

  test('survives a page reload', async ({ dashboardPage }) => {
    await dashboardPage.reload();

    await dashboardPage.expectLoaded();
  });

  test('is shared with a new tab', async ({ context }) => {
    const secondTab = new DashboardPage(await context.newPage());

    await secondTab.open();

    await secondTab.expectLoaded();
  });

  test(
    'ends on logout',
    { tag: ['@smoke', '@cross-browser'] },
    async ({ dashboardPage, loginPage }) => {
      await dashboardPage.header.logout();
      await loginPage.expectLoaded();

      await dashboardPage.open();

      await loginPage.expectError('when you are logged in');
    },
  );
});
