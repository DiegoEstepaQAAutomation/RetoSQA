import { Page, Locator } from '@playwright/test';

export interface ProductInfo {
  name: string;
  price: string;
  url: string;
  element: Locator;
}

export class CategoriaPage {
  readonly page: Page;
  readonly productGrid: Locator;
  readonly productCards: Locator;
  readonly filterOptions: Locator;
  readonly sortDropdown: Locator;
  readonly categoryTitle: Locator;

  constructor(page: Page) {
    this.page = page;

    this.categoryTitle = page.locator('h1, .category-title, .page-title').first();
    this.productGrid = page.locator('.products, .product-grid, .category-products').first();
    this.productCards = page.locator('.product-card, .product-item, .product, article[data-product]');
    // this.productCards = page.locator('[role="generic"]').nth(2);

    this.filterOptions = page.locator('.filters, .filter-options, .category-filters');
    this.sortDropdown = page.locator('select[name*="sort"], .sort-dropdown, .order-by');
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState('domcontentloaded');
    // Wait for products to be visible
    await this.productCards.first().waitFor({ state: 'visible', timeout: 10000 });
  }

  async getProductCount(): Promise<number> {
    await this.productCards.first().waitFor({ state: 'visible' });
    return await this.productCards.count();
  }

  async getProductInfo(index: number): Promise<ProductInfo> {
    const productCard = this.productCards.nth(index);
    await productCard.waitFor({ state: 'visible' });

    // Multiple strategies to find product name
    const nameLocator = productCard.locator('.caption .meta .infor .name a').first();
    const name = await this.getTextContent(nameLocator) || `Producto ${index + 1}`;

    // Multiple strategies to find product price
    const priceLocator = productCard.locator('.caption .meta .infor .price .woocommerce-Price-amount bdi .woocommerce-Price-currencySymbol').nth(0);
    // const priceLocator = productCard.locator('.caption .meta .infor .price .woocommerce-Price-amount [role="generic"] .woocommerce-Price-currencySymbol').nth(0);

    const price = await this.getTextContent(priceLocator) || 'La gata $0';

    // Get product URL
    const linkLocator = productCard.locator('a').first();
    let url = '';

    console.log(linkLocator.getAttribute('href'));

    if (await linkLocator.count() > 0) {
      url = await linkLocator.getAttribute('href') || '';
      // Convert relative URLs to absolute
      if (url.startsWith('/')) {
        url = this.page.url() + url.substring(1);
      } else if (!url.startsWith('http')) {
        url = this.page.url() + url;
      }
    }

    return {
      name: name.trim(),
      price: price.trim(),
      url,
      element: productCard
    };
  }

  async selectProduct(index: number): Promise<ProductInfo> {
    const productInfo = await this.getProductInfo(index);

    // Try to click on the product name/title link first
    const productCard = this.productCards.nth(index);
    const linkLocator = productCard.locator('a').first();

    if (await linkLocator.count() > 0) {
      await linkLocator.click();
    } else {
      // Fallback: click on the card itself
      await productCard.click();
    }

    await this.page.waitForLoadState('networkidle');
    return productInfo;
  }

  async applyFilterIfAvailable(filterType: string, value: string) {
    // Optional: apply filters if they exist
    try {
      const filter = this.page.locator(`[data-filter="${filterType}"], .filter-${filterType}`);
      if (await filter.isVisible()) {
        await filter.selectOption(value);
        await this.page.waitForLoadState('networkidle');
      }
    } catch (error) {
      // Filters not available or not needed
    }
  }

  async sortProducts(sortBy: string) {
    // Optional: sort products if dropdown exists
    try {
      if (await this.sortDropdown.isVisible()) {
        await this.sortDropdown.selectOption(sortBy);
        await this.page.waitForLoadState('networkidle');
      }
    } catch (error) {
      // Sort not available
    }
  }

  private async getTextContent(locator: Locator): Promise<string> {
    try {
      await locator.waitFor({ state: 'visible', timeout: 2000 });
      const text = await locator.textContent();
      return text || '';
    } catch (error) {
      return '';
    }
  }
}
