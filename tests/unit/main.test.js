// Pruebas de main.js.

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { installP5Stubs } from '../setup/p5-stub.js';

const mockShader = { setUniform: vi.fn() };

installP5Stubs();

describe('main.js — setup() y draw()', () => {
  let main;
  let config;

  beforeEach(async () => {
    vi.resetModules();
    main = await import('../../src/main.js');
    config = await import('../../src/config.js');

    document.body.innerHTML = '';
    vi.clearAllMocks();

    config.settings.fogNear = 10;
    config.settings.fogFar = 500;

    window.createShader.mockReturnValue(mockShader);
  });

  it('setup() llama createCanvas y carga la textura; inicializa niebla y UI', () => {
    main.setup();

    expect(window.createCanvas).toHaveBeenCalledWith(1920, 1080, 1);
    expect(window.loadImage).toHaveBeenCalledWith('assets/f-texture.png', expect.any(Function));
    expect(window.createShader).toHaveBeenCalledTimes(1);
    expect(document.getElementById('fog-panel')).not.toBeNull();
    expect(window.noStroke).toHaveBeenCalledTimes(1);
  });

  it('draw() con niebla lejana (fogFar=4000) llama box() exactamente CUBE_COUNT veces (41)', () => {
    main.setup();
    const loadImageCallback = window.loadImage.mock.calls[0][1];
    loadImageCallback({ width: 64, height: 64 });

    config.settings.fogFar = 6000;
    main.draw();

    expect(window.box).toHaveBeenCalledTimes(config.CUBE_COUNT);
    expect(window.push).toHaveBeenCalledTimes(config.CUBE_COUNT);
    expect(window.pop).toHaveBeenCalledTimes(config.CUBE_COUNT);
    expect(window.translate).toHaveBeenCalledTimes(config.CUBE_COUNT);
    expect(window.rotateX).toHaveBeenCalledTimes(config.CUBE_COUNT);
    expect(window.rotateY).toHaveBeenCalledTimes(config.CUBE_COUNT);
    expect(mockShader.setUniform).toHaveBeenCalledWith('uFogNear', config.settings.fogNear);
    expect(mockShader.setUniform).toHaveBeenCalledWith('uFogFar', config.settings.fogFar);
  });

  it('draw() actualiza modelX y modelY con la velocidad de rotación', () => {
    main.setup();
    const cb = window.loadImage.mock.calls[0][1];
    cb({});

    const initialX = main.modelX;
    const initialY = main.modelY;

    main.draw();

    expect(main.modelX).toBeCloseTo(initialX + (config.ROT_X_SPEED * 16.7) / 1000, 5);
    expect(main.modelY).toBeCloseTo(initialY + (config.ROT_Y_SPEED * 16.7) / 1000, 5);
  });

  it('draw() sin textura no dibuja cubos (guard de fTexture, O-3)', () => {
    main.setup();
    main.draw();

    expect(window.box).not.toHaveBeenCalled();
    expect(window.push).not.toHaveBeenCalled();
    expect(window.background).toHaveBeenCalled();
    expect(main.fTexture).toBeUndefined();
    expect(mockShader.setUniform).not.toHaveBeenCalledWith('uTexture', expect.anything());
  });

  it('O-3: callback de loadImage con img falsy no asigna textura (guard de carrera)', () => {
    main.setup();
    const cb = window.loadImage.mock.calls[0][1];
    cb(null);

    expect(main.fTexture).toBeUndefined();
    main.draw();
    expect(window.box).not.toHaveBeenCalled();
  });

  it('O-2: con fogFar=100 se dibujan menos de CUBE_COUNT cubos (0)', () => {
    main.setup();
    const cb = window.loadImage.mock.calls[0][1];
    cb({});

    config.settings.fogFar = 100;
    main.draw();

    expect(window.box.mock.calls.length).toBeLessThan(config.CUBE_COUNT);
    expect(window.box).not.toHaveBeenCalled();
  });

  it('O-2: con niebla lejana (fogFar=6000) se dibujan exactamente CUBE_COUNT (41) cubos', () => {
    main.setup();
    const cb = window.loadImage.mock.calls[0][1];
    cb({});

    config.settings.fogFar = 6000;
    main.draw();

    expect(window.box).toHaveBeenCalledTimes(config.CUBE_COUNT);
    expect(window.push).toHaveBeenCalledTimes(config.CUBE_COUNT);
    expect(window.pop).toHaveBeenCalledTimes(config.CUBE_COUNT);
  });

  it('O-2: el culling se recalcula cada fotograma (reactivo al slider)', () => {
    main.setup();
    const cb = window.loadImage.mock.calls[0][1];
    cb({});

    config.settings.fogFar = 6000;
    main.draw();
    expect(window.box).toHaveBeenCalledTimes(config.CUBE_COUNT);

    vi.clearAllMocks();
    config.settings.fogFar = 100;
    main.draw();
    expect(window.box.mock.calls.length).toBeLessThan(config.CUBE_COUNT);
  });

  it('windowResized() llama resizeCanvas con las dimensiones actuales', () => {
    main.windowResized();

    expect(window.resizeCanvas).toHaveBeenCalledWith(1920, 1080);
  });
});