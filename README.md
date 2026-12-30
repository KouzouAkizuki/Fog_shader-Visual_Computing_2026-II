# Fog Shader — Visual Computing 2026-II

Escena WebGL interactiva construida con [p5.js](src/libraries/p5.min.js) que
implementa un **shader de niebla basado en profundidad** sobre una hilera de 41
cubos texturizados en rotación.

[![CI](https://github.com/ShryhakAkizuki/Fog_shader-Visual_Computing_2026-II/actions/workflows/ci.yml/badge.svg)](https://github.com/ShryhakAkizuki/Fog_shader-Visual_Computing_2026-II/actions/workflows/ci.yml)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue)](LICENSE)

> **Demo en vivo:** <https://shryhakakizuki.github.io/Fog_shader-Visual_Computing_2026-II/>

![Escena del shader de niebla](docs/screenshots/capa.png)

## ¿Qué es esto?

Un fragment shader GLSL que funde cada cubo con el color de la niebla según su
profundidad en espacio de vista, con transición suave (`smoothstep`) entre dos
distancias ajustables en tiempo real mediante sliders y presets ("Denso",
"Suave", "Limpio").

## Requisitos

- Node.js ≥ 20 (solo para pruebas y tooling).
- Un navegador con soporte WebGL para ver la escena.

## Ejecución rápida

```bash
npm ci          # instala el tooling de desarrollo (una sola vez)
npm run dev     # sirve src/ en http://localhost:8080
```

Alternativa sin Node.js:

```bash
python -m http.server 8080 -d src
```

Abre <http://localhost:8080>. No abras `src/index.html` directamente con
`file://`: la textura se carga vía XHR y el navegador puede bloquearla por CORS.

## Documentación

La suite completa vive en [`docs/`](docs/):

| Página                                                        | Contenido                                              |
| ------------------------------------------------------------- | ------------------------------------------------------ |
| [docs/instalacion.md](docs/instalacion.md)                     | Requisitos, ejecución y scripts de desarrollo          |
| [docs/arquitectura.md](docs/arquitectura.md)                    | Estructura del proyecto y flujo de datos               |
| [docs/configuracion.md](docs/configuracion.md)                 | Referencia de todos los parámetros configurables       |
| [docs/tecnica-shader-niebla.md](docs/tecnica-shader-niebla.md) | Teoría e implementación del shader (GLSL)              |
| [docs/pruebas.md](docs/pruebas.md)                             | Pruebas unitarias, E2E y CI                            |

El código fuente está en [`src/`](src/): [`main.js`](src/main.js) (ciclo de
fotogramas), [`shaders.js`](src/shaders.js) (GLSL), [`config.js`](src/config.js)
(constantes) y [`ui.js`](src/ui.js) (panel de control).

## Licencias

Proyecto bajo **GNU AGPL v3** — ver [LICENSE](LICENSE). Incluye
**p5.js v1.10.0** vendorizado bajo **LGPL-2.1** — ver
[src/libraries/LICENSE.p5.txt](src/libraries/LICENSE.p5.txt).
