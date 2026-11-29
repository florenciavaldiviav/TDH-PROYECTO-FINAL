// ============================================================================
// VISOR 1: Esquema atmosférico y gradación lumínica (Cielo -> Mar -> Arena)
// ============================================================================
const sketchAtmosfera = (p) => {
  let progreso = 0;
  let objetivo = 0;
  let arrastrando = false;
  let xAnterior = 0;

  const ETAPAS_CROMATICAS = [
    {
      t: 0.0,
      bg: [90, 96, 104],
      texto: [242, 243, 245],
      etiqueta: "I. Cielo cubierto · Masa gris atmosférica"
    },
    {
      t: 0.25,
      bg: [105, 121, 126],
      texto: [242, 244, 244],
      etiqueta: "II. Tránsito de densidades · Horizonte borrado"
    },
    {
      t: 0.50,
      bg: [125, 143, 147],
      texto: [246, 247, 246],
      etiqueta: "III. Superficie del mar · Brillos fragmentados"
    },
    {
      t: 0.75,
      bg: [158, 148, 152],
      texto: [42, 39, 43],
      etiqueta: "IV. Arena húmeda · Saturación pardo-violácea"
    },
    {
      t: 1.0,
      bg: [240, 230, 206],
      texto: [44, 40, 34],
      etiqueta: "V. Arena seca · Claridad extendida y luz difusa"
    }
  ];

  let sliderEl, etiquetaMomentoEl, porcentajeEl, botonesEl;

  p.setup = () => {
    const contenedor = document.getElementById('canvas-container');
    const canvas = p.createCanvas(contenedor.offsetWidth, contenedor.offsetHeight);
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
  };

  p.windowResized = () => {
    const contenedor = document.getElementById('canvas-container');
    if (contenedor) {
      p.resizeCanvas(contenedor.offsetWidth, contenedor.offsetHeight);
    }
  };

  p.mousePressed = () => {
    if (p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height) {
      arrastrando = true;
      xAnterior = p.mouseX;
    }
  };

  p.mouseDragged = () => {
    if (arrastrando) {
      const delta = (p.mouseX - xAnterior) / (p.width * 0.65);
      objetivo = p.constrain(objetivo + delta, 0, 1);
      xAnterior = p.mouseX;
      const pct = Math.round(objetivo * 100);
      sliderEl.value = pct;
      actualizarBotonesActivos(pct);
    }
  };

  p.mouseReleased = () => {
    arrastrando = false;
  };

  p.draw = () => {
    p.clear();
    progreso = p.lerp(progreso, objetivo, 0.08);
    actualizarAtmosferaDOM(progreso);

    p.push();
    p.translate(p.width / 2, p.height / 2 + 10);
    const escalaBase = p.min(p.width / 760, p.height / 420);
    p.scale(escalaBase);

    dibujarHaloDifuso(progreso);
    dibujarMallaRombos(progreso);
    dibujarOndasEncastradas(progreso);
    dibujarModulosLuminosos(progreso);
    dibujarGuiasEsquematicas(progreso);
    p.pop();
  };

  function dibujarHaloDifuso(prog) {
    p.noStroke();
    const radioMax = p.lerp(140, 440, prog);
    const alphaMax = p.lerp(18, 85, prog);
    for (let i = 6; i >= 1; i--) {
      const r = (radioMax * i) / 6;
      const a = alphaMax / i;
      p.fill(255, 248, 225, a);
      p.ellipse(0, 0, r * 1.65, r);
    }
  }

  function dibujarMallaRombos(prog) {
    const numModulos = 6;
    const separacion = p.lerp(24, 92, prog);
    const anchoRombo = p.lerp(46, 74, prog);
    const altoRombo = p.lerp(155, 118, prog);
    const desplazamientoTotal = ((numModulos - 1) * separacion) / 2;

    for (let i = 0; i < numModulos; i++) {
      const xCentro = i * separacion - desplazamientoTotal;
      const yCentro = p.sin(i * 0.9 + prog * p.PI) * p.lerp(4, 18, prog);
      const factorModulo = i / (numModulos - 1);

      const colIzq = p.lerpColor(
        p.color(115, 122, 130, 225),
        p.color(134, 152, 158, 210),
        p.constrain(prog * 1.4 - factorModulo * 0.3, 0, 1)
      );
      const colDer = p.lerpColor(
        p.color(142, 148, 155, 215),
        p.color(184, 173, 168, 215),
        p.constrain(prog * 1.3 + factorModulo * 0.2, 0, 1)
      );

      p.stroke(255, 255, 255, p.lerp(55, 125, prog));
      p.strokeWeight(1.1);

      p.fill(colIzq);
      p.beginShape();
      p.vertex(xCentro, yCentro - altoRombo / 2);
      p.vertex(xCentro - anchoRombo / 2, yCentro);
      p.vertex(xCentro, yCentro + altoRombo / 2);
      p.endShape(p.CLOSE);

      p.fill(colDer);
      p.beginShape();
      p.vertex(xCentro, yCentro - altoRombo / 2);
      p.vertex(xCentro + anchoRombo / 2, yCentro);
      p.vertex(xCentro, yCentro + altoRombo / 2);
      p.endShape(p.CLOSE);

      p.stroke(255, 255, 255, p.lerp(80, 160, prog));
      p.line(xCentro, yCentro - altoRombo / 2, xCentro, yCentro + altoRombo / 2);
    }
  }

  function dibujarOndasEncastradas(prog) {
    const visibilidad = p.constrain(p.map(prog, 0.15, 0.7, 0, 1), 0, 1);
    if (visibilidad <= 0.01) return;

    const amplitudX = p.lerp(90, 275, prog);
    const capas = 3;

    p.noFill();
    for (let c = 0; c < capas; c++) {
      const yOffset = (c - 1) * p.lerp(14, 28, prog);
      const alphaLinea = visibilidad * p.lerp(95, 165, c / capas);
      p.stroke(235, 242, 240, alphaLinea);
      p.strokeWeight(1.6);

      p.beginShape();
      for (let x = -amplitudX; x <= amplitudX; x += 8) {
        const freq = 0.032 + c * 0.004;
        const ampY = p.lerp(6, 22, prog) * p.cos((x / amplitudX) * p.HALF_PI);
        const y = yOffset + p.sin(x * freq + c * 1.1 + prog * 2.5) * ampY;
        p.vertex(x, y);
      }
      p.endShape();
    }

    const brillosVisibles = p.constrain(p.map(prog, 0.35, 0.85, 0, 1), 0, 1);
    if (brillosVisibles > 0) {
      p.noStroke();
      for (let b = -4; b <= 4; b++) {
        const bx = b * p.lerp(22, 54, prog);
        const by = p.sin(b * 1.7 + prog * 4) * 24;
        const anchoDestello = p.lerp(6, 18, p.sin(prog * p.PI + b) * 0.5 + 0.5);
        p.fill(255, 253, 240, brillosVisibles * 150);
        p.ellipse(bx, by, anchoDestello, 2.5);
      }
    }
  }

  function dibujarModulosLuminosos(prog) {
    const aperturaLuz = p.constrain(p.map(prog, 0.45, 1.0, 0, 1), 0, 1);
    if (aperturaLuz <= 0.01) return;

    const posiciones = [-185, -92, 0, 92, 185];
    for (let i = 0; i < posiciones.length; i++) {
      const x = posiciones[i] * p.lerp(0.4, 1.05, aperturaLuz);
      const y = (i % 2 === 0 ? -1 : 1) * p.lerp(0, 16, aperturaLuz);
      const radio = p.lerp(8, 34, aperturaLuz) * (i === 2 ? 1.25 : 0.92);

      p.noStroke();
      p.fill(255, 244, 196, aperturaLuz * 65);
      p.ellipse(x, y, radio * 2.3, radio * 2.3);

      p.fill(236, 206, 126, aperturaLuz * 195);
      p.stroke(255, 252, 235, aperturaLuz * 200);
      p.strokeWeight(1.2);
      p.ellipse(x, y, radio * 1.35, radio * 1.35);

      p.noStroke();
      p.fill(255, 253, 245, aperturaLuz * 235);
      p.ellipse(x, y, radio * 0.58, radio * 0.58);
    }
  }

  function dibujarGuiasEsquematicas(prog) {
    const envergadura = p.lerp(110, 310, prog);
    p.stroke(255, 255, 255, p.lerp(35, 90, prog));
    p.strokeWeight(0.9);
    p.drawingContext.setLineDash([4, 5]);
    p.line(-envergadura, 0, envergadura, 0);
    p.line(-envergadura * 0.85, -95, envergadura * 0.85, -95);
    p.line(-envergadura * 0.85, 95, envergadura * 0.85, 95);
    p.drawingContext.setLineDash([]);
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
    const factor = p.constrain((prog - inicio.t) / rango, 0, 1);

    const rBg = Math.round(p.lerp(inicio.bg[0], fin.bg[0], factor));
    const gBg = Math.round(p.lerp(inicio.bg[1], fin.bg[1], factor));
    const bBg = Math.round(p.lerp(inicio.bg[2], fin.bg[2], factor));

    const rTxt = Math.round(p.lerp(inicio.texto[0], fin.texto[0], factor));
    const gTxt = Math.round(p.lerp(inicio.texto[1], fin.texto[1], factor));
    const bTxt = Math.round(p.lerp(inicio.texto[2], fin.texto[2], factor));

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
};


// ============================================================================
// VISOR 2: Dibujo constructivo e interacción en perspectiva de la maqueta física
// ============================================================================
const sketchMaquetaFisica = (p) => {
  let apertura = 0;          // Apertura suavizada (0 = cerrada, 1 = completamente desplegada)
  let objetivoApertura = 0;
  let inclinacionVista = 0.42; // Ángulo isométrico dinámico según cursor Y
  let sliderMaqueta, estadoPiezaEl, pctMaquetaEl, checkCursorEl;

  // Paleta fiel a los materiales reales de la maqueta:
  // cartulina gris grafito, cartulina gris claro, módulo azul-pizarra, papel diamante y discos dorado/amarillo/blanco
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

  p.setup = () => {
    const contenedor = document.getElementById('canvas-maqueta-container');
    const canvas = p.createCanvas(contenedor.offsetWidth, contenedor.offsetHeight);
    canvas.parent('canvas-maqueta-container');

    sliderMaqueta = document.getElementById('slider-maqueta');
    estadoPiezaEl = document.getElementById('estado-pieza-maqueta');
    pctMaquetaEl = document.getElementById('porcentaje-maqueta');
    checkCursorEl = document.getElementById('modo-cursor-maqueta');

    sliderMaqueta.addEventListener('input', (e) => {
      objetivoApertura = parseFloat(e.target.value) / 100;
    });
  };

  p.windowResized = () => {
    const contenedor = document.getElementById('canvas-maqueta-container');
    if (contenedor) {
      p.resizeCanvas(contenedor.offsetWidth, contenedor.offsetHeight);
    }
  };

  // Proyección isométrica/axonométrica custom para dibujar planos plegados con espesor
  function iso(x, y, z, tilt) {
    const cosA = 0.866; // cos(30°)
    const sinA = tilt;  // inclinación variable según altura del cursor
    const sx = (x - z) * cosA;
    const sy = (x + z) * sinA - y;
    return p.createVector(sx, sy);
  }

  p.draw = () => {
    p.clear();

    // Si está activo el seguimiento del cursor dentro del lienzo, el desplazamiento X abre la maqueta
    const cursorDentro = p.mouseX >= 0 && p.mouseX <= p.width && p.mouseY >= 0 && p.mouseY <= p.height;
    if (cursorDentro && checkCursorEl && checkCursorEl.checked) {
      const margen = p.width * 0.12;
      const normX = p.constrain((p.mouseX - margen) / (p.width - margen * 2), 0, 1);
      objetivoApertura = normX;
      if (sliderMaqueta) sliderMaqueta.value = Math.round(normX * 100);

      // Inclinación vertical suave para inspeccionar desde arriba o de frente
      const normY = p.constrain(p.mouseY / p.height, 0, 1);
      inclinacionVista = p.lerp(inclinacionVista, p.lerp(0.26, 0.56, normY), 0.08);
    } else {
      inclinacionVista = p.lerp(inclinacionVista, 0.40, 0.05);
    }

    apertura = p.lerp(apertura, objetivoApertura, 0.085);
    actualizarTextoEstado(apertura);

    p.push();
    // Centrar la maqueta compensando su expansión hacia la derecha al abrirse
    const offsetCentradoX = p.lerp(0, -145, apertura);
    p.translate(p.width / 2 + offsetCentradoX, p.height * 0.56);

    const escala = p.min(p.width / 820, p.height / 470);
    p.scale(escala);

    // 1. Plano base de apoyo / sombra proyectada suave sobre mesa
    dibujarBaseSombra(apertura, inclinacionVista);

    // 2. Cuerpo estructural en acordeón de rombos (cartulina gris y azul pizarra)
    dibujarCuerpoRombos3D(apertura, inclinacionVista);

    // 3. Sección intermedia: paneles ranurados con ondas en S encastradas
    dibujarPanelesOndulados3D(apertura, inclinacionVista);

    // 4. Sección final: alas desplegables en papel diamante y discos amarillos/dorados/blancos
    dibujarAlasLuminosas3D(apertura, inclinacionVista);

    // 5. Indicador visual sutil de vector de tracción (mano/cursor)
    dibujarVectorTraccion(apertura, inclinacionVista);

    p.pop();
  };

  function dibujarBaseSombra(ap, tilt) {
    const largo = p.lerp(130, 520, ap);
    const ancho = 190;
    const p1 = iso(-40, -2, -ancho / 2, tilt);
    const p2 = iso(largo, -2, -ancho / 2, tilt);
    const p3 = iso(largo, -2, ancho / 2, tilt);
    const p4 = iso(-40, -2, ancho / 2, tilt);

    p.noStroke();
    p.fill(30, 34, 38, p.lerp(55, 28, ap));
    p.beginShape();
    p.vertex(p1.x, p1.y + 8);
    p.vertex(p2.x, p2.y + 8);
    p.vertex(p3.x, p3.y + 8);
    p.vertex(p4.x, p4.y + 8);
    p.endShape(p.CLOSE);
  }

  // Dibuja los 6 cuerpos prismáticos en rombo que se articulan en zigzag
  function dibujarCuerpoRombos3D(ap, tilt) {
    const tramos = 6;
    // Ángulo de apertura del fuelle: cerrado (~16°) -> abierto (~72°)
    const anguloPliegue = p.lerp(0.24, 1.24, p.constrain(ap * 1.25, 0, 1));
    const lado = 78;
    const altura = 122;

    let xActual = 0;
    let zActual = 0;

    for (let i = 0; i < tramos; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      const dx = p.sin(anguloPliegue / 2) * lado;
      const dz = dir * p.cos(anguloPliegue / 2) * lado;

      const xSig = xActual + dx;
      const zSig = zActual + dz;

      // Vértices inferiores y superiores del plano plegado
      const b1 = iso(xActual, 0, zActual, tilt);
      const b2 = iso(xSig, 0, zSig, tilt);
      const t2 = iso(xSig, altura, zSig, tilt);
      const t1 = iso(xActual, altura, zActual, tilt);

      // Alternancia de cartulinas: gris oscuro, gris medio y módulo azul-pizarra
      let colCara;
      if (i === 2 || i === 3) {
        colCara = dir > 0 ? PALETA.azulModulo : PALETA.azulClaro;
      } else {
        colCara = dir > 0 ? PALETA.grisOscuro : PALETA.grisMedio;
      }

      p.stroke(PALETA.arista[0], PALETA.arista[1], PALETA.arista[2], 190);
      p.strokeWeight(1.15);
      p.fill(colCara[0], colCara[1], colCara[2], 242);

      p.beginShape();
      p.vertex(b1.x, b1.y);
      p.vertex(b2.x, b2.y);
      p.vertex(t2.x, t2.y);
      p.vertex(t1.x, t1.y);
      p.endShape(p.CLOSE);

      // Calado geométrico en rombo dentro de cada cara (característico de la maqueta)
      const cx = (xActual + xSig) * 0.5;
      const cz = (zActual + zSig) * 0.5;
      const cy = altura * 0.5;
      const dRomboX = dx * 0.34;
      const dRomboZ = dz * 0.34;
      const dRomboY = altura * 0.28;

      const rTop = iso(cx, cy + dRomboY, cz, tilt);
      const rRight = iso(cx + dRomboX, cy, cz + dRomboZ, tilt);
      const rBot = iso(cx, cy - dRomboY, cz, tilt);
      const rLeft = iso(cx - dRomboX, cy, cz - dRomboZ, tilt);

      // Interior del calado deja pasar la luz difusa
      p.fill(245, 242, 232, p.lerp(90, 210, ap));
      p.stroke(255, 255, 255, 160);
      p.strokeWeight(0.8);
      p.beginShape();
      p.vertex(rTop.x, rTop.y);
      p.vertex(rRight.x, rRight.y);
      p.vertex(rBot.x, rBot.y);
      p.vertex(rLeft.x, rLeft.y);
      p.endShape(p.CLOSE);

      // Pestaña superior en punta de rombo
      const puntaSup = iso(cx, altura + 22, cz, tilt);
      p.fill(PALETA.grisClaro[0], PALETA.grisClaro[1], PALETA.grisClaro[2], 235);
      p.stroke(PALETA.arista[0], PALETA.arista[1], PALETA.arista[2], 170);
      p.beginShape();
      p.vertex(t1.x, t1.y);
      p.vertex(puntaSup.x, puntaSup.y);
      p.vertex(t2.x, t2.y);
      p.endShape(p.CLOSE);

      xActual = xSig;
      zActual = zSig;
    }

    // Guardar coordenada final del acordeón para enganchar las siguientes secciones
    dibujarCuerpoRombos3D.finX = xActual;
    dibujarCuerpoRombos3D.finZ = zActual;
  }

  // Dibuja los paneles longitudinales con calados ondulados encastrados (sección central)
  function dibujarPanelesOndulados3D(ap, tilt) {
    const despliegueOnda = p.constrain(p.map(ap, 0.22, 0.78, 0, 1), 0, 1);
    const baseX = dibujarCuerpoRombos3D.finX || 120;
    const largoPanel = p.lerp(24, 175, despliegueOnda);
    const altoPanel = 108;

    // 3 láminas paralelas encastradas con separación en profundidad Z
    const planosZ = [-38, 0, 38];
    const coloresPlanos = [PALETA.azulModulo, PALETA.grisClaro, PALETA.azulClaro];

    for (let k = 0; k < planosZ.length; k++) {
      const zPos = planosZ[k] * p.lerp(0.35, 1.15, despliegueOnda);
      const yElev = (k - 1) * 8;
      const col = coloresPlanos[k];

      p.fill(col[0], col[1], col[2], k === 1 ? 220 : 235);
      p.stroke(PALETA.arista[0], PALETA.arista[1], PALETA.arista[2], 180);
      p.strokeWeight(1.1);

      // Perfil superior ondulado en S
      p.beginShape();
      const bIni = iso(baseX, yElev, zPos, tilt);
      const bFin = iso(baseX + largoPanel, yElev, zPos, tilt);
      p.vertex(bIni.x, bIni.y);
      p.vertex(bFin.x, bFin.y);

      const pasos = 18;
      for (let s = pasos; s >= 0; s--) {
        const t = s / pasos;
        const px = baseX + t * largoPanel;
        const ondaY = altoPanel + p.sin(t * p.TWO_PI * 1.5 + k * 0.9) * p.lerp(4, 16, despliegueOnda);
        const pt = iso(px, yElev + ondaY, zPos, tilt);
        p.vertex(pt.x, pt.y);
      }
      p.endShape(p.CLOSE);

      // Ranuras de encastre transversales visibles al abrirse
      if (despliegueOnda > 0.2) {
        p.stroke(255, 255, 255, despliegueOnda * 185);
        p.strokeWeight(1.3);
        for (let r = 1; r <= 3; r++) {
          const rx = baseX + (largoPanel * r) / 4;
          const rInf = iso(rx, yElev + 16, zPos, tilt);
          const rSup = iso(rx, yElev + altoPanel - 14, zPos, tilt);
          p.line(rInf.x, rInf.y, rSup.x, rSup.y);
        }
      }
    }

    dibujarPanelesOndulados3D.finX = baseX + largoPanel;
  }

  // Dibuja las hojas desplegables de papel diamante con discos circulares amarillos, dorados y blancos
  function dibujarAlasLuminosas3D(ap, tilt) {
    const aperturaAlas = p.constrain(p.map(ap, 0.52, 1.0, 0, 1), 0, 1);
    const inicioX = dibujarPanelesOndulados3D.finX || 260;

    // 3 bastidores translúcidos que pivotan hacia afuera como un libro/biombo desplegable
    const numAlas = 3;
    const anchoAla = p.lerp(18, 86, aperturaAlas);
    const altoAla = 114;

    let xCursor = inicioX;
    let zCursor = 0;

    for (let a = 0; a < numAlas; a++) {
      const anguloAla = (a % 2 === 0 ? -1 : 1) * p.lerp(0.08, 0.55, aperturaAlas);
      const xNext = xCursor + p.cos(anguloAla) * anchoAla;
      const zNext = zCursor + p.sin(anguloAla) * anchoAla;

      const p0 = iso(xCursor, 4, zCursor, tilt);
      const p1 = iso(xNext, 4, zNext, tilt);
      const p2 = iso(xNext, 4 + altoAla, zNext, tilt);
      const p3 = iso(xCursor, 4 + altoAla, zCursor, tilt);

      // Lámina translúcida de papel diamante
      p.fill(PALETA.diamante[0], PALETA.diamante[1], PALETA.diamante[2], p.lerp(110, 175, aperturaAlas));
      p.stroke(255, 255, 255, 210);
      p.strokeWeight(1.2);
      p.beginShape();
      p.vertex(p0.x, p0.y);
      p.vertex(p1.x, p1.y);
      p.vertex(p2.x, p2.y);
      p.vertex(p3.x, p3.y);
      p.endShape(p.CLOSE);

      // Piezas circulares caladas y superpuestas (amarillo ocre, dorado y blanco)
      if (aperturaAlas > 0.08) {
        const cx = (xCursor + xNext) * 0.5;
        const cz = (zCursor + zNext) * 0.5;
        const cy = 4 + altoAla * (a === 1 ? 0.56 : 0.44);
        const centroDisco = iso(cx, cy, cz, tilt);
        const radioBase = p.lerp(6, 26, aperturaAlas);

        // Halo cálido proyectado
        p.noStroke();
        p.fill(255, 240, 175, aperturaAlas * 75);
        p.ellipse(centroDisco.x, centroDisco.y, radioBase * 2.5, radioBase * 2.3);

        // Aro exterior amarillo ocre
        p.fill(PALETA.amarilloOcre[0], PALETA.amarilloOcre[1], PALETA.amarilloOcre[2], aperturaAlas * 235);
        p.stroke(255, 250, 230, 200);
        p.strokeWeight(1);
        p.ellipse(centroDisco.x, centroDisco.y, radioBase * 1.55, radioBase * 1.65);

        // Anillo intermedio dorado
        p.noStroke();
        p.fill(PALETA.dorado[0], PALETA.dorado[1], PALETA.dorado[2], aperturaAlas * 230);
        p.ellipse(centroDisco.x + 2, centroDisco.y - 1, radioBase * 1.05, radioBase * 1.12);

        // Núcleo circular blanco luminoso
        p.fill(PALETA.blancoPuro[0], PALETA.blancoPuro[1], PALETA.blancoPuro[2], aperturaAlas * 250);
        p.ellipse(centroDisco.x + 3, centroDisco.y - 2, radioBase * 0.56, radioBase * 0.6);
      }

      xCursor = xNext;
      zCursor = zNext;
    }

    dibujarAlasLuminosas3D.finX = xCursor;
    dibujarAlasLuminosas3D.finZ = zCursor;
  }

  // Punto de agarre / tirador esquemático en el extremo derecho para guiar la manipulación
  function dibujarVectorTraccion(ap, tilt) {
    const fx = dibujarAlasLuminosas3D.finX || 320;
    const fz = dibujarAlasLuminosas3D.finZ || 0;
    const nodo = iso(fx + 14, 58, fz, tilt);

    p.stroke(255, 255, 255, 190);
    p.strokeWeight(1.2);
    p.fill(255, 255, 255, 55);
    p.ellipse(nodo.x, nodo.y, 16, 16);

    // Flecha horizontal de despliegue
    p.line(nodo.x + 12, nodo.y, nodo.x + 34, nodo.y);
    p.line(nodo.x + 28, nodo.y - 5, nodo.x + 34, nodo.y);
    p.line(nodo.x + 28, nodo.y + 5, nodo.x + 34, nodo.y);
  }

  function actualizarTextoEstado(ap) {
    if (!estadoPiezaEl || !pctMaquetaEl) return;
    pctMaquetaEl.textContent = `Apertura: ${Math.round(ap * 100)}%`;

    if (ap < 0.2) {
      estadoPiezaEl.textContent = "Sección 1 · Cuerpo plegado cerrado (cartulina gris y azul pizarra)";
    } else if (ap < 0.52) {
      estadoPiezaEl.textContent = "Sección 2 · Expansión de rombos calados y paneles ondulados en S";
    } else if (ap < 0.85) {
      estadoPiezaEl.textContent = "Sección 3 · Despliegue de hojas en papel diamante y discos dorados";
    } else {
      estadoPiezaEl.textContent = "Sección 4 · Maqueta desplegada completa · Paso continuo de luz difusa";
    }
  }
};

// Inicializar ambos lienzos de forma independiente
new p5(sketchAtmosfera);
new p5(sketchMaquetaFisica);
