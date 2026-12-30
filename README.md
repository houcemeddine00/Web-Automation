# Web UI Automation Reference

A reusable Web UI automation framework built with Playwright Test, TypeScript and Bun.
It covers UI automation only. API tests live in a separate project.

## Quick start

```powershell
bun install
bun run browsers:install
Copy-Item .env.example .env    # then fill in the three passwords
bun run test
bun run test:report
```

The example tests run against [SauceDemo](https://www.saucedemo.com), which prints its demo
password on its own login page.

## Technology stack

| Tool | Version used | Purpose |
| --- | --- | --- |
| Bun | 1.4.5 | Package manager and script runner |
| Playwright Test | 1.66.1 | Test runner and browser automation |
| TypeScript | 7.1.2 | Strict typing |
| Node.js | 26.13.0 | Runs Playwright (see below) |

**Bun and Node.js:** Bun installs packages and starts every script. Playwright's command-line tool
is a Node.js program, so `bunx playwright` runs it on Node.js. Both must be installed.

## Architecture

```text
config/       URLs and rules for each environment
data/         Test data, users and session file paths
hooks/        Fixtures, per-test lifecycle, global setup and teardown
pages/        One Page Object per page
  components/   Parts shared by several pages (the header)
  examples/     Pages on the public component demo sites
tests/
  setup/        Logs in once per role and saves the session
  ui/           Tests for the main application
  examples/     Tables, dialogs, breadcrumbs and loading states
types/        Shared TypeScript types
utils/        Environment, logger and small helpers
```

How a run works:

1. `playwright.config.ts` reads the settings from `utils/environment.ts`.
2. The `setup` project logs in each role and saves its session under `.auth/`.
3. Tests receive ready-made Page Objects from `hooks/fixtures.ts`.
4. `hooks/global-teardown.ts` deletes the saved sessions.

SauceDemo has no tables, dialogs, breadcrumbs or pagination. `tests/examples` shows those on
DataTables, the W3C ARIA patterns site and The Internet.

## Installation

Requirements: Windows, macOS or Linux, Node.js 20.12 or later, and Bun.

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"   # install Bun on Windows
bun install                                     # install dependencies
bun run browsers:install                        # install Chromium, Firefox and WebKit
```

## Environment configuration

Settings come from `.env`, or from real environment variables, which take priority.

| Variable | Meaning |
| --- | --- |
| `TEST_ENV` | `local` (default), `development`, `staging` or `production` |
| `<ENV>_BASE_URL` | URL of that environment. Only the selected one is required |
| `STANDARD_USER_USERNAME`, `STANDARD_USER_PASSWORD` | Main account |
| `PERFORMANCE_USER_USERNAME`, `PERFORMANCE_USER_PASSWORD` | Slow account, used as a second role |
| `LOCKED_OUT_USER_USERNAME`, `LOCKED_OUT_USER_PASSWORD` | Account that must be refused |
| `HEADLESS`, `VIEWPORT`, `WORKERS`, `*_TIMEOUT_MS` | Optional, see `.env.example` |

```powershell
$env:TEST_ENV = 'staging'; bun run test
```

With `TEST_ENV=production`, only tests tagged `@readonly` run.

## Running tests

| Command | What it does |
| --- | --- |
| `bun run test` | Everything |
| `bun run test:chromium` | All tests on Chromium |
| `bun run test:firefox`, `bun run test:webkit` | `@cross-browser` tests on that browser |
| `bun run test:smoke` | `@smoke` tests on Chromium |
| `bun run test:headed` | With a visible browser |
| `bun run test:ui` | Playwright's interactive UI mode |
| `bun run test:debug` | Step through with the inspector |
| `bun run test:failed` | Only the tests that failed last time |
| `bun run test:list` | List tests without running them |
| `bun run test:report` | Open the last HTML report |
| `bun run typecheck` | Check types |

One file, or one test by name:

```powershell
bun run test tests/ui/login.spec.ts --project=chromium
bun run test -g "ends on logout" --project=chromium
```

### Tags

| Tag | Meaning |
| --- | --- |
| `@smoke` | Short check of the main paths |
| `@cross-browser` | Also runs on Firefox and WebKit |
| `@readonly` | Changes no data, so it is safe in production |

## Debugging and reports

- HTML report: `playwright-report/index.html`
- JUnit file for CI: `test-results/junit.xml`
- Failed tests keep a screenshot, a video, a trace and the browser's own errors.

```powershell
bunx playwright show-trace test-results/<test-folder>/trace.zip
```

Failed tests are not retried locally, so flaky tests stay visible. When `CI` is set they get one retry.

## Creating a Page Object

```ts
// pages/profile.page.ts
import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class ProfilePage extends BasePage {
  protected readonly path = '/profile';

  private readonly nameInput: Locator;
  private readonly saveButton: Locator;

  constructor(page: Page) {
    super(page);
    this.nameInput = page.getByLabel('Name');
    this.saveButton = page.getByRole('button', { name: 'Save' });
  }

  async rename(name: string): Promise<void> {
    await this.nameInput.fill(name);
    await this.saveButton.click();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.nameInput).toBeVisible();
  }

  async expectName(name: string): Promise<void> {
    await expect(this.nameInput).toHaveValue(name);
  }
}
```

If something appears on several pages, make it a component like `HeaderComponent`.

## Creating a fixture

Add the type and the fixture in `hooks/fixtures.ts`:

```ts
interface Pages {
  profilePage: ProfilePage;
}

profilePage: async ({ page }, use) => use(new ProfilePage(page)),
```

Code before `use()` is setup and code after it is cleanup.

## Creating a test

Import `test` from `hooks/fixtures`, not from `@playwright/test`.

```ts
import { test } from '../../hooks/fixtures';

test.describe('Profile', () => {
  test.use({ sessionRole: 'standard' });

  test('saves a new name', async ({ profilePage }) => {
    await profilePage.open();

    await profilePage.rename('Test Customer');

    await profilePage.expectName('Test Customer');
  });
});
```

## Authentication

Tests start logged out. Choose a logged-in role with `test.use({ sessionRole: 'standard' })`.

To add a role:

1. Add it to `UserRole` in `types/index.ts`.
2. Add its variable prefix, and add it to `sessionRoles`, in `data/users.ts`.
3. Add its variables to `.env.example` and `.env`.

SauceDemo sessions expire after 10 minutes. If a run against it takes longer, split it into shards.

### Keeping secrets out of reports

- Type passwords with `fillSecret()`. Playwright prints the value of a normal `fill()` in the report.
- After a failure, password fields are cleared and errors are redacted before anything is saved.
- Traces record every typed value and cannot be masked. Any spec that types real credentials must
  set `test.use({ trace: 'off' })` at the top of the file, as `login.spec.ts` does.
- Name secret variables `*_PASSWORD`, `*_TOKEN` or `*_SECRET`, because redaction relies on the name.
- `.env` and `.auth/` are ignored by Git.

## Test data

- Shared values and invalid-input tables are in `data/test-data.ts`.
- Accounts are in `data/users.ts`, and their values come from environment variables.
- To add a rejected login case, add a row to `rejectedLogins`. The test is created from the table.

## Adding a browser

Add a project to `playwright.config.ts`:

```ts
{
  name: 'edge',
  grep: withTags('@cross-browser'),
  use: { ...devices['Desktop Edge'], channel: 'msedge', viewport },
  dependencies: ['setup'],
},
```

To run every test on a browser, use `withTags()` without a tag.

## Coding standards

- Find elements by role, label or placeholder first, then by test ID. Avoid CSS and XPath.
- Never use `waitForTimeout()`. Use web-first assertions, or `expect.poll()` for computed values.
- Keep locators private. Tests call actions and `expect...` methods.
- Keep each test independent, and structure it as arrange, act, assert.
- Put only behaviour that every page shares in `BasePage`.
- Run `bun run typecheck` before committing.

## Verified results

Run on Windows 11 on 30 December 2026:

| Check | Result |
| --- | --- |
| `bun run typecheck` | No errors |
| Session setup | 2 passed |
| Chromium | 49 passed |
| Firefox | 7 passed |
| WebKit | 7 passed |
| **Total** | **65 passed, 0 failed, no retries** |

A failing login was also forced with a marker password. The marker did not appear in the console
output, HTML report, JUnit file or saved artifacts.

## Known limitations

- The tests depend on public demo sites, so an outage or redesign there will break them.
- Development, staging and production have no URLs yet.
- WebKit on Windows is close to Safari but not identical to it.
