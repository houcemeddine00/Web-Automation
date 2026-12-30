import { expect, type Locator, type Page } from '@playwright/test';
import { exampleSites } from '../../config/environments';
import { BasePage } from '../base.page';

export type EmployeeColumn = 'Name' | 'Position' | 'Office' | 'Age' | 'Start date' | 'Salary';

export class DataTablePage extends BasePage {
  protected readonly path = `${exampleSites.dataTables}/examples/basic_init/zero_configuration.html`;

  private readonly table: Locator;
  private readonly header: Locator;
  private readonly rows: Locator;
  private readonly searchInput: Locator;
  private readonly pageSizeDropdown: Locator;
  private readonly summary: Locator;
  private readonly pagination: Locator;

  constructor(page: Page) {
    super(page);
    this.table = page.getByRole('table');
    // The table has three row groups: header, body and footer.
    this.header = this.table.getByRole('rowgroup').first();
    this.rows = this.table.getByRole('rowgroup').nth(1).getByRole('row');
    this.searchInput = page.getByRole('searchbox', { name: 'Search:' });
    this.pageSizeDropdown = page.getByRole('combobox', { name: 'entries per page' });
    this.summary = page.getByRole('status');
    this.pagination = page.getByRole('navigation', { name: 'pagination' });
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
  }

  async setPageSize(size: 10 | 25 | 50 | 100): Promise<void> {
    await this.pageSizeDropdown.selectOption(String(size));
  }

  async toggleSort(column: EmployeeColumn): Promise<void> {
    await this.header.getByRole('button', { name: `${column}:` }).click();
  }

  async goToNextPage(): Promise<void> {
    await this.pagination.getByRole('link', { name: 'Next' }).click();
  }

  async goToLastPage(): Promise<void> {
    await this.pagination.getByRole('link', { name: 'Last' }).click();
  }

  /** Reads the visible cells in one step, so a redraw cannot mix two states. */
  async getColumn(column: EmployeeColumn): Promise<string[]> {
    const headings = await this.header.getByRole('columnheader').allInnerTexts();
    const index = headings.findIndex((heading) => heading.trim() === column);
    return this.rows.evaluateAll(
      (rows, cell) => rows.map((row) => (row as HTMLTableRowElement).cells[cell]?.innerText ?? ''),
      index,
    );
  }

  async expectLoaded(): Promise<void> {
    await this.expectAllVisible(this.table, this.searchInput, this.pagination);
  }

  async expectRowCount(count: number): Promise<void> {
    await expect(this.rows).toHaveCount(count);
  }

  async expectRow(...cells: string[]): Promise<void> {
    const row = this.rows.filter({ hasText: cells[0] });
    for (const cell of cells) {
      await expect(row.getByRole('cell', { name: cell, exact: true })).toBeVisible();
    }
  }

  async expectSorted(column: EmployeeColumn, direction: 'ascending' | 'descending'): Promise<void> {
    await expect(this.header.getByRole('columnheader', { name: column })).toHaveAttribute(
      'aria-sort',
      direction,
    );
  }

  async expectSummary(text: string): Promise<void> {
    await expect(this.summary).toContainText(text);
  }

  async expectEmpty(): Promise<void> {
    await expect(this.rows).toHaveText(['No matching records found']);
  }

  async expectOnFirstPage(): Promise<void> {
    await expect(this.pagination.getByRole('link', { name: 'Previous' })).toBeDisabled();
    await expect(this.pagination.getByRole('link', { name: 'Next' })).toBeEnabled();
  }

  async expectOnLastPage(): Promise<void> {
    await expect(this.pagination.getByRole('link', { name: 'Previous' })).toBeEnabled();
    await expect(this.pagination.getByRole('link', { name: 'Next' })).toBeDisabled();
  }
}
