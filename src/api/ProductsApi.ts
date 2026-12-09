import { BaseApi } from './BaseApi';

export type ProductQuery = {
  page?: number;
  sort?: 'name,asc' | 'name,desc' | 'price,asc' | 'price,desc';
  by_category?: string;
  by_brand?: string;
};

export class ProductsApi extends BaseApi {
  list(query: ProductQuery = {}) {
    return this.get('/products', { params: query });
  }

  getById(id: string) {
    return this.get(`/products/${id}`);
  }

  search(q: string) {
    return this.get('/products/search', { params: { q } });
  }

  categories() {
    return this.get('/categories');
  }

  brands() {
    return this.get('/brands');
  }
}
