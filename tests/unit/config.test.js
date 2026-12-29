// Pruebas de invariantes de configuración.

import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as cfg from '../../src/config.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC_DIR = resolve(HERE, '../../src');

describe('config.js — invariantes', () => {
  it('expone CUBE_COUNT === 41', () => {
    expect(cfg.CUBE_COUNT).toBe(41);
  });

  it('mantiene FOG_MIN < settings.fogNear < settings.fogFar <= FOG_MAX', () => {
    expect(cfg.FOG_MIN).toBeLessThan(cfg.settings.fogNear);
    expect(cfg.settings.fogNear).toBeLessThan(cfg.settings.fogFar);
    expect(cfg.settings.fogFar).toBeLessThanOrEqual(cfg.FOG_MAX);
  });

  it('FOG_MAX coincide con FAR_PLANE (el plano lejano)', () => {
    expect(cfg.FOG_MAX).toBe(cfg.FAR_PLANE);
  });

  it('TEXTURE_PATH resuelve a un archivo existente', () => {
    expect(cfg.TEXTURE_PATH).toBe('assets/f-texture.png');
    const texturePath = resolve(SRC_DIR, cfg.TEXTURE_PATH);
    expect(existsSync(texturePath)).toBe(true);
  });

  it('FOG_COLOR es un RGBA válido (4 componentes en [0,1])', () => {
    expect(cfg.FOG_COLOR).toHaveLength(4);
    for (const channel of cfg.FOG_COLOR) {
      expect(channel).toBeGreaterThanOrEqual(0);
      expect(channel).toBeLessThanOrEqual(1);
    }
  });

  it('las constantes de cámara y planos son coherentes', () => {
    expect(cfg.NEAR_PLANE).toBeLessThan(cfg.FAR_PLANE);
    expect(cfg.CAM_POS[2]).toBeGreaterThan(cfg.CAM_TARGET[2]);
    expect(cfg.FOV_DEG).toBeGreaterThan(0);
  });
});