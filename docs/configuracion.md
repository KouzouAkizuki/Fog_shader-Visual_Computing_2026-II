# Referencia de configuración

Todos los parámetros de la escena viven en
[`src/config.js`](../src/config.js) y [`src/ui.js`](../src/ui.js). Esta página
los documenta con sus valores exactos.

## Niebla

| Constante / propiedad | Valor                 | Origen             | Descripción                                     |
| --------------------- | --------------------- | ------------------ | ----------------------------------------------- |
| `FOG_COLOR`           | `[0.8, 0.9, 1.0, 1.0]` | `config.js`       | Color RGBA de la niebla y del fondo de la escena |
| `settings.fogNear`    | `10.0`                | `config.js`       | Distancia a la que **empieza** la niebla (slider) |
| `settings.fogFar`     | `500.0`               | `config.js`       | Distancia a la que la niebla es **total** (slider) |

`settings` es un objeto **mutable**: los sliders y presets de la UI escriben en
él en tiempo real, y [`applyFog()`](../src/shaders.js) lo copia a los uniforms
`uFogNear`/`uFogFar` en cada fotograma.

### Presets (`FOG_PRESETS` en `ui.js`)

| Preset   | `fogNear` | `fogFar` |
| -------- | --------- | -------- |
| Denso    | `0`       | `150`    |
| Suave    | `10`      | `500`    |
| Limpio   | `300`     | `3000`   |

Cada botón aplica ambos valores y sincroniza sliders y etiquetas.

## Sliders

| Constante  | Valor        | Descripción                                            |
| ---------- | ------------ | ------------------------------------------------------ |
| `FOG_MIN`  | `0`          | Valor mínimo de ambos sliders                          |
| `FOG_MAX`  | `FAR_PLANE`  | Valor máximo (= `40 * CUBE_SIZE` = `4000`)             |
| `FOG_STEP` | `1`          | Incremento por paso                                    |

Rangos definidos en `config.js` y usados por [`ui.js`](../src/ui.js) al
construir los `<input type="range">` del panel `#fog-panel`.

## Cubos

| Constante      | Valor                        | Descripción                                                       |
| -------------- | ---------------------------- | ----------------------------------------------------------------- |
| `CUBE_COUNT`   | `41`                         | Número **exacto** de cubos dibujados (renombrado desde `NUM_CUBES=40`) |
| `CUBE_SIZE`    | `100`                        | Tamaño de arista de cada cubo; unidad base de la escena           |
| `X_OFF`        | `1.1 * CUBE_SIZE` (= `110`)  | Separación horizontal entre cubos consecutivos                    |
| `Z_OFF`        | `1.4 * CUBE_SIZE` (= `140`)  | Separación en profundidad entre cubos consecutivos                |
| `CUBE_X_BASE`  | `-2 * CUBE_SIZE` (= `-200`)  | Posición X del primer cubo de la hilera                           |
| `CUBE_PHASE`   | `0.1`                        | Desfase de rotación por cubo (rad), crea el efecto "ola"          |
| `ROT_X_SPEED`  | `-0.4`                       | Velocidad de rotación en X (rad/s)                                |
| `ROT_Y_SPEED`  | `-0.7`                       | Velocidad de rotación en Y (rad/s)                                |

La posición del cubo `i` es `(CUBE_X_BASE + i * X_OFF, 0, -i * Z_OFF)` y su
rotación `(modelX + i * CUBE_PHASE, modelY + i * CUBE_PHASE)` — ver
[`draw()` en `main.js`](../src/main.js).

## Cámara y proyección

| Constante     | Valor                        | Descripción                                       |
| ------------- | ---------------------------- | ------------------------------------------------- |
| `FOV_DEG`     | `60`                         | Campo de visión vertical (grados)                 |
| `NEAR_PLANE`  | `1 * CUBE_SIZE` (= `100`)    | Plano cercano de recorte                          |
| `FAR_PLANE`   | `40 * CUBE_SIZE` (= `4000`)  | Plano lejano de recorte; también es `FOG_MAX`     |
| `CAM_POS`     | `[0, 0, 2 * CUBE_SIZE]`      | Posición de la cámara (=[0, 0, 200])              |
| `CAM_TARGET`  | `[0, 0, 0]`                  | Punto al que apunta la cámara                     |
| `CAM_UP`      | `[0, 1, 0]`                  | Vector "arriba" de la cámara                      |

## Textura

| Constante      | Valor                       | Descripción                                  |
| -------------- | --------------------------- | -------------------------------------------- |
| `TEXTURE_PATH` | `'assets/f-texture.png'`    | Ruta relativa de la textura de los cubos      |

Se carga de forma asíncrona con `loadImage()` en `setup()`
([`main.js`](../src/main.js)) y se asigna al uniform `uTexture` del shader.

Para entender cómo se usan estos valores en el shader, ver
[tecnica-shader-niebla.md](tecnica-shader-niebla.md).