// ============================================================================
// MOTOR GRÁFICO NATIVO (HTML5 CANVAS) - Cero dependencias externas
// Garantiza renderizado inmediato de ambos esquemas interactivos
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

  // Crear canvas nativo dentro del contenedor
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

  // Controles UI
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

  // Interacción con ratón y pantalla táctil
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

    // 2. Malla de 6 rombos plegables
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

      // Cara izquierda
      ctx.fillStyle = colIzq;
      ctx.beginPath();
      ctx.moveTo(xCentro, yCentro - altoRombo / 2);
      ctx.lineTo(xCentro - anchoRombo / 2, yCentro);
      ctx.lineTo(xCentro, yCentro + altoRombo / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cara derecha
      ctx.fillStyle = colDer;
      ctx.beginPath();
      ctx.moveTo(xCentro, yCentro - altoRombo / 2);
      ctx.lineTo(xCentro + anchoRombo / 2, yCentro);
      ctx.lineTo(xCentro, yCentro + altoRombo / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Eje central de pliegue
      ctx.strokeStyle = `rgba(255, 255, 255, ${lerp(0.32, 0.65, progreso)})`;
      ctx.beginPath();
      ctx.moveTo(xCentro, yCentro - altoRombo / 2);
      ctx.lineTo(xCentro, yCentro + altoRombo / 2);
      ctx.stroke();
    }

    // 3. Ondas encastradas del mar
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

    // 4. Módulos circulares luminosos (arena)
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

    // 5. Líneas guía técnicas
    const envergadura = lerp(110, 310, progreso);
    ctx.strokeStyle = `rgba(255, 255, 255, ${lerp(0.15, 0.38, progreso)})`;
    ctx.lineWidth = 0.9;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(-envergadura, 0);
    ctx.lineTo(envergadura, 0);
    ctx.moveTo(-envergadura * 0.85, -95);
    ctx.lineTo(envergadura * 0.85, -95);
    ctx.moveTo(-envergadura * 0.85, 95);
    ctx.lineTo(envergadura * 0.85, 95);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}


// ----------------------------------------------------------------------------
// VISOR 2: Dibujo constructivo e interacción en perspectiva de la maqueta física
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
  let height = 500;
  let apertura = 0;
  let objetivoApertura = 0;
  let inclinacionVista = 0.40;
  let cursorActivo = false;
  let cursorNormX = 0;
  let cursorNormY = 0.5;
  let arrastrandoManual = false;
  let xPrevio = 0;

  const PALETA = {
    grisOscuro: [108, 114, 122],
    grisMedio: [148, 154, 161],
    grisClaro: [194, 198, 202],
    azulModulo: [96, 126, 152],
    azulClaro: [138, 166, 188],
    diamante: [244, 242, 234],
    amarilloOcre: [232, 194, 86],
    dorado: [214, 168, 62],
    blancoPuro: [253, 252, 248],
    arista: [58, 62, 68]
  };

  function ajustarTamano() {
    const rect = contenedor.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    width = rect.width || 800;
    height = rect.height || 500;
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

  // Movimiento continuo del cursor sobre el lienzo
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (checkCursorEl && checkCursorEl.checked) {
      cursorActivo = true;
      const margen = width * 0.1;
      cursorNormX = clamp((mx - margen) / (width - margen * 2), 0, 1);
      cursorNormY = clamp(my / height, 0, 1);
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

  // Proyección isométrica
  function iso(x, y, z, tilt) {
    const cosA = 0.866;
    return {
      x: (x - z) * cosA,
      y: (x + z) * tilt - y
    };
  }

  function actualizarTextoEstado(ap) {
    if (pctMaquetaEl) pctMaquetaEl.textContent = `Apertura: ${Math.round(ap * 100)}%`;
    if (!estadoPiezaEl) return;

    if (ap < 0.2) {
      estadoPiezaEl.textContent = 'Sección 1 · Cuerpo plegado cerrado (cartulina gris y azul pizarra)';
    } else if (ap < 0.52) {
      estadoPiezaEl.textContent = 'Sección 2 · Expansión de rombos calados y paneles ondulados en S';
    } else if (ap < 0.85) {
      estadoPiezaEl.textContent = 'Sección 3 · Despliegue de hojas en papel diamante y discos dorados';
    } else {
      estadoPiezaEl.textContent = 'Sección 4 · Maqueta desplegada completa · Paso continuo de luz difusa';
    }
  }

  function render() {
    if (cursorActivo && checkCursorEl && checkCursorEl.checked) {
      inclinacionVista = lerp(inclinacionVista, lerp(0.26, 0.56, cursorNormY), 0.08);
    } else {
      inclinacionVista = lerp(inclinacionVista, 0.40, 0.05);
    }

    apertura = lerp(apertura, objetivoApertura, 0.085);
    actualizarTextoEstado(apertura);

    ctx.clearRect(0, 0, width, height);
    ctx.save();

    const offsetCentradoX = lerp(0, -145, apertura);
    ctx.translate(width / 2 + offsetCentradoX, height * 0.56);
    const escala = Math.min(width / 820, height / 470);
    ctx.scale(escala, escala);

    // 1. Sombra proyectada en la mesa
    const largoSombra = lerp(130, 520, apertura);
    const anchoSombra = 190;
    const s1 = iso(-40, -2, -anchoSombra / 2, inclinacionVista);
    const s2 = iso(largoSombra, -2, -anchoSombra / 2, inclinacionVista);
    const s3 = iso(largoSombra, -2, anchoSombra / 2, inclinacionVista);
    const s4 = iso(-40, -2, anchoSombra / 2, inclinacionVista);

    ctx.fillStyle = `rgba(30, 34, 38, ${lerp(0.22, 0.11, apertura)})`;
    ctx.beginPath();
    ctx.moveTo(s1.x, s1.y + 8);
    ctx.lineTo(s2.x, s2.y + 8);
    ctx.lineTo(s3.x, s3.y + 8);
    ctx.lineTo(s4.x, s4.y + 8);
    ctx.closePath();
    ctx.fill();

    // 2. Cuerpo estructural en acordeón de rombos (6 tramos)
    const tramos = 6;
    const anguloPliegue = lerp(0.24, 1.24, clamp(apertura * 1.25, 0, 1));
    const lado = 78;
    const altura = 122;

    let xActual = 0;
    let zActual = 0;

    for (let i = 0; i < tramos; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const dx = Math.sin(anguloPliegue / 2) * lado;
      const dz = dir * Math.cos(anguloPliegue / 2) * lado;

      const xSig = xActual + dx;
      const zSig = zActual + dz;

      const b1 = iso(xActual, 0, zActual, inclinacionVista);
      const b2 = iso(xSig, 0, zSig, inclinacionVista);
      const t2 = iso(xSig, altura, zSig, inclinacionVista);
      const t1 = iso(xActual, altura, zActual, inclinacionVista);

      let colCara;
      if (i === 2 || i === 3) {
        colCara = dir > 0 ? PALETA.azulModulo : PALETA.azulClaro;
      } else {
        colCara = dir > 0 ? PALETA.grisOscuro : PALETA.grisMedio;
      }

      ctx.strokeStyle = `rgba(${PALETA.arista.join(',')}, 0.75)`;
      ctx.lineWidth = 1.15;
      ctx.fillStyle = `rgba(${colCara.join(',')}, 0.95)`;

      ctx.beginPath();
      ctx.moveTo(b1.x, b1.y);
      ctx.lineTo(b2.x, b2.y);
      ctx.lineTo(t2.x, t2.y);
      ctx.lineTo(t1.x, t1.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Calado en rombo interno
      const cx = (xActual + xSig) * 0.5;
      const cz = (zActual + zSig) * 0.5;
      const cy = altura * 0.5;
      const dRomboX = dx * 0.34;
      const dRomboZ = dz * 0.34;
      const dRomboY = altura * 0.28;

      const rTop = iso(cx, cy + dRomboY, cz, inclinacionVista);
      const rRight = iso(cx + dRomboX, cy, cz + dRomboZ, inclinacionVista);
      const rBot = iso(cx, cy - dRomboY, cz, inclinacionVista);
      const rLeft = iso(cx - dRomboX, cy, cz - dRomboZ, inclinacionVista);

      ctx.fillStyle = `rgba(245, 242, 232, ${lerp(0.35, 0.82, apertura)})`;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(rTop.x, rTop.y);
      ctx.lineTo(rRight.x, rRight.y);
      ctx.lineTo(rBot.x, rBot.y);
      ctx.lineTo(rLeft.x, rLeft.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pestaña superior en punta de rombo
      const puntaSup = iso(cx, altura + 22, cz, inclinacionVista);
      ctx.fillStyle = `rgba(${PALETA.grisClaro.join(',')}, 0.92)`;
      ctx.strokeStyle = `rgba(${PALETA.arista.join(',')}, 0.68)`;
      ctx.beginPath();
      ctx.moveTo(t1.x, t1.y);
      ctx.lineTo(puntaSup.x, puntaSup.y);
      ctx.lineTo(t2.x, t2.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      xActual = xSig;
      zActual = zSig;
    }

    // 3. Paneles ranurados con ondas en S encastradas
    const despliegueOnda = clamp(mapRange(apertura, 0.22, 0.78, 0, 1), 0, 1);
    const baseX = xActual;
    const largoPanel = lerp(24, 175, despliegueOnda);
    const altoPanel = 108;

    const planosZ = [-38, 0, 38];
    const coloresPlanos = [PALETA.azulModulo, PALETA.grisClaro, PALETA.azulClaro];

    for (let k = 0; k < planosZ.length; k++) {
      const zPos = planosZ[k] * lerp(0.35, 1.15, despliegueOnda);
      const yElev = (k - 1) * 8;
      const col = coloresPlanos[k];

      ctx.fillStyle = `rgba(${col.join(',')}, ${k === 1 ? 0.86 : 0.92})`;
      ctx.strokeStyle = `rgba(${PALETA.arista.join(',')}, 0.72)`;
      ctx.lineWidth = 1.1;

      ctx.beginPath();
      const bIni = iso(baseX, yElev, zPos, inclinacionVista);
      const bFin = iso(baseX + largoPanel, yElev, zPos, inclinacionVista);
      ctx.moveTo(bIni.x, bIni.y);
      ctx.lineTo(bFin.x, bFin.y);

      const pasos = 18;
      for (let s = pasos; s >= 0; s--) {
        const t = s / pasos;
        const px = baseX + t * largoPanel;
        const ondaY = altoPanel + Math.sin(t * Math.PI * 3 + k * 0.9) * lerp(4, 16, despliegueOnda);
        const pt = iso(px, yElev + ondaY, zPos, inclinacionVista);
        ctx.lineTo(pt.x, pt.y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ranuras de encastre transversales
      if (despliegueOnda > 0.2) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${despliegueOnda * 0.72})`;
        ctx.lineWidth = 1.3;
        for (let r = 1; r <= 3; r++) {
          const rx = baseX + (largoPanel * r) / 4;
          const rInf = iso(rx, yElev + 16, zPos, inclinacionVista);
          const rSup = iso(rx, yElev + altoPanel - 14, zPos, inclinacionVista);
          ctx.beginPath();
          ctx.moveTo(rInf.x, rInf.y);
          ctx.lineTo(rSup.x, rSup.y);
          ctx.stroke();
        }
      }
    }

    // 4. Alas desplegables en papel diamante y discos amarillos/dorados/blancos
    const aperturaAlas = clamp(mapRange(apertura, 0.52, 1.0, 0, 1), 0, 1);
    const inicioX = baseX + largoPanel;
    const numAlas = 3;
    const anchoAla = lerp(18, 86, aperturaAlas);
    const altoAla = 114;

    let xCursor = inicioX;
    let zCursor = 0;

    for (let a = 0; a < numAlas; a++) {
      const anguloAla = (a % 2 === 0 ? -1 : 1) * lerp(0.08, 0.55, aperturaAlas);
      const xNext = xCursor + Math.cos(anguloAla) * anchoAla;
      const zNext = zCursor + Math.sin(anguloAla) * anchoAla;

      const p0 = iso(xCursor, 4, zCursor, inclinacionVista);
      const p1 = iso(xNext, 4, zNext, inclinacionVista);
      const p2 = iso(xNext, 4 + altoAla, zNext, inclinacionVista);
      const p3 = iso(xCursor, 4 + altoAla, zCursor, inclinacionVista);

      ctx.fillStyle = `rgba(${PALETA.diamante.join(',')}, ${lerp(0.45, 0.70, aperturaAlas)})`;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Discos circulares amarillo ocre, dorado y blanco
      if (aperturaAlas > 0.08) {
        const cx = (xCursor + xNext) * 0.5;
        const cz = (zCursor + zNext) * 0.5;
        const cy = 4 + altoAla * (a === 1 ? 0.56 : 0.44);
        const centroDisco = iso(cx, cy, cz, inclinacionVista);
        const radioBase = lerp(4, 15, aperturaAlas);

        // Halo cálido
        ctx.fillStyle = `rgba(255, 240, 175, ${aperturaAlas * 0.32})`;
        ctx.beginPath();
        ctx.ellipse(centroDisco.x, centroDisco.y, radioBase * 1.4, radioBase * 1.3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Amarillo ocre
        ctx.fillStyle = `rgba(${PALETA.amarilloOcre.join(',')}, ${aperturaAlas * 0.92})`;
        ctx.strokeStyle = `rgba(255, 250, 230, ${aperturaAlas * 0.8})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(centroDisco.x, centroDisco.y, radioBase * 0.85, radioBase * 0.92, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Dorado
        ctx.fillStyle = `rgba(${PALETA.dorado.join(',')}, ${aperturaAlas * 0.90})`;
        ctx.beginPath();
        ctx.ellipse(centroDisco.x + 2, centroDisco.y - 1, radioBase * 0.56, radioBase * 0.60, 0, 0, Math.PI * 2);
        ctx.fill();

        // Núcleo blanco
        ctx.fillStyle = `rgba(${PALETA.blancoPuro.join(',')}, ${aperturaAlas * 0.98})`;
        ctx.beginPath();
        ctx.ellipse(centroDisco.x + 3, centroDisco.y - 2, radioBase * 0.30, radioBase * 0.32, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      xCursor = xNext;
      zCursor = zNext;
    }

    // 5. Nodo tirador en el extremo derecho
    const nodo = iso(xCursor + 14, 58, zCursor, inclinacionVista);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(nodo.x, nodo.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(nodo.x + 12, nodo.y);
    ctx.lineTo(nodo.x + 34, nodo.y);
    ctx.moveTo(nodo.x + 28, nodo.y - 5);
    ctx.lineTo(nodo.x + 34, nodo.y);
    ctx.lineTo(nodo.x + 28, nodo.y + 5);
    ctx.stroke();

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
