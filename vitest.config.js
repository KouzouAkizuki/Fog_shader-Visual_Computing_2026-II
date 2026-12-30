// Configuración de Vitest.

import { defineConfig } from 'vitest/config';

const MODULE_DEPS = {
  'config.js': [],
  'shaders.js': ['config.js'],
  'ui.js': ['config.js'],
  'main.js': ['config.js', 'shaders.js', 'ui.js'],
};

const MODULE_EXPORTS = {
  'config.js': [
    'FOG_COLOR',
    'settings',
    'CUBE_COUNT',
    'CUBE_SIZE',
    'X_OFF',
    'Z_OFF',
    'CUBE_X_BASE',
    'CUBE_PHASE',
    'ROT_X_SPEED',
    'ROT_Y_SPEED',
    'FOV_DEG',
    'NEAR_PLANE',
    'FAR_PLANE',
    'CAM_POS',
    'CAM_TARGET',
    'CAM_UP',
    'TEXTURE_PATH',
    'FOG_MIN',
    'FOG_MAX',
    'FOG_STEP',
  ],
  'shaders.js': ['fogVert', 'fogFrag', 'initFog', 'showWebGLError', 'applyFog', 'fogShader'],
  'ui.js': ['initFogUI'],
  'main.js': ['setup', 'draw', 'windowResized', 'fTexture', 'modelX', 'modelY'],
};

const fogEsmExportsPlugin = {
  name: 'fog-esm-exports',
  enforce: 'pre',

  transform(code, id) {
    const normalizedId = id.replace(/\\/g, '/');
    const cleanId = normalizedId.split('?')[0];
    const fileName = cleanId.split('/').pop();

    if (!MODULE_EXPORTS[fileName]) return null;

    let result = code;

    const deps = MODULE_DEPS[fileName] || [];
    const importLines = deps
      .map((dep) => {
        const names = MODULE_EXPORTS[dep] || [];
        return `import { ${names.join(', ')} } from './${dep}';`;
      })
      .join('\n');
    if (importLines) result += '\n' + importLines + '\n';

    const exports = MODULE_EXPORTS[fileName];
    result += `\nexport { ${exports.join(', ')} };\n`;

    return { code: result, map: null };
  },
};

export default defineConfig({
  plugins: [fogEsmExportsPlugin],
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/*.js'],
      exclude: ['src/libraries/**'],
      all: false,
      reportOnFailure: false,
    },
  },
});
