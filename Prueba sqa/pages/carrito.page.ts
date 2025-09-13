import { Page, Locator, expect } from '@playwright/test';

export interface CartItem {
  name: string;
  price: string;
  quantity: number;
  total: string;
  removeButton: Locator;
}

export class CarritoPage {
  readonly page: Page;
  readonly cartItems: Locator;
  readonly cartTotal: Locator;
  readonly subtotal: Locator;
  readonly emptyCartMessage: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;
  readonly cartTitle: Locator;

  constructor(page: Page) {
    this.page = page;

    this.cartTitle = page.locator('h1:has-text("Carrito"), .cart-title, [data-testid="cart-title"]').first();
    this.cartItems = page.locator('.cart-item, .product-cart, tr[data-product], [data-testid="cart-item"]');

    // Multiple selectors for total/subtotal
    this.cartTotal = page.locator([
      '.cart-total .amount',
      '.total-amount',
      '.grand-total',
      '[data-testid="cart-total"]',
      '.cart-summary .total'
    ].join(', ')).first();

    this.subtotal = page.locator([
      '.subtotal .amount',
      '.cart-subtotal',
      '[data-testid="subtotal"]',
      '.summary-subtotal'
    ].join(', ')).first();

    // Empty cart message
    this.emptyCartMessage = page.locator([
      '.empty-cart',
      '.cart-empty',
      ':has-text("carrito está vacío")',
      ':has-text("no hay productos")',
      '[data-testid="empty-cart"]'
    ].join(', ')).first();

    this.continueShoppingButton = page.locator('button:has-text("Continuar"), a:has-text("Seguir comprando")').first();
    this.checkoutButton = page.locator('button:has-text("Checkout"), .checkout-btn, [data-testid="checkout"]').first();
  }

  async goto() {
    await this.page.goto('/cart');
    await this.page.waitForLoadState('networkidle');
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');

    // Wait for either cart items or empty cart message
    try {
      await this.cartItems.first().waitFor({ state: 'visible', timeout: 5000 });
    } catch (error) {
      // Cart might be empty, check for empty message
      try {
        await this.emptyCartMessage.waitFor({ state: 'visible', timeout: 3000 });
      } catch (innerError) {
        // Neither found, but page should be loaded
      }
    }
  }

  async getItemCount(): Promise<number> {
    try {
      await this.cartItems.first().waitFor({ state: 'visible', timeout: 3000 });
      return await this.cartItems.count();
    } catch (error) {
      return 0;
    }
  }

  async getCartItems(): Promise<CartItem[]> {
    const items: CartItem[] = [];
    const itemCount = await this.getItemCount();

    for (let i = 0; i < itemCount; i++) {
      const item = this.cartItems.nth(i);

      // Get product name with multiple selector strategies
      const nameLocator = item.locator('.product-name, .item-name, .cart-item-title, h3, .name').first();
      const name = await this.getTextContent(nameLocator) || `Producto ${i + 1}`;

      // Get product price
      const priceLocator = item.locator('.price, .item-price, .unit-price, .product-price').first();
      const price = await this.getTextContent(priceLocator) || '$0';

      // Get quantity
      const quantityLocator = item.locator('.quantity, .qty, input[name*="quantity"]');
      let quantity = 1;
      try {
        const qtyText = await quantityLocator.first().textContent() ||
                       await quantityLocator.first().inputValue();
        quantity = parseInt(qtyText) || 1;
      } catch (error) {
        // Default to 1 if quantity not found
      }

      // Get item total
      const totalLocator = item.locator('.total, .item-total, .line-total').first();
      const total = await this.getTextContent(totalLocator) || price;

      // Get remove button
      const removeButton = item.locator([
        '.remove',
        '.delete',
        '.btn-remove',
        'button:has-text("Eliminar")',
        'button:has-text("×")',
        '[data-testid="remove"]'
      ].join(', ')).first();

      items.push({
        name: name.trim(),
        price: price.trim(),
        quantity,
        total: total.trim(),
        removeButton
      });
    }

    return items;
  }

  async removeItem(index: number): Promise<void> {
    const items = await this.getCartItems();
    if (index >= items.length) {
      throw new Error(`Item index ${index} not found. Cart has ${items.length} items.`);
    }

    const removeButton = items[index].removeButton;
    await removeButton.waitFor({ state: 'visible' });
    await removeButton.click();

    // Wait for item to be removed (either page reload or AJAX update)
    await this.page.waitForLoadState('networkidle');

    // Additional wait for DOM to update
    await this.page.waitForTimeout(1000);
  }

  async getCartTotal(): Promise<string> {
    try {
      await this.cartTotal.waitFor({ state: 'visible', timeout: 3000 });
      return await this.cartTotal.textContent() || '$0';
    } catch (error) {
      // Try subtotal if total not found
      try {
        return await this.subtotal.textContent() || '$0';
      } catch (innerError) {
        return '$0';
      }
    }
  }

  async getSubtotal(): Promise<string> {
    try {
      await this.subtotal.waitFor({ state: 'visible', timeout: 3000 });
      return await this.subtotal.textContent() || '$0';
    } catch (error) {
      return await this.getCartTotal(); // Fallback to total
    }
  }

  async isCartEmpty(): Promise<boolean> {
    const itemCount = await this.getItemCount();
    if (itemCount === 0) {
      return true;
    }

    // Also check for empty cart message
    try {
      await this.emptyCartMessage.waitFor({ state: 'visible', timeout: 2000 });
      return true;
    } catch (error) {
      return false;
    }
  }

  async validateCartEmpty(): Promise<void> {
    // Check that cart is empty
    expect(await this.isCartEmpty()).toBe(true);

    // Validate empty cart message is visible
    await expect(this.emptyCartMessage).toBeVisible();

    // Validate total is 0 or cart total is not visible
    const total = await this.getCartTotal();
    const numericTotal = this.extractNumericValue(total);
    expect(numericTotal).toBe(0);
  }

  async validateItemsInCart(expectedCount: number): Promise<void> {
    const actualCount = await this.getItemCount();
    expect(actualCount).toBe(expectedCount);
  }

  async validateItemDetails(itemIndex: number, expectedName: string, expectedPrice: string): Promise<void> {
    const items = await this.getCartItems();
    expect(items.length).toBeGreaterThan(itemIndex);

    const item = items[itemIndex];

    // Validate name (partial match to handle variations)
    expect(item.name.toLowerCase()).toContain(expectedName.toLowerCase().substring(0, 10));

    // Validate price (extract numeric values for comparison)
    const actualPrice = this.extractNumericValue(item.price);
    const expectedNumericPrice = this.extractNumericValue(expectedPrice);
    expect(actualPrice).toBeCloseTo(expectedNumericPrice, 2);
  }

  private extractNumericValue(priceText: string): number {
    // Remove currency symbols, spaces, and convert to number
    const cleaned = priceText.replace(/[^\d,.]/g, '');
    const normalized = cleaned.replace(/,/g, '.');
    return parseFloat(normalized) || 0;
  }

  private async getTextContent(locator: Locator): Promise<string> {
    try {
      await locator.waitFor({ state: 'visible', timeout: 2000 });
      return await locator.textContent() || '';
    } catch (error) {
      return '';
    }
  }

  async takeScreenshot(name: string): Promise<Buffer> {
    return await this.page.screenshot({ fullPage: true, path: `screenshots/cart-${name}-${Date.now()}.png` });
  }
}
