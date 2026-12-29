# Changelog

Todos los cambios notables de este proyecto se documentan en este archivo.

El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/),
y este proyecto se adhiere a [Semantic Versioning](https://semver.org/lang/es/).

## [Unreleased]

### Added

- Herramientas de desarrollo (ESLint, Prettier, Vitest, Playwright) — _Etapa 3_.
- CI/CD multiplataforma con gate antes del deploy — _Etapa 4_.
- Pruebas unitarias (Vitest) y E2E (Playwright) — _Etapas 5 y 6_.
- Optimizaciones medibles (culling y guarda de carga de textura) — _Etapa 7_.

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

[Unreleased]: https://github.com/ShryhakAkizuki/Fog_shader-Visual_Computing_2026-II/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/ShryhakAkizuki/Fog_shader-Visual_Computing_2026-II/releases/tag/v1.0.0
