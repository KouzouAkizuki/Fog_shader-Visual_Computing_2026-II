# Changelog

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/),
y este proyecto se adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [Unreleased]

_(sin cambios pendientes)_

## [1.1.0] - 2026-12-29

### Added

- **Tooling de desarrollo** (Etapa 3): ESLint 9 (flat config), Prettier 3,
  Vitest 2 y Playwright como dependencias de desarrollo; el sitio sigue sin
  build. Scripts `dev`, `lint`, `format`, `test`, `test:e2e` y `serve:e2e`.
- **CI/CD multiplataforma con gate** (Etapa 4): workflow `ci.yml` con jobs
  `lint` (matriz Ubuntu/Windows), `unit` (matriz SO × Node 20/22), `e2e`
  (Chromium con SwiftShader) y `security` (`npm audit` + gitleaks); el deploy
  a Pages queda gateado por CI y aplica cache-busting con el hash del commit.
- **Pruebas unitarias** (Etapa 5): 26+ tests con Vitest sobre `config`, `ui`,
  `shaders` y `main`, con stub de p5 y cobertura v8 (objetivo cumplido:
  `config.js` 100 %, `ui.js` ≥ 90 %, `shaders.js` ≥ 80 %, `main.js` ≥ 60 %).
- **Pruebas E2E** (Etapa 6): smoke (carga, canvas, globals, cero errores de
  consola en 60 frames, canvas no uniformemente negro) e interacción de
  sliders, en Chromium con WebGL por software.
- **Optimizaciones medibles** (Etapa 7): culling (O-2) de cubos totalmente
  envueltos por la niebla, recalcado por fotograma y reactivo a los sliders;
  guarda de carrera en la carga de textura (O-3).
- **Presets de niebla** (Etapa 8): botones "Denso", "Suave" y "Limpio" en
  `#fog-panel` que aplican `fogNear`/`fogFar` y sincronizan sliders y
  etiquetas en tiempo real.
- **Documentación** (Etapa 8): diagrama de arquitectura Mermaid en
  `docs/README.md`, JSDoc en las funciones públicas (`initFog`, `applyFog`,
  `initFogUI`, `setup`, `draw`, `windowResized`) y badges finales de CI,
  Pages, licencia y p5.js en el README.

### Changed

- README reorganizado: hero con captura y enlace a la demo en vivo, badges
  de CI/Pages/licencia/p5.js y sección de pruebas actualizada.

## [1.0.0] - 2026-12-27

Estado auditado y publicado del proyecto.

### Added

- **Shader de niebla por profundidad** implementado en GLSL (`fogVert` /
  `fogFrag`) con transición suave (`smoothstep`) entre `fogNear` y `fogFar`.
- **41 cubos texturizados** dispuestos en diagonal hacia el fondo de la escena,
  en rotación constante (`CUBE_COUNT = 41`).
- **Panel de control** (`#fog-panel`) con sliders interactivos para `fogNear`
  y `fogFar`, con etiqueta de valor numérico en vivo.
- **Despliegue automático** a GitHub Pages mediante GitHub Actions
  (`.github/workflows/deploy-pages.yml`) al hacer `push` a `main`.
- **p5.js v1.10.0** vendorizado localmente en `src/libraries/` (sin CDN).
- Documentación técnica completa en `docs/` (instalación, estructura, técnica
  del shader y referencia de configuración).

### Technical details

- Motor: p5.js en modo `WEBGL`.
- Licencia del proyecto: GNU AGPL v3.
- Licencia de la dependencia vendorizada: LGPL-2.1 (p5.js).

[Unreleased]: https://github.com/ShryhakAkizuki/Fog_shader-Visual_Computing_2026-II/compare/v1.1.0...HEAD
[1.1.0]: https://github.com/ShryhakAkizuki/Fog_shader-Visual_Computing_2026-II/releases/tag/v1.1.0
[1.0.0]: https://github.com/ShryhakAkizuki/Fog_shader-Visual_Computing_2026-II/releases/tag/v1.0.0
