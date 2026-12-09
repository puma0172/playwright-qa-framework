import { test, expect } from '@fixtures';

test.describe('Product catalogue UI', () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('search shows only matching products @smoke', async ({ homePage }) => {
    await homePage.search('pliers');

    await expect(homePage.searchCaption).toContainText('Searched for: pliers');
    await expect(homePage.searchCompleted).toBeVisible();
    const names = await homePage.getProductNames();
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) expect(name.toLowerCase()).toContain('pliers');
  });

  test('search with no matches shows an empty state', async ({ homePage }) => {
    await homePage.search('zzz-no-such-tool');

    await expect(homePage.noResults).toHaveText('There are no products found.');
    await expect(homePage.productNames).toHaveCount(0);
  });

  test('sort by price low → high', async ({ homePage }) => {
    await homePage.sortBy('price,asc');

    // expect.poll retries until the re-rendered grid is in order (or times out).
    await expect
      .poll(async () => {
        const prices = await homePage.getProductPrices();
        return prices.length > 0 && prices.every((p, i) => i === 0 || prices[i - 1] <= p);
      })
      .toBe(true);
  });

  test('sort by name Z → A', async ({ homePage }) => {
    await homePage.sortBy('name,desc');

    await expect
      .poll(async () => {
        const names = await homePage.getProductNames();
        return names.length > 0 && names.every((n, i) => i === 0 || names[i - 1].localeCompare(n) >= 0);
      })
      .toBe(true);
  });

  test('opening a product shows its detail page', async ({ page, homePage, productPage }) => {
    const [firstName] = await homePage.getProductNames();
    await homePage.openProduct(firstName);

    await expect(page).toHaveURL(/\/product\//);
    await expect(productPage.name).toHaveText(firstName);
    await expect(productPage.addToCartButton).toBeEnabled();
  });
});
