// E2E de sliders.

import { test, expect } from '@playwright/test';

test.describe('Sliders de niebla', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#fog-panel') !== null, undefined, {
      timeout: 15_000,
    });
  });

  async function setSlider(page, id, value) {
    await page.locator(`#${id}`).evaluate((el, v) => {
      el.value = String(v);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  }

  test('#fog-near a 0 actualiza settings.fogNear y la etiqueta #fog-near-val', async ({ page }) => {
    await setSlider(page, 'fog-near', 0);

    await expect
      .poll(async () => page.evaluate(() => (window.settings ?? settings).fogNear), {
        timeout: 5_000,
      })
      .toBe(0);
    await expect(page.locator('#fog-near-val')).toHaveText('0');
  });

  test('#fog-far a su mínimo actualiza settings.fogFar y la etiqueta #fog-far-val', async ({
    page,
  }) => {
    await setSlider(page, 'fog-far', 0);

    await expect
      .poll(async () => page.evaluate(() => (window.settings ?? settings).fogFar), {
        timeout: 5_000,
      })
      .toBe(0);
    await expect(page.locator('#fog-far-val')).toHaveText('0');
  });

  test('mover los sliders a valores intermedios sincroniza estado y etiquetas', async ({
    page,
  }) => {
    await setSlider(page, 'fog-near', 123);
    await setSlider(page, 'fog-far', 456);

    await expect
      .poll(async () => page.evaluate(() => (window.settings ?? settings).fogNear), {
        timeout: 5_000,
      })
      .toBe(123);
    await expect
      .poll(async () => page.evaluate(() => (window.settings ?? settings).fogFar), {
        timeout: 5_000,
      })
      .toBe(456);
    await expect(page.locator('#fog-near-val')).toHaveText('123');
    await expect(page.locator('#fog-far-val')).toHaveText('456');
  });

  test('resize a 400×800: sin errores y #fog-panel visible con ancho ≤ 240px', async ({ page }) => {
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.setViewportSize({ width: 400, height: 800 });

    const panel = page.locator('#fog-panel');
    await expect(panel).toBeVisible();

    const box = await panel.boundingBox();
    expect(box).not.toBeNull();
    expect(box.width).toBeGreaterThan(0);

    const layout = await panel.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        cssWidth: parseFloat(cs.width),
        maxWidth: parseFloat(cs.maxWidth),
        mediaMatch: window.matchMedia('(max-width: 480px)').matches,
      };
    });
    expect(layout.mediaMatch).toBe(true);
    expect(layout.maxWidth).toBe(240);
    expect(layout.cssWidth).toBeLessThanOrEqual(240);

    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();

    expect(errors, `Errores durante el resize:\n${errors.join('\n')}`).toEqual([]);
  });
});

test.describe('Presets de niebla', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });
    await page.waitForFunction(() => document.querySelector('#fog-panel') !== null, undefined, {
      timeout: 15_000,
    });
  });

  test('el preset "Denso" aplica fogNear/fogFar y sincroniza sliders y etiquetas', async ({
    page,
  }) => {
    const denso = page.locator('.fog-preset', { hasText: 'Denso' });
    await expect(denso).toBeVisible();
    await denso.click();

    await expect
      .poll(async () => page.evaluate(() => (window.settings ?? settings).fogNear), {
        timeout: 5_000,
      })
      .toBe(0);
    await expect
      .poll(async () => page.evaluate(() => (window.settings ?? settings).fogFar), {
        timeout: 5_000,
      })
      .toBe(150);
    await expect(page.locator('#fog-near-val')).toHaveText('0');
    await expect(page.locator('#fog-far-val')).toHaveText('150');
    await expect(page.locator('#fog-near')).toHaveValue('0');
    await expect(page.locator('#fog-far')).toHaveValue('150');
  });

  test('el preset "Limpio" actualiza settings y etiquetas desde un estado distinto', async ({
    page,
  }) => {
    await page.locator('#fog-near').evaluate((el) => {
      el.value = '250';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.locator('#fog-far').evaluate((el) => {
      el.value = '900';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    });

    const limpio = page.locator('.fog-preset', { hasText: 'Limpio' });
    await limpio.click();

    await expect
      .poll(async () => page.evaluate(() => (window.settings ?? settings).fogNear), {
        timeout: 5_000,
      })
      .toBe(300);
    await expect
      .poll(async () => page.evaluate(() => (window.settings ?? settings).fogFar), {
        timeout: 5_000,
      })
      .toBe(3000);
    await expect(page.locator('#fog-near-val')).toHaveText('300');
    await expect(page.locator('#fog-far-val')).toHaveText('3000');
  });

  test('los 3 presets (Denso, Suave, Limpio) están presentes', async ({ page }) => {
    await expect(page.locator('.fog-preset')).toHaveCount(3);
    await expect(page.locator('.fog-preset', { hasText: 'Denso' })).toBeVisible();
    await expect(page.locator('.fog-preset', { hasText: 'Suave' })).toBeVisible();
    await expect(page.locator('.fog-preset', { hasText: 'Limpio' })).toBeVisible();
  });
});
