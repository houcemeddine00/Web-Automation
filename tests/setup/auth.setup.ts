import { authStatePath, getCredentials, sessionRoles } from '../../data/users';
import { test as setup } from '../../hooks/fixtures';

for (const role of sessionRoles) {
  setup(`save the ${role} session`, async ({ page, loginPage, dashboardPage }) => {
    await loginPage.open();
    await loginPage.login(getCredentials(role));
    await dashboardPage.expectLoaded();

    await page.context().storageState({ path: authStatePath(role) });
  });
}
