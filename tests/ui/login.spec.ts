import { test, expect } from '@fixtures';
import { env } from '@config/env';

test.describe('Login UI', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('customer can sign in and lands on their account @smoke', async ({ page, loginPage, accountPage }) => {
    await loginPage.login(env.customer.email, env.customer.password);

    await expect(page).toHaveURL(/\/account$/);
    await expect(accountPage.pageTitle).toHaveText('My account');
    await expect(accountPage.navMenu).toContainText('Jane Doe');
  });

  test('wrong password shows an error and stays on login', async ({ page, loginPage }) => {
    await loginPage.login(env.customer.email, 'definitely-wrong');

    await expect(loginPage.error).toHaveText('Invalid email or password');
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('empty submit shows field validation', async ({ loginPage, page }) => {
    await loginPage.submit.click();

    await expect(page.getByText('Email is required')).toBeVisible();
    await expect(page.getByText('Password is required')).toBeVisible();
  });

  test('customer can sign out', async ({ page, loginPage, accountPage }) => {
    await loginPage.login(env.customer.email, env.customer.password);
    await expect(accountPage.navMenu).toBeVisible();

    await accountPage.signOut();

    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(loginPage.navSignIn).toBeVisible();
  });
});
