import { test, expect } from '@fixtures';
import { BaseApi } from '@api/BaseApi';
import { PaginatedProductsSchema } from '@schemas/api.schemas';

test.describe('Cart UI', () => {
  let productId: string;

  // Pick test data through the API instead of hard-coding IDs that might change.
  test.beforeEach(async ({ productsApi }) => {
    const { data } = await BaseApi.parse(await productsApi.list(), PaginatedProductsSchema);
    productId = data.find((p) => p.in_stock && !p.is_rental)!.id;
  });

  test('adding to cart updates the badge and cart total @smoke', async ({ productPage, cartPage }) => {
    await productPage.goto(productId);
    const name = (await productPage.name.textContent())!.trim();
    const unitPrice = await productPage.getUnitPrice();

    await productPage.addToCart(2);

    await expect(productPage.toast).toContainText('Product added to shopping cart');
    await expect(productPage.cartQuantity).toHaveText('2');

    await cartPage.goto();
    await expect(cartPage.lineTitles).toHaveText([name]);
    await expect(cartPage.lineQuantities.first()).toHaveValue('2');
    expect(await cartPage.getTotal()).toBeCloseTo(unitPrice * 2, 2);
  });

  test('quantity stepper changes the quantity field', async ({ productPage }) => {
    await productPage.goto(productId);

    await productPage.increaseQuantity.click();
    await productPage.increaseQuantity.click();
    await expect(productPage.quantity).toHaveValue('3');

    await productPage.decreaseQuantity.click();
    await expect(productPage.quantity).toHaveValue('2');
  });
});
