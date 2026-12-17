const { test, expect } = require('@playwright/test');

const APP_URL = process.env.APP_URL || '/';

async function mockApi(page) {
  await page.route('**/api/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    let response = { exito: true, datos: [] };

    if (path.endsWith('/dashboard/metricas')) {
      response = {
        exito: true,
        datos: {
          
          ventas: { total_ingresos: 0, total_ventas: 0, total_anuladas: 0 },
          inventario: {
            total_productos: 0,
            valor_inventario: 0,
            productos_stock_bajo: 0,
            productos_agotados: 0,
          },
          clientes: { total_clientes: 0 },
          ultimas_ventas: [],
        },
      };
    }

    await route.fulfill({ json: response });
  });
}

test.describe('Sistema de Inventario y Ventas - Pruebas de Frontend', () => {
  test.beforeEach(async ({ page }) => {
    await mockApi(page);
    await page.goto(APP_URL);
  });

  test.describe('Navegación y estructura general', () => {
    test('carga el dashboard y sus métricas principales', async ({ page }) => {
      await expect(page).toHaveTitle(/Sistema de Inventario y Ventas/);
      await expect(page.locator('#nav-dashboard')).toHaveClass(/active/);
      await expect(page.locator('#tab-dashboard')).toBeVisible();

      for (const selector of [
        '#stat-total-ingresos',
        '#stat-total-productos',
        '#stat-stock-bajo',
        '#stat-total-clientes',
      ]) {
        await expect(page.locator(selector)).toBeVisible();
      }

      for (const selector of [
        '#tab-inventario',
        '#tab-pos',
        '#tab-ventas',
        '#tab-clientes',
        '#tab-pruebas',
      ]) {
        await expect(page.locator(selector)).toBeHidden();
      }
    });

    test('permite cambiar entre todas las pestañas', async ({ page }) => {
      const tabs = [
        { nav: '#nav-inventario', section: '#tab-inventario', heading: 'Gestión de Inventario' },
        { nav: '#nav-pos', section: '#tab-pos', heading: 'Punto de Venta' },
        { nav: '#nav-ventas', section: '#tab-ventas', heading: 'Historial de Ventas' },
        { nav: '#nav-clientes', section: '#tab-clientes', heading: 'Gestión de Clientes' },
        { nav: '#nav-pruebas', section: '#tab-pruebas', heading: 'Suite de Pruebas de Software' },
        { nav: '#nav-dashboard', section: '#tab-dashboard', heading: 'Panel de Control' },
      ];

      for (const tab of tabs) {
        await page.locator(tab.nav).click();
        await expect(page.locator(tab.nav)).toHaveClass(/active/);
        await expect(page.locator(tab.section)).toBeVisible();
        await expect(page.locator(`${tab.section} h2`)).toContainText(tab.heading);
      }
    });

    test('el botón Nueva Venta abre el Punto de Venta', async ({ page }) => {
      await page.locator('#btn-quick-sale').click();
      await expect(page.locator('#tab-pos')).toBeVisible();
      await expect(page.locator('#nav-pos')).toHaveClass(/active/);
    });
  });

  test.describe('Inventario y formulario de producto', () => {
    test.beforeEach(async ({ page }) => {
      await page.locator('#nav-inventario').click();
      await expect(page.locator('#tab-inventario')).toBeVisible();
    });

    test('permite usar los filtros de inventario', async ({ page }) => {
      const search = page.locator('#filtro-buscar-producto');
      const category = page.locator('#filtro-categoria');
      const lowStock = page.locator('#filtro-stock-bajo');

      await search.fill('Teclado');
      await expect(search).toHaveValue('Teclado');
      await expect(category.locator('option[value=""]')).toHaveText('Todas las categorías');

      await lowStock.check();
      await expect(lowStock).toBeChecked();
      await lowStock.uncheck();
      await expect(lowStock).not.toBeChecked();
    });

    test('abre y cierra el modal de producto con ambos botones', async ({ page }) => {
      const modal = page.locator('#modal-producto');

      await page.locator('#btn-modal-nuevo-producto').click();
      await expect(modal).toBeVisible();
      await expect(page.locator('#modal-producto-title')).toHaveText('Registrar Nuevo Producto');
      await page.locator('#modal-producto-close').click();
      await expect(modal).toBeHidden();

      await page.locator('#btn-modal-nuevo-producto').click();
      await expect(modal).toBeVisible();
      await page.locator('#modal-producto-cancel').click();
      await expect(modal).toBeHidden();
    });

    test('valida campos requeridos y límites numéricos del producto', async ({ page }) => {
      await page.locator('#btn-modal-nuevo-producto').click();

      await expect(page.locator('#prod-nombre')).toHaveAttribute('required', '');
      await expect(page.locator('#prod-precio')).toHaveAttribute('min', '0');
      await expect(page.locator('#prod-stock')).toHaveAttribute('min', '0');
      await expect(page.locator('#prod-stock-minimo')).toHaveAttribute('min', '0');
      await expect(page.locator('#prod-categoria')).toHaveAttribute('required', '');
      await expect(page.locator('#prod-proveedor')).toHaveAttribute('required', '');
      await expect(page.locator('#prod-stock')).toHaveValue('10');
      await expect(page.locator('#prod-stock-minimo')).toHaveValue('3');

      await page.locator('#prod-stock').fill('-1');
      const isValid = await page.locator('#prod-stock').evaluate((element) => element.checkValidity());
      expect(isValid).toBe(false);
    });
  });

  test.describe('Punto de Venta', () => {
    test.beforeEach(async ({ page }) => {
      await page.locator('#nav-pos').click();
      await expect(page.locator('#tab-pos')).toBeVisible();
    });

    test('muestra el carrito vacío y los totales en cero', async ({ page }) => {
      await expect(page.locator('#cart-items-container')).toContainText('El carrito está vacío');
      await expect(page.locator('#pos-subtotal')).toHaveText('$0.00');
      await expect(page.locator('#pos-total-general')).toHaveText('$0.00');
    });

    test('valida cantidad y porcentaje de descuento', async ({ page }) => {
      const quantity = page.locator('#pos-cantidad');
      const discount = page.locator('#pos-descuento-pct');

      await expect(quantity).toHaveValue('1');
      await quantity.fill('0');
      expect(await quantity.evaluate((element) => element.checkValidity())).toBe(false);

      await discount.fill('101');
      expect(await discount.evaluate((element) => element.checkValidity())).toBe(false);
      await discount.fill('15');
      expect(await discount.evaluate((element) => element.checkValidity())).toBe(true);
    });

    test('permite activar el checkbox de IVA', async ({ page }) => {
      const tax = page.locator('#pos-iva-check');
      await expect(tax).not.toBeChecked();
      await tax.check();
      await expect(tax).toBeChecked();
    });
  });

  test('permite filtrar ventas por estado', async ({ page }) => {
    await page.locator('#nav-ventas').click();
    const status = page.locator('#filtro-ventas-estado');

    await status.selectOption('COMPLETADA');
    await expect(status).toHaveValue('COMPLETADA');
    await status.selectOption('ANULADA');
    await expect(status).toHaveValue('ANULADA');
    await status.selectOption('');
    await expect(status).toHaveValue('');
  });

  test.describe('Clientes', () => {
    test.beforeEach(async ({ page }) => {
      await page.locator('#nav-clientes').click();
      await expect(page.locator('#tab-clientes')).toBeVisible();
    });

    test('abre y cierra el modal de cliente', async ({ page }) => {
      const modal = page.locator('#modal-cliente');
      await page.locator('#btn-modal-nuevo-cliente').click();
      await expect(modal).toBeVisible();
      await page.locator('#modal-cliente-cancel').click();
      await expect(modal).toBeHidden();
    });

    test('valida campos requeridos y el formato de correo', async ({ page }) => {
      await page.locator('#btn-modal-nuevo-cliente').click();
      await expect(page.locator('#cli-nombre')).toHaveAttribute('required', '');
      await expect(page.locator('#cli-cedula')).toHaveAttribute('required', '');

      const email = page.locator('#cli-correo');
      await email.fill('correo-invalido');
      expect(await email.evaluate((element) => element.checkValidity())).toBe(false);
      await email.fill('cliente@example.com');
      expect(await email.evaluate((element) => element.checkValidity())).toBe(true);
    });
  });

  test('muestra las métricas y el botón de verificación en vivo', async ({ page }) => {
    await page.locator('#nav-pruebas').click();
    const tab = page.locator('#tab-pruebas');

    await expect(tab).toContainText('72');
    await expect(tab).toContainText('62');
    await expect(tab).toContainText('10');
    await expect(page.locator('#btn-run-live-health')).toBeVisible();
  });
});
