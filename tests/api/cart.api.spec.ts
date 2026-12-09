import { test, expect } from '@fixtures';
import { BaseApi } from '@api/BaseApi';
import { CartSchema, PaginatedProductsSchema } from '@schemas/api.schemas';

test.describe('Cart API', () => {
  let cartId: string;
  let productId: string;

  test.beforeEach(async ({ cartApi, productsApi }) => {
    cartId = await cartApi.createCart();
    const { data } = await BaseApi.parse(await productsApi.list(), PaginatedProductsSchema);
    productId = data.find((p) => p.in_stock && !p.is_rental)!.id;
  });

  test.afterEach(async ({ cartApi }) => {
    await cartApi.deleteCart(cartId); // keep the shared demo DB tidy
  });

  test('a new cart is empty @smoke', async ({ cartApi }) => {
    const cart = await BaseApi.parse(await cartApi.getCart(cartId), CartSchema);
    expect(cart.id).toBe(cartId);
    expect(cart.cart_items).toEqual([]);
  });

  test('adding an item stores product and quantity', async ({ cartApi }) => {
    const add = await cartApi.addItem(cartId, productId, 2);
    expect(add.status()).toBe(200);
    expect(await add.json()).toEqual({ result: 'item added or updated' });

    const cart = await BaseApi.parse(await cartApi.getCart(cartId), CartSchema);
    expect(cart.cart_items).toHaveLength(1);
    expect(cart.cart_items[0]).toMatchObject({ product_id: productId, quantity: 2 });
  });

  test('removing an item empties the cart', async ({ cartApi }) => {
    await cartApi.addItem(cartId, productId, 1);

    const res = await cartApi.removeItem(cartId, productId);
    expect(res.status()).toBe(204);

    const cart = await BaseApi.parse(await cartApi.getCart(cartId), CartSchema);
    expect(cart.cart_items).toEqual([]);
  });

  test('a deleted cart can no longer be fetched', async ({ cartApi }) => {
    const tempId = await cartApi.createCart();
    expect((await cartApi.deleteCart(tempId)).status()).toBe(204);
    expect((await cartApi.getCart(tempId)).status()).toBe(404);
  });
});
