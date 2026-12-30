// Stub de p5.js para pruebas unitarias.

import { vi } from 'vitest';

export const MODULE_ORDER = ['config.js', 'shaders.js', 'ui.js', 'main.js'];

export function installP5Stubs() {
  const mocks = {};

  const functionNames = [
    'createCanvas',
    'loadImage',
    'createShader',
    'shader',
    'background',
    'camera',
    'perspective',
    'push',
    'pop',
    'translate',
    'rotateX',
    'rotateY',
    'box',
    'noStroke',
    'resizeCanvas',
    'radians',
  ];

  for (const name of functionNames) {
    mocks[name] = vi.fn();
    window[name] = mocks[name];
  }

  window.windowWidth = 1920;
  window.windowHeight = 1080;
  window.width = 1920;
  window.height = 1080;
  window.deltaTime = 16.7;

  window.WEBGL = 1;

  return mocks;
}