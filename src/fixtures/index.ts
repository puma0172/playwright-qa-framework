import { test as base, Page } from '@playwright/test';
import { env } from '../config/env';
import { AuthApi } from '../api/AuthApi';
import { ProductsApi } from '../api/ProductsApi';
import { CartApi } from '../api/CartApi';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { ProductPage } from '../pages/ProductPage';
import { CartPage } from '../pages/CartPage';
import { AccountPage } from '../pages/AccountPage';
import { buildUser, NewUser } from '../data/userFactory';

/** Key the web app reads its JWT from. */
const AUTH_STORAGE_KEY = 'auth-token';

type Fixtures = {
  // API clients
  authApi: AuthApi;
  productsApi: ProductsApi;
  cartApi: CartApi;

  // Page objects
  loginPage: LoginPage;
  homePage: HomePage;
  productPage: ProductPage;
  cartPage: CartPage;
  accountPage: AccountPage;

  // Auth / data helpers
  customerToken: string;
  /** Browser page already signed in as the seeded customer, via API (no UI login). */
  authenticatedPage: Page;
  /** A brand-new user registered via API for this test only. */
  newUser: NewUser;
  /** Inject an API-issued token into the browser before the app boots. */
  loginViaToken: (token: string) => Promise<void>;
};

export const test = base.extend<Fixtures>({
  authApi: async ({ request }, use) => use(new AuthApi(request)),
  productsApi: async ({ request }, use) => use(new ProductsApi(request)),
  cartApi: async ({ request }, use) => use(new CartApi(request)),

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  homePage: async ({ page }, use) => use(new HomePage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),

  customerToken: async ({ authApi }, use) => {
    await use(await authApi.getToken(env.customer.email, env.customer.password));
  },

  loginViaToken: async ({ page }, use) => {
    await use(async (token: string) => {
      await page.addInitScript(
        ([key, value]) => window.localStorage.setItem(key, value),
        [AUTH_STORAGE_KEY, token] as const,
      );
    });
  },

  // Tokens on this app expire after 5 minutes, so each test gets a fresh one
  // rather than sharing a storageState file that could go stale mid-run.
  authenticatedPage: async ({ page, customerToken, loginViaToken }, use) => {
    await loginViaToken(customerToken);
    await use(page);
  },

  newUser: async ({ authApi }, use) => {
    const user = buildUser();
    await authApi.registerUser(user);
    await use(user);
  },
});

export { expect } from '@playwright/test';
