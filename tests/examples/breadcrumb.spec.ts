import { test } from '../../hooks/fixtures';

test.describe('Breadcrumb', { tag: '@readonly' }, () => {
  test.beforeEach(async ({ breadcrumbPage }) => {
    await breadcrumbPage.open();
    await breadcrumbPage.expectLoaded();
  });

  test('shows the full trail and marks the current page', async ({ breadcrumbPage }) => {
    await breadcrumbPage.expectTrail([
      'WAI-ARIA Authoring Practices Guide (APG)',
      'Patterns',
      'Breadcrumb Pattern',
      'Breadcrumb Example',
    ]);
    await breadcrumbPage.expectCurrentPage('Breadcrumb Example');
  });

  test('a parent crumb opens the parent page', async ({ breadcrumbPage }) => {
    await breadcrumbPage.followCrumb('Breadcrumb Pattern');

    await breadcrumbPage.expectUrl(/\/patterns\/breadcrumb\/$/);
  });
});
