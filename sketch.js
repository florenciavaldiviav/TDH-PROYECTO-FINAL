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
      if (sliderMaqueta) sliderMaqueta.value = Math.round(objetivoApertura * 100);
    } else if (arrastrandoManual) {
      const delta = (e.clientX - xPrevio) / (width * 0.65);
      objetivoApertura = clamp(objetivoApertura + delta, 0, 1);
      xPrevio = e.clientX;
      if (sliderMaqueta) sliderMaqueta.value = Math.round(objetivoApertura * 100);
    }
  });

  canvas.addEventListener('pointerleave', () => {
    cursorActivo = false;
    arrastrandoManual = false;
  });

  canvas.addEventListener('pointerdown', (e) => {
    arrastrandoManual = true;
    xPrevio = e.clientX;
  });

  canvas.addEventListener('pointerup', () => {
    arrastrandoManual = false;
  });

  function actualizarTextoEstado(ap) {
    if (pctMaquetaEl) pctMaquetaEl.textContent = `Apertura: ${Math.round(ap * 100)}%`;
    if (!estadoPiezaEl) return;

    if (ap < 0.08) {
      estadoPiezaEl.textContent = 'Estado cerrado · Bandeja 1 (Ondas diamante) y Bandeja 5 (Trama amarilla/blanca)';
    } else if (ap < 0.50) {
      estadoPiezaEl.textContent = '1er despliegue · Abriendo Sec. 1 y Sec. 2 (rombos grises) sobre Sec. 3 (rombos azules)';
    } else if (ap < 0.92) {
      estadoPiezaEl.textContent = '2do despliegue · Abriendo Sec. 5 y Sec. 6 (piezas doradas) sobre Sec. 4 (base oscura)';
    } else {
      estadoPiezaEl.textContent = 'Despliegue completo · Las 6 secciones extendidas en continuidad lumínica';
    }
  }

  // --------------------------------------------------------------------------
  // DIBUJO DE CADA UNA DE LAS 6 SECCIONES EXACTAS DE LA MAQUETA
  // --------------------------------------------------------------------------

  // Marco tipo bandeja/caja blanca de cada módulo
  function dibujarMarcoBandeja(ctx, w, h, colorFondo, bordeExterior = '#e8eaed') {
    // Sombra suave bajo la bandeja
    ctx.fillStyle = 'rgba(20, 24, 28, 0.22)';
    ctx.fillRect(-w / 2 + 3, -h / 2 + 4, w, h);

    // Pared exterior de cartulina blanca
    ctx.fillStyle = bordeExterior;
    ctx.strokeStyle = 'rgba(90, 95, 102, 0.55)';
    ctx.lineWidth = 1;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2, -h / 2, w, h);

    // Interior de la bandeja (con relieve de profundidad)
    const pad = 5;
    ctx.fillStyle = colorFondo;
    ctx.fillRect(-w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2);

    // Bisel interno superior/izquierdo para efecto de caja real
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.strokeRect(-w / 2 + pad, -h / 2 + pad, w - pad * 2, h - pad * 2);
  }

  // SECCIÓN 1: Ondas superpuestas en papel diamante translúcido y capa gris inferior + pestaña azul oscuro
  function dibujarSeccion1_Ondas(ctx, w, h, mostrarPestana) {
    if (mostrarPestana) {
      // Pestaña triangular azul oscuro en el borde externo
      ctx.fillStyle = '#152238';
      ctx.beginPath();
      ctx.moveTo(-w / 2, -14);
      ctx.lineTo(-w / 2 - 15, 0);
      ctx.lineTo(-w / 2, 14);
      ctx.closePath();
      ctx.fill();
    }

    dibujarMarcoBandeja(ctx, w, h, '#e4e7ea', '#f4f5f7');
    const pad = 6;
    const iw = w - pad * 2;
    const ih = h - pad * 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(-iw / 2, -ih / 2, iw, ih);
    ctx.clip();

    // Capa 1 (fondo gris-azulado ondulado)
    ctx.fillStyle = '#a7afb7';
    ctx.beginPath();
    ctx.moveTo(-iw / 2, -ih / 2);
    ctx.lineTo(iw * 0.08, -ih / 2);
    for (let y = -ih / 2; y <= ih / 2; y += 6) {
      const x = iw * 0.05 + Math.sin(y * 0.07) * 9 + Math.cos(y * 0.03) * 6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(-iw / 2, ih / 2);
    ctx.closePath();
    ctx.fill();

    // Capa 2 (papel diamante semitransparente intermedio)
    ctx.fillStyle = 'rgba(232, 236, 240, 0.72)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-iw / 2, -ih / 2);
    ctx.lineTo(iw * 0.22, -ih / 2);
    for (let y = -ih / 2; y <= ih / 2; y += 6) {
      const x = iw * 0.18 + Math.sin(y * 0.06 + 1.2) * 11;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(-iw / 2, ih / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Capa 3 (papel diamante superior más claro con ondas suaves)
    ctx.fillStyle = 'rgba(247, 249, 250, 0.82)';
    ctx.beginPath();
    ctx.moveTo(-iw / 2, -ih / 2);
    ctx.lineTo(iw * 0.36, -ih / 2);
    for (let y = -ih / 2; y <= ih / 2; y += 6) {
      const x = iw * 0.31 + Math.cos(y * 0.055) * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(-iw / 2, ih / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Marco superior recortado de papel diamante
    ctx.strokeStyle = 'rgba(180, 186, 192, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let y = -ih / 2; y <= ih / 2; y += 6) {
      const x = iw * 0.42 + Math.sin(y * 0.05 + 2.4) * 7;
      if (y === -ih / 2) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.restore();
  }

  // Helper: dibuja un rombo tridimensional plegado al medio (igual a Detalle A)
  function dibujarRombo3D(ctx, cx, cy, rw, rh, colArriba, colAbajo, borde = true) {
    // Mitad superior del rombo (más iluminada)
    ctx.fillStyle = colArriba;
    ctx.beginPath();
    ctx.moveTo(cx, cy - rh / 2);
    ctx.lineTo(cx + rw / 2, cy);
    ctx.lineTo(cx - rw / 2, cy);
    ctx.closePath();
    ctx.fill();

    // Mitad inferior del rombo (sombra suave)
    ctx.fillStyle = colAbajo;
    ctx.beginPath();
    ctx.moveTo(cx - rw / 2, cy);
    ctx.lineTo(cx + rw / 2, cy);
    ctx.lineTo(cx, cy + rh / 2);
    ctx.closePath();
    ctx.fill();

    // Pliegue central
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(cx - rw / 2, cy);
    ctx.lineTo(cx + rw / 2, cy);
    ctx.stroke();

    if (borde) {
      ctx.strokeStyle = 'rgba(70, 75, 82, 0.35)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy - rh / 2);
      ctx.lineTo(cx + rw / 2, cy);
      ctx.lineTo(cx, cy + rh / 2);
      ctx.lineTo(cx - rw / 2, cy);
      ctx.closePath();
      ctx.stroke();
    }
  }

  // SECCIÓN 2: Rombos grises y blanco perlado sobre base celeste muy pálido
  function dibujarSeccion2_RombosGrises(ctx, w, h) {
    dibujarMarcoBandeja(ctx, w, h, '#dce8ec', '#f4f5f7');
    const rw = 24;
    const rh = 34;

    // Agrupación inferior densa (tipo montaña/nube) + rombos dispersos arriba (como en tus fotos)
    const rombos = [
      // Fila inferior (4 rombos)
      { x: -36, y: 42, c1: '#b2aba7', c2: '#948d89' },
      { x: -12, y: 42, c1: '#f0f1f3', c2: '#d5d8dc' },
      { x: 12,  y: 42, c1: '#c5c7ca', c2: '#a4a7ac' },
      { x: 36,  y: 42, c1: '#aba39f', c2: '#8d8581' },
      // Segunda fila desde abajo (3 rombos encajados)
      { x: -24, y: 25, c1: '#9e9794', c2: '#827b78' },
      { x: 0,   y: 25, c1: '#e6e8ea', c2: '#c8ccd0' },
      { x: 24,  y: 25, c1: '#b6afb0', c2: '#979091' },
      // Tercera fila (2 rombos)
      { x: -12, y: 8,  c1: '#c9cbce', c2: '#a9acb0' },
      { x: 12,  y: 8,  c1: '#f4f5f6', c2: '#d8dbdf' },
      // Rombos superiores dispersos
      { x: -16, y: -14, c1: '#b2aba7', c2: '#928b87' },
      { x: 16,  y: -14, c1: '#9f9894', c2: '#817a76' },
      { x: -32, y: -34, c1: '#c4c7cb', c2: '#a2a6ab' },
      { x: 24,  y: -38, c1: '#eef0f2', c2: '#cfd3d8' }
    ];

    rombos.forEach((r) => dibujarRombo3D(ctx, r.x, r.y, rw, rh, r.c1, r.c2));
  }

  // SECCIÓN 3: Rombos azules metálicos, azul marino y grises dispersos en grilla blanca con ranuras
  function dibujarSeccion3_RombosAzules(ctx, w, h) {
    dibujarMarcoBandeja(ctx, w, h, '#f2f3f5', '#ffffff');
    const rw = 24;
    const rh = 34;

    // Ranuras de patrón de pliegues en el fondo blanco
    ctx.strokeStyle = 'rgba(160, 166, 174, 0.55)';
    ctx.lineWidth = 0.8;
    [-34, 0, 34].forEach((gx) => {
      [-34, 0, 34].forEach((gy) => {
        ctx.beginPath();
        ctx.moveTo(gx - 12, gy - 16);
        ctx.lineTo(gx, gy - 32);
        ctx.lineTo(gx + 12, gy - 16);
        ctx.stroke();
      });
    });

    // Rombos en grilla alternada (azul metálico brillante, azul marino, gris-topo)
    const piezas = [
      { x: -34, y: -36, c1: '#1d63b8', c2: '#0f3d7a' },
      { x: 0,   y: -36, c1: '#b8afa8', c2: '#9a9089' },
      { x: 34,  y: -36, c1: '#2b5592', c2: '#1a3866' },

      { x: -17, y: -12, c1: '#1b2c48', c2: '#0f1b2e' },
      { x: 17,  y: -12, c1: '#1d2d46', c2: '#111c2e' },
      { x: 44,  y: -6,  c1: '#1e6ec8', c2: '#144d91' }, // módulo pivotado

      { x: -34, y: 12,  c1: '#355689', c2: '#223b63' },
      { x: 0,   y: 12,  c1: '#b2a8a0', c2: '#938981' },
      { x: 34,  y: 12,  c1: '#2d82d8', c2: '#12294a' },

      { x: -17, y: 36,  c1: '#192a44', c2: '#0e192b' },
      { x: 17,  y: 36,  c1: '#23599c', c2: '#163b6b' }
    ];

    piezas.forEach((p) => dibujarRombo3D(ctx, p.x, p.y, rw, rh, p.c1, p.c2));
  }

  // SECCIÓN 4: Rombos azul marino, azul brillo y grises sobre base oscura gris-pardo
  function dibujarSeccion4_BaseOscura(ctx, w, h) {
    dibujarMarcoBandeja(ctx, w, h, '#8e867f', '#dcdad7');
    const rw = 24;
    const rh = 34;

    // Líneas de corte/bisagra en el cartón gris-pardo
    ctx.strokeStyle = 'rgba(55, 50, 46, 0.5)';
    ctx.lineWidth = 0.9;
    [-34, 0, 34].forEach((gx) => {
      [-34, 0, 34].forEach((gy) => {
        ctx.beginPath();
        ctx.moveTo(gx - 13, gy);
        ctx.lineTo(gx, gy - 18);
        ctx.lineTo(gx + 13, gy);
        ctx.stroke();
      });
    });

    const piezas = [
      { x: -34, y: -34, c1: '#25487a', c2: '#183156' },
      { x: -18, y: -34, c1: '#141e2e', c2: '#0b111b' },
      { x: 14,  y: -34, c1: '#2468b2', c2: '#174880' },
      { x: 36,  y: -34, c1: '#244778', c2: '#162f52' },

      { x: -36, y: 0,   c1: '#9c938c', c2: '#827972' },
      { x: -14, y: 0,   c1: '#254a80', c2: '#173259' },
      { x: 0,   y: 0,   c1: '#141f30', c2: '#0b111c' },
      { x: 24,  y: 0,   c1: '#162234', c2: '#0c131f' },

      { x: -32, y: 34,  c1: '#131d2c', c2: '#090e17' },
      { x: -16, y: 34,  c1: '#162336', c2: '#0b121e' },
      { x: 8,   y: 34,  c1: '#152236', c2: '#0c1524' },
      { x: 36,  y: 34,  c1: '#9e958e', c2: '#847b74' }
    ];

    piezas.forEach((p) => dibujarRombo3D(ctx, p.x, p.y, rw, rh, p.c1, p.c2));
  }

  // Helper: dibuja el Módulo Circular Entrelazado (Detalle B: forma de 8 / doble círculo)
  function dibujarModuloDobleCirculo(ctx, x, y, r, rot, color, brilloMetalico = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);

    ctx.fillStyle = color;
    ctx.strokeStyle = 'rgba(145, 118, 42, 0.38)';
    ctx.lineWidth = 0.7;

    // Dos círculos unidos con cintura central
    ctx.beginPath();
    ctx.arc(0, -r * 0.68, r, 0.35 * Math.PI, 0.65 * Math.PI, true);
    ctx.arc(0, r * 0.68, r, -0.65 * Math.PI, -0.35 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (brilloMetalico) {
      // Reflejo especular dorado como en tus piezas metalizadas
      ctx.fillStyle = 'rgba(255, 250, 215, 0.42)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.25, -r * 0.55, r * 0.35, r * 0.55, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ranuras de encastre características en los extremos
    ctx.strokeStyle = 'rgba(110, 90, 35, 0.5)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(-2, -r * 1.45);
    ctx.lineTo(-2, -r * 1.15);
    ctx.moveTo(2, r * 1.15);
    ctx.lineTo(2, r * 1.45);
    ctx.stroke();

    ctx.restore();
  }

  // SECCIÓN 5: Tramado luminoso de piezas amarillas, ocre claro y blanco crema
  function dibujarSeccion5_TramaClara(ctx, w, h) {
    dibujarMarcoBandeja(ctx, w, h, '#fbf6df', '#ffffff');
    const pad = 6;
    const iw = w - pad * 2;
    const ih = h - pad * 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(-iw / 2, -ih / 2, iw, ih);
    ctx.clip();

    const cols = [-36, -18, 0, 18, 36];
    const filas = [-36, -12, 12, 36];
    const colores = ['#f9e13b', '#f6f3e4', '#f4c628', '#e5b822', '#fbf8ec', '#b69224'];

    filas.forEach((fy, rIdx) => {
      cols.forEach((cx, cIdx) => {
        const idx = (rIdx * 5 + cIdx * 3) % colores.length;
        const esDorado = idx === 5;
        const rot = (cIdx % 2 === 0 ? 0 : Math.PI / 2) + ((rIdx + cIdx) % 3 - 1) * 0.12;
        dibujarModuloDobleCirculo(ctx, cx, fy, 11.5, rot, colores[idx], esDorado);
      });
    });

    ctx.restore();
  }

  // SECCIÓN 6: Tramado denso de piezas amarillas y doradas metálicas + pestaña redonda crema
  function dibujarSeccion6_TramaDorada(ctx, w, h, mostrarPestana) {
    if (mostrarPestana) {
      // Pestaña semicircular blanca/crema en el borde externo derecho
      ctx.fillStyle = '#f5f2e6';
      ctx.strokeStyle = 'rgba(130, 125, 110, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(w / 2, 0, 12, -Math.PI / 2, Math.PI / 2);
      ctx.fill();
      ctx.stroke();
    }

    dibujarMarcoBandeja(ctx, w, h, '#f3d44c', '#ffffff');
    const pad = 6;
    const iw = w - pad * 2;
    const ih = h - pad * 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(-iw / 2, -ih / 2, iw, ih);
    ctx.clip();

    const cols = [-38, -20, -2, 16, 35];
    const filas = [-38, -14, 10, 35];
    const colores = ['#c9a024', '#f7d52a', '#b38b19', '#f6f2e2', '#e8b91e', '#9c7814'];

    filas.forEach((fy, rIdx) => {
      cols.forEach((cx, cIdx) => {
        const idx = (rIdx * 3 + cIdx * 2 + 1) % colores.length;
        const esDorado = idx === 0 || idx === 2 || idx === 5;
        const rot = ((rIdx + cIdx) % 2 === 0 ? 0.15 : Math.PI / 2 - 0.15);
        dibujarModuloDobleCirculo(ctx, cx, fy, 12, rot, colores[idx], esDorado);
      });
    });

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // BUCLE PRINCIPAL DE RENDERIZADO Y CINEMÁTICA DE BISAGRAS DEL VIDEO
  // --------------------------------------------------------------------------
  function render() {
    apertura = lerp(apertura, objetivoApertura, 0.085);
    actualizarTextoEstado(apertura);

    ctx.clearRect(0, 0, width, height);
    ctx.save();

    // Fase 1 (0 -> 0.5): Despliegue hacia la izquierda (Sec. 1 y Sec. 2)
    // Fase 2 (0.5 -> 1.0): Despliegue hacia la derecha (Sec. 5 y Sec. 6)
    const fase1 = clamp(apertura / 0.5, 0, 1);
    const fase2 = clamp((apertura - 0.5) / 0.5, 0, 1);

    // Ángulos de bisagra en radianes (PI = plegado encima, 0 = abierto plano)
    const anguloBisagraIzq = Math.PI * (1 - fase1);
    const anguloBisagraDer = Math.PI * (1 - fase2);

    // Proyección horizontal de las hojas al girar 180° en perspectiva superior-frontal
    const cosIzq = Math.cos(anguloBisagraIzq); // va de -1 (plegado a la derecha) a +1 (abierto a la izquierda)
    const sinIzq = Math.sin(anguloBisagraIzq); // altura de levantamiento de la tapa al girar

    const cosDer = Math.cos(anguloBisagraDer); // va de -1 (plegado a la izquierda) a +1 (abierto a la derecha)
    const sinDer = Math.sin(anguloBisagraDer);

    // Tamaño base de cada bandeja cuadrada (6 bandejas en línea al abrirse)
    const ladoBandeja = Math.min((width - 70) / 6.15, 132);
    const gap = 3;
    const paso = ladoBandeja + gap;

    // Centrar el conjunto dinámicamente según cuánto esté abierto
    const centroX = width / 2 + lerp(0, 0, apertura);
    const centroY = height * 0.52;

    ctx.translate(centroX, centroY);

    // Posiciones fijas de las 2 bandejas centrales en el eje X:
    // Sec. 3 (Rombos azules) está en -paso * 0.5
    // Sec. 4 (Base oscura) está en +paso * 0.5
    const xSec3 = -paso * 0.5;
    const xSec4 = paso * 0.5;

    // 1. Dibujar primero las bandejas base centrales (Sec. 3 y Sec. 4)
    ctx.save();
    ctx.translate(xSec3, 0);
    dibujarSeccion3_RombosAzules(ctx, ladoBandeja, ladoBandeja);
    ctx.restore();

    ctx.save();
    ctx.translate(xSec4, 0);
    dibujarSeccion4_BaseOscura(ctx, ladoBandeja, ladoBandeja);
    ctx.restore();

    // 2. Bloque derecho móvil (Sec. 5 y Sec. 6 pivotando desde el borde derecho de Sec. 4)
    // Cuando fase2 = 0 (cerrado), Sec. 5 cubre exactamente a Sec. 4.
    // Cuando fase2 = 1 (abierto), Sec. 5 y Sec. 6 se extienden a la derecha.
    const anchoBloqueDer = paso * 2;
    const escalaXDer = cosDer; // de -1 a +1
    const elevacionYDer = -sinDer * 24;

    ctx.save();
    // Bisagra en el borde derecho de Sec. 4: x = xSec4 + ladoBandeja / 2
    ctx.translate(xSec4 + ladoBandeja / 2, elevacionYDer);
    ctx.scale(escalaXDer, 1 + sinDer * 0.06);

    // Si escalaXDer < 0, estamos viendo la cara superior antes de completar el giro
    if (escalaXDer < 0) {
      // Mientras está plegada sobre Sec. 4, muestra Sec. 5 hacia arriba
      ctx.save();
      ctx.translate(paso * 0.5, 0);
      ctx.scale(-1, 1); // mantener orientación legible
      dibujarSeccion5_TramaClara(ctx, ladoBandeja, ladoBandeja);
      ctx.restore();
    } else {
      // Una vez pasa los 90° de giro, se despliegan Sec. 5 y Sec. 6 hacia la derecha
      ctx.save();
      ctx.translate(paso * 0.5, 0);
      dibujarSeccion5_TramaClara(ctx, ladoBandeja, ladoBandeja);
      ctx.restore();

      ctx.save();
      ctx.translate(paso * 1.5, 0);
      dibujarSeccion6_TramaDorada(ctx, ladoBandeja, ladoBandeja, true);
      ctx.restore();
    }
    ctx.restore();

    // 3. Bloque izquierdo móvil (Sec. 2 y Sec. 1 pivotando desde el borde izquierdo de Sec. 3)
    // Cuando fase1 = 0 (cerrado), Sec. 1 cubre exactamente a Sec. 3 (y Sec. 5 queda abajo).
    // Cuando fase1 = 1 (abierto), Sec. 2 y Sec. 1 se extienden hacia la izquierda.
    const escalaXIzq = cosIzq; // de -1 (plegado sobre Sec. 3) a +1 (abierto a la izquierda)
    const elevacionYIzq = -sinIzq * 28;

    ctx.save();
    // Bisagra en el borde izquierdo de Sec. 3: x = xSec3 - ladoBandeja / 2
    ctx.translate(xSec3 - ladoBandeja / 2, elevacionYIzq);
    ctx.scale(escalaXIzq, 1 + sinIzq * 0.07);

    if (escalaXIzq < 0) {
      // Estado cerrado/levantándose: muestra Sec. 1 (Ondas diamante + pestaña azul) encima de Sec. 3
      ctx.save();
      ctx.translate(-paso * 0.5, 0);
      ctx.scale(-1, 1);
      dibujarSeccion1_Ondas(ctx, ladoBandeja, ladoBandeja, true);
      ctx.restore();
    } else {
      // Abierto hacia la izquierda: Sec. 2 junto a Sec. 3, y Sec. 1 en el extremo izquierdo
      ctx.save();
      ctx.translate(-paso * 0.5, 0);
      dibujarSeccion2_RombosGrises(ctx, ladoBandeja, ladoBandeja);
      ctx.restore();

      ctx.save();
      ctx.translate(-paso * 1.5, 0);
      dibujarSeccion1_Ondas(ctx, ladoBandeja, ladoBandeja, true);
      ctx.restore();
    }
    ctx.restore();

    // 4. Etiquetas numéricas sutiles bajo cada sección desplegada
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.font = '12px "Alegreya Sans", sans-serif';
    ctx.textAlign = 'center';

    if (fase1 > 0.75) {
      ctx.fillText('Sec. 1 · Ondas', xSec3 - paso * 2, ladoBandeja * 0.64);
      ctx.fillText('Sec. 2 · Rombos grises', xSec3 - paso, ladoBandeja * 0.64);
    }
    if (fase1 > 0.25) {
      ctx.fillText('Sec. 3 · Rombos azules', xSec3, ladoBandeja * 0.64);
    }
    if (fase2 > 0.25) {
      ctx.fillText('Sec. 4 · Base oscura', xSec4, ladoBandeja * 0.64);
    }
    if (fase2 > 0.75) {
      ctx.fillText('Sec. 5 · Trama clara', xSec4 + paso, ladoBandeja * 0.64);
      ctx.fillText('Sec. 6 · Trama dorada', xSec4 + paso * 2, ladoBandeja * 0.64);
    }

    ctx.restore();
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

// Funciones matemáticas auxiliares
function lerp(a, b, t) {
  return a + (b - a) * t;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function mapRange(v, inMin, inMax, outMin, outMax) {
  return outMin + ((v - inMin) / (inMax - inMin)) * (outMax - outMin);
}

function mixColor(c1, c2, t, alpha) {
  const r = Math.round(lerp(c1[0], c2[0], t));
  const g = Math.round(lerp(c1[1], c2[1], t));
  const b = Math.round(lerp(c1[2], c2[2], t));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
