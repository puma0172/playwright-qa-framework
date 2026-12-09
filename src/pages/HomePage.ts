import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type SortOption = 'name,asc' | 'name,desc' | 'price,asc' | 'price,desc';

/** Product catalogue: search, sort and product grid. */
export class HomePage extends BasePage {
  readonly searchInput: Locator;
  readonly searchSubmit: Locator;
  readonly searchReset: Locator;
  readonly searchCaption: Locator;
  readonly searchCompleted: Locator;
  readonly noResults: Locator;
  readonly sort: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;

  constructor(page: Page) {
    super(page);
    this.searchInput = page.getByTestId('search-query');
    this.searchSubmit = page.getByTestId('search-submit');
    this.searchReset = page.getByTestId('search-reset');
    this.searchCaption = page.getByTestId('search-caption');
    this.searchCompleted = page.getByTestId('search_completed');
    this.noResults = page.getByTestId('no-results');
    this.sort = page.getByTestId('sort');
    this.productCards = page.locator('a[data-test^="product-"]');
    this.productNames = page.getByTestId('product-name');
    this.productPrices = page.getByTestId('product-price');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.productNames.first().waitFor();
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchSubmit.click();
  }

  /**
   * Sorting triggers a fresh /products fetch and re-renders the grid.
   * Wait for that response; callers should still use retrying assertions (expect.poll)
   * on the grid contents, since rendering happens just after the response lands.
   */
  async sortBy(option: SortOption): Promise<void> {
    await Promise.all([
      this.page.waitForResponse((r) => new URL(r.url()).pathname === '/products' && r.ok()),
      this.sort.selectOption(option),
    ]);
  }

  async getProductNames(): Promise<string[]> {
    return (await this.productNames.allTextContents()).map((n) => n.trim());
  }

  async getProductPrices(): Promise<number[]> {
    return (await this.productPrices.allTextContents()).map((p) => Number(p.replace(/[^0-9.]/g, '')));
  }

  async openProduct(name: string): Promise<void> {
    await this.productNames.filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) }).first().click();
  }
}
