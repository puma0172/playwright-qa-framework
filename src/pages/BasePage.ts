import { Locator, Page } from '@playwright/test';

/** Shared header/navigation elements present on every page. */
export abstract class BasePage {
  readonly navSignIn: Locator;
  readonly navMenu: Locator;
  readonly navSignOut: Locator;
  readonly navCart: Locator;
  readonly cartQuantity: Locator;
  readonly pageTitle: Locator;

  constructor(protected readonly page: Page) {
    this.navSignIn = page.getByTestId('nav-sign-in');
    this.navMenu = page.getByTestId('nav-menu');
    this.navSignOut = page.getByTestId('nav-sign-out');
    this.navCart = page.getByTestId('nav-cart');
    this.cartQuantity = page.getByTestId('cart-quantity');
    this.pageTitle = page.getByTestId('page-title');
  }

  async signOut(): Promise<void> {
    await this.navMenu.click();
    await this.navSignOut.click();
  }
}
