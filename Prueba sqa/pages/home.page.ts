import { Page, Locator } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly menuAmor: Locator;
  readonly menuCumpleanos: Locator;
  readonly categoriesGrid: Locator;
  readonly logo: Locator;
  readonly cartIcon: Locator;

  constructor(page: Page) {
    this.page = page;

    // Navigation menu selectors - using multiple fallback strategies
    // this.menuAmor = page.locator('a:has-text("Amor"), [href*="amor"], nav a:has-text("Amor")').first();
    this.menuAmor = page.locator('role=link[name="Amor"]').first();
    // this.menuCumpleanos = page.locator('a:has-text("Cumpleaños"), [href*="cumple"], nav a:has-text("Cumpleaños")').first();
    this.menuCumpleanos = page.locator('role=link[name="Cumpleaños"]').first();

    // Alternative: categories grid on homepage
    this.categoriesGrid = page.locator('.categories, .category-grid, .home-categories');

    this.logo = page.locator('.logo, [alt*="logo"], header img').first();
    this.cartIcon = page.locator('.cart-icon, .shopping-cart, [data-testid="cart"]').first();
  }

  async goto() {
     // Equivalent to 'https://www.floristeriamundoflor.com/'
    await this.page.goto('/');
    // Wait for page to be fully loaded
    await this.page.waitForLoadState('domcontentloaded');
  }

  async navigateToCategory(categoryName: string) {
    // First try navigation menu
    // const menuLocator = categoryName.toLowerCase() === 'amor' ? this.menuAmor : this.menuCumpleanos;
    const menuLocator = categoryName.toLowerCase() === 'amor' ? this.menuAmor : this.menuCumpleanos;

    try {
      await menuLocator.waitFor({ state: 'visible', timeout: 5000 });
      await menuLocator.click();
    } catch (error) {
      // Fallback: try to find category in grid or other locations
      const categoryLink = this.page.locator(`a:has-text("${categoryName}"), [href*="${categoryName.toLowerCase()}"]`).first();
      await categoryLink.waitFor({ state: 'visible', timeout: 5000 });
      await categoryLink.click();
    }

    await this.page.waitForLoadState('domcontentloaded');
  }

  async acceptDisclaimerIfPresent() {
    // Handle any age verification, cookies, or disclaimer modals
    const disclaimerSelectors = [
      'button:has-text("Acepto")',
      'button:has-text("Aceptar")',
      'button:has-text("Continuar")',
      '.modal button[data-dismiss]',
      '.accept-btn',
      '[data-testid="accept"]'
    ];

    for (const selector of disclaimerSelectors) {
      const element = this.page.locator(selector);
      if (await element.isVisible()) {
        await element.click();
        await this.page.waitForTimeout(1000); // Brief wait for modal to close
        break;
      }
    }
  }

  async getCartItemCount(): Promise<number> {
    try {
      const cartCounter = this.page.locator('.cart-counter, .cart-count, .badge').first();
      if (await cartCounter.isVisible()) {
        const countText = await cartCounter.textContent();
        return parseInt(countText?.trim() || '0');
      }
    } catch (error) {
      // If cart counter not found, assume 0 items
    }
    return 0;
  }
}
