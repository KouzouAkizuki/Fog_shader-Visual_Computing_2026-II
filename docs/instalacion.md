# Instalación y ejecución

## Requisitos

| Requisito             | Detalle                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------ |
| Navegador             | Cualquiera moderno con soporte de WebGL (Chrome, Firefox, Edge, Safari)                          |
| Node.js ≥ 20          | Solo para tooling y pruebas (`npm ci`, `npm test`, `npm run test:e2e`)                           |
| Servidor estático     | Node (`npm run dev`) o Python 3 (`python -m http.server`); cualquiera sirve                     |
| Dependencias externas | Ninguna. [p5.js v1.10.0](../src/libraries/p5.min.js) está vendorizado en el repositorio          |

No hay paso de compilación: el proyecto es JavaScript puro servido de forma
estática.

## Ejecución

### Opción 1 — Node.js (recomendada para desarrollo)

Desde la raíz del repositorio:

```bash
npm ci        # instala el tooling de desarrollo (una sola vez)
npm run dev   # http-server src -p 8080 -c-1
```

Abre <http://localhost:8080>.

### Opción 2 — Python (sin Node.js)

```bash
python -m http.server 8080 -d src
```

Abre <http://localhost:8080>.

> **Importante:** no abras `src/index.html` directamente con `file://`. La
> textura [f-texture.png](../src/assets/f-texture.png) se carga con
> `loadImage()` mediante una petición XHR y muchos navegadores la bloquean
> bajo `file://` por CORS. Usa siempre un servidor local.

## Scripts de desarrollo

Definidos en [package.json](../package.json):

| Script                     | Comando                                      | Descripción                                        |
| -------------------------- | -------------------------------------------- | -------------------------------------------------- |
| `npm run dev`              | `http-server src -p 8080 -c-1`               | Servidor local de la escena (sin caché)            |
| `npm run lint`             | `eslint src`                                 | Linter de ESLint sobre el código fuente            |
| `npm run format`           | `prettier --write ...`                       | Formatea código y documentación con Prettier       |
| `npm run format:check`     | `prettier --check ...`                       | Verifica formato sin escribir (útil en CI)         |
| `npm test`                 | `vitest run`                                 | Pruebas unitarias (Vitest)                         |
| `npm run test:e2e`         | `playwright test`                            | Pruebas E2E en Chromium (Playwright)               |
| `npm run serve:e2e`        | `http-server src -p 4173 -c-1 --silent`      | Servidor usado por las pruebas E2E                 |

Para más detalles sobre pruebas y CI, ver [pruebas.md](pruebas.md).

## Despliegue en GitHub Pages

El sitio se publica con el workflow de GitHub Actions
[`.github/workflows/deploy-pages.yml`](../.github/workflows/deploy-pages.yml),
sin paso de compilación: se sube el contenido de la carpeta [`src/`](../src/)
tal cual. Como las rutas del sitio son todas relativas (scripts,
[p5.min.js](../src/libraries/p5.min.js) y la textura vía `TEXTURE_PATH` en
[config.js](../src/config.js)), funciona en el subdirectorio del proyecto sin
ajustes de base path.

URL resultante:

```
https://shryhakakizuki.github.io/Fog_shader-Visual_Computing_2026-II/
