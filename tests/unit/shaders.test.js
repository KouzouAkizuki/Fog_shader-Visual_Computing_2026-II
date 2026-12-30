// Pruebas de shaders.js.

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { installP5Stubs } from '../setup/p5-stub.js';

installP5Stubs();

describe('shaders.js — initFog() y applyFog()', () => {
  let shaders;
  let config;

  beforeEach(async () => {
    vi.resetModules();
    shaders = await import('../../src/shaders.js');
    config = await import('../../src/config.js');

    document.body.innerHTML = '';
    document.getElementById('webgl-error')?.remove();
    vi.spyOn(console, 'error').mockImplementation(() => {});

    window.createShader = vi.fn(() => null);
    window.shader = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('initFog() con createShader → null no lanza y aplica el guard R-5', () => {
    expect(() => shaders.initFog()).not.toThrow();

    expect(window.createShader).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('[fog]'));
    expect(document.getElementById('webgl-error')).not.toBeNull();
    expect(document.getElementById('webgl-error').textContent).toContain(
      'no se pudo inicializar',
    );
  });

  it('applyFog() con shader no inicializado es no-op', () => {
    shaders.initFog();

    expect(() => shaders.applyFog()).not.toThrow();
    expect(window.shader).not.toHaveBeenCalled();
  });

  it('applyFog() con shader válido asigna los uniforms de niebla', () => {
    const mockShader = { setUniform: vi.fn() };
    window.createShader.mockReturnValue(mockShader);

    shaders.initFog();
    shaders.applyFog();

    expect(window.shader).toHaveBeenCalledWith(mockShader);
    expect(mockShader.setUniform).toHaveBeenCalledWith('uFogColor', config.FOG_COLOR);
    expect(mockShader.setUniform).toHaveBeenCalledWith('uFogNear', config.settings.fogNear);
    expect(mockShader.setUniform).toHaveBeenCalledWith('uFogFar', config.settings.fogFar);
  });

  it('applyFog() refleja cambios en settings (lectura en runtime)', () => {
    const mockShader = { setUniform: vi.fn() };
    window.createShader.mockReturnValue(mockShader);
    shaders.initFog();

    config.settings.fogNear = 123;
    shaders.applyFog();

    expect(mockShader.setUniform).toHaveBeenCalledWith('uFogNear', 123);
  });

  it('showWebGLError() no duplica el elemento si ya existe', () => {
    shaders.initFog();
    shaders.initFog();

    expect(document.querySelectorAll('#webgl-error')).toHaveLength(1);
  });
});