// ============================================================================
// MOTOR GRÁFICO NATIVO (HTML5 CANVAS) - Cero dependencias externas
// Reproducción fiel de la maqueta modular de 6 secciones y su despliegue real
// ============================================================================

document.addEventListener('DOMContentLoaded', () => {
  iniciarVisorAtmosferico();
  iniciarVisorMaquetaFisica();
});

// ----------------------------------------------------------------------------
// VISOR 1: Esquema atmosférico y gradación lumínica (Cielo -> Mar -> Arena)
// ----------------------------------------------------------------------------
function iniciarVisorAtmosferico() {
  const contenedor = document.getElementById('canvas-container');
  const sliderEl = document.getElementById('slider-despliegue');
  const etiquetaMomentoEl = document.getElementById('nombre-momento');
  const porcentajeEl = document.getElementById('porcentaje-despliegue');
  const botonesEl = document.querySelectorAll('.botones-momentos button');

  if (!contenedor) return;

  contenedor.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  contenedor.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let width = 800;
  let height = 430;
  let progreso = 0;
  let objetivo = 0;
  let arrastrando = false;
  let xAnterior = 0;

  const ETAPAS_CROMATICAS = [
    { t: 0.0, bg: [90, 96, 104], texto: [242, 243, 245], etiqueta: 'I. Cielo cubierto · Masa gris atmosférica' },
    { t: 0.25, bg: [105, 121, 126], texto: [242, 244, 244], etiqueta: 'II. Tránsito de densidades · Horizonte borrado' },
    { t: 0.50, bg: [125, 143, 147], texto: [246, 247, 246], etiqueta: 'III. Superficie del mar · Brillos fragmentados' },
    { t: 0.75, bg: [158, 148, 152], texto: [42, 39, 43], etiqueta: 'IV. Arena húmeda · Saturación pardo-violácea' },
    { t: 1.0, bg: [240, 230, 206], texto: [44, 40, 34], etiqueta: 'V. Arena seca · Claridad extendida y luz difusa' }
  ];

  function ajustarTamano() {
    const rect = contenedor.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    width = rect.width || 800;
    height = rect.height || 430;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', ajustarTamano);
  ajustarTamano();

  if (sliderEl) {
    sliderEl.addEventListener('input', (e) => {
      objetivo = parseFloat(e.target.value) / 100;
      actualizarBotones(e.target.value);
    });
  }

  botonesEl.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = parseFloat(btn.getAttribute('data-valor'));
      objetivo = val / 100;
      if (sliderEl) sliderEl.value = val;
      actualizarBotones(val);
    });
  });

  canvas.addEventListener('pointerdown', (e) => {
    arrastrando = true;
    xAnterior = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!arrastrando) return;
    const delta = (e.clientX - xAnterior) / (width * 0.65);
    objetivo = clamp(objetivo + delta, 0, 1);
    xAnterior = e.clientX;
    const pct = Math.round(objetivo * 100);
    if (sliderEl) sliderEl.value = pct;
    actualizarBotones(pct);
  });

  canvas.addEventListener('pointerup', () => {
    arrastrando = false;
  });

  function actualizarBotones(valorPct) {
    botonesEl.forEach((btn) => {
      const valBtn = parseFloat(btn.getAttribute('data-valor'));
      btn.classList.toggle('activo', Math.abs(valBtn - valorPct) <= 12);
    });
  }

  function actualizarAtmosferaDOM(prog) {
    let inicio = ETAPAS_CROMATICAS[0];
    let fin = ETAPAS_CROMATICAS[ETAPAS_CROMATICAS.length - 1];

    for (let i = 0; i < ETAPAS_CROMATICAS.length - 1; i++) {
      if (prog >= ETAPAS_CROMATICAS[i].t && prog <= ETAPAS_CROMATICAS[i + 1].t) {
        inicio = ETAPAS_CROMATICAS[i];
        fin = ETAPAS_CROMATICAS[i + 1];
        break;
      }
    }

    const rango = fin.t - inicio.t || 1;
    const f = clamp((prog - inicio.t) / rango, 0, 1);

    const rBg = Math.round(lerp(inicio.bg[0], fin.bg[0], f));
    const gBg = Math.round(lerp(inicio.bg[1], fin.bg[1], f));
    const bBg = Math.round(lerp(inicio.bg[2], fin.bg[2], f));

    const rTxt = Math.round(lerp(inicio.texto[0], fin.texto[0], f));
    const gTxt = Math.round(lerp(inicio.texto[1], fin.texto[1], f));
    const bTxt = Math.round(lerp(inicio.texto[2], fin.texto[2], f));

    document.documentElement.style.setProperty('--bg-actual', `rgb(${rBg}, ${gBg}, ${bBg})`);
    document.documentElement.style.setProperty('--texto-actual', `rgb(${rTxt}, ${gTxt}, ${bTxt})`);
    document.documentElement.style.setProperty('--texto-secundario', `rgba(${rTxt}, ${gTxt}, ${bTxt}, 0.78)`);
    document.documentElement.style.setProperty('--borde-suave', `rgba(${rTxt}, ${gTxt}, ${bTxt}, 0.22)`);
    document.documentElement.style.setProperty('--superficie-panel', `rgba(${rTxt}, ${gTxt}, ${bTxt}, 0.07)`);

    const etapaCercana = ETAPAS_CROMATICAS.reduce((prev, curr) =>
      Math.abs(curr.t - prog) < Math.abs(prev.t - prog) ? curr : prev
    );
    if (etiquetaMomentoEl) etiquetaMomentoEl.textContent = etapaCercana.etiqueta;
    if (porcentajeEl) porcentajeEl.textContent = `${Math.round(prog * 100)}% desplegado`;
  }

  function render() {
    progreso = lerp(progreso, objetivo, 0.08);
    actualizarAtmosferaDOM(progreso);

    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2, height / 2 + 10);
    const escala = Math.min(width / 760, height / 420);
    ctx.scale(escala, escala);

    // 1. Halo de luz difusa
    const radioMax = lerp(140, 440, progreso);
    const alphaMax = lerp(0.08, 0.34, progreso);
    for (let i = 6; i >= 1; i--) {
      const r = (radioMax * i) / 6;
      ctx.fillStyle = `rgba(255, 248, 225, ${alphaMax / i})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.85, r * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Malla de rombos
    const numModulos = 6;
    const separacion = lerp(24, 92, progreso);
    const anchoRombo = lerp(46, 74, progreso);
    const altoRombo = lerp(155, 118, progreso);
    const despTotal = ((numModulos - 1) * separacion) / 2;

    for (let i = 0; i < numModulos; i++) {
      const xCentro = i * separacion - despTotal;
      const yCentro = Math.sin(i * 0.9 + progreso * Math.PI) * lerp(4, 18, progreso);
      const factorMod = i / (numModulos - 1);

      const tIzq = clamp(progreso * 1.4 - factorMod * 0.3, 0, 1);
      const tDer = clamp(progreso * 1.3 + factorMod * 0.2, 0, 1);

      const colIzq = mixColor([115, 122, 130], [134, 152, 158], tIzq, 0.88);
      const colDer = mixColor([142, 148, 155], [184, 173, 168], tDer, 0.85);

      ctx.strokeStyle = `rgba(255, 255, 255, ${lerp(0.22, 0.5, progreso)})`;
      ctx.lineWidth = 1.1;

      ctx.fillStyle = colIzq;
      ctx.beginPath();
      ctx.moveTo(xCentro, yCentro - altoRombo / 2);
      ctx.lineTo(xCentro - anchoRombo / 2, yCentro);
      ctx.lineTo(xCentro, yCentro + altoRombo / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = colDer;
      ctx.beginPath();
      ctx.moveTo(xCentro, yCentro - altoRombo / 2);
      ctx.lineTo(xCentro + anchoRombo / 2, yCentro);
      ctx.lineTo(xCentro, yCentro + altoRombo / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = `rgba(255, 255, 255, ${lerp(0.32, 0.65, progreso)})`;
      ctx.beginPath();
      ctx.moveTo(xCentro, yCentro - altoRombo / 2);
      ctx.lineTo(xCentro, yCentro + altoRombo / 2);
      ctx.stroke();
    }

    // 3. Ondas encastradas
    const visOndas = clamp(mapRange(progreso, 0.15, 0.7, 0, 1), 0, 1);
    if (visOndas > 0.01) {
      const ampX = lerp(90, 275, progreso);
      for (let c = 0; c < 3; c++) {
        const yOff = (c - 1) * lerp(14, 28, progreso);
        ctx.strokeStyle = `rgba(235, 242, 240, ${visOndas * lerp(0.38, 0.65, c / 3)})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let x = -ampX; x <= ampX; x += 8) {
          const freq = 0.032 + c * 0.004;
          const ampY = lerp(6, 22, progreso) * Math.cos((x / ampX) * (Math.PI / 2));
          const y = yOff + Math.sin(x * freq + c * 1.1 + progreso * 2.5) * ampY;
          if (x === -ampX) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    }

    // Brillos fragmentados
    const visBrillos = clamp(mapRange(progreso, 0.35, 0.85, 0, 1), 0, 1);
    if (visBrillos > 0.01) {
      for (let b = -4; b <= 4; b++) {
        const bx = b * lerp(22, 54, progreso);
        const by = Math.sin(b * 1.7 + progreso * 4) * 24;
        const anchoDest = lerp(4, 10, Math.sin(progreso * Math.PI + b) * 0.5 + 0.5);
        ctx.fillStyle = `rgba(255, 253, 240, ${visBrillos * 0.6})`;
        ctx.beginPath();
        ctx.ellipse(bx, by, anchoDest, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Módulos circulares luminosos
    const aperturaLuz = clamp(mapRange(progreso, 0.45, 1.0, 0, 1), 0, 1);
    if (aperturaLuz > 0.01) {
      const posiciones = [-185, -92, 0, 92, 185];
      for (let i = 0; i < posiciones.length; i++) {
        const x = posiciones[i] * lerp(0.4, 1.05, aperturaLuz);
        const y = (i % 2 === 0 ? -1 : 1) * lerp(0, 16, aperturaLuz);
        const r = lerp(5, 18, aperturaLuz) * (i === 2 ? 1.25 : 0.92);

        ctx.fillStyle = `rgba(255, 244, 196, ${aperturaLuz * 0.28})`;
        ctx.beginPath();
        ctx.arc(x, y, r * 1.25, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(236, 206, 126, ${aperturaLuz * 0.8})`;
        ctx.strokeStyle = `rgba(255, 252, 235, ${aperturaLuz * 0.85})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 253, 245, ${aperturaLuz * 0.92})`;
        ctx.beginPath();
        ctx.arc(x, y, r * 0.32, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}


// ----------------------------------------------------------------------------
// VISOR 2: Dibujo exacto de la maqueta de 6 bandejas articuladas y su despliegue
// Reproduce fielmente los 2 movimientos de apertura del video:
//   - Fase 1 (0% -> 50%): Despliegue hacia arriba/izquierda de Sec. 1 y Sec. 2,
//     revelando la Sec. 3 debajo.
//   - Fase 2 (50% -> 100%): Despliegue hacia abajo/derecha de Sec. 5 y Sec. 6,
//     revelando la Sec. 4 debajo y dejando las 6 secciones extendidas.
// ----------------------------------------------------------------------------
function iniciarVisorMaquetaFisica() {
  const contenedor = document.getElementById('canvas-maqueta-container');
  const sliderMaqueta = document.getElementById('slider-maqueta');
  const estadoPiezaEl = document.getElementById('estado-pieza-maqueta');
  const pctMaquetaEl = document.getElementById('porcentaje-maqueta');
  const checkCursorEl = document.getElementById('modo-cursor-maqueta');

  if (!contenedor) return;

  contenedor.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  contenedor.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let width = 800;
  let height = 520;
  let apertura = 0;
  let objetivoApertura = 0;
  let cursorActivo = false;
  let cursorNormX = 0;
  let arrastrandoManual = false;
  let xPrevio = 0;

  function ajustarTamano() {
    const rect = contenedor.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    width = rect.width || 800;
    height = rect.height || 520;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', ajustarTamano);
  ajustarTamano();

  if (sliderMaqueta) {
    sliderMaqueta.addEventListener('input', (e) => {
      objetivoApertura = parseFloat(e.target.value) / 100;
    });
  }

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;

    if (checkCursorEl && checkCursorEl.checked) {
      cursorActivo = true;
      const margen = width * 0.08;
      cursorNormX = clamp((mx - margen) / (width - margen * 2), 0, 1);
      objetivoApertura = cursorNormX;
      if
