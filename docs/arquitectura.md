# Arquitectura

Esta página describe cómo está organizado el código, en qué orden se carga y
cómo fluyen los datos en cada fotograma.

## Estructura del proyecto

```
├── README.md
├── LICENSE                          # GNU AGPL v3
├── package.json                     
├── eslint.config.js                 
├── vitest.config.js                 
├── playwright.config.js             
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                   # CI multiplataforma
│   │   └── deploy-pages.yml         # CD: despliegue a GitHub Pages
├── docs/                            # Documentación técnica
│   ├── instalacion.md               # Requisitos y ejecución
│   ├── arquitectura.md              # Esta página
│   ├── configuracion.md             # Referencia de parámetros
│   ├── tecnica-shader-niebla.md     # Teoría e implementación del shader
│   ├── pruebas.md                   # Pruebas y automatización
│   └── screenshots/
│       └── capa.png                 # Captura de la escena
└── src/
    ├── index.html                   # Punto de entrada (estilos + carga de scripts)
    ├── main.js                      
    ├── shaders.js                   
    ├── config.js                    
    ├── ui.js                        
    │   └── f-texture.png            
    └── libraries/
        ├── p5.min.js
        └── LICENSE.p5.txt           # Aviso de licencia LGPL-2.1
```

## Orden de carga

[`index.html`](../src/index.html) carga los scripts en orden de dependencias
(sin módulos ES ni bundler):

```mermaid
flowchart LR
    P5["libraries/p5.min.js<br/>API p5.js + WebGL"]
    CFG["config.js<br/>constantes + settings"]
    SH["shaders.js<br/>fogVert / fogFrag<br/>initFog() / applyFog()"]
    UI["ui.js<br/>initFogUI(): sliders + presets"]
    MAIN["main.js<br/>setup() / draw()"]
    P5 --> CFG --> SH --> UI --> MAIN
```

1. **`p5.min.js`**: biblioteca global; solo se usa el modo `WEBGL`.
2. **`config.js`**: define `FOG_COLOR`, `settings` (objeto mutable con
   `fogNear`/`fogFar`), constantes de cubos, cámara y sliders
   (`FOG_MIN`/`FOG_MAX`/`FOG_STEP`), y `TEXTURE_PATH`.
3. **`shaders.js`**: define las cadenas GLSL `fogVert`/`fogFrag` y las
   funciones `initFog()`, `applyFog()` y `showWebGLError()`.
4. **`ui.js`**: define `FOG_PRESETS` e `initFogUI()`, que construye el panel
   `#fog-panel` y conecta sliders y presets con `settings`.
5. **`main.js`**: define `setup()` y `draw()`, el ciclo de vida de p5.js.

Al ser scripts clásicos (no `type="module"`), todas las variables `const`/`let`
de nivel superior quedan en el ámbito global del navegador y son visibles entre
archivos (p. ej., `settings` se comparte entre `ui.js` y `main.js`).

## Ciclo por fotograma

```mermaid
flowchart TB
    SETUP["setup()<br/>createCanvas(WEBGL)<br/>loadImage(f-texture.png)<br/>initFog() + initFogUI()"]
    DRAW["draw()"]
    BG["background(FOG_COLOR × 255)"]
    GUARD{"¿fTexture lista?"}
    CAM["camera() + perspective()"]
    ROT["modelX/modelY += velocidad × deltaTime"]
    FOG["applyFog(): uniforms<br/>uFogColor / uFogNear / uFogFar"]
    CULL["¿isCubeFullyFogged(i)? → skip"]
    BOX["push() → setUniform(uTexture)<br/>translate/rotate → box() → pop()"]

    SETUP --> DRAW --> BG --> GUARD
    GUARD -- no --> DRAW
    GUARD -- sí --> CAM --> ROT --> FOG --> CULL --> BOX --> DRAW
```

Paso a paso de [`draw()`](../src/main.js):

1. `background()` pinta el lienzo con el color de la niebla (mismo `FOG_COLOR`
   que usa el shader, para que los cubos lejanos se disuelvan en el fondo).
2. **Guard de textura**: si `fTexture` aún no ha cargado (asíncrono), se
   termina el fotograma sin dibujar nada.
3. Se fija la cámara (`CAM_POS`, `CAM_TARGET`, `CAM_UP`) y la proyección
   (`FOV_DEG`, `NEAR_PLANE`, `FAR_PLANE`).
4. Se acumulan los ángulos de rotación (`ROT_X_SPEED`, `ROT_Y_SPEED` ×
   `deltaTime`).
5. [`applyFog()`](../src/shaders.js) activa el shader y escribe los uniforms
   `uFogColor`, `uFogNear` y `uFogFar` leyendo `settings` (mutado en tiempo
   real por la UI).
6. Se recorre la hilera de `CUBE_COUNT` cubos: cada uno se traslada
   (`CUBE_X_BASE + i * X_OFF`, `-i * Z_OFF`), rota
   (`modelX + i * CUBE_PHASE`) y se dibuja con `box(CUBE_SIZE)`.

## Optimizaciones

### Culling de cubos totalmente envueltos por la niebla

En [`main.js`](../src/main.js) se define:

- `CUBE_BOUNDING_RADIUS = (CUBE_SIZE * Math.sqrt(3)) / 2` — radio de la esfera
  circunscrita al cubo.
- `cubeDepth(i) = CAM_POS[2] + i * Z_OFF` — profundidad aproximada del cubo `i`
  respecto a la cámara.
- `isCubeFullyFogged(i, fogFar) = cubeDepth(i) - CUBE_BOUNDING_RADIUS > fogFar`
  — el cubo entero (incluso su punto más cercano) está más allá de `fogFar`,
  por lo que el shader lo pintaría íntegramente con `uFogColor`.

Esos cubos se omiten con `continue` antes de dibujarlos, ahorrando geometría y
sobreDRAW. El cálculo se rehace cada fotograma, así que es **reactivo a los
sliders**: al reducir `fogFar`, los cubos reaparecen de inmediato.

### Guard de carrera en la carga de textura

`loadImage()` es asíncrono. La textura se asigna en un callback que ignora
resultados nulos (`if (!img) return;`), y `draw()` sale temprano mientras
`fTexture` no exista. Esto evita dibujar cubos sin textura o intentar asignar
un uniform nulo durante la carga.

Para la teoría detrás del shader, ver
[tecnica-shader-niebla.md](tecnica-shader-niebla.md); para el detalle de cada
constante, ver [configuracion.md](configuracion.md).