# Fog Shader — Visual Computing 2026-II

Escena WebGL interactiva construida con [p5.js](src/libraries/p5.min.js) que implementa un **shader de niebla basado en profundidad** sobre una hilera de 41 cubos texturizados en rotación (`CUBE_COUNT = 41`).

![stack](https://img.shields.io/badge/p5.js-WEBGL-2d7d9a)
![license](https://img.shields.io/badge/license-AGPL--3.0-blue)
![CI](https://img.shields.io/badge/CI-pendiente-gray?logo=githubactions)
![Pages](https://img.shields.io/badge/Pages-activo-brightgreen?logo=github)
![p5.js](https://img.shields.io/badge/p5.js-v1.10.0-2d7d9a)

|                                                  |
| ------------------------------------------------ |
| ![Pantalla del juego](docs/screenshots/capa.png) |

**Jugar en línea:** [https://shryhakakizuki.github.io/Fog_shader-Visual_Computing_2026-II/](https://shryhakakizuki.github.io/Fog_shader-Visual_Computing_2026-II/)

## Integrantes

| Integrante                           | GitHub                                              |
| ------------------------------------ | --------------------------------------------------- |
| Oscar Leonardo Riveros Perez         | [ShryhakAkizuki](https://github.com/ShryhakAkizuki) |
| Camilo Ferney Londoño Moreno         | [CamiloLM](https://github.com/CamiloLM)             |
| Omar Nicolas Guerrero Guerrero       | [camisabo](https://github.com/camisabo)             |
| Oscar Ivan Ulises Gutiérrez Palacios | [10scar](https://github.com/10scar)                 |

## Estructura del proyecto

```
├── README.md
├── LICENSE                          # GNU AGPL v3
├── .github/
│   └── workflows/
│       └── deploy-pages.yml         # CI/CD: despliegue a GitHub Pages
├── docs/                            # Documentación técnica
│   ├── README.md                    # Índice de la documentación
│   ├── instalacion.md               # Requisitos y ejecución
│   ├── estructura.md                # Estructura y flujo de datos
│   ├── tecnica-shader-niebla.md     # Teoría e implementación del shader
│   ├── referencia-configuracion.md  # Referencia de parámetros
└── src/
    ├── index.html                   # Punto de entrada (estilos + carga de scripts)
    ├── main.js                      # setup()/draw(): cámara, animación, cubos
    ├── shaders.js                   # Código GLSL (fogVert/fogFrag) + initFog()/applyFog()
    ├── config.js                    # Todos los parámetros de la escena
    ├── ui.js                        # Panel de control (sliders de niebla)
    ├── assets/f-texture.png         # Textura de los cubos
    └── libraries/p5.min.js          # p5.js local
```

## Ejecución

No hay instalación ni compilación. Solo se necesita un navegador con soporte WebGL.

```bash
python -m http.server 8080 -d src
```

Luego abrir <http://localhost:8080>.

> **Nota**: no abrir `src/index.html` directamente con `file://`: la textura se carga vía XHR y el navegador puede bloquearla por CORS.
> Alternativas: `npx serve src` o la extensión _Live Server_ de VS Code.

## Despliegue en GitHub Pages

El despliegue lo hace un workflow de GitHub Actions ([deploy-pages.yml](.github/workflows/deploy-pages.yml)): al hacer `push` a la rama `main`, se publica el contenido de la carpeta `src/` en

```
https://shryhakakizuki.github.io/Fog_shader-Visual_Computing_2026-II/
```

## Cómo funciona

1. **Vertex shader** ([shaders.js:11](src/shaders.js#L11)): transforma cada vértice a espacio de vista y exporta su profundidad `vFogDepth = -viewPos.z`, interpolada por el rasterizador.
2. **Fragment shader** ([shaders.js:30](src/shaders.js#L30)): muestrea la textura del cubo y calcula
   ```glsl
   float fogAmount = smoothstep(uFogNear, uFogFar, vFogDepth);
   gl_FragColor    = mix(color, uFogColor, fogAmount);
   ```
   Es decir: `0` de niebla por debajo de `fogNear`, `1` por encima de `fogFar`, y un degradado suave en medio.
3. **Animación** ([main.js:17](src/main.js#L17)): cada fotograma se reubica la cámara, se acumulan los ángulos de rotación y se dibuja la hilera de cubos con el shader activo.
4. **UI** ([ui.js:4](src/ui.js#L4)): el panel de `#fog-panel` crea sliders que escriben en `settings`; [`applyFog()`](src/shaders.js#L42) lee esos valores cada fotograma.

El color de fondo de la escena es idéntico a `FOG_COLOR` ([config.js:1](src/config.js#L1)), por lo que los cubos lejanos se disuelven de forma continua en el fondo.

## Parámetros principales

Todos los valores ajustables viven en [config.js](src/config.js):

| Parámetro                     | Valor                  | Descripción                            |
| ----------------------------- | ---------------------- | -------------------------------------- |
| `FOG_COLOR`                   | `[0.8, 0.9, 1.0, 1.0]` | Color de la niebla y del fondo         |
| `settings.fogNear`            | `10`                   | Inicio de la niebla (slider)           |
| `settings.fogFar`             | `500`                  | Saturación total de la niebla (slider) |
| `CUBE_COUNT`                  | `41`                   | Cubos dibujados (conteo exacto)        |
| `CUBE_SIZE`                   | `100`                  | Unidad base de la escena               |
| `ROT_X_SPEED` / `ROT_Y_SPEED` | `-0.4` / `-0.7`        | Velocidades de rotación (rad/s)        |
| `FOV_DEG`                     | `60`                   | Campo de visión vertical               |

La referencia completa (cámara, espaciado de cubos, límites de sliders, guía de ajuste) está en [docs/referencia-configuracion.md](docs/referencia-configuracion.md).

## Pruebas

> **Nota:** los comandos de prueba están disponibles tras la Etapa 5 (pruebas
> unitarias) y la Etapa 6 (pruebas E2E). Hasta entonces, `npm test` y
> `npm run test:e2e` pueden no existir.

```bash
npm test          # pruebas unitarias (Vitest)
npm run test:e2e  # pruebas E2E en Chromium (Playwright)
```

## Licencias de dependencias

Este proyecto distribuye **p5.js v1.10.0** de forma vendorizada en
[`src/libraries/p5.min.js`](src/libraries/p5.min.js), bajo su licencia
**LGPL-2.1**. El aviso completo y la referencia a la fuente están en
[`src/libraries/LICENSE.p5.txt`](src/libraries/LICENSE.p5.txt).

**Compatibilidad de licencias:** el proyecto está bajo **GNU AGPL v3** y la
dependencia vendorizada bajo **LGPL-2.1**. La LGPL-2.1 permite el uso de la
biblioteca dentro de una obra mayor bajo AGPL-3.0 siempre que se conserve el
aviso de licencia y se indique que p5.js está incluido bajo LGPL-2.1 (cumplido
mediante `LICENSE.p5.txt` y la inclusión de la fuente en el repositorio).

## Licencia

Distribuido bajo la licencia **GNU AGPL v3** — ver [LICENSE](LICENSE).
