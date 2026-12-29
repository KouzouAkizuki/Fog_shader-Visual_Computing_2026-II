# Documentación — Fog Shader (Visual Computing 2026-II)

Esta carpeta contiene la documentación técnica completa del proyecto **Fog Shader**, una escena WebGL en p5.js que implementa un shader de niebla basado en profundidad sobre una hilera de cubos texturizados.

## Índice

| Documento                                                  | Contenido                                                     |
| ---------------------------------------------------------- | ------------------------------------------------------------- |
| [instalacion.md](instalacion.md)                           | Requisitos, ejecución del proyecto y resolución de problemas  |
| [estructura.md](estructura.md)                             | Estructura de carpetas y responsabilidad de cada archivo      |
| [tecnica-shader-niebla.md](tecnica-shader-niebla.md)       | Teoría e implementación del shader de niebla (GLSL)           |
| [referencia-configuracion.md](referencia-configuracion.md) | Referencia de todas las constantes y parámetros configurables |

## Resumen del proyecto

- **Motor**: [p5.js](../src/libraries/p5.min.js) en modo `WEBGL` (incluido de forma local en `src/libraries/`).
- **Escena**: 41 cubos texturizados (`CUBE_COUNT = 41`) que se extienden en diagonal hacia el fondo de la escena, rotando a velocidad constante.
- **Efecto**: niebla lineal suavizada (`smoothstep`) calculada por píxel según la profundidad de cada vértice en espacio de vista.
- **Interactividad**: panel de control con dos sliders que ajustan en tiempo real `fogNear` y `fogFar`, más presets rápidos ("Denso", "Suave", "Limpio").

Para una introducción general y la ejecución rápida, ver el [README principal](../README.md).

## Arquitectura

```mermaid
flowchart LR
    subgraph Carga["Orden de carga (index.html)"]
        P5["libraries/p5.min.js"]
        CFG["config.js<br/>constantes + settings"]
        SH["shaders.js<br/>fogVert / fogFrag<br/>initFog() / applyFog()"]
        UI["ui.js<br/>initFogUI(): sliders + presets"]
        MAIN["main.js<br/>setup() / draw()"]
        P5 --> CFG --> SH --> UI --> MAIN
    end

    subgraph Runtime["Ciclo por fotograma"]
        SETUP["setup(): createCanvas(WEBGL)<br/>loadImage(f-texture.png)<br/>initFog() + initFogUI()"]
        DRAW["draw(): background → camera/perspective<br/>→ applyFog() → culling + box() ×N"]
    end

    CFG -- "FOG_COLOR, settings,<br/>FOG_MIN/FOG_MAX, CUBE_*" --> SH
    CFG -- "rangos de sliders,<br/>FOG_PRESETS" --> UI
    UI -- "settings.fogNear / fogFar<br/>(sliders + presets)" --> DRAW
    SH -- "uniforms GLSL:<br/>uFogColor, uFogNear, uFogFar" --> DRAW
    SETUP --> DRAW
```

**Flujo de datos por fotograma:** `main.js:draw()` lee `settings.fogNear/fogFar` (mutados en tiempo real por la UI), `applyFog()` los traduce a los uniforms del shader, y el fragment shader mezcla cada píxel con `FOG_COLOR` según `smoothstep(uFogNear, uFogFar, vFogDepth)`. El culling (O-2) omite los cubos totalmente envueltos por la niebla antes de dibujarlos.
