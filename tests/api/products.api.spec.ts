import { test, expect } from '@fixtures';
import { BaseApi } from '@api/BaseApi';
import { PaginatedProductsSchema, ProductDetailSchema } from '@schemas/api.schemas';

test.describe('Products API', () => {
  test('product list matches the paginated contract @smoke', async ({ productsApi }) => {
    const page = await BaseApi.parse(await productsApi.list(), PaginatedProductsSchema);

    expect(page.current_page).toBe(1);
    expect(page.data.length).toBeGreaterThan(0);
    expect(page.data.length).toBeLessThanOrEqual(page.per_page);
    expect(page.last_page).toBe(Math.ceil(page.total / page.per_page));
  });

  test('pages do not overlap', async ({ productsApi }) => {
    const [p1, p2] = await Promise.all([
      productsApi.list({ page: 1 }).then((r) => BaseApi.parse(r, PaginatedProductsSchema)),
      productsApi.list({ page: 2 }).then((r) => BaseApi.parse(r, PaginatedProductsSchema)),
    ]);
    const ids1 = new Set(p1.data.map((p) => p.id));
    expect(p2.data.filter((p) => ids1.has(p.id))).toEqual([]);
  });

  for (const sort of ['price,asc', 'price,desc'] as const) {
    test(`sort=${sort} returns prices in order`, async ({ productsApi }) => {
      const { data } = await BaseApi.parse(await productsApi.list({ sort }), PaginatedProductsSchema);
      const prices = data.map((p) => p.price);
      const expected = [...prices].sort((a, b) => (sort === 'price,asc' ? a - b : b - a));
      expect(prices).toEqual(expected);
    });
  }

  test('filter by category only returns that category', async ({ productsApi }) => {
    const all = await BaseApi.parse(await productsApi.list(), PaginatedProductsSchema);
    const category = all.data[0].category;

    const filtered = await BaseApi.parse(
      await productsApi.list({ by_category: category.id }),
      PaginatedProductsSchema,
    );
    expect(filtered.data.length).toBeGreaterThan(0);
    for (const product of filtered.data) {
      expect(product.category.id, `${product.name} is in the wrong category`).toBe(category.id);
    }
  });

  test('detail endpoint agrees with the list endpoint', async ({ productsApi }) => {
    const { data } = await BaseApi.parse(await productsApi.list(), PaginatedProductsSchema);
    const fromList = data[0];

    const detail = await BaseApi.parse(await productsApi.getById(fromList.id), ProductDetailSchema);
    expect(detail).toMatchObject({
      id: fromList.id,
      name: fromList.name,
      price: fromList.price,
      category: { id: fromList.category.id },
      brand: { id: fromList.brand.id },
    });
  });

  test('unknown product id returns 404', async ({ productsApi }) => {
    const res = await productsApi.getById('01NOTAREALPRODUCTID000000');
    expect(res.status()).toBe(404);
    expect(await res.json()).toEqual({ message: 'Requested item not found' });
  });

  test('search returns only matching products', async ({ productsApi }) => {
    const term = 'pliers';
    const res = await productsApi.search(term);
    expect(res.status()).toBe(200);
    const { data } = await res.json();

    expect(data.length).toBeGreaterThan(0);
    for (const product of data) {
      expect(`${product.name} ${product.description}`.toLowerCase()).toContain(term);
    }
  });

  test('list endpoint responds within the latency budget', async ({ productsApi }) => {
    const start = Date.now();
    const res = await productsApi.list();
    const elapsed = Date.now() - start;

    expect(res.ok()).toBeTruthy();
    // Soft: a slow public demo server shouldn't fail the build, but it's flagged in the report.
    expect.soft(elapsed, `GET /products took ${elapsed}ms`).toBeLessThan(3000);
  });
});
