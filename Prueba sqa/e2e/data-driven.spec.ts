import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { CategoriaPage } from '../pages/categoria.page';
import { ProductoPage } from '../pages/producto.page';
import { CarritoPage } from '../pages/carrito.page';
import { testData } from '../fixtures/test-data';

/**
 * Data-driven tests using parameterized test cases
 * This demonstrates the "Reto extra" requirement for parametrized scenarios
 */
test.describe('Data-Driven E2E Tests', () => {
  let homePage: HomePage;
  let categoriaPage: CategoriaPage;
  let productoPage: ProductoPage;
  let carritoPage: CarritoPage;

  test.beforeEach(async ({ page }) => {
    homePage = new HomePage(page);
    categoriaPage = new CategoriaPage(page);
    productoPage = new ProductoPage(page);
    carritoPage = new CarritoPage(page);

    await homePage.goto();
    await homePage.acceptDisclaimerIfPresent();
  });

  // Data-driven approach: iterate through categories matrix
  for (const category of testData.categoriesMatrix) {
    test(`Category Navigation Test - ${category.name}`, async ({ page }) => {
      await test.step(`Navigate to ${category.name} category`, async () => {
        await homePage.navigateToCategory(category.name);
        await categoriaPage.waitForPageLoad();

        // Verify we're in the correct category
        await expect(categoriaPage.categoryTitle).toContainText(category.name);

        // Verify there are products available
        const productCount = await categoriaPage.getProductCount();
        expect(productCount).toBeGreaterThan(0);

        // Take screenshot for each category
        const screenshot = await page.screenshot({
          fullPage: true,
          path: `screenshots/category-${category.slug}-${Date.now()}.png`
        });

        await test.info().attach(`${category.name} Category Page`, {
          body: screenshot,
          contentType: 'image/png'
        });
      });
    });

    test(`Product Addition Test - ${category.name}`, async ({ page }) => {
      await test.step(`Add product from ${category.name} to cart`, async () => {
        // Navigate to category
        await homePage.navigateToCategory(category.name);
        await categoriaPage.waitForPageLoad();

        // Select first product
        const selectedProduct = await categoriaPage.selectProduct(0);
        await productoPage.waitForPageLoad();

        // Set up network monitoring
        const responsePromise = page.waitForResponse(response =>
          (response.url().includes('/cart') || response.url().includes('/carrito')) &&
          response.status() >= 200 && response.status() < 300
        );

        // Add to cart
        await productoPage.addToCart();

        // Validate network response
        const response = await responsePromise;
        expect(response.status()).toBeGreaterThanOrEqual(200);
        expect(response.status()).toBeLessThan(300);

        // Navigate to cart and verify
        await productoPage.goToCart();
        await carritoPage.waitForPageLoad();

        // Verify product was added
        const cartItems = await carritoPage.getCartItems();
        expect(cartItems.length).toBeGreaterThan(0);

        // Clean up: remove item for next test
        if (cartItems.length > 0) {
          await carritoPage.removeItem(0);
          await carritoPage.validateCartEmpty();
        }

        // Annotate test with category information
        await test.info().annotate('category', category.name);
        await test.info().annotate('product_name', selectedProduct.name);
        await test.info().annotate('product_price', selectedProduct.price);
      });
    });
  }

  // Comprehensive cross-category test
  test('Cross-Category Cart Test - Multiple Categories', async ({ page }) => {
    const addedProducts: any[] = [];

    // Add one product from each category
    for (const category of testData.categoriesMatrix) {
      await test.step(`Add product from ${category.name}`, async () => {
        await homePage.navigateToCategory(category.name);
        await categoriaPage.waitForPageLoad();

        const selectedProduct = await categoriaPage.selectProduct(0);
        addedProducts.push({ ...selectedProduct, category: category.name });

        await productoPage.waitForPageLoad();

        // Set up network interception
        const responsePromise = page.waitForResponse(response =>
          (response.url().includes('/cart') || response.url().includes('/carrito')) &&
          response.status() >= 200 && response.status() < 300
        );

        await productoPage.addToCart();

        // Validate network response
        const response = await responsePromise;
        expect(response.status()).toBeGreaterThanOrEqual(200);
        expect(response.status()).toBeLessThan(300);

        // Go back to home for next category
        await homePage.goto();
      });
    }

    // Validate final cart state
    await test.step('Validate final cart with products from multiple categories', async () => {
      await carritoPage.goto();
      await carritoPage.waitForPageLoad();

      // Should have products equal to number of categories
      const expectedItemCount = testData.categoriesMatrix.length;
      await carritoPage.validateItemsInCart(expectedItemCount);

      // Take final screenshot
      const finalScreenshot = await carritoPage.takeScreenshot('multi-category-cart');
      await test.info().attach('Multi-Category Cart', {
        body: finalScreenshot,
        contentType: 'image/png'
      });

      // Add test annotations
      await test.info().annotate('total_products', expectedItemCount.toString());
      await test.info().annotate('categories_tested', testData.categoriesMatrix.map(c => c.name).join(', '));
    });
  });
});
