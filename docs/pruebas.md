# Pruebas y automatización

El proyecto incluye pruebas unitarias (Vitest), pruebas E2E (Playwright) y un
pipeline de CI multiplataforma que las ejecuta en cada push a `main` y en cada
pull request.

## Resumen

| Suite     | Herramienta           | Comando                | Alcura                              |
| --------- | --------------------- | ---------------------- | ----------------------------------- |
| Unitarias | Vitest 2 + jsdom      | `npm test`             | `tests/unit/**/*.test.js`           |
| E2E       | Playwright (Chromium) | `npm run test:e2e`     | `tests/e2e/**/*.spec.js`            |
| Lint      | ESLint 9              | `npm run lint`         | `src/`                              |
| Formato   | Prettier 3            | `npm run format:check` | `src/`, `docs/`, `*.md`             |
| Seguridad | npm audit + gitleaks  | (solo CI)              | Dependencias e historial de commits |

## Pruebas unitarias

Ejecutan los módulos de `src/` en un entorno jsdom, con un stub de p5.js en
[`tests/setup/p5-stub.js`](../tests/setup/p5-stub.js) que simula las funciones
de p5 usadas (`createShader`, `createCanvas`, etc.).

```bash
npm test                      # una pasada
npm test -- --coverage        # con cobertura v8
```

- Configuración: [`vitest.config.js`](../vitest.config.js) — entorno jsdom,
  incluye `tests/unit/**/*.test.js`, cobertura v8 sobre `src/*.js` excluyendo
  `src/libraries/**`.
- Archivos de test: `tests/unit/config.test.js`, `tests/unit/shaders.test.js`,
  `tests/unit/ui.test.js`, `tests/unit/main.test.js`.

Como los scripts de `src/` son clásicos (no módulos ES), la config inyecta
imports/exports simulados vía el plugin `fog-esm-exports` para poder probarlos
en aislamiento.

## Pruebas E2E

Usan Playwright con Chromium y WebGL por software (SwiftShader), de modo que
corren igual en Windows y Linux sin GPU.

```bash
npx playwright install chromium   # primera vez: instala el navegador
npm run serve:e2e                 # terminal 1: servidor en http://localhost:4173
npm run test:e2e                  # terminal 2: corre los specs
```

`npm run test:e2e` levanta solo el servidor automáticamente (webServer en
[`playwright.config.js`](../playwright.config.js)); el paso manual de
`serve:e2e` es opcional.

- Configuración: [`playwright.config.js`](../playwright.config.js) —
  `testDir: tests/e2e`, `baseURL: http://localhost:4173`, proyecto
  `chromium` con `--use-gl=angle --use-angle=swiftshader`.
- Specs: `tests/e2e/smoke.spec.js` (carga, canvas, globals, cero errores de
  consola) y `tests/e2e/sliders.spec.js` (interacción de sliders y presets).

## CI: jobs de GitHub Actions

Definidos en [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). Se
disparan con `push` a `main`, `pull_request` y `workflow_call`. Bloquean merge
y deploy si fallan.

| Job        | Matriz                        | Pasos clave                                                                                                    |
| ---------- | ----------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `lint`     | ubuntu-latest, windows-latest | Verifica assets con casing exacto, renormalización de finales de línea, `npm run lint`, `npm run format:check` |
| `unit`     | ubuntu/windows × Node 20/22   | `npm test -- --coverage`; sube el artefacto `coverage` (solo ubuntu/Node 20)                                   |
| `e2e`      | ubuntu-latest, windows-latest | `npx playwright install --with-deps chromium`, `npm run test:e2e`; sube reporte HTML                           |
| `security` | ubuntu-latest                 | `npm audit --audit-level=high` y gitleaks (secret scanning)                                                    |

Notas:

- Los jobs de `unit` y `e2e` son tolerantes mientras no existan tests
  (`hashFiles(...) != ''`), para no romper el pipeline en ramas tempranas.
- El deploy a GitHub Pages ([`deploy-pages.yml`](../.github/workflows/deploy-pages.yml))
  queda gateado por el CI.

## Escribir nuevas pruebas

- Unitarias: crea `tests/unit/<módulo>.test.js`; importa el módulo (la config
  resuelve las dependencias entre archivos de `src/` automáticamente) y prueba
  comportamiento, no implementación.
- E2E: crea `tests/e2e/<caso>.spec.js` con `@playwright/test`; usa
  `page.goto('/')` ya que hay `baseURL` configurada.

Para dudas sobre el flujo de contributions, ver
[CONTRIBUTING.md](../CONTRIBUTING.md).
