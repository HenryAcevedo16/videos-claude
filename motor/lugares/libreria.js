// LA LIBRERÍA · donde el viejo comandante trabaja después de la guerra (solo se ve unos 4 s).
// Un cuarto cálido lleno de libros, con mostrador, ventana, escalera, lámparas colgando y polvo en el aire.
// Se construye lejos de la selva (origen = x 100) para que las dos vivan en el mismo mundo: ver onoda_mundo.js.
// La luz del interior es el ambiente "interior" de luz.js.
//
// marcas (ya con la posición del mundo): lib_puerta, lib_entrada (fuera, frente a la puerta), lib_estantes, lib_mostrador,
// lib_comandante (detrás del mostrador), lib_libros, lib_ventana, lib_lampara, lib_escalera, lib_cartel, lib_centro, lib_frente (delante del mostrador)
import * as THREE from 'three';
import { azar, mate, pieza, brillo } from '../util.js';
import { materialTextura as tex } from '../texturas.js';

const COLORES_LIBRO = [0x8a2a22, 0xa8392a, 0x2c4a7a, 0x3a6a4a, 0x6a4a2a, 0xc9a45a, 0x5a2a4a, 0x2a2a38, 0xb87a38, 0x4a6a8a, 0xd9cfae, 0x7a2f3a, 0x3f5a3a];

const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const textura = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

function texAlfombra() {
  return textura(lienzo(256, 192, (x, w, h) => {
    x.fillStyle = '#8a2430'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#e0b860'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20);
    x.strokeStyle = '#d9a040'; x.lineWidth = 2; x.strokeRect(22, 22, w - 44, h - 44);
    x.fillStyle = '#5a1620'; x.beginPath(); x.moveTo(w / 2, 40); x.lineTo(w - 50, h / 2); x.lineTo(w / 2, h - 40); x.lineTo(50, h / 2); x.closePath(); x.fill();
    x.strokeStyle = '#e0b860'; x.lineWidth = 3; x.stroke();
    x.fillStyle = '#e0b860'; x.beginPath(); x.arc(w / 2, h / 2, 12, 0, 6.3); x.fill();
    for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${Math.random() < 0.5 ? '255,220,180' : '30,0,0'},.08)`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  }));
}
function texCartel() {   // un libro abierto sobre fondo verde oscuro (un cartel sin letras)
  return textura(lienzo(256, 200, (x, w, h) => {
    x.fillStyle = '#23402f'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#d9b862'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#f3ead2'; x.strokeStyle = '#111'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(128, 66); x.quadraticCurveTo(80, 44, 34, 60); x.lineTo(34, 148); x.quadraticCurveTo(80, 132, 128, 156); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(128, 66); x.quadraticCurveTo(176, 44, 222, 60); x.lineTo(222, 148); x.quadraticCurveTo(176, 132, 128, 156); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = '#8a7a58'; x.lineWidth = 2;
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(48, 76 + i * 14); x.lineTo(112, 80 + i * 14); x.moveTo(144, 80 + i * 14); x.lineTo(208, 76 + i * 14); x.stroke(); }
  }));
}

export function crearLibreria({ origen = new THREE.Vector3(100, 0, 0), semilla = 5 } = {}) {
  const R = azar(semilla), g = new THREE.Group(), animar = [];
  g.position.copy(origen);
  const W = 9, D = 7, H = 3.6, P = 3.5;           // ancho, fondo, alto, y mitad del fondo (donde está la puerta)
  const madera = tex('madera', { color: 0xc9915a, rep: [3, 1] }), maderaOscura = mate(0x4a2e18, { roughness: 0.9 });
  const estuco = tex('estuco', { color: 0xecd2a2, rep: [3, 1.4] });

  // ---- suelo, techo y calle ----
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(W, D), tex('madera', { color: 0xd9a56a, rep: [4, 3], relieve: 0.04 })); piso.rotation.x = -Math.PI / 2; piso.position.y = 0.004; piso.receiveShadow = true; g.add(piso);
  const calle = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), tex('piedra', { color: 0xb9ab95, rep: [14, 9] })); calle.rotation.x = -Math.PI / 2; calle.position.set(0, -0.03, P + 20); g.add(calle);
  const acera = pieza(new THREE.BoxGeometry(W + 4, 0.12, 2.4), tex('piedra', { rep: [5, 0.6] }), 0, 0.0, P + 1.2); g.add(acera);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mate(0xe6c898)); techo.rotation.x = Math.PI / 2; techo.position.y = H; g.add(techo);
  for (const z of [-2.6, 0, 2.6]) g.add(pieza(new THREE.BoxGeometry(W, 0.22, 0.26), maderaOscura, 0, H - 0.11, z));
  g.add(pieza(new THREE.BoxGeometry(W + 0.8, 0.24, D + 0.8), tex('tejas', { color: 0xb5543a, rep: [5, 3] }), 0, H + 0.14, 0));

  // ---- paredes (la del frente tiene la puerta; la de la izquierda, la ventana) ----
  const ladrillo = tex('ladrillo', { rep: [4, 0.5] });
  const muro = (w, h, d, x, y, z) => g.add(pieza(new THREE.BoxGeometry(w, h, d), estuco, x, y, z));
  muro(W, H, 0.3, 0, H / 2, -D / 2);                                              // fondo
  muro(0.3, H, D, W / 2, H / 2, 0);                                               // derecha
  const PUERTA = 1.5, ALTO_P = 2.5, lado = (W - PUERTA) / 2;                      // frente con puerta
  muro(lado, H, 0.3, -(PUERTA / 2 + lado / 2), H / 2, P); muro(lado, H, 0.3, PUERTA / 2 + lado / 2, H / 2, P);
  muro(PUERTA, H - ALTO_P, 0.3, 0, ALTO_P + (H - ALTO_P) / 2, P);
  g.add(pieza(new THREE.BoxGeometry(W + 0.2, 0.5, 0.34), ladrillo, 0, 0.25, P + 0.02));    // zócalo de ladrillo afuera
  g.add(pieza(new THREE.BoxGeometry(0.12, ALTO_P, 0.4), maderaOscura, -PUERTA / 2, ALTO_P / 2, P), pieza(new THREE.BoxGeometry(0.12, ALTO_P, 0.4), maderaOscura, PUERTA / 2, ALTO_P / 2, P), pieza(new THREE.BoxGeometry(PUERTA + 0.24, 0.14, 0.4), maderaOscura, 0, ALTO_P + 0.07, P));
  const hoja = pieza(new THREE.BoxGeometry(PUERTA, ALTO_P - 0.1, 0.07), tex('madera', { color: 0x8a5a30, rep: [1, 1] }), 0, 0, 0);
  const bisagra = new THREE.Group(); bisagra.position.set(-PUERTA / 2, (ALTO_P - 0.1) / 2, P); hoja.position.set(PUERTA / 2, 0, 0); bisagra.add(hoja); bisagra.rotation.y = 1.5; g.add(bisagra);
  const VZ = 1.5, VY0 = 1.05, VY1 = 2.75;                                         // ventana en la pared izquierda
  const lz = (D - VZ) / 2;
  muro(0.3, H, lz, -W / 2, H / 2, -(VZ / 2 + lz / 2)); muro(0.3, H, lz, -W / 2, H / 2, VZ / 2 + lz / 2);
  muro(0.3, VY0, VZ, -W / 2, VY0 / 2, 0); muro(0.3, H - VY1, VZ, -W / 2, VY1 + (H - VY1) / 2, 0);
  const cristal = new THREE.Mesh(new THREE.PlaneGeometry(VZ, VY1 - VY0), new THREE.MeshBasicMaterial({ color: 0xffe3a6 }));
  cristal.rotation.y = Math.PI / 2; cristal.position.set(-W / 2 - 0.02, (VY0 + VY1) / 2, 0); g.add(cristal);
  g.add(pieza(new THREE.BoxGeometry(0.1, VY1 - VY0, 0.05), maderaOscura, -W / 2 + 0.14, (VY0 + VY1) / 2, 0));   // travesaño vertical
  g.add(pieza(new THREE.BoxGeometry(0.1, 0.05, VZ), maderaOscura, -W / 2 + 0.14, (VY0 + VY1) / 2, 0));          // travesaño horizontal
  for (const y of [VY0, VY1]) g.add(pieza(new THREE.BoxGeometry(0.2, 0.06, VZ + 0.16), maderaOscura, -W / 2 + 0.14, y, 0));
  g.add(pieza(new THREE.BoxGeometry(0.3, 0.05, VZ + 0.3), tex('madera', { rep: [1, 1] }), -W / 2 + 0.2, VY0 - 0.04, 0));
  // macetas en el alféizar
  for (const dz of [-0.4, 0.35]) { g.add(pieza(new THREE.CylinderGeometry(0.1, 0.08, 0.16, 10), mate(0xc0623a), -W / 2 + 0.22, VY0 + 0.06, dz)); const h = pieza(new THREE.SphereGeometry(0.15, 8, 6), mate(0x3c8f4e), -W / 2 + 0.22, VY0 + 0.26, dz); h.scale.y = 0.8; g.add(h); }
  // cartel de la tienda (afuera, junto a la puerta)
  const cartel = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.86), new THREE.MeshBasicMaterial({ map: texCartel() })); cartel.position.set(2.6, 2.7, P + 0.2); g.add(cartel);
  g.add(pieza(new THREE.BoxGeometry(1.22, 0.98, 0.08), maderaOscura, 2.6, 2.7, P + 0.16));
  // un banco y cajas con libros afuera
  g.add(pieza(new THREE.BoxGeometry(1.4, 0.08, 0.4), tex('madera', { rep: [1, 1] }), -2.6, 0.5, P + 1.0), pieza(new THREE.BoxGeometry(0.08, 0.5, 0.36), maderaOscura, -3.2, 0.25, P + 1.0), pieza(new THREE.BoxGeometry(0.08, 0.5, 0.36), maderaOscura, -2.0, 0.25, P + 1.0));
  for (let i = 0; i < 5; i++) g.add(pieza(new THREE.BoxGeometry(0.3, 0.06 + R() * 0.04, 0.22), mate(COLORES_LIBRO[i * 2 % 13]), -2.8 + i * 0.01, 0.57 + i * 0.08, P + 1.0));

  // ---- estantes con libros en tres paredes ----
  const listaLibros = [];
  function pared(len, rot, x, z, hueco = null) {
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = rot; g.add(p);
    const alto = 3.1, filas = 6;
    p.add(pieza(new THREE.BoxGeometry(len, alto, 0.06), maderaOscura, 0, alto / 2, 0.03));
    const montantes = Math.max(2, Math.round(len / 1.5) + 1);
    for (let i = 0; i < montantes; i++) { const u = -len / 2 + (len * i) / (montantes - 1); if (hueco && u > hueco[0] - 0.05 && u < hueco[1] + 0.05 && i !== 0 && i !== montantes - 1) continue; p.add(pieza(new THREE.BoxGeometry(0.06, alto, 0.34), maderaOscura, u, alto / 2, 0.17)); }
    for (let r = 0; r < filas; r++) {
      const y = 0.12 + r * 0.58;
      if (!hueco) p.add(pieza(new THREE.BoxGeometry(len, 0.04, 0.34), maderaOscura, 0, y, 0.17));
      else { p.add(pieza(new THREE.BoxGeometry(hueco[0] + len / 2, 0.04, 0.34), maderaOscura, (-len / 2 + hueco[0]) / 2, y, 0.17), pieza(new THREE.BoxGeometry(len / 2 - hueco[1], 0.04, 0.34), maderaOscura, (hueco[1] + len / 2) / 2, y, 0.17)); }
      if (r === filas - 1) continue;
      let u = -len / 2 + 0.08;
      while (u < len / 2 - 0.1) {
        if (hueco && u > hueco[0] - 0.05 && u < hueco[1] + 0.05) { u = hueco[1] + 0.08; continue; }
        const w = 0.05 + R() * 0.07, h = 0.26 + R() * 0.14, d = 0.2 + R() * 0.08;
        if (R() < 0.05) { u += 0.18; continue; }
        const inclinado = R() < 0.05 ? (R() < 0.5 ? 0.28 : -0.28) : 0;
        const c = new THREE.Vector3(u + w / 2, y + 0.02 + h / 2, 0.06 + d / 2 + 0.03);
        // posición en el mundo local de la pared → se convierte a coordenadas del grupo `g`
        const q = new THREE.Vector3(c.x, c.y, c.z).applyAxisAngle(new THREE.Vector3(0, 1, 0), rot).add(new THREE.Vector3(x, 0, z));
        listaLibros.push({ p: [q.x, q.y, q.z], s: [w, h, d], ry: rot, rz: inclinado, c: COLORES_LIBRO[Math.floor(R() * COLORES_LIBRO.length)] });
        u += w + 0.004 + (inclinado ? 0.12 : 0);
      }
    }
  }
  pared(W - 0.5, 0, 0, -D / 2 + 0.15);                                  // fondo
  pared(D - 0.5, Math.PI / 2, -W / 2 + 0.15, 0, [-VZ / 2 - 0.1, VZ / 2 + 0.1]);   // izquierda (con hueco para la ventana)
  pared(D - 0.5, -Math.PI / 2, W / 2 - 0.15, 0);                        // derecha
  const libroIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mate(0xffffff, { roughness: 0.75 }), listaLibros.length);
  { const d = new THREE.Object3D(), col = new THREE.Color();
    listaLibros.forEach((o, i) => { d.position.set(...o.p); d.rotation.set(0, o.ry, o.rz); d.scale.set(...o.s); d.updateMatrix(); libroIM.setMatrixAt(i, d.matrix); libroIM.setColorAt(i, col.set(o.c)); });
    libroIM.frustumCulled = false; libroIM.receiveShadow = true; g.add(libroIM); }

  // ---- el mostrador ----
  const mostrador = new THREE.Group(); mostrador.position.set(-0.5, 0, -0.9); g.add(mostrador);
  const maderaMost = tex('madera', { color: 0x9a6a38, rep: [2, 1] });
  mostrador.add(pieza(new THREE.BoxGeometry(3.4, 1.0, 0.85), maderaMost, 0, 0.5, 0));
  mostrador.add(pieza(new THREE.BoxGeometry(3.6, 0.07, 1.0), tex('madera', { color: 0xc99456, rep: [3, 1] }), 0, 1.035, 0));
  for (let i = 0; i < 4; i++) mostrador.add(pieza(new THREE.BoxGeometry(0.72, 0.7, 0.04), maderaOscura, -1.2 + i * 0.8, 0.5, 0.43));
  // lámpara de mostrador (pantalla verde)
  mostrador.add(pieza(new THREE.CylinderGeometry(0.11, 0.14, 0.05, 12), mate(0x2a2a2a), -1.2, 1.1, 0.05), pieza(new THREE.CylinderGeometry(0.02, 0.02, 0.42, 6), mate(0xc9a440, { metalness: 0.6, roughness: 0.3 }), -1.2, 1.32, 0.05));
  const pantalla = pieza(new THREE.SphereGeometry(0.17, 14, 8, 0, 6.283, 0, 1.4), mate(0x2f6a4a, { roughness: 0.4, side: THREE.DoubleSide }), -1.2, 1.54, 0.05); mostrador.add(pantalla);
  const bombilla = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe9a8 })); bombilla.position.set(-1.2, 1.5, 0.05); mostrador.add(bombilla);
  const halo0 = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), brillo(0xffc27a, 0.35)); halo0.position.copy(bombilla.position); mostrador.add(halo0);
  // pila de libros, libro abierto, campanilla, caja registradora y globo
  [[0.5, 0.34, 0xa8392a], [0.46, 0.3, 0x2c4a7a], [0.4, 0.28, 0x3a6a4a], [0.34, 0.24, 0xc9a45a], [0.3, 0.22, 0x5a2a4a]].forEach(([w, d, c], i) => { const b = pieza(new THREE.BoxGeometry(w, 0.07, d), mate(c, { roughness: 0.7 }), 0.95, 1.105 + i * 0.075, 0); b.rotation.y = (R() - 0.5) * 0.5; mostrador.add(b); });
  const abierto = new THREE.Group(); abierto.position.set(0.1, 1.09, 0.1);
  for (const s of [-1, 1]) { const pg = pieza(new THREE.BoxGeometry(0.24, 0.025, 0.32), mate(0xf3ead2, { roughness: 0.9 }), s * 0.125, 0.012, 0); pg.rotation.z = s * -0.07; abierto.add(pg); }
  abierto.add(pieza(new THREE.BoxGeometry(0.52, 0.015, 0.36), mate(0x7a1f1a), 0, -0.002, 0)); mostrador.add(abierto);
  const campana = pieza(new THREE.SphereGeometry(0.07, 12, 8, 0, 6.283, 0, 1.5), mate(0xd9b040, { metalness: 0.7, roughness: 0.3 }), -0.5, 1.07, 0.25); mostrador.add(campana);
  mostrador.add(pieza(new THREE.BoxGeometry(0.5, 0.3, 0.4), mate(0x3a3a3e, { metalness: 0.4, roughness: 0.5 }), 1.5, 1.22, 0.05));
  const teclas = pieza(new THREE.BoxGeometry(0.46, 0.05, 0.26), mate(0xc9a44a, { metalness: 0.5 }), 1.5, 1.4, 0.12); teclas.rotation.x = -0.3; mostrador.add(teclas);
  mostrador.add(pieza(new THREE.CylinderGeometry(0.03, 0.05, 0.3, 8), mate(0x5a3a22), -1.55, 1.19, -0.15)); const globo = pieza(new THREE.SphereGeometry(0.2, 18, 14), mate(0x4a8ab0, { roughness: 0.5 }), -1.55, 1.44, -0.15); mostrador.add(globo);
  for (let i = 0; i < 5; i++) { const tierra = pieza(new THREE.SphereGeometry(0.06 + R() * 0.04, 6, 5), mate(0x6a9a4a), -1.55 + (R() - 0.5) * 0.28, 1.44 + (R() - 0.5) * 0.28, -0.15 + 0.12 + R() * 0.1); mostrador.add(tierra); }
  animar.push((t) => { globo.rotation.y = t * 0.4; });

  // ---- alfombra, escalera de biblioteca, pilas de libros en el suelo, sillón ----
  const alfombra = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), new THREE.MeshStandardMaterial({ map: texAlfombra(), roughness: 1 })); alfombra.rotation.x = -Math.PI / 2; alfombra.position.set(0.3, 0.012, 1.4); alfombra.receiveShadow = true; g.add(alfombra);
  const escalera = new THREE.Group(); escalera.position.set(W / 2 - 0.55, 0, -0.6); escalera.rotation.z = 0.0; g.add(escalera);
  // dos rieles inclinados (se apoya en la pared derecha) y peldaños
  for (const z of [-0.3, 0.3]) { const riel = pieza(new THREE.BoxGeometry(0.06, 3.0, 0.06), maderaOscura, -0.28, 1.5, z); riel.rotation.z = -0.19; escalera.add(riel); }
  for (let i = 0; i < 8; i++) { const y = 0.3 + i * 0.36; escalera.add(pieza(new THREE.BoxGeometry(0.05, 0.05, 0.62), maderaOscura, -0.28 - (y - 1.5) * 0.19, y, 0)); }
  for (const [x, z, n] of [[-3.2, 1.9, 7], [3.4, 2.4, 5], [-3.7, -2.4, 6]]) for (let i = 0; i < n; i++) { const b = pieza(new THREE.BoxGeometry(0.34 - i * 0.012, 0.07, 0.24), mate(COLORES_LIBRO[(i * 3 + n) % 13], { roughness: 0.7 }), x, 0.04 + i * 0.075, z); b.rotation.y = (R() - 0.5) * 0.6; g.add(b); }
  const sillon = new THREE.Group(); sillon.position.set(3.2, 0, 1.6); sillon.rotation.y = -0.7; g.add(sillon);
  const tela = mate(0x6a2a36, { roughness: 1 });
  sillon.add(pieza(new THREE.BoxGeometry(1.0, 0.4, 0.9), tela, 0, 0.25, 0), pieza(new THREE.BoxGeometry(1.0, 0.7, 0.2), tela, 0, 0.62, -0.4), pieza(new THREE.BoxGeometry(0.2, 0.45, 0.9), tela, -0.55, 0.38, 0), pieza(new THREE.BoxGeometry(0.2, 0.45, 0.9), tela, 0.55, 0.38, 0), pieza(new THREE.BoxGeometry(0.8, 0.14, 0.7), mate(0x8a3a48, { roughness: 1 }), 0, 0.5, 0.05));

  // ---- lámparas colgantes, haz de luz de la ventana y polvo ----
  const lamparas = [[-1.8, 2.7, 0.4], [1.9, 2.75, 0.1], [-0.4, 2.7, -1.9]];
  lamparas.forEach(([x, y, z], i) => {
    g.add(pieza(new THREE.CylinderGeometry(0.012, 0.012, H - y, 4), mate(0x222222), x, y + (H - y) / 2, z));
    const globo2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe3a0 })); globo2.position.set(x, y, z); g.add(globo2);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), brillo(0xffb860, 0.3)); h.position.copy(globo2.position); g.add(h);
    if (i < 2) { const luz = new THREE.PointLight(0xffc27a, 6, 9, 1.6); luz.position.set(x, y - 0.2, z); g.add(luz); }
    animar.push((t) => { globo2.parent && (h.scale.setScalar(1 + Math.sin(t * 5 + i * 2) * 0.03)); });
  });
  const degradadoHaz = textura(lienzo(8, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }));
  const matHaz = new THREE.MeshBasicMaterial({ map: degradadoHaz, color: 0xffd890, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const [dx, dz, an] of [[0, 0, 1], [0.35, 0.18, 0.8]]) {    // el haz entra por la ventana y baja en diagonal hacia el centro del cuarto
    const haz = new THREE.Mesh(new THREE.PlaneGeometry(VZ * 0.9 * an, 4.2), matHaz);
    haz.rotation.order = 'YXZ'; haz.rotation.set(0, Math.PI / 2, 0.62); haz.position.set(-W / 2 + 1.5 + dx, 1.75, dz); g.add(haz);
  }
  const nPolvo = 90, polvoGeo = new THREE.BufferGeometry(), polvoPos = new Float32Array(nPolvo * 3), semillas = [];
  for (let i = 0; i < nPolvo; i++) semillas.push([R(), R(), R(), R() * 6]);
  polvoGeo.setAttribute('position', new THREE.BufferAttribute(polvoPos, 3));
  const polvo = new THREE.Points(polvoGeo, new THREE.PointsMaterial({ color: 0xfff0c8, size: 0.035, transparent: true, opacity: 0.8, depthWrite: false }));
  polvo.frustumCulled = false; g.add(polvo);
  animar.push((t) => {
    semillas.forEach(([a, b, c, f], i) => { const u = a * 1.0; polvoPos[i * 3] = -W / 2 + 0.6 + u * 3.2 + Math.sin(t * 0.3 + f) * 0.15; polvoPos[i * 3 + 1] = 2.4 - u * 1.6 + b * 0.8 + Math.sin(t * 0.5 + f * 2) * 0.1; polvoPos[i * 3 + 2] = (c - 0.5) * 1.3 + Math.cos(t * 0.25 + f) * 0.12; });
    polvoGeo.attributes.position.needsUpdate = true;
  });
  animar.push((t) => { bisagra.rotation.y = 1.5 + Math.sin(t * 0.6) * 0.012; });

  // ---- marcas (ya en coordenadas del mundo) ----
  const M = (x, y, z) => new THREE.Vector3(x, y, z).add(origen);
  const marcas = {
    lib_puerta: M(0, 1.3, P), lib_entrada: M(0, 1.6, P + 7),
    lib_estantes: M(0, 1.7, -P + 0.3), lib_mostrador: M(-0.5, 1.15, -0.9),
    lib_comandante: M(-0.5, 0, -1.95), lib_frente: M(-0.5, 0, 0.9),
    lib_libros: M(0.4, 1.2, -0.8), lib_ventana: M(-W / 2 + 0.3, 1.9, 0),
    lib_lampara: M(-1.8, 2.7, 0.4), lib_escalera: M(W / 2 - 0.9, 1.6, -0.6),
    lib_cartel: M(2.6, 2.7, P + 0.2), lib_centro: M(0, 1.4, 0), lib_globo: M(-2.05, 1.45, -1.05),
  };
  return { grupo: g, marcas, actualizar(t) { animar.forEach((f) => f(t)); } };
}
