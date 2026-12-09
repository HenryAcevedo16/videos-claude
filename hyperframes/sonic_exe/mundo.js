// Mundo 3D (three.js) + personajes 2D proyectados encima. Todo sale de la línea de tiempo de GSAP (reloj.t):
// nada de relojes ni azar sin semilla. Cinco lugares separados en el mismo mundo; la cámara vuela por cada uno
// y pasa de uno a otro con un barrido (sin cortes secos).
const DURA = 61.82;
const $ = (s) => document.querySelector(s);
let semilla = 13;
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
renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const escena = new THREE.Scene();
escena.background = new THREE.Color('#1a1030');
escena.fog = new THREE.Fog('#2a1840', 7, 16);
const camara = new THREE.PerspectiveCamera(60, W / H, 0.05, 140);

// los cinco lugares, lejos unos de otros
const LUG = { cuarto: new THREE.Vector3(0, 0, 0), nivel: new THREE.Vector3(100, 0, 0), web: new THREE.Vector3(200, 0, 0), pcs: new THREE.Vector3(300, 0, 0), blox: new THREE.Vector3(400, 0, 0) };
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
function damero(a, b, n = 8, rep = 1) {
  const t = lienzo(256, 256, (x) => { const s = 256 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s, s); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); return t;
}
function cielo(paradas, estrellas = 0) {
  return lienzo(64, 512, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); paradas.forEach(([p, c]) => g.addColorStop(p, c)); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff'; for (let i = 0; i < estrellas; i++) { x.globalAlpha = .4 + azar() * .6; x.fillRect(azar() * w, azar() * h * .5, 1, 1); }
  });
}
function esferaCielo(padre, tex) {
  const m = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false });
  const o = new THREE.Mesh(new THREE.SphereGeometry(48, 32, 16), m); padre.add(o); return o;
}
const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: .85, metalness: 0, ...extra });
function caja(sx, sy, sz, m, x, y, z, padre = grupo.cuarto) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o;
}
function bola(r, m, x, y, z, padre, s = [1, 1, 1]) {
  const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); o.position.set(x, y, z); o.scale.set(...s); o.castShadow = o.receiveShadow = true; padre.add(o); return o;
}
function plano(w, h, m, padre, x, y, z, rx = 0, ry = 0) {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; padre.add(o); return o;
}

// ───────── texturas compartidas ─────────
const discoTex = lienzo(256, 256, (x) => {
  const g = x.createConicGradient(0, 128, 128); ['#d8dde6', '#9fe0ff', '#f5b0ff', '#d8dde6', '#fff3a0', '#d8dde6'].forEach((k, i, a) => g.addColorStop(i / (a.length - 1), k));
  x.fillStyle = g; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill();
  x.fillStyle = '#0b0712'; x.beginPath(); x.arc(128, 128, 26, 0, 7); x.fill();
  x.fillStyle = '#c8102e'; x.font = '900 34px Arial'; x.textAlign = 'center'; x.fillText('SONIC.EXE', 128, 200);
});
const tituloTex = lienzo(512, 372, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 372); g.addColorStop(0, '#2a6fff'); g.addColorStop(.62, '#8fd4ff'); g.addColorStop(.63, '#3fbf4a'); g.addColorStop(1, '#2a8a34');
  x.fillStyle = g; x.fillRect(0, 0, 512, 372);
  x.fillStyle = '#ffe14a'; x.beginPath(); x.arc(256, 150, 70, 0, 7); x.fill();
  x.fillStyle = '#ffffff'; x.strokeStyle = '#14081f'; x.lineWidth = 12; x.font = '900 64px Arial'; x.textAlign = 'center';
  x.strokeText('SONIC.EXE', 256, 170); x.fillText('SONIC.EXE', 256, 170);
  x.font = '900 28px Arial'; x.lineWidth = 6; x.strokeText('PRESS START', 256, 320); x.fillText('PRESS START', 256, 320);
});
const diosTex = (w, h, f) => lienzo(w, h, (x) => {
  x.fillStyle = '#000'; x.fillRect(0, 0, w, h);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${f}px Arial`;
  x.shadowColor = '#ff0022'; x.shadowBlur = f * .4; x.fillStyle = '#ff1f3d'; x.fillText('I AM GOD', w / 2, h / 2);
});
const diosPantalla = diosTex(512, 372, 110);
const ojosTex = lienzo(256, 192, (x) => {
  x.fillStyle = '#12020a'; x.fillRect(0, 0, 256, 192);
  for (const cx of [86, 170]) {
    x.fillStyle = '#000'; x.beginPath(); x.ellipse(cx, 84, 30, 38, 0, 0, 7); x.fill();
    x.fillStyle = '#ff1f3d'; x.beginPath(); x.arc(cx + 2, 86, 7, 0, 7); x.fill();
    x.strokeStyle = '#c8102e'; x.lineWidth = 8; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx - 12, 120); x.lineTo(cx - 14, 170); x.stroke();
  }
});
const nivelOscuroTex = lienzo(256, 192, (x) => {
  const g = x.createLinearGradient(0, 0, 0, 192); g.addColorStop(0, '#1a0006'); g.addColorStop(.6, '#5a0010'); g.addColorStop(.61, '#2a1a1a'); g.addColorStop(1, '#100808');
  x.fillStyle = g; x.fillRect(0, 0, 256, 192);
  x.fillStyle = '#000'; for (let i = 0; i < 6; i++) x.fillRect(20 + i * 40, 90 - (i % 3) * 14, 8, 40);
  x.fillStyle = '#3a6fd6'; x.fillRect(120, 100, 16, 22); x.fillStyle = '#ff1f3d'; x.fillRect(124, 104, 3, 3); x.fillRect(130, 104, 3, 3);
});
const descargaTex = lienzo(256, 192, (x) => {
  x.fillStyle = '#0a1a5a'; x.fillRect(0, 0, 256, 192);
  x.fillStyle = '#fff'; x.font = '900 22px Arial'; x.textAlign = 'center'; x.fillText('SONIC.EXE', 128, 50);
  x.strokeStyle = '#fff'; x.lineWidth = 4; x.strokeRect(36, 120, 184, 24); x.fillStyle = '#5fff7a'; x.fillRect(40, 124, 120, 16);
  x.fillStyle = '#5fff7a'; x.beginPath(); x.moveTo(108, 66); x.lineTo(148, 66); x.lineTo(148, 86); x.lineTo(162, 86); x.lineTo(128, 108); x.lineTo(94, 86); x.lineTo(108, 86); x.fill();
});
const tinta = '#0d0814';

// ═════════════ 1. EL CUARTO DE TOM (de noche) ═════════════
const C = grupo.cuarto;
plano(9, 9, mat('#ffffff', { map: pintada('#7a4a32', ['#5a321f', '#a4673f', '#3a1f14'], 300, 3, true) }), C, 0, 0, 0, -Math.PI / 2);
const papel = pintada('#3d5fa8', ['#2a4280', '#5a7fd0', '#24305e'], 220, 2);
plano(9, 4.2, mat('#ffffff', { map: papel }), C, 0, 2.1, -2.6);
plano(9, 4.2, mat('#ffffff', { map: papel }), C, -3.2, 2.1, 1.4, 0, Math.PI / 2);
plano(9, 4.2, mat('#ffffff', { map: papel }), C, 2.7, 2.1, 1.4, 0, -Math.PI / 2);
plano(9, 9, mat('#2a2a4a'), C, 0, 4.0, 0, Math.PI / 2);
plano(.9, 1.2, mat('#ffffff', { map: pintada('#ff8a3d', ['#ffd23f', '#c9364c', '#38c6d9'], 120, 1) }), C, 2.68, 2.2, -1.2, 0, -Math.PI / 2);
caja(9, .14, .06, mat('#e8d7b0'), 0, .07, -2.56);
const alfombra = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48), mat('#ffffff', { map: pintada('#c9364c', ['#ffd23f', '#8a1f33', '#ff6b6b'], 200, 1) }));
alfombra.rotation.x = -Math.PI / 2; alfombra.position.set(-.6, .01, -.4); alfombra.receiveShadow = true; C.add(alfombra);
const vent = new THREE.Group(); vent.position.set(-1.7, 2.1, -2.58); C.add(vent);
caja(1.5, 1.3, .08, mat('#e8d7b0'), 0, 0, 0, vent);
plano(1.3, 1.1, new THREE.MeshBasicMaterial({ color: '#16205a' }), vent, 0, 0, .05);
const lunaM = new THREE.Mesh(new THREE.CircleGeometry(.2, 32), new THREE.MeshBasicMaterial({ color: '#f4f0c8' })); lunaM.position.set(.32, .25, .06); vent.add(lunaM);
for (let i = 0; i < 14; i++) { const e = new THREE.Mesh(new THREE.CircleGeometry(.012 + azar() * .012, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' })); e.position.set(-.6 + azar() * 1.2, -.5 + azar() * 1, .055); vent.add(e); }
caja(.06, 1.1, .1, mat('#e8d7b0'), 0, 0, .06, vent); caja(1.3, .06, .1, mat('#e8d7b0'), 0, 0, .06, vent);
const cortina = mat('#8a3fbf'); caja(.35, 1.6, .06, cortina, -.85, -.05, .12, vent); caja(.35, 1.6, .06, cortina, .85, -.05, .12, vent);
caja(1.1, .4, 2.1, mat('#5a3a24'), -2.55, .2, .2);
caja(1.05, .18, 2.0, mat('#ffffff', { map: pintada('#3fa0c9', ['#2a7aa0', '#8fd4ee'], 160, 2) }), -2.55, .49, .25);
caja(.8, .16, .4, mat('#f4f1ea'), -2.55, .62, -.6);
caja(1.15, 1.0, .1, mat('#5a3a24'), -2.55, .6, -.85);
const madera = mat('#ffffff', { map: pintada('#a4673f', ['#6b4126', '#c98a52'], 200, 1, true) });
caja(1.9, .08, .85, madera, .75, .9, -2.05);
[[-.12, -1.7], [1.6, -1.7], [-.12, -2.4], [1.6, -2.4]].forEach(([x, z]) => caja(.08, .88, .08, madera, x, .44, z));
const crt = new THREE.Group(); crt.position.set(1.0, .94, -2.2); C.add(crt);
caja(.82, .66, .72, mat('#d8cfb8'), 0, .4, 0, crt);
caja(.66, .5, .04, mat('#2a2a33'), 0, .42, .36, crt);
const pantallaLuz = new THREE.MeshBasicMaterial({ color: '#0a0f1c', map: tituloTex });
plano(.58, .42, pantallaLuz, crt, 0, .42, .385);
caja(.9, .09, .5, mat('#d8cfb8'), 0, .045, .05, crt);
caja(.32, .02, .02, mat('#111111'), .18, .07, .31, crt);
caja(.6, .03, .22, mat('#cfc6ae'), -.1, .015, .55, crt);
const luzPantalla = new THREE.PointLight('#5fb7ff', 0, 3, 1.5); luzPantalla.position.set(1.0, 1.4, -1.6); C.add(luzPantalla);
const lampara = new THREE.Group(); lampara.position.set(.0, .94, -2.25); C.add(lampara);
caja(.22, .04, .22, mat('#33384a'), 0, .02, 0, lampara);
caja(.04, .5, .04, mat('#33384a'), 0, .27, 0, lampara);
const pantallaLamp = new THREE.Mesh(new THREE.ConeGeometry(.2, .24, 24, 1, true), mat('#ffcf3a', { side: THREE.DoubleSide, emissive: '#ffb030', emissiveIntensity: .35 }));
pantallaLamp.position.set(.08, .56, .05); pantallaLamp.rotation.z = -.5; lampara.add(pantallaLamp);
const luzLamp = new THREE.PointLight('#ffb35c', 3.5, 5, 1.6); luzLamp.position.set(.1, 1.45, -1.95); C.add(luzLamp);
const notaTex = lienzo(512, 384, (x) => {
  x.fillStyle = '#f6f1e0'; x.fillRect(0, 0, 512, 384);
  x.strokeStyle = '#9fc4e8'; x.lineWidth = 3; for (let i = 1; i < 8; i++) { x.beginPath(); x.moveTo(0, i * 46); x.lineTo(512, i * 46); x.stroke(); }
  x.fillStyle = '#1b2a6a'; x.font = 'italic 700 40px Arial'; x.fillText('Tom:', 40, 80);
  x.fillStyle = '#c8102e'; x.font = '900 64px Arial'; x.save(); x.translate(256, 230); x.rotate(-.05); x.textAlign = 'center'; x.fillText('¡DESTRÚYELO!', 0, 0); x.restore();
  x.fillStyle = '#1b2a6a'; x.font = 'italic 700 36px Arial'; x.fillText('— Kyle', 300, 330);
});
plano(.44, .33, mat('#ffffff', { map: notaTex, roughness: .9 }), C, .25, .945, -1.8, -Math.PI / 2).rotation.z = .12;
plano(.5, .32, mat('#d9b98a'), C, .45, .942, -2.0, -Math.PI / 2).rotation.z = -.2;
const discoMat = new THREE.MeshStandardMaterial({ map: discoTex, metalness: .5, roughness: .25, side: THREE.DoubleSide });
const disco = new THREE.Mesh(new THREE.CircleGeometry(.12, 40), discoMat); disco.visible = false; C.add(disco);
caja(1.1, .8, .04, mat('#ffffff', { map: pintada('#b9814e', ['#8a5a34', '#d9a56c'], 300, 1) }), .9, 2.25, -2.56);
caja(.36, .44, .02, mat('#f6f1e6'), .75, 2.25, -2.53);
caja(.08, .08, .02, mat('#ff4d6a'), .75, 2.46, -2.51);
[[1.2, 2.45, '#ffd23f'], [1.25, 2.05, '#38c6d9'], [.45, 2.0, '#8ad65a']].forEach(([x, y, c]) => caja(.18, .14, .02, mat(c), x, y, -2.53));
caja(1.2, .06, .3, madera, -.6, 2.7, -2.45);
[['#c9364c', -1.0], ['#ffd23f', -.82], ['#38c6d9', -.62]].forEach(([c, x]) => caja(.14, .3, .22, mat(c), x, 2.88, -2.45));
bola(.12, mat('#3a6fd6'), -.25, 2.85, -2.45, C);
caja(.5, .06, .5, mat('#c9364c'), .55, .5, -1.25); caja(.5, .55, .06, mat('#c9364c'), .55, .8, -1.0);
[[.33, -1.45], [.77, -1.45], [.33, -1.05], [.77, -1.05]].forEach(([x, z]) => caja(.05, .5, .05, mat('#33384a'), x, .25, z));
caja(.4, .12, .3, mat('#ffd23f'), -1.6, .06, .7); caja(.3, .3, .3, mat('#8ad65a'), 1.9, .15, -.6); caja(.3, .2, .3, mat('#38c6d9'), 1.9, .4, -.6);
function polvoEn(padre, n, cx, cy, cz, sx, sy, sz, color = '#ffe9b0') {
  const geo = new THREE.BufferGeometry(); const pp = [];
  for (let i = 0; i < n; i++) pp.push(cx + (azar() - .5) * sx, cy + azar() * sy, cz + (azar() - .5) * sz);
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: .007, transparent: true, opacity: .55 })); padre.add(p); return p;
}
const polvo = polvoEn(C, 160, 0, .3, -.6, 5, 3, 3.5);

// ═════════════ 2. EL NIVEL DEL JUEGO ═════════════
const N = grupo.nivel;
const cieloNivelMat = esferaCielo(N, cielo([[0, '#1f6bff'], [.45, '#7fc8ff'], [.62, '#d8f2ff'], [1, '#d8f2ff']])).material;
plano(110, 110, mat('#ffffff', { map: pintada('#4fbf3a', ['#3a9a2a', '#7ad65a', '#2f7a22'], 400, 14) }), N, 0, -.6, 0, -Math.PI / 2);
const tierra = mat('#ffffff', { map: damero('#c98a3a', '#8a5a24', 8, 6) });
const pastoN = mat('#ffffff', { map: damero('#5fd64a', '#3fb02f', 8, 6) });
const camino = new THREE.Mesh(new THREE.BoxGeometry(3.2, .6, 36), [tierra, tierra, pastoN, tierra, tierra, tierra]);
camino.position.set(0, -.3, -8); camino.castShadow = camino.receiveShadow = true; N.add(camino);
const rizo = new THREE.Mesh(new THREE.TorusGeometry(2.3, .38, 16, 48), mat('#ffffff', { map: damero('#c98a3a', '#8a5a24', 16, 1) }));
rizo.position.set(0, 2.3, -10.5); rizo.rotation.y = Math.PI / 2; rizo.castShadow = true; N.add(rizo);
const colinaMat = mat('#ffffff', { map: damero('#5fd64a', '#3fb02f', 10, 3) });
[[-14, -8, 7, 3.5], [13, -14, 8, 4.5], [-18, -26, 10, 6], [16, -30, 9, 5], [-9, -38, 8, 4], [6, -42, 12, 7], [20, 4, 6, 3]].forEach(([x, z, r, h]) => bola(r, colinaMat, x, -.6, z, N, [1, h / r, 1]));
const tronco = mat('#b07a3a'), hoja = mat('#2fae3a');
function palmera(x, z, h = 3.2) {
  const p = new THREE.Group(); p.position.set(x, -.6, z); N.add(p);
  for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.16, .2, h / 6, 8), tronco); s.position.set(i * .05, h / 12 + i * h / 6, 0); s.castShadow = true; p.add(s); }
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(.9, 12, 8), hoja); f.scale.set(1.3, .12, .38); const a = i / 6 * Math.PI * 2; f.position.set(.3 + Math.cos(a) * .8, h - .1, Math.sin(a) * .8); f.rotation.y = -a; f.rotation.z = -.35; f.castShadow = true; p.add(f); }
}
[[-3.5, 6], [3.8, 3], [-11, -9], [4.5, -7], [-3.8, -12], [3.6, -16], [-4.4, -20], [4.2, -24], [-7, 2], [8, -3], [-9, -16], [9, -20]].forEach(([x, z], i) => palmera(x, z, 2.6 + (i % 3) * .5));
for (let i = 0; i < 40; i++) { const x = (azar() > .5 ? 1 : -1) * (2.2 + azar() * 6), z = 8 - azar() * 34; const f = bola(.1, mat(['#ff5fa8', '#ffd23f', '#ffffff'][i % 3]), x, -.5, z, N); f.castShadow = false; }
const aguaMat = mat('#2fa8ff', { roughness: .15, metalness: .1, emissive: '#0a3a7a', emissiveIntensity: .4 });
plano(9, 13, aguaMat, N, -7.5, -.55, -5, -Math.PI / 2);
const monedas = [];
const monedaMat = mat('#ffcf3a', { metalness: .6, roughness: .3, emissive: '#7a5000', emissiveIntensity: .3 });
for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .06, 20), monedaMat); m.rotation.x = Math.PI / 2; m.position.set(Math.sin(i) * .6, 1.0, 7 - i * 2.4); m.castShadow = true; N.add(m); monedas.push(m); }
const nubeMat = mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: .35 });
const nubes = [];
[[-8, 11, -20], [6, 13, -26], [14, 10, -12], [-15, 12, -6], [0, 15, -34], [10, 12, 4]].forEach(([x, y, z]) => { const g = new THREE.Group(); g.position.set(x, y, z); N.add(g); nubes.push(g); for (let i = 0; i < 5; i++) bola(.9 + azar() * .7, nubeMat, i * .9 - 1.8, azar() * .5, azar() * .6, g); });
const sol = new THREE.Mesh(new THREE.SphereGeometry(2.4, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff1a0', fog: false })); sol.position.set(-12, 16, -40); N.add(sol);
const discoGigante = new THREE.Mesh(new THREE.CircleGeometry(2.2, 64), discoMat); discoGigante.position.set(0, 6, 5); N.add(discoGigante);
const notaTexAlegre = lienzo(128, 128, (x) => { x.fillStyle = '#ffffff'; x.strokeStyle = tinta; x.lineWidth = 8; x.font = '900 110px Arial'; x.textAlign = 'center'; x.strokeText('♪', 64, 104); x.fillText('♪', 64, 104); });
const notas = [];
for (let i = 0; i < 10; i++) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: notaTexAlegre, color: ['#ffd23f', '#ff5fa8', '#5fd6ff', '#8aff6a'][i % 4] }));
  const base = i < 6 ? new THREE.Vector3(-1.8 + i * .75, 2.2 + (i % 2) * .7, 4.2 - (i % 3) * .5) : new THREE.Vector3(-5 + (i - 6) * 1.1, 1.8 + (i % 2) * .6, -3.5);
  s.position.copy(base); s.scale.setScalar(.55); s.userData.base = base; N.add(s); notas.push(s);
}
caja(1.0, .9, .8, mat('#8a8f9c', { metalness: .4 }), 2.0, .45, -21.2, N);
bola(.4, mat('#9fe0ff', { transparent: true, opacity: .6, roughness: .1 }), 2.0, 1.0, -21.2, N);
const diosMat = new THREE.MeshBasicMaterial({ map: diosTex(1024, 256, 190), transparent: true, opacity: 0, fog: false, blending: THREE.AdditiveBlending, depthWrite: false });
plano(7, 1.75, diosMat, N, 0, 8, -28);

// ═════════════ 3. INTERNET (el foro y la papelera) ═════════════
const Wb = grupo.web;
esferaCielo(Wb, cielo([[0, '#05021a'], [.5, '#1a0a4a'], [1, '#2a0a3a']], 220));
plano(80, 80, mat('#0b0624'), Wb, 0, -.01, 0, -Math.PI / 2);
const rejilla = new THREE.GridHelper(80, 80, '#ff3cac', '#4a2aaa'); rejilla.position.y = .005; Wb.add(rejilla);
const foroTex = lienzo(768, 512, (x) => {
  x.fillStyle = '#e9e4d8'; x.fillRect(0, 0, 768, 512);
  x.fillStyle = '#2a2a3a'; x.fillRect(0, 0, 768, 54);
  [['#ff5f56', 26], ['#ffbd2e', 54], ['#27c93f', 82]].forEach(([c, cx]) => { x.fillStyle = c; x.beginPath(); x.arc(cx, 27, 10, 0, 7); x.fill(); });
  x.fillStyle = '#ffffff'; x.fillRect(110, 14, 520, 26); x.fillStyle = '#666'; x.font = '18px Arial'; x.fillText('foro de cuentos de terror', 122, 33);
  x.fillStyle = '#7a0a14'; x.fillRect(0, 54, 768, 70); x.fillStyle = '#fff'; x.font = '900 46px Arial'; x.fillText('Sonic.exe', 30, 106);
  x.fillStyle = '#3a6fd6'; x.fillRect(30, 146, 64, 64); x.fillStyle = '#1b1b2a'; x.font = '900 30px Arial'; x.fillText('JC-the-Hyena', 110, 178); x.fillStyle = '#555'; x.font = '22px Arial'; x.fillText('08 / 2011', 110, 206);
  x.fillStyle = '#b8b2a4'; for (let i = 0; i < 9; i++) x.fillRect(30, 240 + i * 28, 600 - (i % 3) * 120, 12);
});
const foro = new THREE.Group(); foro.position.set(0, 3, 0); Wb.add(foro);
caja(6, 4, .14, mat('#2a2a3a'), 0, 0, 0, foro);
plano(5.9, 3.93, new THREE.MeshBasicMaterial({ map: foroTex }), foro, 0, 0, .075);
const borde = new THREE.Mesh(new THREE.BoxGeometry(6.2, 4.2, .08), new THREE.MeshBasicMaterial({ color: '#ff3cac' })); borde.position.z = -.06; foro.add(borde);
const foroLuz = new THREE.PointLight('#ff6ad0', 8, 12, 1.4); foroLuz.position.set(0, 3, 3); Wb.add(foroLuz);
const calTex = lienzo(256, 300, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 300); x.fillStyle = '#c8102e'; x.fillRect(0, 0, 256, 90); x.fillStyle = '#fff'; x.font = '900 64px Arial'; x.textAlign = 'center'; x.fillText('AGO', 128, 70); x.fillStyle = '#1b1b2a'; x.font = '900 92px Arial'; x.fillText('2011', 128, 220); });
const cal = caja(1.3, 1.5, .3, [mat('#ddd'), mat('#ddd'), mat('#ddd'), mat('#ddd'), new THREE.MeshBasicMaterial({ map: calTex }), mat('#ddd')], -3.8, 1.1, 1.6, Wb);
cal.rotation.y = .35;
const cubitos = [];
for (let i = 0; i < 14; i++) { const c = caja(.4, .5, .06, mat(['#5fd6ff', '#ff5fa8', '#ffd23f'][i % 3], { emissive: ['#1a5a7a', '#7a1a4a', '#7a5a00'][i % 3], emissiveIntensity: .6 }), (azar() - .5) * 16, 1 + azar() * 6, -3 - azar() * 10, Wb); c.userData.y = c.position.y; cubitos.push(c); }
const papelera = new THREE.Group(); papelera.position.set(4.2, 0, 1.8); Wb.add(papelera);
const latas = mat('#9aa3b8', { metalness: .7, roughness: .35, side: THREE.DoubleSide });
const cubo = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.0, 2.2, 32, 1, true), latas); cubo.position.y = 1.1; cubo.castShadow = true; papelera.add(cubo);
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const r = new THREE.Mesh(new THREE.BoxGeometry(.06, 2.2, .06), mat('#6a7388', { metalness: .6 })); r.position.set(Math.cos(a) * 1.13, 1.1, Math.sin(a) * 1.13); papelera.add(r); }
const fondoCubo = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), mat('#2a2a3a')); fondoCubo.rotation.x = -Math.PI / 2; fondoCubo.position.y = .05; papelera.add(fondoCubo);
const tapa = new THREE.Group(); tapa.position.set(-1.3, 2.2, 0); papelera.add(tapa);
const tapaM = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, .12, 32), latas); tapaM.position.x = 1.3; tapa.add(tapaM);
caja(.5, .14, .14, mat('#6a7388'), 1.3, .12, 0, tapa);
const papLuz = new THREE.PointLight('#9fe0ff', 4, 8, 1.4); papLuz.position.set(4, 3.5, 4); Wb.add(papLuz);
const N_ESC = 46;
const discosEsc = new THREE.InstancedMesh(new THREE.CircleGeometry(.28, 24), discoMat, N_ESC); Wb.add(discosEsc);
const esc = Array.from({ length: N_ESC }, () => ({ vx: (azar() - .5) * 7, vy: 5 + azar() * 6, vz: (azar() - .2) * 6, d: azar() * .3, r: azar() * 6 }));

// ═════════════ 4. LA MONTAÑA DE COMPUTADORAS ═════════════
const P = grupo.pcs;
esferaCielo(P, cielo([[0, '#0a0420'], [.5, '#3a1a6a'], [.62, '#ff6a8a'], [1, '#ff6a8a']], 160));
plano(110, 110, mat('#ffffff', { map: pintada('#2a1a4a', ['#1a0a3a', '#3a2a6a'], 300, 10) }), P, 0, 0, 0, -Math.PI / 2);
const pantallaPC = new THREE.MeshBasicMaterial({ map: descargaTex });
const beige = mat('#d8cfb8');
let y0 = 0;
[5, 4, 3, 2, 1].forEach((n, piso) => {
  for (let i = 0; i < n; i++) for (const z of [0, -1.0]) {
    if (z < 0 && piso > 2) continue;
    const x = (i - (n - 1) / 2) * 1.0 + (azar() - .5) * .08;
    const m = caja(.92, .76, .82, beige, x, y0 + .38, z, P); m.rotation.y = (azar() - .5) * .25;
    plano(.72, .54, pantallaPC, m, 0, .02, .415);
  }
  y0 += .76;
});
const CIMA = y0;
const flechas = [];
for (let i = 0; i < 14; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(.22, .5, 4), mat('#5fff7a', { emissive: '#1a9a2a', emissiveIntensity: .8 })); f.rotation.x = Math.PI; f.userData = { x: (azar() - .5) * 5, z: .6 - azar() * 1.6, f: azar() * 4 }; P.add(f); flechas.push(f); }
for (let i = 0; i < 12; i++) {
  const x = -16 + i * 3 + (azar() - .5), z = -12 - azar() * 8, h = 1.5 + azar() * 2.5;
  caja(2, h, 2, mat('#3a2a5a'), x, h / 2, z, P);
  const tj = new THREE.Mesh(new THREE.ConeGeometry(1.6, 1, 4), mat('#5a2a4a')); tj.position.set(x, h + .5, z); tj.rotation.y = Math.PI / 4; P.add(tj);
  plano(.5, .5, new THREE.MeshBasicMaterial({ color: '#ff3b4e' }), P, x - .4, h * .6, z + 1.01); plano(.5, .5, new THREE.MeshBasicMaterial({ color: '#ffd23f' }), P, x + .4, h * .6, z + 1.01);
}
const lunaP = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), new THREE.MeshBasicMaterial({ color: '#ffe9e0', fog: false })); lunaP.position.set(9, 14, -36); P.add(lunaP);
const pcLuz = new THREE.PointLight('#5f8aff', 10, 14, 1.3); pcLuz.position.set(0, 3, 4); P.add(pcLuz);

// ═════════════ 5. EL MUNDO DE BLOQUES ═════════════
const B = grupo.blox;
esferaCielo(B, cielo([[0, '#2a4aa8'], [.35, '#6a8ae0'], [.55, '#ff9a6a'], [.64, '#ffd08a'], [1, '#ffd08a']]));
const bloques = { pasto: [], tierra: [] };
for (let i = -22; i <= 22; i++) for (let j = -18; j <= 26; j++) {
  const llano = Math.abs(i) < 6 && j > -10 && j < 8 || j >= 8 && Math.abs(i) < 12;
  const h = llano ? 0 : Math.max(0, Math.round((Math.sin(i * .45) + Math.cos(j * .38) + 1.2) * 1.1 + (azar() - .5)));
  for (let k = -1; k <= h - 1; k++) bloques[k === h - 1 ? 'pasto' : 'tierra'].push([i, k + .5, j]);
}
const textoBloque = (base, mancha, borde_) => mat('#ffffff', { map: lienzo(64, 64, (x) => { x.fillStyle = base; x.fillRect(0, 0, 64, 64); x.fillStyle = mancha; for (let i = 0; i < 30; i++) x.fillRect(azar() * 64, azar() * 64, 6, 6); x.strokeStyle = borde_; x.lineWidth = 3; x.strokeRect(0, 0, 64, 64); }) });
const matBloque = { pasto: textoBloque('#5fd64a', '#4ab83a', '#2f7a22'), tierra: textoBloque('#9a6a3a', '#7a4a24', '#5a3418') };
const cuboGeo = new THREE.BoxGeometry(1, 1, 1);
for (const tipo of ['pasto', 'tierra']) {
  const lista = bloques[tipo];
  const im = new THREE.InstancedMesh(cuboGeo, matBloque[tipo], lista.length); im.castShadow = im.receiveShadow = true;
  const o = new THREE.Object3D(); lista.forEach(([x, y, z], i) => { o.position.set(x, y - 1, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  B.add(im);
}
function arbolBloque(x, z) {
  caja(.5, 2, .5, mat('#7a4a24'), x, 1, z, B);
  caja(2, 1.6, 2, mat('#2f9a3a'), x, 2.6, z, B); caja(1.2, .8, 1.2, mat('#3fbf4a'), x, 3.6, z, B);
}
[[-7, 4], [7, 5], [-8, -4], [8, -6], [-5, -9], [5, -9], [10, 1], [-11, 0]].forEach(([x, z]) => arbolBloque(x, z));
caja(3.5, 2.4, 3, mat('#c98a52'), -2.5, 1.2, -6, B); const techoB = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.4, 4), mat('#c9364c')); techoB.position.set(-2.5, 3.1, -6); techoB.rotation.y = Math.PI / 4; B.add(techoB);
caja(.8, 1.4, .1, mat('#5a3418'), -2.5, .7, -4.48, B);
const cartelTex = lienzo(1024, 384, (x) => { x.fillStyle = '#14060a'; x.fillRect(0, 0, 1024, 384); x.strokeStyle = '#ff1f3d'; x.lineWidth = 16; x.strokeRect(16, 16, 992, 352); x.fillStyle = '#ff1f3d'; x.font = '900 132px Arial'; x.textAlign = 'center'; x.fillText('THE DISASTER', 512, 238); });
caja(.3, 4.5, .3, mat('#5a3418'), -2.6, 2.25, -9, B); caja(.3, 4.5, .3, mat('#5a3418'), 2.6, 2.25, -9, B);
plano(5.6, 2.1, new THREE.MeshBasicMaterial({ map: cartelTex }), B, 0, 4.1, -8.84);
const solB = new THREE.Mesh(new THREE.CircleGeometry(4, 40), new THREE.MeshBasicMaterial({ color: '#fff0b0', fog: false })); solB.position.set(-6, 7, -42); B.add(solB);
const N_LLUVIA = 320;
const lluvia = new THREE.InstancedMesh(new THREE.CircleGeometry(.3, 24), discoMat, N_LLUVIA); B.add(lluvia);
const gotas = Array.from({ length: N_LLUVIA }, () => ({ x: (azar() - .5) * 26, z: 6 - azar() * 22, y0: 14 + azar() * 10, ini: 58.4 + azar() * 2.2, v: 7 + azar() * 4, r: azar() * 6, s: 1 + azar() * .6 }));
const tmp = new THREE.Object3D();

// ───────── Luces (cambian según el lugar) ─────────
const hemi = new THREE.HemisphereLight('#8a7fe0', '#4a2030', 1.3); escena.add(hemi);
const sol1 = new THREE.DirectionalLight('#9fb8ff', 1.4); sol1.castShadow = true; sol1.shadow.mapSize.set(2048, 2048); escena.add(sol1); escena.add(sol1.target);
const contra = new THREE.DirectionalLight('#ff5fa8', .6); escena.add(contra); escena.add(contra.target);
const col = (a) => new THREE.Color(a);
const mezcla = (a, b, u) => col(a).lerp(col(b), u);
// cuánto se ha oscurecido el nivel (0 de día, 1 de noche roja)
const oscuro = (t) => suave((t - 13.6) / 1.3) * .55 + suave((t - 15.4) / 1.4) * .25 + suave((t - 18.0) / 1.0) * .2;
function luces(lugar, t) {
  const o = LUG[lugar];
  let L;
  if (lugar === 'cuarto') L = { cielo: '#1a1030', niebla: ['#2a1840', 7, 16], hemi: ['#8a7fe0', '#4a2030', 1.3], sol: ['#9fb8ff', 1.4, [-3, 4, 1]], contra: ['#ff5fa8', .6], caja: 4, exp: 1.25 };
  else if (lugar === 'nivel') {
    const os = oscuro(t);
    L = { cielo: mezcla('#bfe6ff', '#1a0004', os), niebla: [mezcla('#cfeaff', '#2a0006', os), 22 - os * 12, 70 - os * 40],
      hemi: [mezcla('#cfe8ff', '#5a1020', os), mezcla('#5a8a3a', '#1a0004', os), 1.5 - os * .8], sol: [mezcla('#fff1c8', '#ff3a3a', os), 2.4 - os * 1.4, [-8, 14, 8]], contra: [mezcla('#ffd0a0', '#ff0022', os), .5 + os * .9], caja: 16, exp: 1.25 - os * .25 };
  } else if (lugar === 'web') L = { cielo: '#0a0424', niebla: ['#0a0630', 10, 40], hemi: ['#7a6aff', '#2a0a3a', 1.1], sol: ['#c8a0ff', 1.2, [-4, 8, 6]], contra: ['#ff3cac', 1.0], caja: 10, exp: 1.2 };
  else if (lugar === 'pcs') L = { cielo: '#120a2a', niebla: ['#2a1440', 12, 44], hemi: ['#8a7aff', '#2a1030', 1.1], sol: ['#ffb0c8', 1.3, [6, 10, 6]], contra: ['#ff5f7a', .9], caja: 10, exp: 1.2 };
  else L = { cielo: '#ffb07a', niebla: ['#ffc08a', 22, 70], hemi: ['#ffe0c0', '#4a6a2a', 1.4], sol: ['#ffc07a', 2.6, [-10, 9, -14]], contra: ['#7a9aff', .7], caja: 16, exp: 1.2 };
  escena.background = col(L.cielo);
  escena.fog.color = col(L.niebla[0]); escena.fog.near = L.niebla[1]; escena.fog.far = L.niebla[2];
  hemi.color = col(L.hemi[0]); hemi.groundColor = col(L.hemi[1]); hemi.intensity = L.hemi[2];
  sol1.color = col(L.sol[0]); sol1.intensity = L.sol[1];
  sol1.position.set(o.x + L.sol[2][0], L.sol[2][1], o.z + L.sol[2][2]); sol1.target.position.set(o.x, 0, o.z - (lugar === 'nivel' ? 6 : 0));
  const sc = sol1.shadow.camera; if (sc.right !== L.caja) { Object.assign(sc, { left: -L.caja, right: L.caja, top: L.caja, bottom: -L.caja, near: .5, far: 60 }); sc.updateProjectionMatrix(); }
  contra.color = col(L.contra[0]); contra.intensity = L.contra[1]; contra.position.set(o.x + 4, 3, o.z - 5); contra.target.position.copy(o);
  renderer.toneMappingExposure = L.exp;
}

// ───────── Personajes 2D puestos en el mundo ─────────
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const corre = (t, v = 16) => ({ paso: Math.sin(t * v), salto: Math.abs(Math.sin(t * v)) * 10, inclinar: -6 });
const ACTORES = [
  { pj: 'tomCD', lugar: 'cuarto', alto: 1.55, ver: [[0, 2.0], [27.1, 30.4]], pie: () => v3(-.95, 0, -.75),
    estado: (t) => ({ t, conCD: t < 4.75,
      cara: t < 1.2 ? 'normal' : t < 3.9 ? 'pensando' : t >= 29.3 ? 'sorpresa' : 'normal',
      pose: PJ.poseEn([{ desde: 0, pose: 'explica' }, { desde: 1.3, pose: 'senala' }, { desde: 27.1, pose: 'normal' }, { desde: 29.4, pose: 'susto' }], t) }),
    papel: (t) => suave((t - 29.5) / .8) },
  { pj: 'kyle', lugar: 'cuarto', alto: 1.55, ver: [[27.1, 30.4]], pie: () => v3(-.15, 0, -.35),
    estado: (t) => ({ t, cara: t < 29.3 ? 'normal' : 'sorpresa', pose: PJ.poseEn([{ desde: 27, pose: 'cruza' }, { desde: 29.16, pose: 'senalaIzq' }, { desde: 29.5, pose: 'susto' }], t) }),
    papel: (t) => suave((t - 29.6) / .8) },
  { pj: 'mascota', lugar: 'nivel', alto: 1.25, ver: [[8.6, 18.25]], pie: (t) => v3(0, 0, 5 - suave((t - 12.0) / 2.2) * 8),
    estado: (t) => ({ t, cara: t < 13.9 ? 'feliz' : t < 16 ? 'normal' : 'pensando', pose: t < 11.9 ? 'arriba' : 'brazos', ...(ventana(t, 12.0, 14.2) ? corre(t) : {}) }) },
  { pj: 'mascotaExe', lugar: 'nivel', alto: 1.25, ver: [[18.25, 21.0]], pie: () => v3(0, 0, -3), estado: (t) => ({ t, pose: 'grita', cara: 'malvado' }) },
  { pj: 'mascotaExe', lugar: 'nivel', alto: 1.25, ver: [[22.25, 22.85]], pie: () => v3(1.9, 0, -8.4), estado: (t) => ({ t, pose: 'golpea', cara: 'malvado' }) },
  { pj: 'mascotaExe', lugar: 'nivel', alto: 1.25, ver: [[22.85, 23.5]], pie: () => v3(-1.7, 0, -14.4), estado: (t) => ({ t, pose: 'golpea', cara: 'malvado' }) },
  { pj: 'mascotaExe', lugar: 'nivel', alto: 1.25, ver: [[23.5, 24.3]], pie: () => v3(1.6, 0, -20.2), estado: (t) => ({ t, pose: 'golpea', cara: 'malvado' }) },
  { pj: 'mascotaExe', lugar: 'nivel', alto: 1.25, ver: [[24.3, 27.12]], pie: () => v3(0, 0, -24), estado: (t) => ({ t, pose: 'arriba', cara: 'malvado' }) },
  { pj: 'zorrito', lugar: 'nivel', alto: 1.15, ver: [[20.8, 27.12]], pie: () => v3(1.0, 0, -7.4), estado: (t) => ({ t, cara: t < 22.3 ? 'normal' : 'susto', pose: t < 22.3 ? 'normal' : 'susto' }), apagado: (t) => suave((t - 22.5) / .35) },
  { pj: 'equidna', lugar: 'nivel', alto: 1.25, ver: [[20.8, 27.12]], pie: () => v3(-1.0, 0, -14), estado: (t) => ({ t, cara: t < 22.9 ? 'enojo' : 'susto', pose: t < 22.9 ? 'cruza' : 'susto' }), apagado: (t) => suave((t - 23.1) / .35) },
  { pj: 'doctor', lugar: 'nivel', alto: 1.35, ver: [[20.8, 27.12]], pie: () => v3(.9, 0, -20.5), estado: (t) => ({ t, cara: t < 23.54 ? 'malvado' : 'susto', pose: t < 23.54 ? 'explica' : 'susto' }), apagado: (t) => suave((t - 23.75) / .35) },
  { pj: 'fan', lugar: 'pcs', alto: 1.25, ver: [[37.4, 44.75]], pie: () => v3(0, CIMA, 0),
    estado: (t) => ({ t, cara: t < 41 ? 'feliz' : 'malvado', pose: PJ.poseEn([{ desde: 37, pose: 'normal' }, { desde: 39.9, pose: 'arriba' }, { desde: 41.2, pose: 'explica' }], t) }) },
  ...[['#8ad65a', -1.6, 2.0], ['#38c6d9', -.5, 2.8], ['#ffd23f', .6, 2.2], ['#ff6b9a', 1.7, 2.9]].map(([c, x, z], i) => ({
    pj: 'jugador', lugar: 'blox', alto: 1.3, ver: [[49.88, 61.9]],
    pie: (t) => v3(x + Math.max(0, t - 55.5 - i * .08) * 2.1, 0, z - Math.max(0, t - 55.5) * .4),
    estado: (t) => ({ t: t + i * .3, color: c, huye: t > 55.5 ? 1 : 0 }) })),
  { pj: 'mascotaExe', lugar: 'blox', alto: 1.3, ver: [[56.7, 61.9]], pie: (t) => v3(-3.6 + Math.max(0, t - 57.4) * 1.9, 0, 1.6),
    estado: (t) => ({ t, cara: 'malvado', pose: 'golpea', ...(t > 57.4 ? corre(t, 14) : {}) }) },
];
const proyectar = (v) => {
  const atras = v.clone().applyMatrix4(camara.matrixWorldInverse).z > -.25;
  const p = v.clone().project(camara); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, z: atras ? 2 : p.z };
};
const FOTO = { centro: v3(.75, 2.04, -2.515), alto: .36 };
function pintarActores(t, lugar) {
  const o = LUG[lugar];
  const enPantalla = (pie, alto) => { const a = proyectar(pie), b = proyectar(pie.clone().add(v3(0, alto, 0))); return { a, h: a.y - b.y }; };
  const lista = [];
  if (lugar === 'cuarto') { const { a, h } = enPantalla(FOTO.centro, FOTO.alto); if (a.z < 1 && h > 4) lista.push({ d: 99, svg: `<g transform="translate(${a.x} ${a.y}) scale(${h / 470}) translate(-150 -440)">${PJ.kyle.dibujar({ t, cara: 'pensando' })}</g>` }); }
  for (const ac of ACTORES) {
    if (ac.lugar !== lugar || !ac.ver.some(([a, b]) => ventana(t, a, b))) continue;
    const pie = ac.pie(t).add(o);
    const { a, h } = enPantalla(pie, ac.alto);
    if (a.z >= 1 || h < 2 || h > H * 2.2) continue;
    const e = h / 432;
    const ap = ac.apagado ? ac.apagado(t) : 0, pa = ac.papel ? ac.papel(t) : 0;
    const op = (1 - ap * .55) * (1 - pa);
    const filtro = ap > .02 ? ' filter="url(#gris)"' : pa > .02 ? ' filter="url(#papel)"' : '';
    const d = camara.position.distanceTo(pie);
    lista.push({ d, svg: `<ellipse cx="${a.x}" cy="${a.y}" rx="${77 * e}" ry="${16 * e}" fill="#05020a" opacity="${.45 * op}"/>
      <g opacity="${op.toFixed(3)}"${filtro} transform="translate(${a.x} ${a.y - pa * 120 * e}) rotate(${pa * 14}) scale(${e}) translate(-150 -432)">${PJ[ac.pj].dibujar(ac.estado(t))}</g>` });
  }
  lista.sort((p, q) => q.d - p.d);
  $('#actores').innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
    <filter id="gris"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope=".55"/><feFuncG type="linear" slope=".55"/><feFuncB type="linear" slope=".6"/></feComponentTransfer></filter>
    <filter id="papel"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope=".4" intercept=".6"/><feFuncG type="linear" slope=".4" intercept=".58"/><feFuncB type="linear" slope=".4" intercept=".5"/></feComponentTransfer></filter>
    </defs>${lista.map((x) => x.svg).join('')}</svg>`;
}

// ───────── Cámara: posiciones atadas a las palabras ─────────
// [t, lugar, x, y, z, mirarX, mirarY, mirarZ, fov, tipo]   tipo: '' suave · 'r' rápido · 'c' barrido a otro lugar · 'f' destello a otro lugar
const TOMAS = [
  [0.00, 'cuarto', 1.3, 2.4, 3.0, -.7, 1.0, -1.2, 72],
  [0.70, 'cuarto', .4, 1.6, 1.25, -.8, 1.05, -.75, 64],
  [1.38, 'cuarto', .6, 1.9, -.2, .75, 2.15, -2.55, 58],
  [2.08, 'cuarto', .1, 2.0, -.2, .3, .95, -1.8, 66, 'r'],
  [3.36, 'cuarto', .25, 1.8, -.75, .3, .94, -1.85, 62],
  [4.06, 'cuarto', .25, 1.6, -1.05, .27, .94, -1.85, 56, 'r'],
  [4.74, 'cuarto', .2, 1.6, -.3, .95, 1.1, -2.1, 62],
  [5.50, 'cuarto', .85, 1.55, -.35, 1.0, 1.3, -2.2, 60],
  [5.95, 'cuarto', 1.0, 1.37, -1.55, 1.0, 1.36, -2.2, 56],
  [6.10, 'nivel', 0, 6.2, 13, 0, 6, 5, 62, 'f'],
  [7.30, 'nivel', .6, 6.1, 10.2, 0, 6, 5, 60],
  [8.84, 'nivel', 3.2, 2.2, 10.5, 0, 1, 3.5, 66],
  [10.74, 'nivel', 1.4, 1.3, 7.6, 0, .9, 5, 60],
  [11.70, 'nivel', -1.6, 3.0, 8.2, -.2, 2.4, 3.6, 64],
  [12.68, 'nivel', 6.5, 6.5, 10, 0, .5, -4, 66],
  [13.90, 'nivel', 2.4, 2.4, 1.0, 0, 1, -8, 66],
  [15.56, 'nivel', -2.0, 4.0, 2.2, -7.5, -.5, -5, 64, 'r'],
  [16.80, 'nivel', -1.0, 2.6, 0.6, -4, 2.1, -3.5, 62],
  [18.08, 'nivel', .5, 1.55, 0.2, 0, 1.1, -3, 58, 'r'],
  [19.18, 'nivel', .25, 1.5, -1.05, 0, 1.15, -3, 56, 'r'],
  [20.90, 'nivel', 0, 4.6, 1.5, 0, 0, -14, 66],
  [22.30, 'nivel', 2.9, 1.7, -4.6, 1.2, .8, -7.8, 60, 'r'],
  [22.90, 'nivel', -.2, 1.7, -11.2, -1.1, .8, -14.2, 60, 'r'],
  [23.54, 'nivel', 2.6, 1.7, -17.4, 1.1, .9, -20.6, 60, 'r'],
  [24.62, 'nivel', .6, 2.5, -12.6, 0, 6.5, -28, 66],
  [26.36, 'nivel', 0, 4.2, -15, 0, 8, -28, 62, 'r'],
  [27.12, 'cuarto', 1.0, 1.37, -1.55, 1.0, 1.36, -2.2, 56, 'f'],
  [27.90, 'cuarto', .9, 2.0, 2.4, -.55, 1.0, -.8, 66],
  [29.16, 'cuarto', .2, 1.6, 1.3, -.55, 1.0, -.6, 62],
  [30.28, 'web', 0, 2.6, 10, 0, 3, 0, 62, 'c'],
  [31.50, 'web', 1.2, 3.1, 6.4, 0, 3, 0, 62],
  [33.46, 'web', -1.0, 3.9, 4.4, -1.2, 3.8, 0, 62, 'r'],
  [36.10, 'web', -1.6, 2.0, 5.6, -3.8, 1.2, 1.6, 60],
  [37.42, 'pcs', 0, 3.2, 12, 0, 2.2, 0, 64, 'c'],
  [38.46, 'pcs', 6, 4.5, 8, 0, 2.5, -.4, 64],
  [39.94, 'pcs', 1.4, 5.0, 4.2, 0, 4.4, 0, 60],
  [41.04, 'pcs', -2.6, 1.8, 5.2, -.6, 1.6, 0, 62, 'r'],
  [42.36, 'pcs', 2.2, 2.4, 5.0, .4, 1.8, 0, 62],
  [43.68, 'pcs', 0, 1.6, 4.3, 0, 1.3, 0, 60, 'r'],
  [44.72, 'web', -2.4, 2.6, 9.5, 1.4, 2.4, 0, 64, 'c'],
  [46.40, 'web', 4.0, 4.2, 9.0, 2.6, 1.8, 1, 64],
  [48.24, 'web', 5.8, 2.6, 6.6, 4.2, 1.2, 1.8, 60],
  [49.08, 'web', 6.5, 3.2, 10, 4.2, 3.5, 1.8, 66, 'r'],
  [49.88, 'blox', 0, 9, 17, 0, 1, -2, 66, 'c'],
  [51.64, 'blox', 4.5, 3.4, 9.5, 0, 1.2, 0, 64],
  [52.30, 'blox', .4, 3.2, 1.0, 0, 3.8, -8.8, 62],
  [54.52, 'blox', 0, 1.8, 7.2, 0, .9, 2.2, 62],
  [55.76, 'blox', 4.2, 2.0, 7.0, 2.6, .9, 1.6, 64],
  [56.92, 'blox', -1.6, 1.5, 5.0, -2.6, 1.0, 1.6, 60, 'r'],
  [58.16, 'blox', 0, 6.5, 14, 0, 2.5, -1, 66],
  [59.46, 'blox', 0, 13, 19, 0, .5, -3, 70],
  [61.82, 'blox', 0, 14, 20, 0, 0, -4, 72],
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
  luces(lugar, t);

  // cuarto: el CD entra en la ranura y la pantalla se enciende
  const u = suave((t - 4.75) / .55);
  disco.visible = t >= 4.75 && t < 5.35;
  disco.position.set(-.55 + u * 1.73, 1.2 - u * .18, -.75 - u * 1.16);
  disco.rotation.set(-Math.PI / 2 * u, t * 4, 0);
  const enc = t > 27 ? 1 : suave((t - 5.32) / .3);
  const mapa = t > 27 ? diosPantalla : tituloTex;
  if (pantallaLuz.map !== mapa) { pantallaLuz.map = mapa; pantallaLuz.needsUpdate = true; }
  pantallaLuz.color.set(Math.floor(t * 24) % 5 === 0 ? '#9a9ac0' : '#ffffff').lerp(col('#05070c'), 1 - enc);
  luzPantalla.color.set(t > 27 ? '#ff2a3a' : '#5fb7ff');
  luzPantalla.intensity = enc * (6 + Math.sin(t * 40) * 1.5);
  luzLamp.intensity = 3.5 + Math.sin(t * 13) * .2;
  polvo.rotation.y = t * .05;

  // nivel
  const os = oscuro(t);
  cieloNivelMat.color = mezcla('#ffffff', '#3a0008', os);
  sol.material.color = mezcla('#fff1a0', '#ff2a2a', os);
  nubeMat.color = mezcla('#ffffff', '#2a0a10', os); nubeMat.emissive = mezcla('#ffffff', '#3a0008', os);
  const rojo = suave((t - 15.5) / .7);
  aguaMat.color = mezcla('#2fa8ff', '#b0001a', rojo); aguaMat.emissive = mezcla('#0a3a7a', '#5a0008', rojo);
  monedas.forEach((m, i) => { m.rotation.z = t * 3 + i; m.visible = t < 17.5; });
  discoGigante.visible = t < 9.2; discoGigante.rotation.z = -t * 1.2; discoGigante.position.y = 6 + Math.sin(t * 2) * .15;
  const def = suave((t - 17.0) / .5);
  notas.forEach((s, i) => {
    const b = s.userData.base;
    s.visible = t > 11.3 && t < 18.2;
    s.position.set(b.x + Math.sin(t * 2 + i) * .15 + def * Math.sin(t * 23 + i) * .25, b.y + Math.sin(t * 2.6 + i * 1.7) * .2, b.z);
    s.material.rotation = Math.sin(t * 3 + i) * .3 + def * Math.sin(t * 17 + i) * 1.4;
    s.material.color = mezcla(['#ffd23f', '#ff5fa8', '#5fd6ff', '#8aff6a'][i % 4], '#ff1030', def);
    s.scale.set(.55 * (1 + def * .6 * Math.sin(t * 31 + i)), .55 * (1 - def * .4 * Math.sin(t * 27 + i)), 1);
  });
  nubes.forEach((g, i) => { g.rotation.y = Math.sin(t * .1 + i) * .1; });
  diosMat.opacity = suave((t - 24.96) / .35) * (.85 + Math.sin(t * 37) * .15);

  // internet: la página cae en la papelera; la papelera escupe los CD
  const caida = suave((t - 46.9) / 1.0);
  foro.visible = caida < 1;
  foro.position.set(caida * 4.2, 3 - caida * 1.4 + Math.sin(caida * Math.PI) * 1.6, caida * 1.8);
  foro.rotation.set(-caida * 1.4, -caida * .8, caida * .6); foro.scale.setScalar(1 - caida * .78);
  foroLuz.intensity = 8 * (1 - caida * .7);
  tapa.rotation.z = t < 48.2 ? -1.9 : t < 49.0 ? -1.9 * (1 - suave((t - 48.3) / .25)) : -2.3 * suave((t - 49.0) / .15);
  cubitos.forEach((cb, i) => { cb.rotation.y = t * .6 + i; cb.position.y = cb.userData.y + Math.sin(t * 1.3 + i) * .2; });
  cal.position.y = 1.1 + Math.sin(t * 1.5) * .06;
  const te = t - 49.05;
  for (let i = 0; i < N_ESC; i++) {
    const g = esc[i], tt = te - g.d;
    if (tt <= 0) tmp.position.set(0, -50, 0); else tmp.position.set(4.2 + g.vx * tt, 1.8 + g.vy * tt - 4.9 * tt * tt, 1.8 + g.vz * tt);
    tmp.rotation.set(g.r + tt * 7, g.r * 2 + tt * 5, 0); tmp.scale.setScalar(1); tmp.updateMatrix(); discosEsc.setMatrixAt(i, tmp.matrix);
  }
  discosEsc.instanceMatrix.needsUpdate = true;

  // montaña de computadoras: descarga → nivel oscuro → ojos
  const mapaPC = t < 41.0 ? descargaTex : t < 43.4 ? nivelOscuroTex : ojosTex;
  if (pantallaPC.map !== mapaPC) { pantallaPC.map = mapaPC; pantallaPC.needsUpdate = true; }
  pantallaPC.color.set(Math.floor(t * 20) % 9 === 0 ? '#c0c0c0' : '#ffffff');
  pcLuz.color = t < 41.0 ? col('#5f8aff') : col('#ff2a3a');
  flechas.forEach((f) => { const k = (t * 1.6 + f.userData.f) % 4; f.position.set(f.userData.x, CIMA + 5 - k * 2, f.userData.z); f.visible = t < 41.2 && f.position.y > .5; });

  // mundo de bloques: lluvia de CD
  for (let i = 0; i < N_LLUVIA; i++) {
    const g = gotas[i], tt = t - g.ini;
    const y = tt <= 0 ? -50 : Math.max(.03 + (i % 7) * .012, g.y0 - g.v * tt);
    const enSuelo = y < .2 && tt > 0;
    tmp.position.set(g.x, y, g.z);
    tmp.rotation.set(enSuelo ? -Math.PI / 2 : g.r + tt * 6, enSuelo ? 0 : g.r + tt * 4, enSuelo ? g.r : 0);
    tmp.scale.setScalar(g.s); tmp.updateMatrix(); lluvia.setMatrixAt(i, tmp.matrix);
  }
  lluvia.instanceMatrix.needsUpdate = true;

  // barridos (cambio de lugar sin corte seco) y destellos
  let blur = 0, corrido = 0, blanco = 0;
  for (const k of CORTES) {
    const dt = t - k.t;
    if (k.corte === 'c') { const a = Math.max(0, 1 - Math.abs(dt) / .16); blur = Math.max(blur, a * 26); corrido += a * (dt < 0 ? -1 : 1) * 140; }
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

// golpes: destello rojo y temblor
const golpe = (t, f) => {
  tl.fromTo('#destello', { opacity: .55 * f }, { opacity: 0, duration: .3, ease: 'power2.out', immediateRender: false }, t);
  [[20, -12], [-15, 10], [10, -6], [-5, 3], [0, 0]].forEach(([x, y], i) => tl.set('#temblor', { x: x * f, y: y * f }, t + i * .035));
};
[[4.06, 1], [5.3, .35], [16.2, .5], [18.3, 1], [19.18, .6], [22.45, .6], [23.05, .6], [23.7, .6], [26.36, 1.1], [29.6, .4], [43.7, .8], [47.58, .6], [49.08, .7], [56.92, 1], [61.34, .8]].forEach(([t, f]) => golpe(t, f));

// ───────── Letras: una palabra a la vez ─────────
const ROJAS = new Set(['CD', 'Kyle', 'nota', 'destrúyelo.', 'computadora.', 'Sonic.exe,', 'azul,', 'oscuro.', 'roja,', 'deformó', 'negros', 'sangrar.', 'Tails,', 'Knuckles', 'Eggman.', 'Dios.', 'verdad.', 'existen.', 'creepypasta,', 'JC-the-Hyena', '2011.', 'famoso', '2012', 'sangran.', '2014,', 'borró', 'tarde.', 'Roblox', 'Disaster,', 'monstruo.', 'destruir', 'juegos.']);
const PAL = window.TIEMPOS.map((p) => [p.palabra === 'destrúyelo.' ? '¡DESTRÚYELO!' : p.palabra, p.ini, ROJAS.has(p.palabra)]);
PAL.forEach((p, i) => { if (i && p[1] < PAL[i - 1][1] + .06) p[1] = PAL[i - 1][1] + .06; });   // palabras pegadas: una tras otra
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
