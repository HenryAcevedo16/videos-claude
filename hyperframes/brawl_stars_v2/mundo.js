// Brawl Stars v2 · estilo Ricks Clips (regla 18): mundo 3D (three.js) + personajes 2D proyectados encima.
// Todo sale de reloj.t (línea de tiempo de GSAP). Seis lugares separados; la cámara vuela por cada uno
// y pasa de uno a otro con un barrido o un destello (sin cortes secos).
const DURA = 60.15;
const $ = (s) => document.querySelector(s);
let semilla = 29;
const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const lim = (v) => Math.min(1, Math.max(0, v));
const suave = (u) => { u = lim(u); return u * u * (3 - 2 * u); };
const ventana = (t, a, b) => t >= a && t < b;

// ───────── Render 3D ─────────
const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ canvas: $('#lienzo'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const escena = new THREE.Scene();
escena.fog = new THREE.Fog('#ffc08a', 22, 70);
const camara = new THREE.PerspectiveCamera(60, W / H, 0.05, 160);

const LUG = { parque: new THREE.Vector3(0, 0, 0), sala: new THREE.Vector3(100, 0, 0), bosque: new THREE.Vector3(200, 0, 0), circo: new THREE.Vector3(300, 0, 0), feria: new THREE.Vector3(400, 0, 0), arena: new THREE.Vector3(500, 0, 0) };
const grupo = {};
for (const k in LUG) { grupo[k] = new THREE.Group(); grupo[k].position.copy(LUG[k]); escena.add(grupo[k]); }

// ───────── utilidades ─────────
function lienzo(w, h, dibujo) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  dibujo(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function pintada(base, manchas, n = 260, rep = 2, vetas = false) {
  const t = lienzo(512, 512, (x) => {
    x.fillStyle = base; x.fillRect(0, 0, 512, 512);
    for (let i = 0; i < n; i++) {
      x.globalAlpha = .05 + azar() * .12;
      x.fillStyle = manchas[Math.floor(azar() * manchas.length)];
      x.beginPath(); x.ellipse(azar() * 512, azar() * 512, 8 + azar() * 60, 3 + azar() * 16, azar() * 3, 0, 7); x.fill();
    }
    if (vetas) { x.globalAlpha = .18; x.strokeStyle = manchas[0]; x.lineWidth = 3; for (let i = 0; i < 18; i++) { x.beginPath(); const y = i * 29 + azar() * 10; x.moveTo(0, y); x.bezierCurveTo(170, y + 12 * (azar() - .5), 340, y - 12 * (azar() - .5), 512, y); x.stroke(); } }
    x.globalAlpha = 1;
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
  return t;
}
function rayas(a, b, n = 8, vertical = true) {
  const t = lienzo(256, 256, (x) => { const s = 256 / n; for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? a : b; vertical ? x.fillRect(i * s, 0, s, 256) : x.fillRect(0, i * s, 256, s); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function cielo(paradas, estrellas = 0) {
  return lienzo(64, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); paradas.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; for (let i = 0; i < estrellas; i++) { x.globalAlpha = .4 + azar() * .6; x.fillRect(azar() * w, azar() * h * .5, 1, 1); }
  });
}
function esferaCielo(padre, tex) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(55, 32, 16), new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })); padre.add(o); return o;
}
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, metalness: 0, ...extra });
const brilla = (color, i = .8) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: i });
function caja(sx, sy, sz, m, x, y, z, padre) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o;
}
function bola(r, m, x, y, z, padre, s = [1, 1, 1]) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); o.position.set(x, y, z); o.scale.set(...s); o.castShadow = o.receiveShadow = true; padre.add(o); return o;
}
function cil(r1, r2, h, m, x, y, z, padre, lados = 24, abierto = false) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, lados, 1, abierto), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o;
}
function plano(w, h, m, padre, x, y, z, rx = 0, ry = 0) {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; padre.add(o); return o;
}
function estrellaForma(r = 1) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .45 : r; i ? s.lineTo(Math.cos(a) * d, Math.sin(a) * d) : s.moveTo(Math.cos(a) * d, Math.sin(a) * d); }
  return new THREE.ExtrudeGeometry(s, { depth: r * .25, bevelEnabled: false });
}
function estrella3d(r, m, x, y, z, padre) { const o = new THREE.Mesh(estrellaForma(r), m); o.position.set(x, y, z); o.castShadow = true; padre.add(o); return o; }
function farol(x, z, padre, color = '#ffd27a') {
  cil(.06, .08, 3, mat('#2a2a3a'), x, 1.5, z, padre, 8);
  bola(.2, brilla(color, 1.6), x, 3.05, z, padre).castShadow = false;
}
// guirnalda de bombillas entre dos puntos
function guirnalda(a, b, padre, n = 12, colores = ['#ffd23f', '#ff5fa8', '#5fd6ff', '#8aff6a']) {
  for (let i = 0; i <= n; i++) {
    const u = i / n, p = a.clone().lerp(b, u); p.y -= Math.sin(u * Math.PI) * .6;
    const s = bola(.07, brilla(colores[i % colores.length], 1.8), p.x, p.y, p.z, padre); s.castShadow = false;
  }
}
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// textura del parque (lo que se ve en las pantallas)
const parqueTex = lienzo(512, 372, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 372); g.addColorStop(0, '#3a5ad0'); g.addColorStop(.55, '#ff9a6a'); g.addColorStop(.56, '#4fbf5a'); g.addColorStop(1, '#2f8a3a');
  x.fillStyle = g; x.fillRect(0, 0, 512, 372);
  x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.arc(380, 150, 80, 0, 7); x.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; x.beginPath(); x.moveTo(380, 150); x.lineTo(380 + Math.cos(a) * 80, 150 + Math.sin(a) * 80); x.stroke(); }
  x.fillStyle = '#c9364c'; x.beginPath(); x.moveTo(60, 210); x.lineTo(110, 130); x.lineTo(160, 210); x.fill();
  x.fillStyle = '#ffd23f'; x.font = '900 46px Arial'; x.textAlign = 'center'; x.strokeStyle = '#1a0a2a'; x.lineWidth = 10;
  x.strokeText('★ STARR PARK ★', 256, 70); x.fillText('★ STARR PARK ★', 256, 70);
});
const ocultoTex = lienzo(512, 372, (x) => {
  x.fillStyle = '#0c0c14'; x.fillRect(0, 0, 512, 372);
  x.fillStyle = '#8a8aa0'; x.fillRect(216, 150, 80, 64); x.strokeStyle = '#8a8aa0'; x.lineWidth = 12; x.beginPath(); x.arc(256, 150, 28, Math.PI, 0); x.stroke();
  x.fillStyle = '#c8c8d8'; x.font = '900 34px Arial'; x.textAlign = 'center'; x.fillText('VIDEO OCULTO', 256, 270);
});

// ═════════════ 1. STARR PARK (atardecer) ═════════════
const PQ = grupo.parque;
esferaCielo(PQ, cielo([[0, '#2a3a9a'], [.35, '#6a6ae0'], [.52, '#ff8a6a'], [.6, '#ffc07a'], [1, '#ffc07a']]));
plano(140, 140, mat('#ffffff', { map: pintada('#5fbf4a', ['#4aa03a', '#7ad65a'], 400, 16) }), PQ, 0, 0, 0, -Math.PI / 2);
// plaza de baldosas
const baldosa = mat('#ffffff', { map: (() => { const t = lienzo(128, 128, (x) => { x.fillStyle = '#e8c9a0'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#c09a70'; x.lineWidth = 4; x.strokeRect(0, 0, 64, 64); x.strokeRect(64, 64, 64, 64); x.strokeRect(64, 0, 64, 64); x.strokeRect(0, 64, 64, 64); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 10); return t; })() });
plano(26, 26, baldosa, PQ, 0, .01, 0, -Math.PI / 2);
// vía circular de la atracción (centro 0,-3, radio 5) y túnel que tapa la parte de atrás
const CENTRO = v3(0, 0, -3), RADIO = 5;
const via = new THREE.Mesh(new THREE.TorusGeometry(RADIO, .07, 8, 96), mat('#9aa3b8', { metalness: .6, roughness: .3 })); via.rotation.x = -Math.PI / 2; via.position.set(0, .18, -3); PQ.add(via);
const via2 = new THREE.Mesh(new THREE.TorusGeometry(RADIO - .5, .07, 8, 96), via.material); via2.rotation.x = -Math.PI / 2; via2.position.set(0, .18, -3); PQ.add(via2);
for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; const s = caja(.7, .06, .14, mat('#7a4a24'), Math.sin(a) * (RADIO - .25), .1, -3 + Math.cos(a) * (RADIO - .25), PQ); s.rotation.y = a; }
const tunelMat = mat('#5a2a8a', { side: THREE.DoubleSide });
const tunel = new THREE.Mesh(new THREE.TorusGeometry(RADIO - .25, 1.25, 20, 60, Math.PI * .62), tunelMat);
tunel.rotation.set(-Math.PI / 2, 0, Math.PI * .19); tunel.position.set(0, .2, -3); tunel.castShadow = true; PQ.add(tunel);
// bocas del túnel con estrellas
const estrellaMat = brilla('#ffd23f', .6);
[Math.PI * .19, Math.PI * .81].forEach((th) => { const x = Math.cos(th) * (RADIO - .25), z = -3 - Math.sin(th) * (RADIO - .25); const e = estrella3d(.55, estrellaMat, x, 1.7, z, PQ); e.lookAt(LUG.parque.x + x * 2, 1.7, z + 4); });
// cartel de la atracción encima del túnel
estrella3d(1.4, estrellaMat, 0, 3.4, -8.2, PQ);
// andén
caja(4.4, .3, 1.8, mat('#c9364c'), 0, .15, 3.1, PQ);
caja(4.4, .06, .2, mat('#ffd23f'), 0, .33, 2.25, PQ);
for (const x of [-2, 2]) { cil(.08, .08, 3.4, mat('#ffd23f'), x, 2.0, 3.8, PQ, 8); }
caja(4.6, .2, 1.6, mat('#3a6fd6'), 0, 3.75, 3.2, PQ);
// el carrito
const carrito = new THREE.Group(); PQ.add(carrito);
caja(1.6, .5, .9, mat('#ff4d6a', { roughness: .4 }), 0, .45, 0, carrito);
caja(1.6, .5, .12, mat('#ffd23f'), 0, .75, -.42, carrito);
caja(.12, .3, .9, mat('#ffd23f'), .8, .78, 0, carrito);
estrella3d(.22, estrellaMat, .86, .5, 0, carrito).rotation.y = Math.PI / 2;
for (const x of [-.55, .55]) for (const z of [-.42, .42]) { const r = cil(.14, .14, .08, mat('#2a2a3a'), x, .2, z, carrito, 16); r.rotation.x = Math.PI / 2; }
// medidor «al límite de la seguridad»
const medidor = new THREE.Group(); medidor.position.set(3.6, 0, 2.2); PQ.add(medidor);
cil(.08, .08, 2.2, mat('#2a2a3a'), 0, 1.1, 0, medidor, 8);
const caraMed = lienzo(256, 256, (x) => {
  x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = '#1a0a2a'; x.stroke();
  [['#5fd64a', Math.PI * .75, Math.PI * 1.25], ['#ffd23f', Math.PI * 1.25, Math.PI * 1.75], ['#ff2a3a', Math.PI * 1.75, Math.PI * 2.25]].forEach(([c, a, b]) => { x.strokeStyle = c; x.lineWidth = 26; x.beginPath(); x.arc(128, 128, 92, a, b); x.stroke(); });
});
const disco = new THREE.Mesh(new THREE.CircleGeometry(.6, 40), new THREE.MeshBasicMaterial({ map: caraMed })); disco.position.set(0, 2.6, .05); medidor.add(disco);
const aguja = caja(.05, .5, .03, mat('#1a0a2a'), 0, 0, 0, medidor); const agujaEje = new THREE.Group(); agujaEje.position.set(0, 2.6, .1); medidor.add(agujaEje); agujaEje.add(aguja); aguja.position.set(0, .22, 0);
// noria al fondo
const noria = new THREE.Group(); noria.position.set(-8, 7, -14); PQ.add(noria);
const aro = new THREE.Mesh(new THREE.TorusGeometry(5.5, .14, 8, 64), mat('#ffffff', { metalness: .3 })); noria.add(aro);
const cabinas = [];
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const r = caja(.08, 5.5, .08, mat('#ffffff'), Math.cos(a) * 2.75, Math.sin(a) * 2.75, 0, noria); r.rotation.z = a - Math.PI / 2; const c = caja(.7, .6, .6, mat(['#ff4d6a', '#ffd23f', '#38c6d9', '#8ad65a'][i % 4]), Math.cos(a) * 5.5, Math.sin(a) * 5.5 - .3, 0, noria); cabinas.push([c, a]); }
for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; bola(.08, brilla(['#ffd23f', '#ff5fa8'][i % 2], 2), Math.cos(a) * 5.5, Math.sin(a) * 5.5, .15, noria).castShadow = false; }
cil(.2, .3, 7.5, mat('#ffffff'), -9.6, 3.6, -14, PQ, 8).rotation.z = .25; cil(.2, .3, 7.5, mat('#ffffff'), -6.4, 3.6, -14, PQ, 8).rotation.z = -.25;
// carpas
[[7, -9, '#ff4d6a'], [10, -3, '#38c6d9'], [-11, -2, '#ffd23f'], [9, 5, '#8a3fbf'], [-9, 6, '#ff8a3d']].forEach(([x, z, c]) => {
  cil(1.8, 1.8, 1.8, mat('#ffffff', { map: rayas(c, '#fff8ea', 12) }), x, .9, z, PQ, 24);
  const tj = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.6, 24), mat('#ffffff', { map: rayas(c, '#fff8ea', 12) })); tj.position.set(x, 2.6, z); tj.castShadow = true; PQ.add(tj);
  cil(.04, .04, .8, mat('#2a2a3a'), x, 3.7, z, PQ, 6); const b = plano(.5, .3, brilla(c, .4), PQ, x + .26, 3.95, z);
});
// faroles y guirnaldas
[[-4.5, 4.5], [4.5, 4.5], [-6.5, -1], [6.5, -1], [-6, 9], [7.5, 8]].forEach(([x, z]) => farol(x, z, PQ));
guirnalda(v3(-4.5, 3, 4.5), v3(4.5, 3, 4.5), PQ, 18);
guirnalda(v3(-6.5, 3, -1), v3(-4.5, 3, 4.5), PQ, 10); guirnalda(v3(6.5, 3, -1), v3(4.5, 3, 4.5), PQ, 10);
// árboles redondos
for (let i = 0; i < 18; i++) { const a = azar() * Math.PI * 2, r = 13 + azar() * 10; const x = Math.cos(a) * r, z = Math.sin(a) * r - 4; cil(.18, .24, 1.6, mat('#7a4a24'), x, .8, z, PQ, 8); bola(1.1 + azar() * .5, mat('#3fae4a'), x, 2.2, z, PQ); }
// arco de entrada con la estrella
caja(.5, 4.5, .5, mat('#3a6fd6'), -3.5, 2.25, 11, PQ); caja(.5, 4.5, .5, mat('#3a6fd6'), 3.5, 2.25, 11, PQ); caja(7.6, .7, .6, mat('#3a6fd6'), 0, 4.6, 11, PQ);
estrella3d(.9, estrellaMat, 0, 5.4, 10.9, PQ);
// signos de pregunta flotantes (teoría de fans)
const preguntaTex = lienzo(128, 128, (x) => { x.font = '900 120px Arial'; x.textAlign = 'center'; x.lineWidth = 14; x.strokeStyle = '#1a0a2a'; x.strokeText('?', 64, 110); x.fillStyle = '#ffd23f'; x.fillText('?', 64, 110); });
const preguntas = [];
for (let i = 0; i < 9; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: preguntaTex })); s.userData.b = v3(-2.4 + (i % 5) * 1.2, 2.2 + (i % 3) * .55, 2.6 - Math.floor(i / 5) * .8); s.scale.setScalar(0); PQ.add(s); preguntas.push(s); }

// ═════════════ 2. LA SALA DE INVERSORES ═════════════
const SA = grupo.sala;
plano(30, 30, mat('#ffffff', { map: pintada('#3a2a4a', ['#2a1a3a', '#4a3a5a'], 300, 6) }), SA, 0, 0, 0, -Math.PI / 2);
plano(30, 8, mat('#ffffff', { map: pintada('#2a2a4a', ['#1a1a3a', '#3a3a6a'], 200, 4) }), SA, 0, 4, -6);
plano(30, 8, mat('#1a1a2a'), SA, -7, 4, 0, 0, Math.PI / 2); plano(30, 8, mat('#1a1a2a'), SA, 7, 4, 0, 0, -Math.PI / 2);
plano(30, 30, mat('#141420'), SA, 0, 6, 0, Math.PI / 2);
const pantallaSalaMat = new THREE.MeshBasicMaterial({ map: parqueTex });
caja(6.6, 3.9, .1, mat('#0a0a10'), 0, 3.2, -5.9, SA);
plano(6.3, 3.6, pantallaSalaMat, SA, 0, 3.2, -5.83);
const luzPantalla = new THREE.PointLight('#ffb07a', 14, 14, 1.4); luzPantalla.position.set(0, 3, -3.5); SA.add(luzPantalla);
caja(7, .12, 2.2, mat('#ffffff', { map: pintada('#6b4126', ['#4a2a14', '#8a5a34'], 200, 1, true) }), 0, 1.0, 0, SA);
for (const x of [-3, 3]) for (const z of [-.8, .8]) caja(.12, 1, .12, mat('#2a1a10'), x, .5, z, SA);
const placas = [];
for (const [x, z] of [[-2.4, 1.6], [2.4, 1.6], [-2.4, -1.6], [0, -1.6], [2.4, -1.6]]) {
  caja(.8, .08, .8, mat('#2a2a3a'), x, .6, z, SA); caja(.8, 1, .1, mat('#2a2a3a'), x, 1.1, z + Math.sign(z) * .38, SA);
}
// copias de los fans: pantallitas que aparecen alrededor
const copias = [];
for (let i = 0; i < 16; i++) {
  const g = new THREE.Group(); const a = i / 16 * Math.PI * 2;
  g.userData.b = v3(Math.cos(a) * (3 + (i % 3)), 2.2 + (i % 4) * .7, -1.5 + Math.sin(a) * 2.5);
  g.userData.ini = 52.5 + i * .09;
  caja(.9, 1.6, .08, mat('#1a1a2a'), 0, 0, 0, g); plano(.8, 1.4, new THREE.MeshBasicMaterial({ map: parqueTex }), g, 0, 0, .05);
  SA.add(g); copias.push(g);
}

// ═════════════ 3. EL BOSQUE DEL GUARDABOSQUES (de noche) ═════════════
const BO = grupo.bosque;
esferaCielo(BO, cielo([[0, '#05082a'], [.5, '#1a2a6a'], [.62, '#3a3a8a'], [1, '#3a3a8a']], 240));
plano(120, 120, mat('#ffffff', { map: pintada('#2a5a3a', ['#1a4a2a', '#3a6a3a'], 400, 14) }), BO, 0, 0, 0, -Math.PI / 2);
function pino(x, z, h) { cil(.15, .22, h * .3, mat('#5a3418'), x, h * .15, z, BO, 8); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(h * (.32 - k * .07), h * .4, 10), mat('#1f6a3a')); c.position.set(x, h * (.35 + k * .2), z); c.castShadow = true; BO.add(c); } }
for (let i = 0; i < 46; i++) { const a = azar() * Math.PI * 2, r = 5 + azar() * 18; if (Math.sin(a) * r - 2 > -3 && Math.abs(Math.cos(a) * r) < 7) continue; pino(Math.cos(a) * r, Math.sin(a) * r - 2, 3 + azar() * 3); }
// fogata
for (let i = 0; i < 6; i++) { const l = cil(.08, .08, .9, mat('#5a3418'), 0, .1, 0, BO, 6); l.rotation.set(Math.PI / 2, i / 6 * Math.PI, 0); l.position.y = .12; }
const llamas = [0, 1, 2].map((i) => { const c = new THREE.Mesh(new THREE.ConeGeometry(.28 - i * .07, .8 - i * .15, 10), brilla(['#ff8a3d', '#ffd23f', '#fff0a0'][i], 2.4)); c.position.y = .45; c.castShadow = false; BO.add(c); return c; });
const fuego = new THREE.PointLight('#ff9a3a', 18, 12, 1.5); fuego.position.set(0, 1, 0); fuego.castShadow = true; BO.add(fuego);
// troncos para sentarse y tienda de campaña
caja(1.6, .3, .35, mat('#7a4a24'), -1.6, .15, .6, BO).rotation.y = .5; caja(1.6, .3, .35, mat('#7a4a24'), 1.6, .15, .6, BO).rotation.y = -.5;
const tienda = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.8, 4), mat('#c9364c')); tienda.position.set(-2.6, .9, -2.2); tienda.rotation.y = Math.PI / 4; tienda.castShadow = true; BO.add(tienda);
// luna y signo de interrogación de humo
const lunaB = new THREE.Mesh(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: '#fff4d0', fog: false })); lunaB.position.set(8, 16, -30); BO.add(lunaB);
const preguntaGrande = new THREE.Sprite(new THREE.SpriteMaterial({ map: preguntaTex, transparent: true, opacity: 0 })); preguntaGrande.position.set(0, 3.6, -.5); preguntaGrande.scale.setScalar(2.2); BO.add(preguntaGrande);
const luciernagas = (() => { const geo = new THREE.BufferGeometry(); const pp = []; for (let i = 0; i < 80; i++) pp.push((azar() - .5) * 12, .4 + azar() * 3, (azar() - .5) * 10); geo.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); const p = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#d8ff6a', size: .06, transparent: true, opacity: .9 })); BO.add(p); return p; })();

// ═════════════ 4. EL CIRCO ═════════════
const CI = grupo.circo;
plano(60, 60, mat('#2a0a14'), CI, 0, 0, 0, -Math.PI / 2);
const lona = new THREE.Mesh(new THREE.CylinderGeometry(10, 10, 7, 48, 1, true), mat('#ffffff', { map: (() => { const t = rayas('#c9364c', '#fff2e0', 24); t.repeat.set(1, 1); return t; })(), side: THREE.BackSide })); lona.position.y = 3.5; CI.add(lona);
const techo = new THREE.Mesh(new THREE.ConeGeometry(10, 5, 48, 1, true), mat('#ffffff', { map: rayas('#c9364c', '#fff2e0', 24), side: THREE.BackSide })); techo.position.y = 9.5; CI.add(techo);
const pista = new THREE.Mesh(new THREE.CircleGeometry(4, 48), mat('#ffffff', { map: pintada('#e8b070', ['#c98a52', '#f0c890'], 200, 2) })); pista.rotation.x = -Math.PI / 2; pista.position.y = .02; pista.receiveShadow = true; CI.add(pista);
const borde = new THREE.Mesh(new THREE.TorusGeometry(4, .25, 10, 64), mat('#ffd23f')); borde.rotation.x = -Math.PI / 2; borde.position.y = .2; CI.add(borde);
// gradas
for (let k = 0; k < 4; k++) { const g = new THREE.Mesh(new THREE.CylinderGeometry(9.6 - k * .8 + .4, 9.6 - k * .8 + .4, .5, 48, 1, false, Math.PI * .7, Math.PI * 1.6), mat(['#3a2a5a', '#4a3a6a'][k % 2])); g.position.y = .25 + k * .5 + (3 - k) * 0; g.scale.y = 1; CI.add(g); g.position.y = (3 - k) * .5 + .25; }
// pedestal y trapecio
cil(.9, 1.1, 1.0, mat('#3a6fd6'), 0, .5, -.5, CI, 24); estrella3d(.3, estrellaMat, 0, .55, .58, CI);
for (const x of [-2.4, 2.4]) cil(.06, .06, 6, mat('#cfcfd8', { metalness: .6 }), x, 4, -2.2, CI, 8);
caja(.06, 2.4, .06, mat('#cfcfd8'), -.8, 5.6, -2.2, CI); caja(.06, 2.4, .06, mat('#cfcfd8'), .8, 5.6, -2.2, CI);
const barra = cil(.05, .05, 1.7, mat('#ffd23f'), 0, 4.4, -2.2, CI, 8); barra.rotation.z = Math.PI / 2;
// focos
const focos = [];
for (const [x, c] of [[-5, '#fff0c0'], [5, '#ffd0f0']]) { const f = new THREE.SpotLight(c, 260, 26, .32, .45, 1.4); f.position.set(x, 9, 4); f.target.position.set(0, 0, -.5); f.castShadow = true; CI.add(f); CI.add(f.target); focos.push(f); }
const haz = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#fff0c0', transparent: true, opacity: .07, side: THREE.DoubleSide, depthWrite: false })); haz.position.set(0, 4.5, -.5); CI.add(haz);
guirnalda(v3(-9, 6.5, 0), v3(9, 6.5, 0), CI, 24);

// ═════════════ 5. LA FERIA DE NOCHE (niebla) ═════════════
const FE = grupo.feria;
esferaCielo(FE, cielo([[0, '#0a0620'], [.5, '#2a1a4a'], [.62, '#4a3a6a'], [1, '#4a3a6a']], 160));
plano(120, 120, mat('#ffffff', { map: pintada('#2a2238', ['#1a1428', '#3a3048'], 300, 16) }), FE, 0, 0, 0, -Math.PI / 2);
plano(3, 60, mat('#ffffff', { map: (() => { const t = pintada('#8a7a6a', ['#6a5a4a', '#9a8a7a'], 200, 1); t.repeat.set(1, 14); return t; })() }), FE, 0, .01, -12, -Math.PI / 2);
const puestos = [];
for (let i = 0; i < 8; i++) {
  const lado = i % 2 ? 1 : -1, z = 4 - Math.floor(i / 2) * 6;
  caja(2.4, 2, 1.6, mat('#5a4a6a'), lado * 3.4, 1, z, FE);
  const t = caja(2.8, .14, 2, mat('#ffffff', { map: rayas(['#c9364c', '#3a6fd6', '#8a3fbf', '#ff8a3d'][i % 4], '#e8e0d0', 10) }), lado * 3.2, 2.2, z, FE); t.rotation.z = lado * -.25;
  bola(.12, brilla('#ffd27a', 1.6), lado * 2.2, 2.0, z, FE).castShadow = false;
}
for (let i = 0; i < 6; i++) farol((i % 2 ? 1 : -1) * 1.9, 2 - i * 4.5, FE, '#c8d8ff');
// globos sueltos flotando
for (let i = 0; i < 14; i++) { const x = (azar() - .5) * 10, z = -2 - azar() * 18; bola(.25, mat(['#ff5fa8', '#5fd6ff', '#ffd23f'][i % 3], { roughness: .3 }), x, 3 + azar() * 4, z, FE, [1, 1.2, 1]); }

// ═════════════ 6. LA ARENA ═════════════
const AR = grupo.arena;
esferaCielo(AR, cielo([[0, '#2a3a9a'], [.35, '#6a6ae0'], [.52, '#ff8a6a'], [.6, '#ffc07a'], [1, '#ffc07a']]));
plano(140, 140, mat('#ffffff', { map: pintada('#5fbf4a', ['#4aa03a', '#7ad65a'], 400, 16) }), AR, 0, -.02, 0, -Math.PI / 2);
plano(16, 22, mat('#ffffff', { map: (() => { const t = lienzo(128, 128, (x) => { x.fillStyle = '#e8c070'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#d0a858'; x.fillRect(0, 0, 64, 64); x.fillRect(64, 64, 64, 64); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 11); return t; })() }), AR, 0, .01, -3, -Math.PI / 2);
// muros de cajas y arbustos
for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (1.5 + (i % 4) * 1.4), z = -1 - Math.floor(i / 4) * 3.4; caja(1, 1, 1, mat('#c98a52'), x, .5, z, AR).rotation.y = (azar() - .5) * .3; }
for (let i = 0; i < 12; i++) { const x = (azar() - .5) * 12, z = -2 - azar() * 10; bola(.7, mat('#3fae4a'), x, .4, z, AR, [1, .7, 1]); }
for (const x of [-8, 8]) for (let k = 0; k < 6; k++) caja(1, 1.6, 3.6, mat('#3a6fd6'), x, .8, 7 - k * 3.7, AR);
estrella3d(1.2, estrellaMat, 0, 5, -16, AR);
const noria2 = noria.clone(); noria2.position.set(10, 8, -24); AR.add(noria2);
[[-6, -14], [6, -16], [-10, -6]].forEach(([x, z]) => farol(x, z, AR));
guirnalda(v3(-8, 3.4, 6), v3(8, 3.4, 6), AR, 22);

const tmp = new THREE.Object3D();

// ───────── Luces (cambian según el lugar) ─────────
const hemi = new THREE.HemisphereLight('#ffe0c0', '#4a6a2a', 1.3); escena.add(hemi);
const sol1 = new THREE.DirectionalLight('#ffc07a', 2.4); sol1.castShadow = true; sol1.shadow.mapSize.set(2048, 2048); escena.add(sol1); escena.add(sol1.target);
const contra = new THREE.DirectionalLight('#7a9aff', .7); escena.add(contra); escena.add(contra.target);
const col = (a) => new THREE.Color(a);
const LUCES = {
  parque: { cielo: '#ffb07a', niebla: ['#ffc08a', 26, 80], hemi: ['#ffe0c0', '#4a6a2a', 1.4], sol: ['#ffc07a', 2.5, [-10, 9, -14]], contra: ['#7a9aff', .8], caja: 14, exp: 1.2 },
  sala: { cielo: '#0a0a14', niebla: ['#0a0a14', 14, 40], hemi: ['#6a6aa0', '#2a1a2a', .6], sol: ['#ffb07a', .5, [0, 6, -6]], contra: ['#7a7aff', .4], caja: 8, exp: 1.25 },
  bosque: { cielo: '#0a1030', niebla: ['#0e1838', 12, 40], hemi: ['#7a8ad0', '#2a3a2a', 1.4], sol: ['#9fb8ff', .7, [6, 12, -8]], contra: ['#ff9a3a', .4], caja: 10, exp: 1.25 },
  circo: { cielo: '#1a0a14', niebla: ['#2a0a1a', 16, 40], hemi: ['#ffd0e0', '#3a1a2a', .7], sol: ['#fff0d0', .3, [0, 10, 4]], contra: ['#ff5fa8', .6], caja: 10, exp: 1.2 },
  feria: { cielo: '#0e0a20', niebla: ['#3a3458', 4, 22], hemi: ['#7a7ab0', '#1a1428', .7], sol: ['#b8c8ff', .7, [-6, 10, 6]], contra: ['#8a6aff', .6], caja: 10, exp: 1.25 },
  arena: { cielo: '#ffb07a', niebla: ['#ffc08a', 26, 80], hemi: ['#ffe0c0', '#4a6a2a', 1.4], sol: ['#ffc07a', 2.6, [-10, 9, 6]], contra: ['#7a9aff', .8], caja: 14, exp: 1.2 },
};
function luces(lugar) {
  const o = LUG[lugar], L = LUCES[lugar];
  escena.background = col(L.cielo);
  escena.fog.color = col(L.niebla[0]); escena.fog.near = L.niebla[1]; escena.fog.far = L.niebla[2];
  hemi.color = col(L.hemi[0]); hemi.groundColor = col(L.hemi[1]); hemi.intensity = L.hemi[2];
  sol1.color = col(L.sol[0]); sol1.intensity = L.sol[1];
  sol1.position.set(o.x + L.sol[2][0], L.sol[2][1], o.z + L.sol[2][2]); sol1.target.position.set(o.x, 0, o.z);
  const sc = sol1.shadow.camera; if (sc.right !== L.caja) { Object.assign(sc, { left: -L.caja, right: L.caja, top: L.caja, bottom: -L.caja, near: .5, far: 70 }); sc.updateProjectionMatrix(); }
  contra.color = col(L.contra[0]); contra.intensity = L.contra[1]; contra.position.set(o.x + 4, 3, o.z - 5); contra.target.position.copy(o);
  renderer.toneMappingExposure = L.exp;
}

// ───────── La atracción: ángulo del carrito en el tiempo ─────────
// a = 0 en el andén (0,0,2); da una vuelta entera entre 3.18 s y 5.0 s
const anguloCarrito = (t) => suave((t - 3.18) / 1.82) * Math.PI * 2;
const posCarrito = (a) => v3(Math.sin(a) * (RADIO - .25), 0, -3 + Math.cos(a) * (RADIO - .25));
const enCarrito = (dx, dz) => (t) => { const a = anguloCarrito(t), p = posCarrito(a); const c = Math.cos(a), s = Math.sin(a); return p.add(v3(dx * c + dz * s, .55, -dx * s + dz * c)); };
const antesDelTunel = (t) => anguloCarrito(t) < Math.PI * .95;

// ───────── Personajes 2D puestos en el mundo ─────────
const corre = (t, v = 16) => ({ paso: Math.sin(t * v), salto: Math.abs(Math.sin(t * v)) * 10, inclinar: -6 });
const camina = (t, v = 9) => ({ paso: Math.sin(t * v) * .8, salto: Math.abs(Math.sin(t * v)) * 5 });
const ACTORES = [
  // la familia en el andén, luego en el carrito
  { pj: 'papa', lugar: 'parque', alto: 1.5, ver: [[0, 4.6]], pie: (t) => (t < 2.3 ? v3(-1.2, .3, 3.3) : enCarrito(-.45, -.15)(t)), estado: (t) => ({ t, cara: 'feliz', pose: t < 2.3 ? 'senala' : 'arriba' }), solo: (t) => t < 2.3 || antesDelTunel(t) },
  { pj: 'mama', lugar: 'parque', alto: 1.45, ver: [[0, 4.6]], pie: (t) => (t < 2.3 ? v3(-.4, .3, 3.5) : enCarrito(-.15, .2)(t)), estado: (t) => ({ t, cara: 'feliz', pose: t < 2.3 ? 'normal' : 'arriba' }), solo: (t) => t < 2.3 || antesDelTunel(t) },
  { pj: 'nina', lugar: 'parque', alto: 1.05, ver: [[0, 9.94], [16.6, 27.24]], pie: (t) => (t < 2.3 ? v3(.4, .3, 3.4) : t < 5.9 ? enCarrito(.25, -.15)(t) : t < 16 ? v3(-.3, .3, 2.75) : v3(-.5, .3, 3.0)),
    estado: (t) => ({ t, cara: t < 5.6 ? 'feliz' : t < 24.6 ? 'triste' : 'pensando', pose: t < 2.3 ? 'normal' : t < 4.6 ? 'arriba' : 'normal' }) },
  { pj: 'nino', lugar: 'parque', alto: 1.1, ver: [[0, 9.94], [16.6, 27.24]], pie: (t) => (t < 2.3 ? v3(1.1, .3, 3.3) : t < 5.9 ? enCarrito(.55, .2)(t) : t < 16 ? v3(.45, .3, 2.75) : v3(.4, .3, 3.0)),
    estado: (t) => ({ t, cara: t < 5.6 ? 'feliz' : t < 24.6 ? 'susto' : 'pensando', pose: t < 2.3 ? 'normal' : t < 4.6 ? 'arriba' : t < 24.6 ? 'encoge' : 'normal' }) },
  { pj: 'empleada', lugar: 'parque', alto: 1.5, ver: [[16.6, 24.6]], pie: (t) => v3(3.0 - suave((t - 18.3) / 1.2) * 1.7, .3, 3.2),
    estado: (t) => ({ t, cara: 'feliz', pose: t > 19.4 ? 'explica' : 'normal', ...(ventana(t, 18.3, 19.5) ? camina(t) : {}) }) },
  { pj: 'presentador', lugar: 'parque', alto: 1.55, ver: [[16.6, 24.6]], pie: () => v3(-3.4, 0, 4.4), estado: (t) => ({ t, cara: 'feliz', pose: t < 22.8 ? 'explica' : 'arriba', hablando: ventana(t, 19.9, 24) }) },
  // inversores en la sala
  ...[[-2.4, 1.6], [2.4, 1.6], [-2.4, -1.6], [0, -1.6], [2.4, -1.6]].map(([x, z], i) => ({ pj: 'inversor', lugar: 'sala', alto: 1.5, ver: [[9.9, 13.5], [50.3, 54.7]], pie: () => v3(x, 0, z), estado: (t) => ({ t: t + i, cara: t > 50 ? (t > 52.4 ? 'sorpresa' : 'pensando') : 'feliz', pose: i % 2 ? 'cruza' : 'normal' }) })),
  // el guardabosques con los dos niños junto a la fogata
  { pj: 'arquero', lugar: 'bosque', alto: 1.55, ver: [[27.2, 34.3]], pie: () => v3(0, 0, -1.3), estado: (t) => ({ t, cara: t < 30.5 ? 'feliz' : 'pensando', pose: t < 30.5 ? 'brazos' : 'rasca' }) },
  { pj: 'nina', lugar: 'bosque', alto: 1.05, ver: [[27.2, 34.3]], pie: () => v3(-1.5, .3, .7), estado: (t) => ({ t, cara: 'feliz', pose: 'normal' }) },
  { pj: 'nino', lugar: 'bosque', alto: 1.1, ver: [[27.2, 34.3]], pie: () => v3(1.5, .3, .7), estado: (t) => ({ t, cara: 'feliz', pose: 'normal' }) },
  // las hermanas y su robot en el circo
  { pj: 'acrobata', lugar: 'circo', alto: 1.35, ver: [[34.1, 41.4]], pie: () => v3(-.45, 1.0, -.5), estado: (t) => ({ t, cara: 'feliz', pose: t < 37.2 ? 'arriba' : 'brazos' }) },
  { pj: 'peque', lugar: 'circo', alto: 1.05, ver: [[34.1, 41.4]], pie: () => v3(.5, 1.0, -.4), estado: (t) => ({ t, cara: 'feliz', pose: 'arriba', salto: Math.abs(Math.sin(t * 5)) * 14 }) },
  { pj: 'robot', lugar: 'circo', alto: 1.75, ver: [[38.6, 41.4]], pie: (t) => v3(2.6 - suave((t - 38.7) / .8) * .6, 0, .4), estado: (t) => ({ t, cara: 'feliz', pose: 'brazos' }) },
  // Gus en la feria con niebla; al final parece un fantasma
  { pj: 'ninoGlobo', lugar: 'feria', alto: 1.05, ver: [[41.3, 50.5]], pie: (t) => v3(0, 0, 3 - Math.max(0, t - 41.4) * .7), estado: (t) => ({ t, cara: t < 44.5 ? 'normal' : 'triste', pose: 'senala', ...camina(t, 7) }), fantasma: (t) => suave((t - 48.5) / .9) },
  // todos en la arena
  ...[['nina', -2.4, 1.05, 'grita'], ['nino', -1.2, 1.1, 'golpea'], ['acrobata', 0, 1.35, 'arriba'], ['peque', 1.1, 1.05, 'grita'], ['ninoGlobo', 2.2, 1.05, 'senala']].map(([pj, x, alto, pose], i) => ({
    pj, lugar: 'arena', alto, ver: [[54.5, 60.3]], pie: (t) => v3(x, 0, 1.5 - suave((t - 57.6 - i * .06) / 1.4) * 3.5), estado: (t) => ({ t: t + i * .4, cara: i === 4 ? 'triste' : 'enojo', pose, ...(t > 57.6 ? corre(t + i, 13) : {}) }) })),
];
const proyectar = (v) => {
  const atras = v.clone().applyMatrix4(camara.matrixWorldInverse).z > -.25;
  const p = v.clone().project(camara); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, z: atras ? 2 : p.z };
};
function pintarActores(t, lugar) {
  const o = LUG[lugar];
  const enPantalla = (pie, alto) => { const a = proyectar(pie), b = proyectar(pie.clone().add(v3(0, alto, 0))); return { a, h: a.y - b.y }; };
  const lista = [];
  for (const ac of ACTORES) {
    if (ac.lugar !== lugar || !ac.ver.some(([a, b]) => ventana(t, a, b))) continue;
    if (ac.solo && !ac.solo(t)) continue;
    const pie = ac.pie(t).add(o);
    const { a, h } = enPantalla(pie, ac.alto);
    if (a.z >= 1 || h < 2 || h > H * 2.2) continue;
    const e = h / 432;
    const fa = ac.fantasma ? ac.fantasma(t) : 0;
    const op = 1 - fa * .55;
    const d = camara.position.distanceTo(pie);
    lista.push({ d, svg: `<ellipse cx="${a.x}" cy="${a.y}" rx="${77 * e}" ry="${16 * e}" fill="#05020a" opacity="${(.4 * (1 - fa)).toFixed(3)}"/>
      <g opacity="${op.toFixed(3)}"${fa > .02 ? ' filter="url(#fantasma)"' : ''} transform="translate(${a.x} ${a.y - fa * 30 * e}) scale(${e}) translate(-150 -432)">${PJ[ac.pj].dibujar(ac.estado(t))}</g>` });
  }
  lista.sort((p, q) => q.d - p.d);
  $('#actores').innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
    <filter id="fantasma"><feColorMatrix type="saturate" values="0.15"/><feComponentTransfer><feFuncR type="linear" slope=".6" intercept=".25"/><feFuncG type="linear" slope=".6" intercept=".32"/><feFuncB type="linear" slope=".6" intercept=".45"/></feComponentTransfer><feGaussianBlur stdDeviation="1.2"/></filter>
    </defs>${lista.map((x) => x.svg).join('')}</svg>`;
}

// ───────── Cámara: posiciones atadas a las palabras ─────────
// [t, lugar, x, y, z, mirarX, mirarY, mirarZ, fov, tipo]   tipo: '' suave · 'r' rápido · 'c' barrido · 'f' destello
const TOMAS = [
  [0.00, 'parque', 4.5, 3.2, 10, 0, 1.2, 2, 64],                     // la familia en el andén, el parque detrás
  [1.30, 'parque', 2.6, 2.0, 7.4, -.2, 1.0, 3, 60],                  // «se subió»
  [3.18, 'parque', -2.6, 2.8, 8.2, 1.4, .6, .8, 62],                    // «el carrito arrancó»
  [4.14, 'parque', .5, 10, 2.5, 0, 0, -4, 70],                       // «dio la vuelta»: desde arriba
  [5.06, 'parque', 2.0, 1.9, 6.8, 0, .9, 2.4, 60, 'r'],              // «cuando volvió»
  [6.94, 'parque', .6, 1.5, 5.6, 0, .9, 2.8, 58],                    // «solo quedaban»
  [8.90, 'parque', -.4, 1.4, 5.0, .1, .8, 2.8, 56],                  // «sudadera verde»
  [9.94, 'sala', 0, 2.6, 6.8, 0, 2.2, -2, 64, 'c'],                  // «Verás… video para inversores»
  [11.92, 'sala', 1.8, 2.2, 3.4, 0, 2.6, -5.5, 62],                  // «inversores»
  [13.00, 'sala', 0, 3.2, -3.4, 0, 3.2, -5.9, 58],                   // se mete en la pantalla
  [13.38, 'parque', 0, 18, 24, 0, 0, -3, 66, 'f'],                   // «Starr Park»: el parque entero desde el cielo
  [14.62, 'parque', -6, 10, 14, -2, 2, -6, 66],                      // «parque de diversiones»
  [16.68, 'parque', 1.8, 2.0, 7.6, 0, .9, 3, 62],                    // «mientras los niños esperan solos»
  [18.40, 'parque', 4.2, 2.2, 7.4, 1.4, 1, 3, 62],                   // «una empleada»
  [19.96, 'parque', -1.6, 2.0, 7.8, -3.2, 1.2, 4.4, 60, 'r'],         // «el presentador»
  [21.36, 'parque', -3.0, 1.75, 6.9, -3.4, 1.3, 4.4, 58],            // «a la cámara»
  [22.86, 'parque', 4.4, 2.8, 4.8, 3.6, 2.5, 2.2, 58, 'r'],          // «al límite de la seguridad»
  [24.66, 'parque', .3, 1.7, 7.0, 0, 1.4, 3, 62],                    // «muchos fans creen»
  [27.24, 'bosque', 0, 2.4, 7.5, 0, 1.0, -.5, 64, 'c'],              // «lo que sí se sabe»
  [29.22, 'bosque', 2.6, 1.6, 4.2, 0, 1.1, -.6, 60],                 // «hijos adoptivos de Bo»
  [30.54, 'bosque', 0, 1.8, 5.5, 0, 2.6, -.5, 62],                   // «pero… una teoría»
  [32.72, 'bosque', 0, 4.5, 8, 0, 2.6, -1, 66],
  [34.20, 'circo', 0, 3.6, 9, 0, 2.6, -1, 66, 'c'],                  // «y no son los únicos»
  [36.30, 'circo', -2.4, 2.4, 4.6, 0, 1.8, -.5, 60],                 // «Janet y Bonnie»
  [37.80, 'circo', 2.2, 5.0, 5.0, 0, 3.2, -1.8, 64],                 // «show de acrobacias»
  [39.20, 'circo', 3.6, 2.2, 4.8, 1.2, 1.4, -.2, 60, 'r'],           // «Stu, un robot»
  [41.38, 'feria', 0, 2.2, 8.5, 0, 1.0, 0, 62, 'c'],                 // «y Gus»
  [43.34, 'feria', 2.0, 1.4, 4.4, 0, 1.0, 1.0, 58],                  // «era un niño que se perdió»
  [45.34, 'feria', -1.6, 1.8, 3.6, 0, 1.2, -1.2, 60],                // «perrito de globo»
  [47.26, 'feria', 0, 3.6, 6.5, 0, 1.0, -2.5, 66],                   // «cambiaron esa descripción»
  [49.30, 'feria', .6, 1.4, 1.8, 0, 1.0, -2.6, 58, 'r'],             // «niño fantasma»
  [50.46, 'sala', 0, 2.8, 6.5, 0, 2.8, -5.8, 62, 'c'],               // «hoy el video está oculto»
  [52.44, 'sala', 3.2, 3.2, 7.4, 0, 2.6, -2, 66],                    // «copias que subieron los fans»
  [54.60, 'arena', 0, 2.2, 8.5, 0, 1.0, 0, 64, 'c'],                 // «y así, los niños…»
  [56.48, 'arena', 3.2, 1.5, 4.8, 0, 1.0, 1.0, 60],                  // «perdió Starr Park»
  [58.38, 'arena', 0, 5.5, 11, 0, 1.0, -4, 68],                      // «pelean en su arena»
  [60.15, 'arena', 0, 9, 15, 0, 1.5, -6, 70],
];
const fijar = (k) => ({ x: k[2], y: k[3], z: k[4], mx: k[5], my: k[6], mz: k[7], fov: k[8] });
const TRAMOS = [];
TOMAS.forEach((k, i) => {
  if (i === 0) return;
  const tipo = k[9] || '', prevT = TOMAS[i - 1][0];
  if (tipo === 'c' || tipo === 'f') { TRAMOS.push({ corte: tipo, t: k[0], lugar: k[1], k: fijar(k) }); return; }
  const rapida = tipo === 'r';
  const dura = rapida ? .42 : Math.min(1.6, (k[0] - prevT) * .8);
  TRAMOS.push({ k: fijar(k), ini: Math.max(prevT, k[0] - (rapida ? .05 : dura * .45)), dura, rapida });
});
const CORTES = TRAMOS.filter((x) => x.corte);
function camaraEn(t) {
  let c = fijar(TOMAS[0]), lugar = TOMAS[0][1];
  for (const tr of TRAMOS) {
    if (tr.corte) { if (t >= tr.t) { c = { ...tr.k }; lugar = tr.lugar; } continue; }
    let u = lim((t - tr.ini) / tr.dura);
    if (u <= 0) continue;
    u = tr.rapida ? 1 - Math.pow(1 - u, 3) : -(Math.cos(Math.PI * u) - 1) / 2;
    for (const q in c) c[q] += (tr.k[q] - c[q]) * u;
  }
  return { c, lugar };
}

// ───────── Lo que pasa en cada cuadro ─────────
const reloj = { t: 0 };
function pintar() {
  const t = reloj.t;
  const { c, lugar } = camaraEn(t);
  const o = LUG[lugar];
  const d = Math.sin(t * .9) * .04;
  camara.position.set(o.x + c.x + d, c.y + Math.sin(t * .7) * .02, o.z + c.z);
  camara.fov = c.fov; camara.updateProjectionMatrix();
  camara.lookAt(o.x + c.mx, c.my, o.z + c.mz);
  camara.updateMatrixWorld();
  for (const k in grupo) grupo[k].visible = k === lugar;
  luces(lugar);

  // parque: carrito, noria, medidor y preguntas
  const a = anguloCarrito(t), p = posCarrito(a);
  carrito.position.copy(p); carrito.rotation.y = a + Math.PI / 2;
  noria.rotation.z = t * .12; noria2.rotation.z = t * .12;
  cabinas.forEach(([cb, an]) => { const g = an + t * .12; cb.position.set(Math.cos(an) * 5.5, Math.sin(an) * 5.5 - .3, 0); cb.rotation.z = -t * .12; });
  agujaEje.rotation.z = Math.PI * .6 - suave((t - 22.9) / .9) * Math.PI * 1.05 + (t > 23.8 ? Math.sin(t * 40) * .05 : 0);
  preguntas.forEach((s, i) => { const b = s.userData.b; const k = suave((t - 24.9 - i * .08) / .3) * (1 - suave((t - 26.9) / .3)); s.scale.setScalar(.55 * k); s.position.set(b.x, b.y + Math.sin(t * 2 + i) * .1, b.z); s.material.rotation = Math.sin(t * 3 + i) * .2; });

  // sala: pantalla con el parque, luego oculta; las copias aparecen
  const mapa = t > 50.9 && t < 55 ? ocultoTex : parqueTex;
  if (pantallaSalaMat.map !== mapa) { pantallaSalaMat.map = mapa; pantallaSalaMat.needsUpdate = true; }
  luzPantalla.color.set(mapa === ocultoTex ? '#8a8ac0' : '#ffb07a'); luzPantalla.intensity = mapa === ocultoTex ? 6 : 14 + Math.sin(t * 20) * 1.5;
  copias.forEach((g) => { const k = suave((t - g.userData.ini) / .25); g.scale.setScalar(Math.max(.001, k)); const b = g.userData.b; g.position.set(b.x, b.y + Math.sin(t * 1.4 + b.x) * .08, b.z); g.lookAt(LUG.sala.x + camara.position.x - LUG.sala.x, b.y, camara.position.z); });

  // bosque: fuego y la gran pregunta
  llamas.forEach((l, i) => { l.scale.set(1 + Math.sin(t * 13 + i) * .12, 1 + Math.sin(t * 9 + i * 2) * .2, 1 + Math.cos(t * 11 + i) * .12); });
  fuego.intensity = 18 + Math.sin(t * 17) * 3 + Math.sin(t * 7) * 2;
  preguntaGrande.material.opacity = suave((t - 32.6) / .4) * .95;
  preguntaGrande.position.y = 3.6 + Math.sin(t * 1.5) * .15;
  luciernagas.rotation.y = t * .04;

  // circo: los focos barren
  focos.forEach((f, i) => { f.target.position.set(Math.sin(t * .8 + i * 2) * 1.5, 0, -.5 + Math.cos(t * .6 + i) * 1.2); });
  barra.position.x = Math.sin(t * 1.8) * .6;

  // barridos y destellos
  let blur = 0, corrido = 0, blanco = 0;
  for (const k of CORTES) {
    const dt = t - k.t;
    if (k.corte === 'c') { const q = Math.max(0, 1 - Math.abs(dt) / .16); blur = Math.max(blur, q * 26); corrido += q * (dt < 0 ? -1 : 1) * 140; }
    else blanco = Math.max(blanco, dt < 0 ? Math.max(0, 1 + dt / .14) : Math.max(0, 1 - dt / .4));
  }
  $('#mundo3d').style.filter = blur > .3 ? `blur(${blur.toFixed(1)}px)` : 'none';
  $('#mundo3d').style.transform = `translateX(${corrido.toFixed(1)}px) scale(${1 + blur / 300})`;
  $('#blanco').style.opacity = blanco.toFixed(3);

  renderer.render(escena, camara);
  pintarActores(t, lugar);
}

const tl = gsap.timeline({ paused: true });
tl.to(reloj, { t: DURA, duration: DURA, ease: 'none', onUpdate: pintar }, 0);

// golpes: destello y temblor
const golpe = (t, f) => {
  tl.fromTo('#destello', { opacity: .45 * f }, { opacity: 0, duration: .3, ease: 'power2.out', immediateRender: false }, t);
  [[20, -12], [-15, 10], [10, -6], [-5, 3], [0, 0]].forEach(([x, y], i) => tl.set('#temblor', { x: x * f, y: y * f }, t + i * .035));
};
[[5.84, 1], [23.4, .7], [33.56, .6], [49.7, .6], [51.8, .6], [59.74, .9]].forEach(([t, f]) => golpe(t, f));

// ───────── Letras: una palabra a la vez ─────────
const ROJAS = new Set(['Park.', 'padres', 'estaban.', 'verde.', 'inversores', 'Stars,', 'solos,', 'empleada', 'cámara', 'seguridad.', 'Nita', 'Leon.', 'Leon', 'adoptivos', 'Bo.', 'teoría.', 'papás.', 'Janet', 'Bonnie,', 'Stu,', 'robot', 'Gus,', 'perdió', 'globo.', 'fantasma.', 'oculto:', 'copias', 'arena', 'días.']);
const PAL = window.TIEMPOS.map((p) => [p.palabra, p.ini, ROJAS.has(p.palabra)]);
PAL.forEach((p, i) => { if (i && p[1] < PAL[i - 1][1] + .06) p[1] = PAL[i - 1][1] + .06; });
$('#palabra').innerHTML = PAL.map(([p, , r], i) => `<span id="w${i}"${r ? ' class="rojo"' : ''}>${p}</span>`).join('');
gsap.set('#palabra span', { display: 'none' });
PAL.forEach(([, t], i) => {
  tl.set(`#w${i}`, { display: 'inline-block' }, t);
  tl.fromTo(`#w${i}`, { scale: 1.35, y: 16 }, { scale: 1, y: 0, duration: .12, ease: 'back.out(2.6)', immediateRender: false }, t);
  if (i + 1 < PAL.length) tl.set(`#w${i}`, { display: 'none' }, PAL[i + 1][1] - .001);
});
for (let i = 0; i * .05 < DURA; i++) tl.set('#grano', { x: Math.round(azar() * 140 - 70), y: Math.round(azar() * 140 - 70) }, i * .05);
tl.set({}, {}, DURA);
pintar();

window.__timelines = window.__timelines || {};
window.__timelines.main = tl;
