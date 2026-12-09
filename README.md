# Playwright + TypeScript QA Automation Framework

A layered test automation framework covering **API**, **UI** and **hybrid end-to-end** testing,
built with Playwright and TypeScript.

**App under test:** [Toolshop](https://practicesoftwaretesting.com), a public e-commerce demo app
built for test-automation practice, with its REST API at
[api.practicesoftwaretesting.com](https://api.practicesoftwaretesting.com).

## Highlights

| Area | What's here |
|---|---|
| **API testing** | Typed API clients over Playwright's `APIRequestContext`; contract validation with **zod** schemas; positive, negative and data-driven cases |
| **UI testing** | Page Object Model, `data-test` locators via `getByTestId`, web-first (auto-retrying) assertions |
| **Hybrid E2E** | API used for setup (register user, seed cart, issue token), UI used for verification. Also cross-checks UI data against API data |
| **Auth strategy** | `authenticatedPage` fixture logs in via API and injects the JWT into `localStorage`, so there's no slow UI login per test |
| **Test data** | `@faker-js/faker` factory generates unique users; overrides make negative cases easy |
| **Fixtures** | Custom Playwright fixtures inject page objects, API clients, tokens and freshly registered users |
| **Reporting** | HTML report, JUnit XML (for CI dashboards), trace + video + screenshot on failure |
| **CI/CD** | GitHub Actions: typecheck → API tests → sharded UI/E2E tests, with reports uploaded as artifacts (see note below) |

## Structure

```
├── playwright.config.ts      # projects: api, ui-chromium (+firefox/webkit), e2e
├── src/
│   ├── config/env.ts         # env config (dotenv), single source of truth
│   ├── api/                  # BaseApi + AuthApi, ProductsApi, CartApi
│   ├── schemas/              # zod contract schemas for API responses
│   ├── pages/                # Page Objects (BasePage, Login, Home, Product, Cart, Account)
│   ├── fixtures/index.ts     # custom test fixtures (the `test` all specs import)
│   └── data/userFactory.ts   # faker-based test data builder
├── tests/
│   ├── api/                  # pure API tests (no browser)
│   ├── ui/                   # UI tests
│   └── e2e/                  # hybrid API + UI flows
└── .github/workflows/        # CI pipeline
```

## Getting started

```bash
npm install
npx playwright install chromium
cp .env.example .env          # optional, defaults work out of the box
```

## Running tests

| Command | What it does |
|---|---|
| `npm test` | Everything |
| `npm run test:api` | API tests only (fast, no browser) |
| `npm run test:ui` | UI tests (Chromium) |
| `npm run test:e2e` | Hybrid API + UI flows |
| `npm run test:smoke` | Only tests tagged `@smoke` |
| `npm run test:headed` | UI tests with a visible browser |
| `npm run test:all-browsers` | Adds Firefox + WebKit (run `npx playwright install` first) |
| `npm run test:debug` | Playwright Inspector |
| `npm run report` | Open the last HTML report |
| `npm run codegen` | Record locators/actions against the app |
| `npm run typecheck` | TypeScript compile check |

## Note on CI and the public demo site

The full suite passes when run from a normal machine. In GitHub Actions, the demo site's bot protection
sometimes shows a "Performing security verification" page to headless browsers on GitHub's data-center
IPs, so some UI tests can't reach the app there. CI therefore treats the **API tests as the required
check** and runs the UI/E2E job as non-blocking, still uploading its reports. For an application you
control, such as a staging environment or the app started in a container inside the job, remove
`continue-on-error` and the browser tests become a required check too.

## Design decisions

- **API methods return the raw `APIResponse`**, so tests can assert on any status code (401, 404, 409, 422).
  `BaseApi.parse(res, Schema, status)` asserts the status *and* validates the body in one call, returning a typed object.
- **Contract schemas live apart from the tests.** If the backend renames a field or changes a type,
  the failure names the exact field path that broke (for example `data[0].price`).
- **No hard-coded waits.** UI checks use web-first assertions and `expect.poll`. Sorting waits on the
  backing network response.
- **Tokens expire after 5 minutes** on this app, so tokens come from a per-test fixture rather than a
  shared `storageState` file that could go stale mid-run.
- **Test data is created through the API and cleaned up** (carts are deleted in `afterEach`), so tests
  run independently and in parallel.
- **Hybrid tests verify UI and backend agree**: an item added in the UI is checked in the backend cart,
  a cart seeded via API is checked in the UI, and catalogue prices are compared across both layers.

## Example: writing a new test

```ts
import { test, expect } from '@fixtures';

test('new user sees their name after login', async ({ newUser, loginPage, accountPage }) => {
  await loginPage.goto();
  await loginPage.login(newUser.email, newUser.password);
  await expect(accountPage.navMenu).toContainText(newUser.first_name);
});
```
