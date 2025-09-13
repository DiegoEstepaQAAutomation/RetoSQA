import { Page, Locator, expect } from '@playwright/test';

export interface ProductDetails {
  name: string;
  price: string;
  description?: string;
  sku?: string;
}

export class ProductoPage {
  readonly page: Page;
  readonly productName: Locator;
  readonly productPrice: Locator;
  readonly productDescription: Locator;
  readonly addToCartButton: Locator;
  readonly quantityInput: Locator;
  readonly productImage: Locator;
  readonly backToCategory: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    // Multiple selector strategies for resilience
    this.productName = page.locator('h1, .product-name, .product-title, [data-testid="product-name"]').first();
    this.productPrice = page.locator('.price, .product-price, .cost, [data-testid="price"], .price-current').first();
    this.productDescription = page.locator('.description, .product-description, [data-testid="description"]').first();

    // Add to cart button with multiple fallback selectors
    this.addToCartButton = page.locator([
      '[data-testid="add-to-cart"]',
      '.add-to-cart',
      '.btn-add-cart',
      'button:has-text("Agregar")',
      'button:has-text("Añadir")',
      'input[type="submit"][value*="agregar" i]',
      '.add-cart-btn'
    ].join(', ')).first();

    this.quantityInput = page.locator('input[name*="quantity"], input[name*="qty"], [data-testid="quantity"]').first();
    this.productImage = page.locator('.product-image img, .main-image img, [data-testid="product-image"]').first();
    this.backToCategory = page.locator('.back, .breadcrumb a, [data-testid="back"]').last();

    // Success/confirmation messages
    this.successMessage = page.locator([
      '.success-message',
      '.alert-success',
      '.notification-success',
      '[data-testid="success"]',
      '.cart-added-message'
    ].join(', '));
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
    await this.productName.waitFor({ state: 'visible', timeout: 10000 });
  }

  async getProductDetails(): Promise<ProductDetails> {
    await this.waitForPageLoad();

    const name = await this.productName.textContent() || 'Producto sin nombre';
    const price = await this.productPrice.textContent() || '$0';

    let description = '';
    try {
      if (await this.productDescription.isVisible()) {
        description = await this.productDescription.textContent() || '';
      }
    } catch (error) {
      // Description not required
    }

    return {
      name: name.trim(),
      price: price.trim(),
      description: description.trim()
    };
  }

  async setQuantity(quantity: number) {
    try {
      if (await this.quantityInput.isVisible()) {
        await this.quantityInput.clear();
        await this.quantityInput.fill(quantity.toString());
      }
    } catch (error) {
      // Quantity input not available or not needed
    }
  }

  async addToCart(): Promise<void> {
    // Wait for the add to cart button to be visible and enabled
    await this.addToCartButton.waitFor({ state: 'visible', timeout: 5000 });

    // Set up network interception before clicking
    const addToCartPromise = this.interceptAddToCartRequest();

    // Click the add to cart button
    await this.addToCartButton.click();

    // Wait for the network request and validate it
    const response = await addToCartPromise;

    // Optional: wait for success message or cart update
    await this.waitForAddToCartConfirmation();
  }

  private async interceptAddToCartRequest(): Promise<any> {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Add to cart request timeout'));
      }, 10000);

      this.page.route('**/cart/add**', async route => {
        const response = await route.continue();
        clearTimeout(timeout);

        // Assert response status
        expect(response.status()).toBeGreaterThanOrEqual(200);
        expect(response.status()).toBeLessThan(300);

        try {
          const responseBody = await response.json();
          // Validate that response contains product information
          expect(responseBody).toBeDefined();
          resolve(responseBody);
        } catch (error) {
          // Some APIs might return HTML or other formats
          resolve({ status: response.status() });
        }
      });

      // Alternative patterns for add to cart endpoints
      this.page.route('**/ajax/cart**', async route => {
        const response = await route.continue();
        clearTimeout(timeout);
        resolve({ status: response.status() });
      });
    });
  }

  private async waitForAddToCartConfirmation() {
    try {
      // Wait for success message
      await this.successMessage.waitFor({ state: 'visible', timeout: 3000 });
    } catch (error) {
      // No success message found, try other confirmation methods
      try {
        // Check if cart counter updated
        await this.page.locator('.cart-counter, .cart-count').waitFor({
          state: 'visible',
          timeout: 3000
        });
      } catch (innerError) {
        // If no obvious confirmation, wait a bit for the request to complete
        await this.page.waitForTimeout(1000);
      }
    }
  }

  async goToCart() {
    // Multiple strategies to navigate to cart
    const cartSelectors = [
      '.cart-icon',
      '.shopping-cart',
      '[data-testid="cart"]',
      'a:has-text("Carrito")',
      '.cart-link'
    ];

    for (const selector of cartSelectors) {
      const cartLink = this.page.locator(selector).first();
      if (await cartLink.isVisible()) {
        await cartLink.click();
        await this.page.waitForLoadState('networkidle');
        return;
      }
    }

    // Fallback: navigate directly to cart URL
    await this.page.goto('/cart');
  }
}
