import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { CategoriaPage } from '../pages/categoria.page';
import { ProductoPage } from '../pages/producto.page';
import { CarritoPage } from '../pages/carrito.page';
import { testData } from '../fixtures/test-data';


test('test', async ({ page }) => {
  await page.goto('https://www.floristeriamundoflor.com/');
  await page.locator('#primary-menu').getByRole('link', { name: 'Amor' }).click();
  await page.getByLabel('Pedido de la tienda').selectOption('popularity');
  await page.goto('https://www.floristeriamundoflor.com/product-category/amor/?orderby=popularity');
  await page.getByText('Añadir al carrito Añadir a la lista de deseos MDF 0001 $').click();
  await page.getByRole('button', { name: 'Añadir al carrito ' }).click();
  await page.getByRole('link', { name: 'Amor' }).click();
  await page.getByText('Añadir al carrito Añadir a la lista de deseos MDF 00010 $').click();
  await page.getByRole('button', { name: 'Añadir al carrito ' }).click();
  await page.getByRole('cell', { name: 'MDF 0001 quantity - 1 +' }).getByLabel('Product quantity').click();
  await page.getByRole('cell', { name: 'MDF 00010 quantity - 1 +' }).getByLabel('Product quantity').click();
  await expect(page.getByRole('cell', { name: 'MDF 0001 quantity - 1 +' }).getByLabel('Product quantity')).toHaveValue('1');
  await page.getByRole('cell', { name: 'MDF 00010 quantity - 1 +' }).getByLabel('Product quantity').click();
  await expect(page.getByRole('cell', { name: 'MDF 00010 quantity - 1 +' }).getByLabel('Product quantity')).toHaveValue('1');
  await expect(page.locator('#main')).toContainText('MDF 0001');
  await expect(page.locator('#main')).toContainText('MDF 00010');
  await expect(page.locator('#main')).toContainText('$ 129.000');
  await expect(page.locator('#main')).toContainText('$ 260.000');
  await expect(page.locator('#main')).toContainText('$ 389.000');
  await page.getByRole('link', { name: 'Finalizar compra' }).click();
});

