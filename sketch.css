// Motor interactivo de despliegue y gradación lumínica
// "Umbral de luz difusa: materia continua"

let progreso = 0;        // Valor suavizado entre 0 y 1
let objetivo = 0;        // Valor controlado por usuario (0 a 1)
let arrastrando = false;
let xAnterior = 0;

// Paleta de transición atmosférica según los momentos de observación y la maqueta
const ETAPAS_CROMATICAS = [
  {
    t: 0.0,
    bg: [90, 96, 104],      // Gris cielo cubierto
    texto: [242, 243, 245],
    etiqueta: "I. Cielo cubierto · Masa gris atmosférica"
  },
  {
    t: 0.25,
    bg: [105, 121, 126],    // Gris verdoso frío (tránsito aire-agua)
    texto: [242, 244, 244],
    etiqueta: "II. Tránsito de densidades · Horizonte borrado"
  },
  {
    t: 0.50,
    bg: [125, 143, 147],    // Mar plomizo con brillos fragmentados
    texto: [246, 247, 246],
    etiqueta: "III. Superficie del mar · Brillos fragmentados"
  },
  {
    t: 0.75,
    bg: [158, 148, 152],    // Arena húmeda (pardos, grises y violáceos)
    texto: [42, 39, 43],
    etiqueta: "IV. Arena húmeda · Saturación pardo-violácea"
  },
  {
    t: 1.0,
    bg: [240, 230, 206],    // Arena seca (ocre amarillento y máxima claridad)
    texto: [44, 40, 34],
    etiqueta: "V. Arena seca · Claridad extendida y luz difusa"
  }
];

let sliderEl, etiquetaMomentoEl, porcentajeEl, botonesEl;

function setup() {
  const contenedor = document.getElementById('canvas-container');
  const canvas = createCanvas(contenedor.offsetWidth, contenedor.offsetHeight);
  canvas.parent('canvas-container');

  sliderEl = document.getElementById('slider-despliegue');
  etiquetaMomentoEl = document.getElementById('nombre-momento');
  porcentajeEl = document.getElementById('porcentaje-despliegue');
  botonesEl = document.querySelectorAll('.botones-momentos button');

  sliderEl.addEventListener('input', (e) => {
    objetivo = parseFloat(e.target.value) / 100;
    actualizarBotonesActivos(e.target.value);
  });

  botonesEl.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = parseFloat(btn.getAttribute('data-valor'));
      objetivo = val / 100;
      sliderEl.value = val;
      actualizarBotonesActivos(val);
    });
  });

  actualizarAtmosferaDOM(0);
}

function windowResized() {
  const contenedor = document.getElementById('canvas-container');
  if (contenedor) {
    resizeCanvas(contenedor.offsetWidth, contenedor.offsetHeight);
  }
}

function mousePressed() {
  if (mouseX >= 0 && mouseX <= width && mouseY >= 0 && mouseY <= height) {
    arrastrando = true;
    xAnterior = mouseX;
  }
}

function mouseDragged() {
  if (arrastrando) {
    const delta = (mouseX - xAnterior) / (width * 0.65);
    objetivo = constrain(objetivo + delta, 0, 1);
    xAnterior = mouseX;
    const pct = Math.round(objetivo * 100);
    sliderEl.value = pct;
    actualizarBotonesActivos(pct);
  }
}

function mouseReleased() {
  arrastrando = false;
}

function draw() {
  clear();
  // Interpolación suave para simular la resistencia física del papel/cartulina al abrirse
  progreso = lerp(progreso, objetivo, 0.08);
  actualizarAtmosferaDOM(progreso);

  push();
  translate(width / 2, height / 2 + 12);

  // Escala responsiva
  const escalaBase = min(width / 760, height / 420);
  scale(escalaBase);

  // 1. Halo de luz difusa ambiental (crece en la arena / etapas IV-V)
  dibujarHaloDifuso(progreso);

  // 2. Estructura articulada de rombos plegables (grises y azul-plomizos)
  dibujarMallaRombos(progreso);

  // 3. Paneles ondulados encastrados (superficie del mar y brillos fragmentados)
  dibujarOndasEncastradas(progreso);

  // 4. Módulos circulares amarillos, dorados y blancos (concentración de luz en arena)
  dibujarModulosLuminosos(progreso);

  // 5. Cotas y líneas guía técnicas sutiles (esquema de despliegue)
  dibujarGuiasEsquematicas(progreso);

  pop();
}

// Dibuja el resplandor sin bordes duros detrás del esquema
function dibujarHaloDifuso(p) {
  noStroke();
  const radioMax = lerp(140, 440, p);
  const alphaMax = lerp(18, 85, p);
  for (let i = 6; i >= 1; i--) {
    const r = (radioMax * i) / 6;
    const a = alphaMax / i;
    fill(255, 248, 225, a);
    ellipse(0, 0, r * 1.65, r);
  }
}

// Dibuja los 6 módulos de rombos plegables que se expanden en acordeón isométrico
function dibujarMallaRombos(p) {
  const numModulos = 6;
  // Al inicio están superpuestos/plegados (paso estrecho) y se abren horizontalmente
  const separacion = lerp(24, 92, p);
  const anchoRombo = lerp(46, 74, p);
  const altoRombo = lerp(155, 118, p);
  const desplazamientoTotal = ((numModulos - 1) * separacion) / 2;

  for (let i = 0; i < numModulos; i++) {
    const xCentro = i * separacion - desplazamientoTotal;
    // Leve ondulación vertical al desplegar
    const yCentro = sin(i * 0.9 + p * PI) * lerp(4, 18, p);

    // Transición cromática de cada rombo (de gris cielo a azul-verdoso y arena violácea/ocre)
    const factorModulo = i / (numModulos - 1);
    const colIzq = lerpColor(
      color(115, 122, 130, 225),
      color(134, 152, 158, 210),
      constrain(p * 1.4 - factorModulo * 0.3, 0, 1)
    );
    const colDer = lerpColor(
      color(142, 148, 155, 215),
      color(184, 173, 168, 215),
      constrain(p * 1.3 + factorModulo * 0.2, 0, 1)
    );

    // Borde suave sin contraste duro
    stroke(255, 255, 255, lerp(55, 125, p));
    strokeWeight(1.1);

    // Cara izquierda del rombo plegado
    fill(colIzq);
    beginShape();
    vertex(xCentro, yCentro - altoRombo / 2);
    vertex(xCentro - anchoRombo / 2, yCentro);
    vertex(xCentro, yCentro + altoRombo / 2);
    endShape(CLOSE);

    // Cara derecha del rombo plegado
    fill(colDer);
    beginShape();
    vertex(xCentro, yCentro - altoRombo / 2);
    vertex(xCentro + anchoRombo / 2, yCentro);
    vertex(xCentro, yCentro + altoRombo / 2);
    endShape(CLOSE);

    // Línea de pliegue central (eje de articulación)
    stroke(255, 255, 255, lerp(80, 160, p));
    line(xCentro, yCentro - altoRombo / 2, xCentro, yCentro + altoRombo / 2);
  }
}

// Paneles de ondas superpuestas que emergen desde el Momento II-III
function dibujarOndasEncastradas(p) {
  const visibilidad = constrain(map(p, 0.15, 0.7, 0, 1), 0, 1);
  if (visibilidad <= 0.01) return;

  const amplitudX = lerp(90, 275, p);
  const capas = 3;

  noFill();
  for (let c = 0; c < capas; c++) {
    const yOffset = (c - 1) * lerp(14, 28, p);
    const alphaLinea = visibilidad * lerp(95, 165, c / capas);
    stroke(235, 242, 240, alphaLinea);
    strokeWeight(1.6);

    beginShape();
    for (let x = -amplitudX; x <= amplitudX; x += 8) {
      const freq = 0.032 + c * 0.004;
      const ampY = lerp(6, 22, p) * cos((x / amplitudX) * HALF_PI);
      const y = yOffset + sin(x * freq + c * 1.1 + p * 2.5) * ampY;
      vertex(x, y);
    }
    endShape();
  }

  // Brillos fragmentados sobre el mar (destellos breves y dispersos)
  const brillosVisibles = constrain(map(p, 0.35, 0.85, 0, 1), 0, 1);
  if (brillosVisibles > 0) {
    noStroke();
    for (let b = -4; b <= 4; b++) {
      const bx = b * lerp(22, 54, p);
      const by = sin(b * 1.7 + p * 4) * 24;
      const anchoDestello = lerp(6, 18, sin(p * PI + b) * 0.5 + 0.5);
      fill(255, 253, 240, brillosVisibles * 150);
      ellipse(bx, by, anchoDestello, 2.5);
    }
  }
}

// Piezas circulares amarillas, doradas y blancas que se revelan en la arena (IV-V)
function dibujarModulosLuminosos(p) {
  const aperturaLuz = constrain(map(p, 0.45, 1.0, 0, 1), 0, 1);
  if (aperturaLuz <= 0.01) return;

  const posiciones = [-185, -92, 0, 92, 185];
  for (let i = 0; i < posiciones.length; i++) {
    const x = posiciones[i] * lerp(0.4, 1.05, aperturaLuz);
    const y = (i % 2 === 0 ? -1 : 1) * lerp(0, 16, aperturaLuz);
    const radio = lerp(8, 34, aperturaLuz) * (i === 2 ? 1.25 : 0.92);

    // Aura de papel diamante translúcido
    noStroke();
    fill(255, 244, 196, aperturaLuz * 65);
    ellipse(x, y, radio * 2.3, radio * 2.3);

    // Disco dorado / ocre luminoso
    fill(236, 206, 126, aperturaLuz * 195);
    stroke(255, 252, 235, aperturaLuz * 200);
    strokeWeight(1.2);
    ellipse(x, y, radio * 1.35, radio * 1.35);

    // Núcleo blanco de máxima claridad
    noStroke();
    fill(255, 253, 245, aperturaLuz * 235);
    ellipse(x, y, radio * 0.58, radio * 0.58);
  }
}

// Líneas de proyección isométrica y eje de despliegue
function dibujarGuiasEsquematicas(p) {
  const envergadura = lerp(110, 310, p);
  stroke(255, 255, 255, lerp(35, 90, p));
  strokeWeight(0.9);
  drawingContext.setLineDash([4, 5]);

  // Eje horizontal de despliegue
  line(-envergadura, 0, envergadura, 0);
  // Líneas envolventes superior e inferior
  line(-envergadura * 0.85, -95, envergadura * 0.85, -95);
  line(-envergadura * 0.85, 95, envergadura * 0.85, 95);

  drawingContext.setLineDash([]);
}

// Interpola el color de fondo del documento y el contraste de texto
function actualizarAtmosferaDOM(p) {
  let inicio = ETAPAS_CROMATICAS[0];
  let fin = ETAPAS_CROMATICAS[ETAPAS_CROMATICAS.length - 1];

  for (let i = 0; i < ETAPAS_CROMATICAS.length - 1; i++) {
    if (p >= ETAPAS_CROMATICAS[i].t && p <= ETAPAS_CROMATICAS[i + 1].t) {
      inicio = ETAPAS_CROMATICAS[i];
      fin = ETAPAS_CROMATICAS[i + 1];
      break;
    }
  }

  const rango = fin.t - inicio.t || 1;
  const factor = constrain((p - inicio.t) / rango, 0, 1);

  const rBg = Math.round(lerp(inicio.bg[0], fin.bg[0], factor));
  const gBg = Math.round(lerp(inicio.bg[1], fin.bg[1], factor));
  const bBg = Math.round(lerp(inicio.bg[2], fin.bg[2], factor));

  const rTxt = Math.round(lerp(inicio.texto[0], fin.texto[0], factor));
  const gTxt = Math.round(lerp(inicio.texto[1], fin.texto[1], factor));
  const bTxt = Math.round(lerp(inicio.texto[2], fin.texto[2], factor));

  document.documentElement.style.setProperty('--bg-actual', `rgb(${rBg}, ${gBg}, ${bBg})`);
  document.documentElement.style.setProperty('--texto-actual', `rgb(${rTxt}, ${gTxt}, ${bTxt})`);
  document.documentElement.style.setProperty('--texto-secundario', `rgba(${rTxt}, ${gTxt}, ${bTxt}, 0.78)`);
  document.documentElement.style.setProperty('--borde-suave', `rgba(${rTxt}, ${gTxt}, ${bTxt}, 0.22)`);
  document.documentElement.style.setProperty('--superficie-panel', `rgba(${rTxt}, ${gTxt}, ${bTxt}, 0.07)`);

  // Actualizar etiqueta del momento actual
  const etapaCercana = ETAPAS_CROMATICAS.reduce((prev, curr) =>
    Math.abs(curr.t - p) < Math.abs(prev.t - p) ? curr : prev
  );
  if (etiquetaMomentoEl) etiquetaMomentoEl.textContent = etapaCercana.etiqueta;
  if (porcentajeEl) porcentajeEl.textContent = `${Math.round(p * 100)}% desplegado`;
}

function actualizarBotonesActivos(valorPorcentaje) {
  botonesEl.forEach((btn) => {
    const valBtn = parseFloat(btn.getAttribute('data-valor'));
    if (Math.abs(valBtn - valorPorcentaje) <= 12) {
      btn.classList.add('activo');
    } else {
      btn.classList.remove('activo');
    }
  });
}
