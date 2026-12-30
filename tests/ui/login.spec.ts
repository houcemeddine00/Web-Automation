import { rejectedLogins } from '../../data/test-data';
import { getCredentials } from '../../data/users';
import { test } from '../../hooks/fixtures';

// These tests type real credentials, and a trace records every typed value.
test.use({ trace: 'off' });

test.describe('Login', { tag: '@readonly' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('shows a ready login form with a masked password', async ({ loginPage }) => {
    await loginPage.expectLoaded();
    await loginPage.expectPasswordMasked();
    await loginPage.expectNoError();
  });

  test(
    'opens the dashboard with valid credentials',
    { tag: ['@smoke', '@cross-browser'] },
    async ({ loginPage, dashboardPage }) => {
      await loginPage.login(getCredentials('standard'));

      await dashboardPage.expectLoaded();
    },
  );

  test(
    'can be completed with the keyboard only',
    { tag: '@cross-browser' },
    async ({ loginPage, dashboardPage }) => {
      await loginPage.loginWithKeyboard(getCredentials('standard'));

      await dashboardPage.expectLoaded();
    },
  );

  for (const { scenario, credentials, error } of rejectedLogins) {
    test(`is rejected: ${scenario}`, async ({ loginPage }) => {
      await loginPage.login(credentials());

      await loginPage.expectError(error);
      await loginPage.expectUrl();
    });
  }

  test('hides the error once it is dismissed', async ({ loginPage }) => {
    await loginPage.login({ username: '', password: '' });
    await loginPage.expectError('Username is required');

    await loginPage.dismissError();

    await loginPage.expectNoError();
  });

  test('is required before the dashboard can be opened', async ({ loginPage, dashboardPage }) => {
    await dashboardPage.open();

    await loginPage.expectLoaded();
    await loginPage.expectError("You can only access '/inventory.html' when you are logged in");
  });
});
