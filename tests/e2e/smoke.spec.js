// Smoke E2E.

import { test, expect } from '@playwright/test';

test.describe('Smoke', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('la página carga con el canvas y los globals de la niebla', async ({ page }) => {
    await expect(page).toHaveTitle(/Fog Shader/i);

    const canvas = page.locator('canvas');
    await expect(canvas).toHaveCount(1);
    await expect(canvas.first()).toBeVisible();

    await page.waitForFunction(
      () => {
        try {
          return typeof fogShader === 'object' && fogShader !== null;
        } catch {
          return false;
        }
      },
      undefined,
      { timeout: 15_000 },
    );
    await page.waitForFunction(
      () => {
        try {
          return typeof settings === 'object' && settings !== null;
        } catch {
          return false;
        }
      },
      undefined,
      { timeout: 15_000 },
    );

    const shape = await page.evaluate(() => {
      let fogShaderType = 'missing';
      let settingsType = 'missing';
      try {
        fogShaderType = typeof fogShader;
      } catch {
        /* TDZ o no definido */
      }
      try {
        settingsType = typeof settings;
      } catch {
        /* TDZ o no definido */
      }
      return { fogShader: fogShaderType, settings: settingsType };
    });
    expect(shape).toEqual({ fogShader: 'object', settings: 'object' });

    // El panel de control se construyó (initFogUI).
    await expect(page.locator('#fog-panel')).toBeVisible();
    await expect(page.locator('#fog-near')).toHaveCount(1);
    await expect(page.locator('#fog-far')).toHaveCount(1);
  });

  test('cero errores/exceptions en consola durante los primeros 60 frames', async ({ page }) => {
    const errors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
    });
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

    await page.goto('/', { waitUntil: 'load' });

    await page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const target = 60;
          let count = 0;
          const deadline = performance.now() + 30_000;
          const tick = () => {
            count += 1;
            if (count >= target || performance.now() > deadline) {
              resolve(count);
              return;
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );

    expect(errors, `Errores de consola/página durante 60 frames:\n${errors.join('\n')}`).toEqual(
      [],
    );
  });

  test('el canvas no es uniformemente negro (los píxeles varían)', async ({ page }) => {
    await page.goto('/', { waitUntil: 'load' });

    await page.waitForFunction(
      () => {
        try {
          return Boolean(fTexture);
        } catch {
          return false;
        }
      },
      undefined,
      { timeout: 15_000 },
    );

    await page.evaluate(
      () =>
        new Promise((resolve) => {
          let count = 0;
          const tick = () => {
            count += 1;
            if (count >= 30) {
              resolve();
              return;
            }
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }),
    );

    const uniform = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      window.draw();

      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) return { error: 'sin contexto WebGL' };

      const w = gl.drawingBufferWidth;
      const h = gl.drawingBufferHeight;
      const pixels = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

      const seen = new Set();
      let blackPixels = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const key = `${pixels[i] >> 4},${pixels[i + 1] >> 4},${pixels[i + 2] >> 4}`;
        seen.add(key);
        if (pixels[i] === 0 && pixels[i + 1] === 0 && pixels[i + 2] === 0) blackPixels += 1;
      }
      return {
        distinctColors: seen.size,
        blackRatio: blackPixels / (w * h),
        totalPixels: w * h,
      };
    });

    expect(uniform.error).toBeUndefined();
    expect(uniform.blackRatio).toBeLessThan(0.5);
    expect(uniform.distinctColors).toBeGreaterThan(1);
  });
});
