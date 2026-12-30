# Técnica: shader de niebla por profundidad

## Idea general

La niebla clásica por profundidad atenúa el color de cada fragmento según la
distancia del punto que representa respecto a la cámara. Los pasos del pipeline
son:

1. **Vertex shader**: calcula la posición en espacio de vista y extrae la
   profundidad.
2. **Fragment shader**: muestrea la textura, calcula la cantidad de niebla con
   `smoothstep` y mezcla el color de la textura con el color de la niebla.

Toda la implementación vive en [`shaders.js`](../src/shaders.js) y se integra
con el ciclo de dibujo en [`main.js`](../src/main.js).

## Vertex shader

Definido en [`shaders.js`](../src/shaders.js):

```glsl
attribute vec3 aPosition;
attribute vec2 aTexCoord;

uniform mat4 uProjectionMatrix;
uniform mat4 uModelViewMatrix;

varying vec2 vTexcoord;
varying float vFogDepth;

void main() {
  vTexcoord = aTexCoord;
  vec4 viewPos = uModelViewMatrix * vec4(aPosition, 1.0);
  vFogDepth = -viewPos.z;
  gl_Position = uProjectionMatrix * viewPos;
}
```

Detalles:

- `uProjectionMatrix` y `uModelViewMatrix` son uniforms que p5.js asigna
  automáticamente; no se configuran manualmente.
- En espacio de vista la cámara mira hacia `−Z`, por lo que la profundidad se
  obtiene negando `viewPos.z`: los puntos más lejanos producen un `vFogDepth`
  mayor.
- `vFogDepth` se interpola por el rasterizador entre vértices, así cada
  fragmento recibe la profundidad estimada de su punto.

## Fragment shader

Definido en [`shaders.js`](../src/shaders.js):

```glsl
precision mediump float;

varying vec2 vTexcoord;
varying float vFogDepth;

uniform sampler2D uTexture;
uniform vec4 uFogColor;
uniform float uFogNear;
uniform float uFogFar;

void main() {
  vec4 color = texture2D(uTexture, vTexcoord);
  float fogAmount = smoothstep(uFogNear, uFogFar, vFogDepth);
  gl_FragColor = mix(color, uFogColor, fogAmount);
}
```

### Cálculo de la niebla

- `smoothstep(uFogNear, uFogFar, d)` devuelve:
  - `0` cuando `d ≤ uFogNear` → sin niebla, se ve la textura completa.
  - `1` cuando `d ≥ uFogFar` → niebla total, se ve solo `uFogColor`.
  - Una transición suave (hermite) en medio.
- `mix(color, uFogColor, fogAmount)` interpola el color final entre la textura
  y el color de la niebla.

Usar `smoothstep` en lugar de una interpolación lineal
(`mix(0, 1, (d − near) / (far − near))`) evita el aspecto "a pasos" y produce
un degradado más natural.

> **Nota:** si `fogNear >= fogFar`, el `smoothstep` de GLSL queda indefinido
> (el rango está invertido). La UI no valida esta condición.

### Valores por defecto

| Parámetro   | Valor                  | Efecto                                                             |
| ----------- | ---------------------- | ------------------------------------------------------------------ |
| `fogNear`   | `10`                   | La niebla apenas empieza a actuar cerca de la cámara               |
| `fogFar`    | `500`                  | A partir de esta distancia el objeto está completamente envuelto   |
| `FOG_COLOR` | `[0.8, 0.9, 1.0, 1.0]` | Niebla azulada clara (RGBA normalizado 0–1)                        |

Con 41 cubos que se alejan por `Z`, los primeros cubos se ven nítidos y los
lejanos se disuelven en el color de fondo — que es el mismo `FOG_COLOR`
aplicado en [`background()`](../src/main.js) — logrando una integración
perfecta entre escena y niebla.

## Uniforms del shader

| Uniform             | Tipo        | Origen                                                        | Descripción                                                                                     |
| ------------------- | ----------- | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `uProjectionMatrix` | `mat4`      | p5.js                                                         | Matriz de proyección en perspectiva                                                             |
| `uModelViewMatrix`  | `mat4`      | p5.js                                                         | Matriz modelo-vista (posición de cámara y transformaciones)                                     |
| `uTexture`          | `sampler2D` | [`main.js`](../src/main.js)                                  | Textura de los cubos; se asigna con `setUniform` **por cada cubo dentro del bucle** de dibujo   |
| `uFogColor`         | `vec4`      | [`config.js`](../src/config.js)                              | Color de la niebla                                                                              |
| `uFogNear`          | `float`     | [`settings.fogNear`](../src/config.js)                       | Distancia de inicio (slider)                                                                    |
| `uFogFar`           | `float`     | [`settings.fogFar`](../src/config.js)                        | Distancia de saturación (slider)                                                                |

Sobre `uTexture`: en [`main.js`](../src/main.js), dentro del bucle que dibuja
los cubos, se ejecuta `fogShader.setUniform('uTexture', fTexture)` para cada
iteración. Es redundante (el valor es el mismo en todo el fotograma) pero es
lo que hace el código actual; ver la sección de defectos conocidos del plan de
documentación.

## Integración con p5.js

```js
function initFog() {
  fogShader = createShader(fogVert, fogFrag); // compila el par vert/frag
  if (!fogShader) {
    console.error('[fog] No se pudo compilar el shader de niebla. ...');
    showWebGLError();
  }
}

function applyFog() {
  if (!fogShader) return;
  shader(fogShader); // activa el shader en el pipeline
  fogShader.setUniform('uFogColor', FOG_COLOR);
  fogShader.setUniform('uFogNear', settings.fogNear);
  fogShader.setUniform('uFogFar', settings.fogFar);
}
```

- [`initFog()`](../src/shaders.js) se llama una sola vez en
  [`setup()`](../src/main.js).
- [`applyFog()`](../src/shaders.js) se llama en cada fotograma, antes de
  dibujar los cubos, para que los valores editados desde el panel se reflejen
  de inmediato.
- Si `createShader()` falla (navegador sin WebGL o GLSL inválido),
  [`showWebGLError()`](../src/shaders.js) inyecta un banner de error visible en
  la página en lugar de dejar una pantalla en negro silenciosa.

## Flujo completo por fotograma

1. [`draw()`](../src/main.js) pinta el fondo con `FOG_COLOR`.
2. Sale temprano si la textura aún no cargó (guard de carrera).
3. Fija cámara y proyección, acumula rotaciones.
4. [`applyFog()`](../src/shaders.js) activa el shader y copia `settings` a los
   uniforms `uFogColor`/`uFogNear`/`uFogFar`.
5. Por cada cubo visible (tras el culling de los totalmente envueltos por la
   niebla): asigna `uTexture`, aplica transformaciones y dibuja `box()`.

Para el detalle de las constantes usadas, ver
[configuracion.md](configuracion.md); para la estructura general del código,
ver [arquitectura.md](arquitectura.md).
