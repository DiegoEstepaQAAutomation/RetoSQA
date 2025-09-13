export const testData = {
  categories: {
    amor: 'Amor',
    cumpleanos: 'Cumpleaños'
  },

  // Parametrized test data for data-driven approach
  categoriesMatrix: [
    { name: 'Amor', slug: 'amor' },
    { name: 'Cumpleaños', slug: 'cumpleanos' }
  ],

  expectedResults: {
    minProductsInCategory: 1,
    productsToAddToCart: 2,
    emptyCartTotal: 0
  },

  selectors: {
    // Common selectors that might be reused
    addToCartButton: '[data-testid="add-to-cart"], .add-to-cart, .btn-add-cart',
    productPrice: '.price, .product-price, [data-testid="price"]',
    productName: '.product-name, .product-title, h1',
    cartCounter: '.cart-counter, .cart-count, [data-testid="cart-count"]',
    cartItem: '.cart-item, .product-cart, [data-testid="cart-item"]'
  }
};
