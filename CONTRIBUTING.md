# Guía de contribución — Fog Shader

¡Gracias por tu interés en contribuir a **Fog Shader (Visual Computing 2026-II)**!
Esta guía describe cómo configurar el entorno de desarrollo, las convenciones del
proyecto y el proceso de envío de cambios.

## Requisitos

- **Navegador con soporte WebGL** (Chrome, Firefox, Edge) para ejecutar la escena.
- **Node.js 20 o superior** — solo para las herramientas de desarrollo (lint, format
  y pruebas). El sitio en sí **no requiere build**: se sirve como estáticos.
- **Python 3** (opcional) para el servidor local rápido.

## Puesta en marcha

```bash
# 1. Clonar el repositorio
git clone https://github.com/ShryhakAkizuki/Fog_shader-Visual_Computing_2026-II.git
cd Fog_shader-Visual_Computing_2026-II

# 2. Instalar dependencias de desarrollo
npm ci

# 3. Instalar el navegador de pruebas (solo la primera vez)
npx playwright install chromium

# 4. Levantar el servidor local
#    Windows:
py -m http.server 8080 -d src
#    Linux/macOS:
python3 -m http.server 8080 -d src
```

Abre <http://localhost:8080> en el navegador.

> **Nota:** no abras `src/index.html` con `file://`; la textura se carga vía XHR y
> el navegador puede bloquearla por CORS. Usa siempre un servidor local.

## Checklist pre-PR

Antes de abrir un Pull Request, verifica:

- [ ] `npm run lint` pasa sin errores.
- [ ] `npm run format:check` pasa (o ejecuta `npm run format`).
- [ ] `npm test` pasa (pruebas unitarias).
- [ ] `npm run test:e2e` pasa (pruebas E2E en Chromium).
- [ ] **Verificación manual** en Chrome **y** Firefox: la escena renderiza, los
      sliders de niebla funcionan y la consola no muestra errores.
- [ ] La documentación relevante está actualizada (`README.md`, `docs/`).

## Convenciones

- **Parámetros:** todos los valores ajustables de la escena viven en
  [`src/config.js`](src/config.js). No los disperses en otros módulos.
- **Shaders:** el código GLSL (`fogVert`, `fogFrag`) y las funciones de soporte
  (`initFog`, `applyFog`) viven en [`src/shaders.js`](src/shaders.js).
- **Vendor:** no edites [`src/libraries/p5.min.js`](src/libraries/p5.min.js)
  (p5.js v1.10.0, LGPL-2.1). Es un vendorizado; los cambios se hacen sobre el
  código propio.
- **Commits:** usa mensajes en **imperativo** y, de ser posible, el formato
  [Conventional Commits](https://www.conventionalcommits.org/)
  (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- **Finales de línea:** el repositorio usa `LF` (ver `.gitattributes` y
  `.editorconfig`). No introduzcas `CRLF`.

## Código de conducta

Este proyecto se rige por el
[Contributor Covenant v2.1](CODE_OF_CONDUCT.md). Al participar, aceptas sus
términos. Reporta comportamiento inapropiado a los maintainers del proyecto.

## ¿Dónde empezar?

- Revisa las [issues](https://github.com/ShryhakAkizuki/Fog_shader-Visual_Computing_2026-II/issues)
  etiquetadas como `good first issue` o `help wanted`.
- Lee la [documentación técnica](docs/README.md) para entender la arquitectura
  antes de modificar el shader o la escena.
