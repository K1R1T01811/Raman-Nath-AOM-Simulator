// simulation.js — Raman-Nath AOM Simulator v3
// Clean 2-Column Dashboard — No Console, Anti-Overlap Labels
// ===========================================================

// ---- DOM Elements ----
const freqSlider   = document.getElementById('freqSlider');
const ampSlider    = document.getElementById('ampSlider');
const lambdaSlider = document.getElementById('lambdaSlider');
const freqInput    = document.getElementById('freqInput');
const ampInput     = document.getElementById('ampInput');
const lambdaInput  = document.getElementById('lambdaInput');
const btnRamanNath = document.getElementById('btnRamanNath');
const btnBragg     = document.getElementById('btnBragg');
const toggleSlider = document.getElementById('toggleSlider');
const eqPanel      = document.getElementById('eqPanel');
const simCanvas    = document.getElementById('simCanvas');
const ctx          = simCanvas.getContext('2d');

// Telemetry
const statQValue      = document.getElementById('statQValue');
const statQBadge      = document.getElementById('statQBadge');
const statLambdaValue = document.getElementById('statLambdaValue');
const statVValue      = document.getElementById('statVValue');
const statRegimeValue = document.getElementById('statRegimeValue');
const statOrdersValue = document.getElementById('statOrdersValue');

// ---- State ----
let state = {
  freq: 40,
  amp: 0.5,
  lambda: 532,
  regime: 'raman-nath',
  physics: null
};

// ---- Init Chart ----
initChart();

// ---- Sync Controls ----
function syncSliderAndInput(slider, input, value) {
  slider.value = value;
  input.value  = value;
}

function updateAllControls() {
  syncSliderAndInput(freqSlider, freqInput, state.freq);
  syncSliderAndInput(ampSlider, ampInput, state.amp);
  syncSliderAndInput(lambdaSlider, lambdaInput, state.lambda);

  if (state.regime === 'raman-nath') {
    btnRamanNath.classList.add('active');
    btnBragg.classList.remove('active');
    toggleSlider.classList.remove('right');
  } else {
    btnBragg.classList.add('active');
    btnRamanNath.classList.remove('active');
    toggleSlider.classList.add('right');
  }
  statRegimeValue.textContent = state.regime === 'raman-nath' ? 'Raman-Nath' : 'Bragg';
}

// ---- Telemetry ----
function updateTelemetry(data) {
  if (!data) return;

  statQValue.textContent = data.Q.toExponential(2);
  if (data.Q < 1) {
    statQBadge.textContent = 'Valid (Thin Grating)';
    statQBadge.className = 'telem-card__badge telem-card__badge--valid';
  } else {
    statQBadge.textContent = 'Invalid';
    statQBadge.className = 'telem-card__badge telem-card__badge--invalid';
  }

  statLambdaValue.textContent = data.Lambda.toExponential(3) + ' m';
  statVValue.textContent = data.v.toFixed(4);

  let computed = 0;
  for (let m in data.intensities) {
    if (data.intensities[m] > 0.001) computed++;
  }
  statOrdersValue.textContent = computed;
}

// ---- Equations Panel ----
function updateEquationsPanel(data) {
  if (!data) return;
  const Lambda = data.Lambda;
  const v      = data.v;
  const Q      = data.Q;
  const Qlabel = Q < 1 ? 'Raman-Nath ✓' : 'Bragg regime';

  const eqs = [
    { formula: 'sin(θₘ) = m·λ / Λ', value: `Λ = ${Lambda.toExponential(3)} m` },
    { formula: 'Iₘ = Jₘ²(ν)',        value: `ν = ${v.toFixed(4)}` },
    { formula: 'ν = (π·Δn·L) / λ',   value: `ν = ${v.toFixed(4)}` },
    { formula: 'Q = (2πλL) / (n₀Λ²)', value: `Q = ${Q.toExponential(2)}`, extra: Qlabel },
  ];

  let html = '';
  eqs.forEach(eq => {
    html += `<div class="eq-card">
      <div class="eq-card__formula">${eq.formula}</div>
      <div class="eq-card__value">${eq.value}${eq.extra ? `<small>${eq.extra}</small>` : ''}</div>
    </div>`;
  });
  eqPanel.innerHTML = html;
}

// ---- Physics Fetch ----
let fetchDebounce = null;

function fetchPhysicsAndUpdate() {
  clearTimeout(fetchDebounce);
  fetchDebounce = setTimeout(() => {
    fetch('http://localhost:5000/api/physics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        freq: state.freq,
        amp: state.amp,
        lambda_nm: state.lambda,
        regime: state.regime
      })
    })
      .then(res => res.json())
      .then(data => {
        state.physics = data;
        updateChart(data.intensities, state.regime);
        updateEquationsPanel(data);
        updateTelemetry(data);
      })
      .catch(() => { /* silent — no console */ });
  }, 60);
}

// ---- Color Helpers ----
function wavelengthToColor(lambda) {
  const hue = 270 - 270 * (lambda - 400) / 300;
  return `hsl(${hue}, 100%, 50%)`;
}

// ---- Canvas Sizing (DPR-aware) ----
function resizeCanvas() {
  const container = document.getElementById('canvasViewport');
  const rect = container.getBoundingClientRect();
  const dpr  = window.devicePixelRatio || 1;
  simCanvas.width  = rect.width  * dpr;
  simCanvas.height = rect.height * dpr;
  simCanvas.style.width  = rect.width  + 'px';
  simCanvas.style.height = rect.height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);

// ---- Draw: mm Grid ----
function drawGrid(W, H) {
  const g = 20;
  ctx.save();
  ctx.strokeStyle = 'rgba(200,210,225,0.40)';
  ctx.lineWidth = 0.5;
  for (let x = 0; x <= W; x += g) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for (let y = 0; y <= H; y += g) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(180,195,215,0.50)';
  ctx.lineWidth = 0.8;
  for (let x = 0; x <= W; x += g*5) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for (let y = 0; y <= H; y += g*5) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
  ctx.restore();
}

// ===========================================================
//  LABEL COLLISION AVOIDANCE
//  Collect label positions, then stagger any that overlap.
// ===========================================================
function resolveLabels(labels, lineHeight) {
  // Sort top-to-bottom by desired Y
  labels.sort((a, b) => a.y - b.y);
  // Push apart
  for (let i = 1; i < labels.length; i++) {
    const gap = labels[i].y - labels[i - 1].y;
    if (gap < lineHeight) {
      labels[i].y = labels[i - 1].y + lineHeight;
    }
  }
  return labels;
}

// ---- Main Draw ----
function drawSimulation() {
  const container = document.getElementById('canvasViewport');
  const rect = container.getBoundingClientRect();
  const W = rect.width, H = rect.height;
  ctx.clearRect(0, 0, W, H);

  drawGrid(W, H);

  // --- Adaptive geometry ---
  const margin   = Math.max(36, W * 0.04);
  const mediumW  = Math.min(W * 0.22, 240);
  const mediumH  = Math.min(H * 0.52, 320);
  const mediumX  = W * 0.20;
  const mediumY  = (H - mediumH) / 2;
  const baseX    = mediumX + mediumW;
  const baseY    = mediumY + mediumH / 2;
  const beamLen  = Math.min(W * 0.35, 340);
  const screenX  = baseX + beamLen + 30;

  // Visual angle exaggeration factor — makes tight angles easier to see
  // while keeping displayed mathematical θ accurate.
  const ANGLE_EXAGGERATE = 2.5;

  // --- Interaction Medium ---
  ctx.save();
  ctx.fillStyle   = 'rgba(219,234,254,0.30)';
  ctx.strokeStyle = '#93c5fd';
  ctx.lineWidth   = 1.5;
  ctx.beginPath();
  ctx.roundRect(mediumX, mediumY, mediumW, mediumH, 4);
  ctx.fill(); ctx.stroke();
  ctx.restore();

  // Labels
  ctx.save();
  ctx.font = '600 11px Inter';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'center';
  ctx.fillText('INTERACTION MEDIUM', mediumX + mediumW/2, mediumY - 10);
  ctx.fillText('ACOUSTIC TRANSDUCER', mediumX + mediumW/2, mediumY + mediumH + 18);
  ctx.restore();

  // --- Acoustic wave ripples ---
  ctx.save();
  ctx.strokeStyle = 'rgba(37,99,235,0.16)';
  ctx.lineWidth   = 0.8;
  const t = Date.now() / 600;
  const waveN = Math.floor(mediumH / 12);
  for (let i = 0; i <= waveN; i++) {
    ctx.beginPath();
    for (let x = 0; x <= mediumW; x += 2) {
      const wy = mediumY + (i/waveN)*mediumH + 5*Math.sin(2*Math.PI*(x/(mediumW/6)) + t);
      if (x === 0) ctx.moveTo(mediumX+x, wy);
      else ctx.lineTo(mediumX+x, wy);
    }
    ctx.stroke();
  }
  ctx.restore();

  // --- Laser source label ---
  ctx.save();
  ctx.font = '600 11px Inter'; ctx.fillStyle = '#64748b'; ctx.textAlign = 'left';
  ctx.fillText('LASER SOURCE', margin, baseY - 16);
  ctx.restore();

  // --- Input laser beam with bloom ---
  const laserColor = wavelengthToColor(state.lambda);
  ctx.save();
  ctx.strokeStyle = laserColor;
  ctx.shadowColor = laserColor;
  ctx.shadowBlur  = 22;
  ctx.lineWidth   = 5;
  ctx.lineCap     = 'round';
  ctx.beginPath();
  ctx.moveTo(margin, baseY);
  ctx.lineTo(mediumX, baseY);
  ctx.stroke();
  ctx.shadowBlur  = 40;
  ctx.lineWidth   = 2;
  ctx.globalAlpha = 0.5;
  ctx.stroke();
  ctx.restore();

  // --- Diffracted beams ---
  if (state.physics) {
    const data = state.physics;

    // Collect beam data for collision-free labelling
    let labelEntries = [];

    if (state.regime === 'raman-nath') {
      for (let m = -3; m <= 3; m++) {
        const theta = data.angles[m];
        if (theta === null || theta === undefined) continue;
        const intensity = data.intensities[m];
        if (intensity < 0.005) continue;

        // Visual angle (exaggerated for clarity)
        const visTheta = theta * ANGLE_EXAGGERATE;

        // Beam color: zero-order keeps laser color, neg = blue, pos = amber
        const color = m === 0 ? laserColor : m < 0 ? '#3b82f6' : '#f59e0b';

        // --- Draw beam ---
        ctx.save();
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur  = 14 + intensity * 16;
        ctx.globalAlpha = 0.4 + 0.6 * Math.sqrt(intensity);
        ctx.lineWidth   = 1.5 + 3 * Math.sqrt(intensity);
        ctx.lineCap     = 'round';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        const dx = beamLen * Math.cos(visTheta);
        const dy = beamLen * Math.sin(visTheta);
        ctx.lineTo(baseX + dx, baseY + dy);
        ctx.stroke();
        // Extra glow
        ctx.shadowBlur  = 30;
        ctx.lineWidth   = 1;
        ctx.globalAlpha = 0.25;
        ctx.stroke();
        ctx.restore();

        // Collect label position (use visual angle for placement)
        const labelDist = beamLen + 10;
        const lx = baseX + labelDist * Math.cos(visTheta);
        const ly = baseY + labelDist * Math.sin(visTheta);
        const realAngleDeg = (theta * 180 / Math.PI).toFixed(2);
        labelEntries.push({ m, x: lx, y: ly, angle: realAngleDeg, color, intensity });
      }
    } else if (state.regime === 'bragg') {
      const mlist = [0, 1];
      for (let i = 0; i < mlist.length; i++) {
        const m = mlist[i];
        const theta = m === 0 ? 0 : data.bragg_angle;
        if (theta === null || theta === undefined) continue;
        const intensity = data.intensities[m];
        if (intensity < 0.005) continue;

        const visTheta = theta * ANGLE_EXAGGERATE;
        const color = m === 0 ? laserColor : '#f59e0b';

        ctx.save();
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur  = 16 + intensity * 16;
        ctx.globalAlpha = 0.4 + 0.6 * Math.sqrt(intensity);
        ctx.lineWidth   = 1.5 + 3 * Math.sqrt(intensity);
        ctx.lineCap     = 'round';
        ctx.beginPath();
        ctx.moveTo(baseX, baseY);
        const dx = beamLen * Math.cos(visTheta);
        const dy = beamLen * Math.sin(visTheta);
        ctx.lineTo(baseX + dx, baseY + dy);
        ctx.stroke();
        ctx.shadowBlur  = 30;
        ctx.lineWidth   = 1;
        ctx.globalAlpha = 0.25;
        ctx.stroke();
        ctx.restore();

        const labelDist = beamLen + 10;
        const lx = baseX + labelDist * Math.cos(visTheta);
        const ly = baseY + labelDist * Math.sin(visTheta);
        const realAngleDeg = (theta * 180 / Math.PI).toFixed(2);
        labelEntries.push({ m, x: lx, y: ly, angle: realAngleDeg, color, intensity });
      }

      // Bragg label
      ctx.save();
      ctx.font = '700 12px Inter';
      ctx.fillStyle = '#2563eb';
      ctx.globalAlpha = 0.7;
      ctx.textAlign = 'center';
      ctx.fillText('SINGLE-ORDER DIFFRACTION (BRAGG)', baseX + beamLen/2, baseY + mediumH/2 + 28);
      ctx.restore();
    }

    // ---- Draw collision-free labels ----
    const LINE_H = 28;   // min vertical gap between labels
    resolveLabels(labelEntries, LINE_H);

    for (const lbl of labelEntries) {
      ctx.save();
      ctx.textAlign = lbl.m >= 0 ? 'left' : 'right';
      const xOff = lbl.m >= 0 ? 6 : -6;

      // Background pill for readability
      const mText    = `m=${lbl.m}`;
      const thetaText = `θ=${lbl.angle}°`;
      ctx.font = '600 11px "JetBrains Mono", monospace';
      const mW = ctx.measureText(mText).width;
      ctx.font = '500 10px "JetBrains Mono", monospace';
      const tW = ctx.measureText(thetaText).width;
      const pillW = Math.max(mW, tW) + 14;
      const pillH = 30;
      const pillX = lbl.m >= 0 ? lbl.x + xOff - 4 : lbl.x + xOff - pillW + 4;
      const pillY = lbl.y - 14;

      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 4);
      ctx.fill();

      // Order text
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#1e293b';
      ctx.globalAlpha = 0.92;
      ctx.fillText(mText, lbl.x + xOff, lbl.y - 2);

      // Angle text
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillStyle = '#6366f1';
      ctx.fillText(thetaText, lbl.x + xOff, lbl.y + 12);

      ctx.restore();
    }
  }

  // --- Screen / Detector ---
  ctx.save();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth   = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(screenX, baseY - mediumH * 0.7);
  ctx.lineTo(screenX, baseY + mediumH * 0.7);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.save();
  ctx.font = '600 11px Inter';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'center';
  ctx.fillText('DETECTOR', screenX, baseY - mediumH * 0.7 - 8);
  ctx.restore();
}

// ---- Animation Loop ----
function animate() {
  drawSimulation();
  requestAnimationFrame(animate);
}

// ---- Event Listeners ----
freqSlider.addEventListener('input', e => {
  state.freq = +e.target.value;
  freqInput.value = state.freq;
  fetchPhysicsAndUpdate();
});
freqInput.addEventListener('change', e => {
  let v = Math.min(100, Math.max(1, +e.target.value));
  state.freq = v;
  freqSlider.value = v;
  freqInput.value  = v;
  fetchPhysicsAndUpdate();
});

ampSlider.addEventListener('input', e => {
  state.amp = +e.target.value;
  ampInput.value = state.amp;
  fetchPhysicsAndUpdate();
});
ampInput.addEventListener('change', e => {
  let v = Math.min(1.0, Math.max(0.1, +e.target.value));
  state.amp = v;
  ampSlider.value = v;
  ampInput.value  = v;
  fetchPhysicsAndUpdate();
});

lambdaSlider.addEventListener('input', e => {
  state.lambda = +e.target.value;
  lambdaInput.value = state.lambda;
  fetchPhysicsAndUpdate();
});
lambdaInput.addEventListener('change', e => {
  let v = Math.min(700, Math.max(400, +e.target.value));
  state.lambda = v;
  lambdaSlider.value = v;
  lambdaInput.value  = v;
  fetchPhysicsAndUpdate();
});

btnRamanNath.addEventListener('click', () => {
  if (state.regime === 'raman-nath') return;
  state.regime = 'raman-nath';
  updateAllControls();
  fetchPhysicsAndUpdate();
});
btnBragg.addEventListener('click', () => {
  if (state.regime === 'bragg') return;
  state.regime = 'bragg';
  updateAllControls();
  fetchPhysicsAndUpdate();
});

// ---- Startup ----
resizeCanvas();
updateAllControls();
fetchPhysicsAndUpdate();
animate();
