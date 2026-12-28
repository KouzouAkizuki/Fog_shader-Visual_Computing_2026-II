const fogVert = `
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
`;

const fogFrag = `
precision mediump float;

varying vec2 vTexcoord;
varying float vFogDepth;

uniform sampler2D uTexture;
uniform vec4  uFogColor;
uniform float uFogNear;
uniform float uFogFar;

void main() {
  vec4 color = texture2D(uTexture, vTexcoord);
  float fogAmount = smoothstep(uFogNear, uFogFar, vFogDepth);
  gl_FragColor = mix(color, uFogColor, fogAmount);
}
`;
let fogShader = null;

function initFog() {
  fogShader = createShader(fogVert, fogFrag);
  if (!fogShader) {
    console.error(
      '[fog] No se pudo compilar el shader de niebla. ' +
      'Verifica que el navegador soporte WebGL.'
    );
    showWebGLError();
  }
}

function showWebGLError() {
  if (document.getElementById('webgl-error')) return;
  const el = document.createElement('div');
  el.id = 'webgl-error';
  el.textContent =
    'Error: no se pudo inicializar el shader de niebla (WebGL no disponible).';
  el.style.position = 'fixed';
  el.style.top = '16px';
  el.style.left = '50%';
  el.style.transform = 'translateX(-50%)';
  el.style.zIndex = '9999';
  el.style.padding = '12px 16px';
  el.style.background = 'rgba(200, 40, 40, 0.9)';
  el.style.color = '#fff';
  el.style.fontFamily = 'system-ui, -apple-system, "Segoe UI", sans-serif';
  el.style.fontSize = '13px';
  el.style.border = '1px solid rgba(255,255,255,0.3)';
  el.style.borderRadius = '8px';
  document.body.appendChild(el);
}

function applyFog() {
  if (!fogShader) return;
  shader(fogShader);

  fogShader.setUniform('uFogColor', FOG_COLOR);
  fogShader.setUniform('uFogNear', settings.fogNear);
  fogShader.setUniform('uFogFar', settings.fogFar);
}
