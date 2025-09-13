import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/home.page';
import { CategoriaPage } from '../pages/categoria.page';
import { ProductoPage } from '../pages/producto.page';
import { CarritoPage } from '../pages/carrito.page';
import { testData } from '../fixtures/test-data';


test('test', async ({ page }) => {
  await page.goto('https://www.floristeriamundoflor.com/');
  await page.locator('#primary-menu').getByRole('link', { name: 'Cumpleaños' }).click();
  await page.getByRole('link', { name: 'Añadir al carrito: “MDF 0001”' }).click();
  await expect(page.locator('#cart')).toContainText('1');
  await page.getByRole('link', { name: 'Remove this item' }).click();
  await expect(page.locator('#cart')).toContainText('0');
  await expect(page.locator('#main')).toContainText('Tu carrito está vacío.');
});