import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Step 1 of checkout: the shopping cart. */
export class CartPage extends BasePage {
  readonly lineTitles: Locator;
  readonly lineQuantities: Locator;
  readonly linePrices: Locator;
  readonly cartTotal: Locator;
  readonly proceed: Locator;
  readonly continueShopping: Locator;

  constructor(page: Page) {
    super(page);
    this.lineTitles = page.getByTestId('product-title');
    this.lineQuantities = page.getByTestId('product-quantity');
    this.linePrices = page.getByTestId('line-price');
    this.cartTotal = page.getByTestId('cart-total');
    this.proceed = page.getByTestId('proceed-1');
    this.continueShopping = page.getByTestId('continue-shopping');
  }

  async goto(): Promise<void> {
    await this.page.goto('/checkout');
  }

  async getTotal(): Promise<number> {
    return Number((await this.cartTotal.textContent())?.replace(/[^0-9.]/g, ''));
  }
}
