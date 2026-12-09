import { z } from 'zod';
import { BaseApi } from './BaseApi';

export class CartApi extends BaseApi {
  create() {
    return this.post('/carts');
  }

  async createCart(): Promise<string> {
    const { id } = await BaseApi.parse(await this.create(), z.object({ id: z.string() }), 201);
    return id;
  }

  addItem(cartId: string, productId: string, quantity = 1) {
    return this.post(`/carts/${cartId}`, { data: { product_id: productId, quantity } });
  }

  getCart(cartId: string) {
    return this.get(`/carts/${cartId}`);
  }

  removeItem(cartId: string, productId: string) {
    return this.delete(`/carts/${cartId}/product/${productId}`);
  }

  deleteCart(cartId: string) {
    return this.delete(`/carts/${cartId}`);
  }
}
