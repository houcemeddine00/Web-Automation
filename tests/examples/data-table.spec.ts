import { employeeTable } from '../../data/test-data';
import { expect, test } from '../../hooks/fixtures';
import { sortNumbers } from '../../utils/test-helpers';

const { defaultPageSize, knownEmployee, noMatchTerm, office, totalEmployees } = employeeTable;

test.describe('Data table', { tag: '@readonly' }, () => {
  test.beforeEach(async ({ dataTablePage }) => {
    await dataTablePage.open();
    await dataTablePage.expectLoaded();
  });

  test('shows the first page of employees', async ({ dataTablePage }) => {
    await dataTablePage.expectRowCount(defaultPageSize);
    await dataTablePage.expectSummary(`Showing 1 to ${defaultPageSize} of ${totalEmployees}`);
    await dataTablePage.expectSorted('Name', 'ascending');
    await dataTablePage.expectRow(knownEmployee, 'Junior Technical Author', 'San Francisco');
  });

  test('search finds one employee', async ({ dataTablePage }) => {
    await dataTablePage.search(knownEmployee);

    await dataTablePage.expectRowCount(1);
    await dataTablePage.expectRow(knownEmployee);
  });

  test('search filters the rows by office', async ({ dataTablePage }) => {
    await dataTablePage.search(office);

    await dataTablePage.expectSummary(`filtered from ${totalEmployees} total entries`);
    const offices = await dataTablePage.getColumn('Office');
    expect(new Set(offices)).toEqual(new Set([office]));
  });

  test('search without a match shows the empty state', async ({ dataTablePage }) => {
    await dataTablePage.search(noMatchTerm);

    await dataTablePage.expectEmpty();
    await dataTablePage.expectSummary('Showing 0 to 0 of 0 entries');
  });

  test('sorts a numeric column in both directions', async ({ dataTablePage }) => {
    for (const [direction, order] of [
      ['ascending', 'asc'],
      ['descending', 'desc'],
    ] as const) {
      await dataTablePage.toggleSort('Age');

      await dataTablePage.expectSorted('Age', direction);
      const ages = (await dataTablePage.getColumn('Age')).map(Number);
      expect(ages).toHaveLength(defaultPageSize);
      expect(ages).toEqual(sortNumbers(ages, order));
    }
  });

  test('moves between pages', async ({ dataTablePage }) => {
    await dataTablePage.expectOnFirstPage();

    await dataTablePage.goToNextPage();
    await dataTablePage.expectSummary(`Showing 11 to 20 of ${totalEmployees}`);

    await dataTablePage.goToLastPage();
    await dataTablePage.expectOnLastPage();
    await dataTablePage.expectRowCount(totalEmployees % defaultPageSize);
  });

  test('page size dropdown changes the number of rows', async ({ dataTablePage }) => {
    await dataTablePage.setPageSize(25);

    await dataTablePage.expectRowCount(25);
  });
});
