import js from '@eslint/js';

// Archivos vendorizados que no se lintean (regla del plan: no tocar p5.min.js).
const VENDOR_IGNORES = ['src/libraries/**'];

// Constantes y funciones globales del proyecto (definidas en config.js,
// shaders.js y ui.js, y usadas en main.js). Se declaran como globals para
// que `no-undef` no falle al cruzar archivos, y se excluyen de `no-unused-vars`
// porque se definen en un archivo y se usan en otro (patrón de scripts globales).
const PROJECT_GLOBALS = [
  'FOG_COLOR', 'settings', 'CUBE_COUNT', 'CUBE_SIZE', 'X_OFF', 'Z_OFF',
  'CUBE_X_BASE', 'CUBE_PHASE', 'ROT_X_SPEED', 'ROT_Y_SPEED', 'FOV_DEG',
  'NEAR_PLANE', 'FAR_PLANE', 'CAM_POS', 'CAM_TARGET', 'CAM_UP',
  'TEXTURE_PATH', 'FOG_MIN', 'FOG_MAX', 'FOG_STEP',
  'fogShader', 'initFog', 'applyFog', 'initFogUI',
  'setup', 'draw', 'windowResized',
];

export default [
  { ignores: VENDOR_IGNORES },

  js.configs.recommended,

  {
    files: ['src/**/*.js'],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'script',
      globals: {
        // Browser
        window: 'readonly',
        document: 'readonly',
        console: 'readonly',
        // p5.js globals (modo WEBGL)
        createCanvas: 'readonly',
        loadImage: 'readonly',
        createShader: 'readonly',
        shader: 'readonly',
        background: 'readonly',
        camera: 'readonly',
        perspective: 'readonly',
        push: 'readonly',
        pop: 'readonly',
        translate: 'readonly',
        rotateX: 'readonly',
        rotateY: 'readonly',
        box: 'readonly',
        noStroke: 'readonly',
        resizeCanvas: 'readonly',
        windowWidth: 'readonly',
        windowHeight: 'readonly',
        deltaTime: 'readonly',
        radians: 'readonly',
        width: 'readonly',
        height: 'readonly',
        WEBGL: 'readonly',
        texture: 'readonly',
        fill: 'readonly',
        // Constantes y funciones del proyecto (scope global del navegador).
        // `fogShader` se marca writable porque shaders.js le asigna el shader
        // compilado; el resto son de solo lectura.
        ...Object.fromEntries(
          PROJECT_GLOBALS.map((name) => [name, name === 'fogShader' ? 'writable' : 'readonly'])
        ),
      },
    },
    rules: {
      // Scripts globales: redeclarar un global entre archivos es el patrón.
      'no-redeclare': 'off',
      'no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^(' + PROJECT_GLOBALS.join('|') + ')$',
        },
      ],
      'no-undef': 'error',
    },
  },

  {
    files: ['tests/**/*.js'],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'module',
      globals: {
        window: 'readonly',
        document: 'readonly',
        console: 'readonly',
        Event: 'readonly',
      },
    },
  },
];