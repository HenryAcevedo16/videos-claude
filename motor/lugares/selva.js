// LA SELVA · el hogar de Onoda: un claro en una isla de Filipinas, con playa y mar por el sur, selva por el norte.
// Solo objetos: la luz y el cielo vienen de luz.js. Todo se dibuja con código (sin imágenes).
//
// eventos (en segundos, todos opcionales):
//   avion: [desde, hasta]      un avión cruza el cielo
//   panfletos: [desde, hasta]  caen papeles del avión; los que llegan al suelo se quedan ahí
//   humo: hasta                columnas de humo de batalla en el horizonte; se apagan en ese segundo
//   avion2: [desde, hasta]     el mismo avión llega desde el mar hacia la isla (el comandante)
//   lluvia: [desde, hasta]     llueve sobre el claro
//   rayas: [[desde, cuántas], …]  rayitas talladas en la tablilla del tronco (por defecto 29 desde el inicio)
//
// marcas (puntos con nombre para la cámara y los personajes) están al final del archivo.
import * as THREE from 'three';
import { azar, mate, pieza, brillo } from '../util.js';

// ---------- utilidades de dibujo ----------
const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const textura = (c, rep) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};
const sua = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const ruido = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17) + 0.15 * Math.sin(x * 0.47 + z * 0.39 + 2) + 0.1 * Math.sin(z * 0.83 - x * 0.3);

// Altura del suelo en (x, z): plano en el claro y la playa, colinas lejos, y baja hacia el mar (z grande).
export function altura(x, z) {
  const r = Math.hypot(x, Math.min(z, 4));
  let h = sua(9, 30, r) * (2 + 5 * ruido(x, z));
  h += 0.12 * Math.sin(x * 0.9) * Math.cos(z * 0.8) * sua(4, 10, r);
  h *= 1 - sua(10, 22, z);
  h -= Math.max(0, z - 9) * 0.14;
  return h;
}
const NIVEL_MAR = -0.28;
const RT = azar(99);   // azar fijo para las texturas

// ---------- texturas ----------
function texFronda() {
  return textura(lienzo(256, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    for (let k = 0; k < 38; k++) {
      const x0 = 6 + k * 6, largo = 26 - k * 0.25;
      const g = 110 + (k % 3) * 18;
      x.strokeStyle = `rgb(${40 + (k % 2) * 12},${g + 30},${50})`; x.lineWidth = 4.2; x.lineCap = 'round';
      x.beginPath(); x.moveTo(x0, 64); x.lineTo(x0 + largo, 5 + (k % 4) * 2); x.stroke();
      x.beginPath(); x.moveTo(x0, 64); x.lineTo(x0 + largo, 123 - (k % 4) * 2); x.stroke();
    }
    x.strokeStyle = '#2d5a24'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 64); x.lineTo(w, 64); x.stroke();
    x.strokeStyle = '#8fc46a'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, 62); x.lineTo(w, 62); x.stroke();
  }));
}
function texBanano() {
  return textura(lienzo(256, 128, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#4f9a3a'); g.addColorStop(1, '#78bd4a');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(30,80,20,.5)'; x.lineWidth = 2;
    for (let k = 0; k < 26; k++) { const x0 = 10 + k * 9; x.beginPath(); x.moveTo(x0, 64); x.lineTo(x0 + 22, 2); x.moveTo(x0, 64); x.lineTo(x0 + 22, 126); x.stroke(); }
    x.strokeStyle = '#a8d870'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 64); x.lineTo(w, 64); x.stroke();
    x.globalCompositeOperation = 'destination-out'; // rasgones del borde, como las hojas de banano
    for (let k = 0; k < 9; k++) { const x0 = 20 + k * 26; x.beginPath(); x.moveTo(x0, 0); x.lineTo(x0 + 6, 38); x.lineTo(x0 + 11, 0); x.fill(); x.beginPath(); x.moveTo(x0 + 9, h); x.lineTo(x0 + 15, h - 34); x.lineTo(x0 + 20, h); x.fill(); }
  }));
}
function texCorteza() {
  return textura(lienzo(64, 256, (x, w, h) => {
    x.fillStyle = '#6b5236'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 18; k++) { x.fillStyle = k % 2 ? 'rgba(40,28,16,.45)' : 'rgba(150,120,80,.3)'; x.fillRect(0, k * 14 + 2, w, 5); }
    for (let k = 0; k < 120; k++) { x.fillStyle = 'rgba(30,20,10,.25)'; x.fillRect(RT() * w, RT() * h, 1.5, 6); }
  }), [1, 1]);
}
function texGrano() {
  return textura(lienzo(256, 256, (x, w, h) => {
    x.fillStyle = '#d8d8d8'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { const v = 150 + RT() * 105; x.fillStyle = `rgba(${v},${v},${v},.55)`; x.fillRect(RT() * w, RT() * h, 2 + RT() * 3, 2 + RT() * 3); }
  }), [70, 70]);
}
function texTierra() {
  return textura(lienzo(512, 512, (x, w, h) => {
    const g = x.createRadialGradient(256, 256, 20, 256, 256, 250);
    g.addColorStop(0, 'rgba(122,88,52,1)'); g.addColorStop(0.62, 'rgba(112,80,46,.95)'); g.addColorStop(1, 'rgba(100,72,42,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { const a = RT() * 6.28, r = RT() * 230; x.fillStyle = RT() < 0.5 ? 'rgba(70,48,28,.35)' : 'rgba(170,130,86,.3)'; x.fillRect(256 + Math.cos(a) * r, 256 + Math.sin(a) * r, 2 + RT() * 4, 2 + RT() * 3); }
  }));
}
function texTablilla(n) {
  const c = lienzo(256, 384, (x, w, h) => {
    x.fillStyle = '#c79a5e'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 14; k++) { x.strokeStyle = 'rgba(90,58,26,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 18 + k * 27); x.bezierCurveTo(80, 10 + k * 27, 170, 30 + k * 27, w, 18 + k * 27); x.stroke(); }
    x.strokeStyle = '#2a1a0c'; x.lineWidth = 5; x.lineCap = 'round';
    for (let i = 0; i < n; i++) {                         // grupos de 5: cuatro palitos y uno cruzado
      const grupo = Math.floor(i / 5), dentro = i % 5, col = grupo % 4, fila = Math.floor(grupo / 4);
      const bx = 26 + col * 56, by = 36 + fila * 52;
      if (dentro < 4) { x.beginPath(); x.moveTo(bx + dentro * 9, by); x.lineTo(bx + dentro * 9 + 1, by + 34); x.stroke(); }
      else { x.beginPath(); x.moveTo(bx - 5, by + 28); x.lineTo(bx + 38, by + 4); x.stroke(); }
    }
  });
  return c;
}

// ---------- formas ----------
// Hoja larga que se curva hacia abajo (palmera, helecho, banano). Crece a lo largo de +x.
function geoHoja(L = 3.4, W = 1.3, caida = 1.1, seg = 8, sube = 0.9) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, x = u * L, y = sube * u - (caida + sube) * u * u, w = W * 0.5 * Math.sin(Math.PI * (0.1 + 0.9 * u)) + 0.02;
    pos.push(x, y, -w, x, y, w); uv.push(u, 0, u, 1);
    if (i < seg) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}

// Una InstancedMesh a partir de una lista [{ p, r, q, s, c }]. Devuelve una función que la vuelve a colocar con un balanceo.
function instanciar(grupo, geo, mat, lista, { sombra = false, balanceo = 0 } = {}) {
  const m = new THREE.InstancedMesh(geo, mat, Math.max(1, lista.length)); m.count = lista.length;
  const d = new THREE.Object3D(), col = new THREE.Color();
  const colocar = (t) => {
    lista.forEach((o, i) => {
      d.position.set(o.p[0], o.p[1], o.p[2]);
      if (o.q) d.quaternion.copy(o.q); else d.rotation.set(o.r?.[0] || 0, o.r?.[1] || 0, o.r?.[2] || 0);
      if (balanceo && t !== undefined) d.rotation.z += Math.sin(t * 1.15 + (o.f || 0)) * balanceo;
      const s = o.s ?? 1; if (Array.isArray(s)) d.scale.set(...s); else d.scale.setScalar(s);
      d.updateMatrix(); m.setMatrixAt(i, d.matrix);
      if (o.c !== undefined && t === undefined) m.setColorAt(i, col.set(o.c));
    });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  };
  colocar();
  m.castShadow = sombra; m.receiveShadow = true; m.frustumCulled = false; grupo.add(m);
  return balanceo ? (t) => colocar(t) : () => {};
}

export function crearSelva({ semilla = 7, eventos = {} } = {}) {
  const R = azar(semilla);
  const g = new THREE.Group();
  const animar = [];
  const ARRIBA = new THREE.Vector3(0, 1, 0);

  // ===== MARCAS =====
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const marcas = {
    pie: V(0, 0, 0), claro: V(0, 0.8, 0),
    roca: V(-3.4, 1.0, -1.8),
    bananos: V(4.7, 2.0, -4.3), helecho: V(-0.9, 0.9, -3.9),
    cocos: V(-4.5, 0.3, 3.2),
    cueva: V(-5.0, 0.9, -5.0),
    campamento: V(5.8, 0.8, 1.4), fogata: V(5.5, 0.4, 2.2),
    comp1: V(4.5, 0, 3.5), comp2: V(7.0, 0, 3.0), comp3: V(7.1, 0, 0.7),
    sendero: V(9.5, 0.5, -2.0),
    playa: V(0, 0, 10.2), mar: V(0, 0, 24),
    lancha: V(6.6, 0.9, 12.6), megafono: V(6.6, 2.3, 12.6),
    tronco: V(-2.4, 1.4, 4.5),
    avion2: V(26, 15, 70), fondo: V(0, 3.5, -18), cielo: V(0, 26, -4), humo: V(-22, 5, 36), avion: V(-80, 24, -8),
    suzukiPlaya: V(-5.5, 0, 9.5), suzukiClaro: V(-2.8, 0, 1.9), suzukiFuego: V(3.9, 0, 1.9),
    comandanteClaro: V(2.8, 0, 1.8), comandantePlaya: V(3.0, 0, 8.6),
    onodaPlaya: V(0.8, 0, 8.4),
    retrato: V(-3.2, 0, 9.2), panda: V(-1.5, 0, 9.6), yeti: V(0.2, 0, 9.2), fila: V(-1.5, 1.2, 9.4),   // los tres "buscados" de Suzuki, en fila en la playa
    orden: V(-3.4, 1.32, -1.8),
  };
  // zonas que se dejan libres de plantas: [x, z, radio]
  const zonas = [[0, 0, 4.2], [-3.4, -1.8, 1.8], [4.7, -4.3, 2.6], [-0.9, -3.9, 1.2], [-4.6, 2.9, 1.6], [-5.2, -5.2, 2.2], [5.8, 2, 3.4], [9, -2, 1.6], [0, 9, 2.6], [6.6, 12.6, 3.5], [-2.4, 4.2, 1.3], [-5.5, 9.5, 1.5], [3, 8.6, 1.5], [-2.8, 1.9, 1], [2.8, 1.8, 1]];
  const libre = (x, z, m = 0) => zonas.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + m);

  // ===== TERRENO =====
  const N = 150, TAM = 220;
  const tg = new THREE.PlaneGeometry(TAM, TAM, N, N); tg.rotateX(-Math.PI / 2);
  const P = tg.attributes.position, colores = new Float32Array(P.count * 3), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i), h = altura(x, z); P.setY(i, h);
    const r = Math.hypot(x, Math.min(z, 4)), n = ruido(x * 1.7, z * 1.7);
    if (z > 9.2 && h > NIVEL_MAR - 0.6) {                                   // arena
      const mojada = sua(10.2, 11.7, z); c.setRGB(0.88 - 0.28 * mojada, 0.78 - 0.26 * mojada, 0.55 - 0.18 * mojada);
      c.lerp(new THREE.Color(0.24, 0.44, 0.17), sua(8.2, 9.2, 18 - z) * 0.0 + (1 - sua(8.6, 9.6, z)));
    } else if (z > 11.7) c.setRGB(0.55, 0.5, 0.38);                          // fondo del mar
    else { const lejos = sua(10, 40, r); c.setRGB(0.26 - 0.14 * lejos + 0.05 * n, 0.46 - 0.2 * lejos + 0.06 * n, 0.17 - 0.07 * lejos); }
    colores[i * 3] = c.r; colores[i * 3 + 1] = c.g; colores[i * 3 + 2] = c.b;
  }
  tg.setAttribute('color', new THREE.BufferAttribute(colores, 3)); tg.computeVertexNormals();
  const suelo = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ vertexColors: true, map: texGrano(), roughness: 1 }));
  suelo.receiveShadow = true; g.add(suelo);

  // el claro: tierra pisada, y un sendero que se va a la selva
  const tierra = texTierra();
  const parche = new THREE.Mesh(new THREE.CircleGeometry(7.2, 48), new THREE.MeshStandardMaterial({ map: tierra, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  parche.rotation.x = -Math.PI / 2; parche.position.y = 0.015; parche.receiveShadow = true; g.add(parche);
  const sendero = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.8), new THREE.MeshStandardMaterial({ map: tierra, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  sendero.rotation.x = -Math.PI / 2; sendero.rotation.z = 0.28; sendero.position.set(10.5, 0.02, -2.6); sendero.receiveShadow = true; g.add(sendero);

  // ===== MAR Y ESPUMA =====
  const mg = new THREE.PlaneGeometry(520, 300, 64, 40); mg.rotateX(-Math.PI / 2);
  const mar = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ color: 0x2c93b8, roughness: 0.22, metalness: 0.15, transparent: true, opacity: 0.93 }));
  mar.position.set(0, NIVEL_MAR, 160); g.add(mar);
  const MP = mg.attributes.position, base = Float32Array.from(MP.array);
  animar.push((t) => {
    for (let i = 0; i < MP.count; i++) { const x = base[i * 3], z = base[i * 3 + 2]; MP.setY(i, Math.sin(x * 0.09 + t * 0.9) * 0.14 + Math.sin(z * 0.12 - t * 0.7) * 0.12); }
    MP.needsUpdate = true; mg.computeVertexNormals();
  });
  const espuma = new THREE.Mesh(new THREE.PlaneGeometry(120, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }));
  espuma.rotation.x = -Math.PI / 2; espuma.position.set(0, NIVEL_MAR + 0.03, 11.2); g.add(espuma);
  animar.push((t) => { espuma.position.z = 11.2 + Math.sin(t * 0.9) * 0.35; espuma.material.opacity = 0.35 + 0.22 * Math.sin(t * 0.9 + 1); });

  // ===== VEGETACIÓN =====
  const matFronda = new THREE.MeshStandardMaterial({ map: texFronda(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85 });
  const matBanano = new THREE.MeshStandardMaterial({ map: texBanano(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 });
  const corteza = texCorteza();
  const matTronco = new THREE.MeshStandardMaterial({ map: corteza, roughness: 1 });
  const geoFronda = geoHoja(3.5, 1.3, 1.2, 8, 0.9), geoHelecho = geoHoja(1.7, 0.75, 0.7, 6, 0.8), geoBanano = geoHoja(2.6, 1.15, 0.8, 8, 0.5);
  const troncoFino = new THREE.CylinderGeometry(0.14, 0.24, 1, 8, 1).translate(0, 0.5, 0);
  const verdes = [0x4f9a3a, 0x3f8a34, 0x63aa40, 0x2f7a30, 0x74b848];
  const fronda = [], helecho = [], troncos = [], bananoHoja = [];
  const dirFronda = (ang, sube) => new THREE.Euler(0, -ang, sube);

  // palmeras
  const palmeras = [];
  const palmera = (x, z, H, inclina, dir, conCocos = false) => {
    const y0 = altura(x, z);
    const dv = new THREE.Vector3(Math.sin(inclina) * Math.cos(dir), Math.cos(inclina), Math.sin(inclina) * Math.sin(dir));
    const q = new THREE.Quaternion().setFromUnitVectors(ARRIBA, dv);
    troncos.push({ p: [x, y0 - 0.1, z], q, s: [1, H, 1] });
    const copa = [x + dv.x * H, y0 - 0.1 + dv.y * H, z + dv.z * H];
    const n = 10, giro = R() * 6.28;
    for (let k = 0; k < n; k++) fronda.push({ p: copa, r: [0, -(giro + (k / n) * 6.283), -(0.15 + R() * 0.45)], s: 0.85 + R() * 0.45, c: verdes[k % 5], f: R() * 6 });
    fronda.push({ p: [copa[0], copa[1] + 0.1, copa[2]], r: [0, -R() * 6, 0.95], s: 0.7, c: 0x7cc050, f: 1 });
    palmeras.push({ x, z, copa, conCocos });
  };
  for (let i = 0, k = 0; k < 66 && i < 3000; i++) {
    const rr = 8.8 + Math.pow(R(), 1.5) * 42, a = R() * 6.283, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (z > 15 || (z > 5 && Math.abs(x) < 12.5) || !libre(x, z, 0.6)) continue;
    palmera(x, z, 4.6 + R() * 4.2, 0.1 + R() * 0.32, R() * 6.283); k++;
  }
  palmera(-5.1, 2.6, 6.3, 0.2, 0.4, true);               // la palmera de los cocos, junto al claro
  palmera(-9.5, 5.5, 7, 0.28, 5.6); palmera(10.5, 5.8, 6.6, 0.3, 3.5); palmera(-8.8, -3.5, 7.4, 0.12, 1.2);   // palmeras de encuadre alrededor del claro

  // helechos
  for (let i = 0, k = 0; k < 230 && i < 4000; i++) {
    const rr = 3.9 + Math.pow(R(), 1.3) * 28, a = R() * 6.283, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (z > 9 || !libre(x, z, 0.3)) continue;
    const y = altura(x, z), n = 6, giro = R() * 6.28, s = 0.8 + R() * 1.1;
    for (let j = 0; j < n; j++) helecho.push({ p: [x, y, z], r: [0, -(giro + (j / n) * 6.283), -(0.55 + R() * 0.5)], s, c: verdes[(j + k) % 5], f: R() * 6 });
    k++;
  }
  // un helecho grande y tupido (donde Onoda se esconde)
  for (let j = 0; j < 9; j++) helecho.push({ p: [-0.9, altura(-0.9, -3.9), -3.9], r: [0, -(j / 9) * 6.283, -(0.35 + (j % 3) * 0.14)], s: 1.7, c: verdes[j % 5], f: j });

  // árboles de hoja ancha: tronco y copa de bolas oscuras (dan espesor a la selva)
  const copas = [], copaGeo = new THREE.IcosahedronGeometry(1, 1);
  const tgros = new THREE.CylinderGeometry(0.28, 0.5, 1, 8).translate(0, 0.5, 0);
  const troncosAnchos = [];
  for (let i = 0, k = 0; k < 90 && i < 4000; i++) {
    const rr = 11 + R() * 52, a = R() * 6.283, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (z > 12 || (z > 3 && Math.abs(x) < 13.5) || !libre(x, z, 1)) continue;
    const y = altura(x, z), H = 6 + R() * 7;
    troncosAnchos.push({ p: [x, y - 0.2, z], s: [1, H, 1] });
    for (let j = 0; j < 4; j++) copas.push({ p: [x + (R() - 0.5) * 3, y + H + (R() - 0.3) * 1.6, z + (R() - 0.5) * 3], s: [2.6 + R() * 1.6, 1.7 + R() * 0.8, 2.6 + R() * 1.6], r: [0, R() * 3, 0], c: [0x2f6f2c, 0x265c26, 0x3c7f34, 0x1f5424][j] });
    k++;
  }
  // arbustos bajos
  const arbustos = [];
  for (let i = 0, k = 0; k < 50 && i < 2000; i++) {
    const rr = 13 + R() * 28, a = R() * 6.283, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
    if (z > 8 || !libre(x, z, 0.4)) continue;
    arbustos.push({ p: [x, altura(x, z) + 0.15, z], s: [0.5 + R() * 0.7, 0.3 + R() * 0.3, 0.5 + R() * 0.7], c: [0x2a6a2c, 0x34772e, 0x3f8a34][k % 3] }); k++;
  }

  // banano: tronco pálido, hojas grandes, racimo colgando
  const bananos = [[4.2, -4.8, 3.0], [5.3, -3.9, 2.6], [3.4, -5.6, 2.2], [5.8, -5.2, 2.8]];
  for (const [x, z, H] of bananos) {
    const y = altura(x, z);
    troncos.push({ p: [x, y, z], q: new THREE.Quaternion(), s: [1.5, H, 1.5], banano: true });
    for (let j = 0; j < 7; j++) bananoHoja.push({ p: [x, y + H, z], r: [0, -(j / 7) * 6.283 - 0.3, -(0.25 + (j % 3) * 0.22)], s: 1.1 + R() * 0.3, f: R() * 6 });
  }

  instanciar(g, troncoFino, matTronco, troncos.filter((t) => !t.banano), { sombra: true });
  instanciar(g, new THREE.CylinderGeometry(0.17, 0.2, 1, 8).translate(0, 0.5, 0), mate(0xa9c26a, { roughness: 0.9 }), troncos.filter((t) => t.banano), { sombra: true });
  instanciar(g, tgros, matTronco, troncosAnchos, { sombra: true });
  instanciar(g, copaGeo, mate(0xffffff, { roughness: 1 }), copas, { sombra: false });
  instanciar(g, new THREE.IcosahedronGeometry(1, 1), mate(0xffffff, { roughness: 1 }), arbustos, { sombra: false });
  animar.push(instanciar(g, geoFronda, matFronda, fronda, { sombra: true, balanceo: 0.045 }));
  animar.push(instanciar(g, geoHelecho, matFronda, helecho, { sombra: false, balanceo: 0.05 }));
  animar.push(instanciar(g, geoBanano, matBanano, bananoHoja, { sombra: true, balanceo: 0.035 }));
  // el color de las instancias solo se fija al crear; se vuelve a fijar porque colocar(t) no lo repite
  // (instanciar lo hace en la primera llamada)

  // racimo de bananas del banano principal (marca "bananos")
  const racimo = new THREE.Group();
  racimo.add(pieza(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 6), mate(0x5a7a32), 0, -0.05, 0));
  for (let a = 0; a < 18; a++) {
    const nivel = Math.floor(a / 6), ang = (a % 6) * 1.047 + nivel * 0.5;
    const b = pieza(new THREE.CapsuleGeometry(0.055, 0.3, 4, 8), mate(a % 5 === 0 ? 0xc9c64a : 0xa8c84a, { roughness: 0.7 }), Math.cos(ang) * 0.16, -0.12 - nivel * 0.16, Math.sin(ang) * 0.16);
    b.rotation.set(Math.sin(ang) * 0.35, 0, -Math.cos(ang) * 0.35 + Math.PI); racimo.add(b);
  }
  const flor = pieza(new THREE.SphereGeometry(0.11, 8, 8), mate(0x6a2a4a), 0, -0.62, 0); flor.scale.set(0.8, 1.5, 0.8); racimo.add(flor);
  racimo.position.set(4.7, 2.5, -4.3); g.add(racimo);

  // los cocos: dos en el suelo junto a la palmera, y los demás colgando
  const coco = (x, y, z, s = 1) => { const m = pieza(new THREE.SphereGeometry(0.16 * s, 12, 10), mate(0x5a3a1c, { roughness: 1 }), x, y, z); m.scale.y = 1.12; return m; };
  for (const [x, y, z] of [[-4.5, 0.16, 3.1], [-4.15, 0.15, 3.4], [-4.8, 0.15, 3.5], [-4.3, 0.12, 2.75]]) g.add(coco(x, y + altura(x, z), z));
  const pc = palmeras.find((p) => p.conCocos);
  if (pc) for (let k = 0; k < 6; k++) g.add(coco(pc.copa[0] + Math.cos(k * 1.05) * 0.28, pc.copa[1] - 0.25, pc.copa[2] + Math.sin(k * 1.05) * 0.28));
  // una mitad de coco abierta, para comer
  const mitad = pieza(new THREE.SphereGeometry(0.16, 12, 8, 0, 6.283, 0, 1.6), mate(0xf3ead8, { roughness: 0.8 }), -4.0, 0.14, 3.0); mitad.rotation.x = Math.PI; mitad.position.y = 0.16; g.add(mitad);

  // ===== LA ROCA DE GUARDIA Y PIEDRAS =====
  const mRoca = mate(0x7b766a, { roughness: 1 });
  const roca = pieza(new THREE.DodecahedronGeometry(1, 1), mRoca, -3.4, 0.5, -1.8); roca.scale.set(1.35, 0.75, 1.1); roca.rotation.y = 0.5; g.add(roca);
  const rocaTop = pieza(new THREE.CylinderGeometry(0.85, 1.05, 0.25, 10), mate(0x8a8578, { roughness: 1 }), -3.4, 0.9, -1.8); g.add(rocaTop);
  for (let i = 0; i < 14; i++) {
    const x = (R() - 0.5) * 20, z = -9 + R() * 18; if (!libre(x, z, 0.4) || Math.hypot(x, z) < 4.4) continue;
    const s = 0.2 + R() * 0.5, p = pieza(new THREE.DodecahedronGeometry(s, 0), mRoca, x, altura(x, z) + s * 0.4, z); p.rotation.set(R() * 3, R() * 3, R() * 3); g.add(p);
  }

  // la orden: un pergamino abierto con sello rojo, sobre la roca de guardia
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshStandardMaterial({ map: textura(lienzo(256, 180, (x, w, h) => {
    x.fillStyle = '#f0e2b4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a7440'; x.lineWidth = 2;
    for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(28, 30 + i * 17); x.lineTo(w - 28 - (i % 3) * 20, 30 + i * 17); x.stroke(); }
    x.fillStyle = '#a8232f'; x.beginPath(); x.arc(w - 52, h - 38, 20, 0, 6.3); x.fill(); x.strokeStyle = '#e05a66'; x.lineWidth = 2; x.beginPath(); x.arc(w - 52, h - 38, 12, 0, 6.3); x.stroke();
  })), roughness: 1 }));
  hoja.rotation.x = -Math.PI / 2; hoja.rotation.z = 0.35; hoja.position.set(-3.4, 1.32, -1.8); hoja.receiveShadow = true; g.add(hoja);

  // ===== LA CUEVA =====
  const cuevaG = new THREE.IcosahedronGeometry(3, 3), CP = cuevaG.attributes.position;
  for (let i = 0; i < CP.count; i++) { const x = CP.getX(i), y = CP.getY(i), z = CP.getZ(i), d = 1 + 0.12 * Math.sin(x * 2.1 + y) * Math.cos(z * 1.7) + 0.06 * Math.sin(y * 4); CP.setXYZ(i, x * d, Math.max(y * d, -0.3), z * d); }
  cuevaG.computeVertexNormals();
  const cueva = pieza(cuevaG, mate(0x6f6a5c, { roughness: 1 }), -8, 0.1, -8); cueva.scale.set(1.5, 1.0, 1.2); g.add(cueva);
  const dir = new THREE.Vector3(0.707, 0, 0.707), abertura = new THREE.Group();
  abertura.add(new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshBasicMaterial({ color: 0x050403 })));
  const aro = pieza(new THREE.TorusGeometry(0.95, 0.2, 8, 20, Math.PI), mate(0x5c574c, { roughness: 1 }), 0, 0, 0.02); aro.scale.set(1, 1.15, 1); abertura.add(aro);
  abertura.scale.set(1, 1.25, 1);
  cueva.updateMatrixWorld(true);
  const golpe = new THREE.Raycaster(new THREE.Vector3(-8 + dir.x * 9, 0.95, -8 + dir.z * 9), dir.clone().negate()).intersectObject(cueva)[0];
  const bocaPos = golpe ? golpe.point : new THREE.Vector3(-8 + dir.x * 4, 0.95, -8 + dir.z * 4);
  abertura.position.copy(bocaPos).addScaledVector(dir, 0.06); abertura.lookAt(abertura.position.clone().add(dir)); g.add(abertura);
  marcas.cueva.copy(bocaPos).add(new THREE.Vector3(0, 0, 0));
  for (let i = 0; i < 9; i++) { // lianas sobre la boca de la cueva
    const l = pieza(new THREE.CylinderGeometry(0.015, 0.02, 1.2 + R() * 0.8, 5), mate(0x3a6a2a), -5.4 + R() * 0.8, 1.7 - R() * 0.5, -4.9 - R() * 0.9); l.rotation.z = (R() - 0.5) * 0.1; g.add(l);
  }

  // ===== EL TRONCO CON LA TABLILLA DE RAYITAS =====
  g.add(pieza(new THREE.CylinderGeometry(0.4, 0.5, 6.2, 10), matTronco, -2.4, 3.1, 4.0));
  const rayasLista = eventos.rayas || [[0, 29]];
  let nRayas = -1;
  const tablilla = pieza(new THREE.BoxGeometry(0.95, 1.4, 0.07), mate(0xffffff, { roughness: 0.9 }), -2.4, 1.45, 4.44);
  g.add(tablilla);
  const poner = (n) => { if (n === nRayas) return; nRayas = n; const t = textura(texTablilla(n)); tablilla.material.map?.dispose(); tablilla.material.map = t; tablilla.material.needsUpdate = true; };
  poner(rayasLista[0][1]);
  animar.push((t) => { let n = rayasLista[0][1]; for (const [d, k] of rayasLista) if (t >= d) n = k; poner(n); });

  // ===== EL CAMPAMENTO: fogata, troncos para sentarse y un refugio de hojas =====
  const fg = new THREE.Group(); fg.position.set(5.5, 0, 2.2); g.add(fg);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283, s = pieza(new THREE.DodecahedronGeometry(0.2, 0), mRoca, Math.cos(a) * 0.55, 0.12, Math.sin(a) * 0.55); s.rotation.set(a, a * 2, 0); fg.add(s); }
  for (let i = 0; i < 4; i++) { const l = pieza(new THREE.CylinderGeometry(0.06, 0.07, 0.8, 6), mate(0x4a3320), 0, 0.14, 0); l.rotation.set(Math.PI / 2 - 0.25, (i / 4) * 3.14, 0); fg.add(l); }
  const llamas = [];
  [[0.2, 0.7, 0xff8a1f], [0.15, 0.55, 0xffc233], [0.11, 0.42, 0xfff0a0]].forEach(([r, h, col], i) => {
    const f = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.92 })); f.position.y = 0.3 + h / 2; fg.add(f); llamas.push(f);
  });
  const resplandor = new THREE.Mesh(new THREE.SphereGeometry(0.7, 12, 10), brillo(0xff9b4a, 0.2)); resplandor.position.y = 0.5; fg.add(resplandor);
  const luzFuego = new THREE.PointLight(0xff9b4a, 2.2, 9, 1.6); luzFuego.position.set(0, 0.9, 0); fg.add(luzFuego);
  animar.push((t) => {
    llamas.forEach((f, i) => { const k = 1 + Math.sin(t * (9 + i * 3) + i) * 0.14 + Math.sin(t * 23 + i * 2) * 0.07; f.scale.set(1 + (k - 1) * 0.6, k, 1 + (k - 1) * 0.6); });
    luzFuego.intensity = 2.0 + Math.sin(t * 13) * 0.35 + Math.sin(t * 31) * 0.2; resplandor.scale.setScalar(1 + Math.sin(t * 11) * 0.08);
  });
  for (const [x, z, giro] of [[4.5, 3.5, 0.3], [7.0, 3.0, -0.4], [7.1, 0.7, 0.9]]) { const b = pieza(new THREE.CylinderGeometry(0.22, 0.24, 1.1, 10), mate(0x7a5a38, { roughness: 1 }), x, 0.24, z); b.rotation.z = Math.PI / 2; b.rotation.y = giro; g.add(b); }
  // refugio: dos palos y un techo inclinado de hojas
  g.add(pieza(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 6), mate(0x5a3a22), 8.4, 1.1, -0.2), pieza(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 6), mate(0x5a3a22), 8.4, 1.1, 2.2));
  const techo = [];
  for (let i = 0; i < 6; i++) techo.push({ p: [8.0, 2.1, -0.4 + i * 0.5], r: [0, -1.57 + (R() - 0.5) * 0.2, -0.75], s: 0.9, c: verdes[i % 5], f: i });
  instanciar(g, geoFronda, matFronda, techo, { sombra: true });

  // ===== PLAYA: la lancha (con megáfono y bandera) =====
  const lancha = new THREE.Group(); lancha.position.set(6.6, 0.3, 12.6); lancha.rotation.y = -0.35; g.add(lancha);
  const casco = pieza(new THREE.SphereGeometry(1, 18, 10, 0, 6.283, 0, Math.PI / 2), mate(0x9a6234, { roughness: 0.9, side: THREE.DoubleSide }), 0, 0.3, 0); casco.rotation.x = Math.PI; casco.scale.set(2.5, 0.8, 0.95); lancha.add(casco);
  const proa = pieza(new THREE.ConeGeometry(0.95, 1.5, 12), mate(0x9a6234, { roughness: 0.9 }), 2.9, 0.1, 0); proa.rotation.z = -Math.PI / 2; proa.scale.set(1, 1, 0.8); lancha.add(proa);
  lancha.add(pieza(new THREE.BoxGeometry(0.4, 0.08, 1.7), mate(0x6a4220), -0.6, 0.62, 0), pieza(new THREE.BoxGeometry(0.4, 0.08, 1.6), mate(0x6a4220), 0.9, 0.62, 0));
  lancha.add(pieza(new THREE.BoxGeometry(5.0, 0.06, 0.1), mate(0xf3ead8), 0, 0.64, 0.92));
  const mastil = pieza(new THREE.CylinderGeometry(0.04, 0.05, 2.0, 6), mate(0x4a3320), -1.2, 1.5, 0); lancha.add(mastil);
  const bandera = new THREE.Group(); bandera.position.set(-1.2, 2.2, 0);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.62), new THREE.MeshStandardMaterial({ color: 0xf6f3ea, side: THREE.DoubleSide })); tela.position.x = 0.5; bandera.add(tela);
  const sol = new THREE.Mesh(new THREE.CircleGeometry(0.18, 20), new THREE.MeshBasicMaterial({ color: 0xc8202d, side: THREE.DoubleSide })); sol.position.set(0.5, 0, 0.003); bandera.add(sol);
  lancha.add(bandera);
  animar.push((t) => { bandera.rotation.y = Math.sin(t * 2.2) * 0.18; });
  const mega = new THREE.Group(); mega.position.set(1.3, 1.45, 0);
  mega.add(pieza(new THREE.ConeGeometry(0.34, 0.75, 14, 1, true), mate(0xd9d3c3, { roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide }), 0.3, 0, 0));
  mega.children[0].rotation.z = -Math.PI / 2; mega.children[0].position.x = 0.4;
  mega.add(pieza(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 10), mate(0x2a2a2e), -0.15, 0, 0)); mega.children[1].rotation.z = Math.PI / 2;
  mega.add(pieza(new THREE.CylinderGeometry(0.04, 0.05, 0.7, 6), mate(0x2a2a2e), -0.15, -0.5, 0));
  mega.rotation.z = 0.12; lancha.add(mega);
  animar.push((t) => { lancha.position.y = 0.3 + Math.sin(t * 1.3) * 0.05; lancha.rotation.z = Math.sin(t * 1.1) * 0.025; });

  // ===== EL CIELO: humo de batalla, avión y panfletos =====
  const humo = [];
  const humoFin = eventos.humo ?? 0;
  if (humoFin > 0) {
    for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: i % 3 ? 0x3a3835 : 0x5a5650, transparent: true, opacity: 0.6, fog: false, depthWrite: false })); m.userData = { x: -22 + (i % 4) * 4 - 6, y: 1 + Math.floor(i / 4) * 3.6, z: 38 + (i % 3) * 4, s: 2.4 + R() * 2.2, f: R() * 6 }; g.add(m); humo.push(m); }
    const barco = (x, z) => { const b = new THREE.Group(); b.add(pieza(new THREE.BoxGeometry(7, 1.2, 1.8), mate(0x6a707a), 0, 0.2, 0), pieza(new THREE.BoxGeometry(2.2, 1.1, 1.3), mate(0x8a909a), 0.6, 1.3, 0), pieza(new THREE.CylinderGeometry(0.18, 0.18, 1.8, 6), mate(0x3a3a3e), 0.2, 2.3, 0)); b.position.set(x, 0, z); b.rotation.y = 0.35; g.add(b); return b; };
    humo.push(barco(-20, 44), barco(-10, 52));
    animar.push((t) => {
      const v = t < humoFin ? 1 : 0, fade = 1 - sua(humoFin - 2.2, humoFin, t);
      humo.forEach((m, i) => { m.visible = v === 1 && (m.isGroup || fade > 0.01); if (m.userData?.s) { const u = m.userData, k = u.s * (1 + t * 0.03) * (0.6 + 0.4 * fade); m.position.set(u.x, u.y + t * 0.18 + Math.sin(t + u.f) * 0.3, u.z); m.scale.setScalar(k); m.material.opacity = 0.62 * fade; } });
    });
  }
  const avion = new THREE.Group();
  avion.add(pieza(new THREE.CylinderGeometry(0.34, 0.2, 3.4, 10), mate(0xcfcdbf, { roughness: 0.5, metalness: 0.2 }), 0, 0, 0)); avion.children[0].rotation.z = Math.PI / 2;
  avion.add(pieza(new THREE.BoxGeometry(0.8, 0.07, 6.2), mate(0xc9c7b8), 0.2, 0, 0), pieza(new THREE.BoxGeometry(0.5, 0.06, 2.2), mate(0xc9c7b8), -1.5, 0.1, 0), pieza(new THREE.BoxGeometry(0.5, 0.8, 0.06), mate(0xc9c7b8), -1.5, 0.45, 0));
  avion.add(pieza(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 14), mate(0x2c5aa0), 0.2, 0.05, 1.9)); avion.add(pieza(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 14), mate(0x2c5aa0), 0.2, 0.05, -1.9));
  const helice = pieza(new THREE.BoxGeometry(0.04, 1.6, 0.12), mate(0x222222), 1.75, 0, 0); avion.add(helice);
  avion.visible = false; g.add(avion);
  const [av0, av1] = eventos.avion || [-1, -1], pf0 = eventos.panfletos ? 1 : -1;
  const posAvion = (t) => { const u = (t - av0) / (av1 - av0); return [-28 + 56 * u, 22 + Math.sin(u * 3) * 0.5, -8 + u * 3]; };
  const papeles = [];
  if (pf0 >= 0) for (let i = 0; i < 90; i++) {
    const u = 0.03 + (i / 90) * 0.22, ts = av0 + u * (av1 - av0);   // salen al poco de aparecer el avión
    const o = posAvion(av0 + u * (av1 - av0));
    papeles.push({ ts, x0: o[0] + (R() - 0.5) * 4, z0: o[2] + (R() - 0.5) * 4, x: (R() - 0.5) * 13, z: (R() - 0.5) * 9 - 1, f: R() * 6, rot: R() * 6.28 });   // el viento los lleva al claro
  }
  const papelGeo = new THREE.PlaneGeometry(0.32, 0.44), papelMat = new THREE.MeshBasicMaterial({ color: 0xf6f1de, side: THREE.DoubleSide });
  const papelIM = new THREE.InstancedMesh(papelGeo, papelMat, Math.max(1, papeles.length)); papelIM.count = papeles.length; papelIM.frustumCulled = false; papelIM.castShadow = false; g.add(papelIM);
  const dd = new THREE.Object3D();
  animar.push((t) => {
    const [b0, b1] = eventos.avion2 || [-1, -1];
    if (b0 >= 0 && t >= b0 && t <= b1) {   // el segundo vuelo: llega desde el mar hacia la isla, bajando
      const u = (t - b0) / (b1 - b0), x = 26 - 22 * u, y = 15 - 7 * u, z = 70 - 52 * u;
      avion.visible = true; avion.position.set(x, y, z); avion.rotation.set(0.04 * Math.sin(t * 2), Math.PI / 2 + 0.4, 0.12); marcas.avion2.set(x, y, z); helice.rotation.x = t * 60;
    } else if (av0 >= 0) {
      avion.visible = t >= av0 && t <= av1;
      if (avion.visible) { const [x, y, z] = posAvion(t); avion.position.set(x, y, z); avion.rotation.set(0.05 * Math.sin(t), 0, 0); marcas.avion.set(x, y, z); helice.rotation.x = t * 60; }
    }
    papeles.forEach((p, i) => {
      const k = t - p.ts;
      if (k < 0) { dd.position.set(0, -50, 0); dd.scale.setScalar(0.0001); }
      else {
        const caida = Math.max(0, 25 - k * 3.8), y = caida < 0.04 ? 0.025 : caida;
        const suelo = y <= 0.03;
        const w = Math.min(1, k / 6.5), px = p.x0 + (p.x - p.x0) * w, pz = p.z0 + (p.z - p.z0) * w;
        dd.position.set(px + (suelo ? 0 : Math.sin(k * 1.7 + p.f) * 0.9), y, pz + (suelo ? 0 : Math.cos(k * 1.3 + p.f) * 0.5));
        if (suelo) dd.rotation.set(-Math.PI / 2, 0, p.rot); else dd.rotation.set(Math.sin(k * 3 + p.f) * 1.2, k * 1.5 + p.rot, Math.cos(k * 2.4 + p.f) * 1.2);
        dd.scale.setScalar(1);
      }
      dd.updateMatrix(); papelIM.setMatrixAt(i, dd.matrix);
    });
    papelIM.instanceMatrix.needsUpdate = true;
  });

  // ===== LLUVIA =====
  const [ll0, ll1] = eventos.lluvia || [-1, -1];
  if (ll0 >= 0) {
    const gotas = 700, geoGota = new THREE.BoxGeometry(0.006, 0.4, 0.006), matGota = new THREE.MeshBasicMaterial({ color: 0xcfe6f2, transparent: true, opacity: 0.5, depthWrite: false });
    const lluvia = new THREE.InstancedMesh(geoGota, matGota, gotas); lluvia.frustumCulled = false; g.add(lluvia);
    const sem = []; for (let i = 0; i < gotas; i++) sem.push([R() * 26 - 13, R() * 13, R() * 26 - 13, 8 + R() * 4]);
    const d2 = new THREE.Object3D();
    animar.push((t) => {
      const activa = t >= ll0 && t <= ll1, a = Math.min(sua(ll0, ll0 + 0.6, t), 1 - sua(ll1 - 0.6, ll1, t));
      lluvia.visible = activa; matGota.opacity = 0.5 * a;
      if (!activa) return;
      sem.forEach(([x, y0, z, v], i) => { const y = 13 - ((y0 + t * v) % 13); d2.position.set(x - 2, y, z - 1); d2.rotation.z = 0.12; d2.updateMatrix(); lluvia.setMatrixAt(i, d2.matrix); });
      lluvia.instanceMatrix.needsUpdate = true;
    });
  }

  return { grupo: g, marcas, actualizar(t) { animar.forEach((f) => f(t)); } };
}
