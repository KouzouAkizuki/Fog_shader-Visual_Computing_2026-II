// Pruebas de la UI de niebla.

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { installP5Stubs } from '../setup/p5-stub.js';

// Stubs de p5 en window (persisten entre tests porque window no se resetea).
installP5Stubs();

describe('ui.js — initFogUI()', () => {
  let ui;
  let config;

  beforeEach(async () => {
    vi.resetModules();
    ui = await import('../../src/ui.js');
    config = await import('../../src/config.js');

    document.body.innerHTML = '';
    vi.clearAllMocks();

    config.settings.fogNear = 10;
    config.settings.fogFar = 500;
  });

  it('crea el panel #fog-panel con 2 inputs range', () => {
    ui.initFogUI();

    const panel = document.getElementById('fog-panel');
    expect(panel).not.toBeNull();

    const inputs = panel.querySelectorAll('input[type="range"]');
    expect(inputs).toHaveLength(2);
    expect(document.getElementById('fog-near')).not.toBeNull();
    expect(document.getElementById('fog-far')).not.toBeNull();
  });

  it('los sliders usan los rangos de config (FOG_MIN/FOG_MAX)', () => {
    ui.initFogUI();

    const near = document.getElementById('fog-near');
    const far = document.getElementById('fog-far');

    expect(near.min).toBe(String(config.FOG_MIN));
    expect(near.max).toBe(String(config.FOG_MAX));
    expect(far.min).toBe(String(config.FOG_MIN));
    expect(far.max).toBe(String(config.FOG_MAX));
    expect(near.step).toBe(String(config.FOG_STEP));
  });

  it('los valores iniciales de los sliders coinciden con settings', () => {
    ui.initFogUI();

    expect(document.getElementById('fog-near').value).toBe(
      String(config.settings.fogNear),
    );
    expect(document.getElementById('fog-far').value).toBe(String(config.settings.fogFar));
    expect(document.getElementById('fog-near-val').textContent).toBe(
      String(Math.round(config.settings.fogNear)),
    );
    expect(document.getElementById('fog-far-val').textContent).toBe(
      String(Math.round(config.settings.fogFar)),
    );
  });

  it('el evento input actualiza settings.fogNear y la etiqueta', () => {
    ui.initFogUI();

    const near = document.getElementById('fog-near');
    near.value = '250';
    near.dispatchEvent(new Event('input', { bubbles: true }));

    expect(config.settings.fogNear).toBe(250);
    expect(document.getElementById('fog-near-val').textContent).toBe('250');
  });

  it('el evento input actualiza settings.fogFar y la etiqueta', () => {
    ui.initFogUI();

    const far = document.getElementById('fog-far');
    far.value = '1500';
    far.dispatchEvent(new Event('input', { bubbles: true }));

    expect(config.settings.fogFar).toBe(1500);
    expect(document.getElementById('fog-far-val').textContent).toBe('1500');
  });

  it('un valor no numérico no corrompe settings (guard de etapa 5)', () => {
    ui.initFogUI();

    const near = document.getElementById('fog-near');
    Object.defineProperty(near, 'value', {
      configurable: true,
      get: () => 'abc',
    });

    near.dispatchEvent(new Event('input', { bubbles: true }));

    expect(Number.isNaN(config.settings.fogNear)).toBe(false);
    expect(config.settings.fogNear).toBe(10);
  });

  it('crea 3 botones de preset (Denso, Suave, Limpio)', () => {
    ui.initFogUI();

    const buttons = document.querySelectorAll('#fog-panel .fog-preset');
    expect(buttons).toHaveLength(3);
    const labels = Array.from(buttons).map((b) => b.textContent);
    expect(labels).toEqual(['Denso', 'Suave', 'Limpio']);
  });

  it('el preset "Denso" aplica fogNear/fogFar y sincroniza sliders y etiquetas', () => {
    ui.initFogUI();

    const denso = Array.from(document.querySelectorAll('.fog-preset')).find(
      (b) => b.textContent === 'Denso',
    );
    denso.click();

    expect(config.settings.fogNear).toBe(0);
    expect(config.settings.fogFar).toBe(150);
    expect(document.getElementById('fog-near').value).toBe('0');
    expect(document.getElementById('fog-far').value).toBe('150');
    expect(document.getElementById('fog-near-val').textContent).toBe('0');
    expect(document.getElementById('fog-far-val').textContent).toBe('150');
  });

  it('el preset "Limpio" actualiza settings y etiquetas (desde un estado distinto)', () => {
    ui.initFogUI();

    config.settings.fogNear = 250;
    config.settings.fogFar = 900;

    const limpio = Array.from(document.querySelectorAll('.fog-preset')).find(
      (b) => b.textContent === 'Limpio',
    );
    limpio.click();

    expect(config.settings.fogNear).toBe(300);
    expect(config.settings.fogFar).toBe(3000);
    expect(document.getElementById('fog-near-val').textContent).toBe('300');
    expect(document.getElementById('fog-far-val').textContent).toBe('3000');
  });
});