let fogNearSlider, fogFarSlider;
let fogNearLabel, fogFarLabel;

const FOG_PRESETS = [
  { label: 'Denso', fogNear: 0, fogFar: 150 },
  { label: 'Suave', fogNear: 10, fogFar: 500 },
  { label: 'Limpio', fogNear: 300, fogFar: 3000 },
];

function initFogUI() {
  const panel = document.createElement('div');
  panel.id = 'fog-panel';

  let presetButtonsHtml = '';
  for (const preset of FOG_PRESETS) {
    presetButtonsHtml +=
      '<button type="button" class="fog-preset" data-fog-near="' +
      preset.fogNear +
      '" data-fog-far="' +
      preset.fogFar +
      '">' +
      preset.label +
      '</button>';
  }

  panel.innerHTML =
    '<div class="fog-panel-title">NIEBLA</div>' +
    '<label>fogNear' +
    '<input type="range" id="fog-near" min="' +
    FOG_MIN +
    '" max="' +
    FOG_MAX +
    '" step="' +
    FOG_STEP +
    '" value="' +
    settings.fogNear +
    '">' +
    '<span class="fog-val" id="fog-near-val">' +
    Math.round(settings.fogNear) +
    '</span>' +
    '</label>' +
    '<label>fogFar' +
    '<input type="range" id="fog-far" min="' +
    FOG_MIN +
    '" max="' +
    FOG_MAX +
    '" step="' +
    FOG_STEP +
    '" value="' +
    settings.fogFar +
    '">' +
    '<span class="fog-val" id="fog-far-val">' +
    Math.round(settings.fogFar) +
    '</span>' +
    '</label>' +
    '<div class="fog-presets">' +
    presetButtonsHtml +
    '</div>';
  document.body.appendChild(panel);

  fogNearSlider = document.getElementById('fog-near');
  fogFarSlider = document.getElementById('fog-far');
  fogNearLabel = document.getElementById('fog-near-val');
  fogFarLabel = document.getElementById('fog-far-val');

  fogNearSlider.addEventListener('input', function () {
    const v = Number(fogNearSlider.value);
    if (Number.isNaN(v)) return;
    settings.fogNear = v;
    fogNearLabel.textContent = Math.round(v);
  });

  fogFarSlider.addEventListener('input', function () {
    const v = Number(fogFarSlider.value);
    if (Number.isNaN(v)) return;
    settings.fogFar = v;
    fogFarLabel.textContent = Math.round(v);
  });

  const presetButtons = panel.querySelectorAll('.fog-preset');
  presetButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      const near = Number(button.dataset.fogNear);
      const far = Number(button.dataset.fogFar);
      if (Number.isNaN(near) || Number.isNaN(far)) return;

      settings.fogNear = near;
      settings.fogFar = far;

      fogNearSlider.value = String(near);
      fogFarSlider.value = String(far);
      fogNearLabel.textContent = Math.round(near);
      fogFarLabel.textContent = Math.round(far);
    });
  });
}
