import { test, expect } from '@fixtures';
import { BaseApi } from '@api/BaseApi';
import { CartSchema, PaginatedProductsSchema } from '@schemas/api.schemas';

/**
 * Hybrid tests: use the API for fast, reliable setup, and the UI for what the user sees.
 * They also cross-check the two layers against each other.
 */
test.describe('Hybrid API + UI flows', () => {
  test('user registered via API can sign in through the UI @smoke', async ({ page, newUser, loginPage, accountPage }) => {
    await loginPage.goto();
    await loginPage.login(newUser.email, newUser.password);

    await expect(page).toHaveURL(/\/account$/);
    await expect(accountPage.navMenu).toContainText(`${newUser.first_name} ${newUser.last_name}`);
  });

  test('API token skips the UI login entirely', async ({ authenticatedPage, accountPage }) => {
    await accountPage.goto();

    await expect(authenticatedPage).toHaveURL(/\/account$/);
    await expect(accountPage.pageTitle).toHaveText('My account');
    await expect(accountPage.navSignIn).toBeHidden();
  });

  test('catalogue prices in the UI match the API', async ({ homePage, productsApi }) => {
    const { data: apiProducts } = await BaseApi.parse(
      await productsApi.list({ sort: 'name,asc' }),
      PaginatedProductsSchema,
    );

    await homePage.goto();
    await homePage.sortBy('name,asc');

    const api = apiProducts.map((p) => ({ name: p.name, price: p.price }));

    await expect
      .poll(async () => {
        const uiNames = await homePage.getProductNames();
        const uiPrices = await homePage.getProductPrices();
        return uiNames.map((name, i) => ({ name, price: uiPrices[i] }));
      })
      .toEqual(api);
  });

  test('item added in the UI is persisted in the backend cart', async ({ page, productsApi, productPage, cartApi }) => {
    const { data } = await BaseApi.parse(await productsApi.list(), PaginatedProductsSchema);
    const product = data.find((p) => p.in_stock && !p.is_rental)!;

    await productPage.goto(product.id);
    await productPage.addToCart(3);
    await expect(productPage.cartQuantity).toHaveText('3');

    // The SPA keeps its cart id in sessionStorage; read it and ask the API directly.
    const cartId = await page.evaluate(() => sessionStorage.getItem('cart_id'));
    expect(cartId, 'cart_id should be set in sessionStorage').toBeTruthy();

    const cart = await BaseApi.parse(await cartApi.getCart(cartId!), CartSchema);
    expect(cart.cart_items).toEqual([
      expect.objectContaining({ product_id: product.id, quantity: 3 }),
    ]);
  });

  test('cart seeded via API shows up in the UI', async ({ page, cartApi, productsApi, cartPage }) => {
    const { data } = await BaseApi.parse(await productsApi.list(), PaginatedProductsSchema);
    const product = data.find((p) => p.in_stock && !p.is_rental)!;

    const cartId = await cartApi.createCart();
    await cartApi.addItem(cartId, product.id, 2);

    // Hand the API-built cart to the browser before the app boots.
    await page.addInitScript((id) => {
      sessionStorage.setItem('cart_id', id);
      sessionStorage.setItem('cart_quantity', '2');
    }, cartId);
    await cartPage.goto();

    await expect(cartPage.lineTitles).toHaveText([product.name]);
    await expect(cartPage.lineQuantities.first()).toHaveValue('2');
    expect(await cartPage.getTotal()).toBeCloseTo(product.price * 2, 2);
  });
});
