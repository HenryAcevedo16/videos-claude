// JAPÓN · la calle de la librería: casas de madera con tejado oscuro, cerezos en flor con pétalos que caen,
// farolillos rojos, la bandera de Japón, un torii y el monte Fuji al fondo.
// Se pone alrededor de la librería (misma posición de origen, x = 100). La librería mide 9 × 7 y su puerta mira a +z.
//
// marcas: jp_calle (en medio de la calle), jp_fuji, jp_bandera, jp_cerezo, jp_farol, jp_torii, jp_noren
import * as THREE from 'three';
import { azar, mate, pieza, brillo } from '../util.js';

const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const textura = (c, rep) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};

export function crearJapon({ origen = new THREE.Vector3(100, 0, 0) } = {}) {
  const g = new THREE.Group(); g.position.copy(origen);
  const R = azar(51), animar = [];
  const M = (x, y, z) => new THREE.Vector3(origen.x + x, origen.y + y, origen.z + z);

  // ---- casas japonesas a los lados y enfrente ----
  const madera = textura(lienzo(128, 128, (x, w, h) => {
    x.fillStyle = '#8a5a36'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 16) { x.fillStyle = i % 32 ? '#7a4d2c' : '#94643d'; x.fillRect(i, 0, 14, h); x.fillStyle = 'rgba(40,20,10,0.5)'; x.fillRect(i + 14, 0, 2, h); }
  }), [3, 1]);
  const shoji = textura(lienzo(128, 128, (x, w, h) => {
    x.fillStyle = '#f3ead2'; x.fillRect(0, 0, w, h); x.strokeStyle = '#5a3b22'; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4);
    x.lineWidth = 2; for (let i = 1; i < 4; i++) { x.beginPath(); x.moveTo(i * w / 4, 0); x.lineTo(i * w / 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * h / 4); x.lineTo(w, i * h / 4); x.stroke(); }
  }));
  const tejaM = mate(0x37404a, { roughness: 0.7 }), paredM = new THREE.MeshStandardMaterial({ map: madera, roughness: 0.9 });
  const shojiM = new THREE.MeshStandardMaterial({ map: shoji, emissive: 0x6b5a3a, emissiveIntensity: 0.25 });
  const casa = (x, z, ancho, fondo, alto, giro = 0) => {
    const c = new THREE.Group();
    c.add(pieza(new THREE.BoxGeometry(ancho, alto, fondo), paredM, 0, alto / 2, 0));
    // tejado: pirámide aplastada y ancha, con alero que sobresale
    const t = pieza(new THREE.ConeGeometry(1, 1, 4, 1), tejaM, 0, alto + 0.55, 0); t.rotation.y = Math.PI / 4; t.scale.set((ancho + 1.4) * 0.72, 1.3, (fondo + 1.4) * 0.72); c.add(t);
    const alero = pieza(new THREE.BoxGeometry(ancho + 1.4, 0.12, fondo + 1.4), tejaM, 0, alto + 0.02, 0); c.add(alero);
    // ventanas de papel (shoji) en la cara de la calle
    for (let i = 0; i < Math.floor(ancho / 1.6); i++) {
      const v = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.2), shojiM); v.position.set(-ancho / 2 + 1 + i * 1.6, alto * 0.55, fondo / 2 + 0.01); c.add(v);
    }
    c.position.set(x, 0, z); c.rotation.y = giro; g.add(c); return c;
  };
  casa(-9.5, 0.5, 8, 6, 3.4); casa(9.5, 0.2, 8, 6.5, 3.2);
  casa(-17, 1, 6, 6, 3); casa(17, 0.8, 6, 6, 3.6);
  casa(-6, 20, 9, 6, 3.4, Math.PI); casa(6, 20.5, 8, 6, 3, Math.PI); casa(-17, 19.5, 7, 6, 3.6, Math.PI);

  // ---- monte Fuji al fondo con nieve ----
  // sin niebla: así se ve nítido al fondo, como en las postales
  const fuji = pieza(new THREE.ConeGeometry(48, 36, 40, 1, true), mate(0x6a7aa3, { roughness: 1, fog: false }), 10, 16, -110);
  const nieve = pieza(new THREE.ConeGeometry(15.5, 11.7, 40, 1), mate(0xf4f6fb, { roughness: 0.9, fog: false }), 10, 28.2, -110);
  g.add(fuji, nieve);
  // colinas bajas delante del Fuji
  for (let i = 0; i < 6; i++) g.add(pieza(new THREE.SphereGeometry(14 + R() * 8, 14, 8), mate(0x5d7d52, { roughness: 1 }), -60 + i * 25, -6, -80 - R() * 20));

  // ---- cerezos en flor ----
  const rosa = [0xffc4d6, 0xffb0c8, 0xf9d2de, 0xff9fbd].map((c) => mate(c, { roughness: 0.9 }));
  const tronco = mate(0x4a3428);
  const cerezos = [[-4.6, 5.6], [5.4, 5.8], [-13, 6.2], [13.5, 5.8], [-2, 15.5], [9, 15]];
  for (const [x, z] of cerezos) {
    const t = pieza(new THREE.CylinderGeometry(0.14, 0.24, 2.4, 7), tronco, x, 1.2, z); t.rotation.z = (R() - 0.5) * 0.2; g.add(t);
    for (const s of [-1, 1]) { const r = pieza(new THREE.CylinderGeometry(0.06, 0.1, 1.4, 5), tronco, x + s * 0.4, 2.6, z); r.rotation.z = -s * 0.7; g.add(r); }
    for (let k = 0; k < 9; k++) {
      const b = pieza(new THREE.IcosahedronGeometry(0.7 + R() * 0.5, 1), rosa[k % 4], x + (R() - 0.5) * 2.4, 3.1 + R() * 1.1, z + (R() - 0.5) * 2.2);
      b.castShadow = false; g.add(b);
    }
  }
  // pétalos que caen (instanciados)
  const N = 260, petalos = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.09, 0.07), new THREE.MeshBasicMaterial({ color: 0xffc9dc, side: THREE.DoubleSide }), N);
  petalos.frustumCulled = false; g.add(petalos);
  const datos = Array.from({ length: N }, () => { const c = cerezos[Math.floor(R() * cerezos.length)]; return { x: c[0] + (R() - 0.5) * 3, z: c[1] + (R() - 0.5) * 3, f: R(), v: 0.25 + R() * 0.3, w: R() * 6 }; });
  const d = new THREE.Object3D();
  animar.push((t) => {
    datos.forEach((p, i) => {
      const u = (t * p.v * 0.25 + p.f) % 1;
      d.position.set(p.x + Math.sin(t * 1.3 + p.w) * 0.5 + u * 1.5, 4 - u * 4, p.z + Math.cos(t + p.w) * 0.3);
      d.rotation.set(t * 2 + p.w, t * 3 + p.w, 0); d.updateMatrix(); petalos.setMatrixAt(i, d.matrix);
    });
    petalos.instanceMatrix.needsUpdate = true;
  });

  // ---- farolillos rojos colgados de un cable sobre la acera ----
  const farolM = new THREE.MeshStandardMaterial({ color: 0xd6302a, emissive: 0xff4a2a, emissiveIntensity: 0.55, roughness: 0.6 });
  const negro = mate(0x1d1a18);
  const cable = pieza(new THREE.CylinderGeometry(0.012, 0.012, 22, 4), negro, 0, 3.5, 4.4); cable.rotation.z = Math.PI / 2; g.add(cable);
  const faroles = [];
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Group(), x = -10 + i * 2.5;
    const cuerpo = pieza(new THREE.SphereGeometry(0.26, 14, 10), farolM, 0, 0, 0); cuerpo.scale.set(1, 1.3, 1); f.add(cuerpo);
    f.add(pieza(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 10), negro, 0, 0.34, 0), pieza(new THREE.CylinderGeometry(0.13, 0.13, 0.07, 10), negro, 0, -0.34, 0));
    f.position.set(x, 3.05, 4.4); g.add(f); faroles.push(f);
  }
  animar.push((t) => faroles.forEach((f, i) => { f.rotation.z = Math.sin(t * 1.4 + i) * 0.08; }));

  // ---- noren: cortina azul en la puerta de la librería con 本 (libro) ----
  const noren = textura(lienzo(256, 128, (x, w, h) => {
    x.fillStyle = '#1f3d6b'; x.fillRect(0, 0, w, h); x.fillStyle = '#f2ead8'; x.font = 'bold 86px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('本', w / 2, h / 2 + 4);
    x.fillStyle = '#16304f'; x.fillRect(w / 3 - 2, 0, 4, h); x.fillRect(2 * w / 3 - 2, 0, 4, h);
  }));
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75, 6, 2), new THREE.MeshStandardMaterial({ map: noren, side: THREE.DoubleSide, roughness: 1 }));
  tela.position.set(0, 2.15, 3.62); g.add(tela);

  // ---- bandera de Japón en un mástil junto a la puerta ----
  const bandera = textura(lienzo(192, 128, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); x.fillStyle = '#bc002d'; x.beginPath(); x.arc(w / 2, h / 2, h * 0.3, 0, 6.3); x.fill(); }));
  const mastil = pieza(new THREE.CylinderGeometry(0.04, 0.05, 4.6, 6), mate(0xd8d4cc, { metalness: 0.5 }), 3.9, 2.3, 4.6); g.add(mastil);
  const trapo = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1, 10, 3), new THREE.MeshStandardMaterial({ map: bandera, side: THREE.DoubleSide, roughness: 1 }));
  trapo.position.set(4.66, 4.05, 4.6); g.add(trapo);
  const base = trapo.geometry.attributes.position.array.slice();
  animar.push((t) => {
    const a = trapo.geometry.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) a[i + 2] = Math.sin(base[i] * 3.5 - t * 4) * 0.1 * (base[i] + 0.75);
    trapo.geometry.attributes.position.needsUpdate = true;
  });

  // ---- torii rojo al final de la calle ----
  const rojo = mate(0xc8362a, { roughness: 0.6 });
  const torii = new THREE.Group();
  torii.add(pieza(new THREE.CylinderGeometry(0.22, 0.26, 4.6, 10), rojo, -2.2, 2.3, 0), pieza(new THREE.CylinderGeometry(0.22, 0.26, 4.6, 10), rojo, 2.2, 2.3, 0));
  torii.add(pieza(new THREE.BoxGeometry(6.4, 0.35, 0.45), negro, 0, 4.75, 0), pieza(new THREE.BoxGeometry(5.4, 0.25, 0.3), rojo, 0, 4.0, 0));
  torii.position.set(-22, 0, 11); torii.rotation.y = Math.PI / 2; g.add(torii);

  const marcas = {
    jp_calle: M(0, 1.6, 11), jp_fuji: M(10, 20, -110), jp_bandera: M(4.66, 4.05, 4.6), jp_cerezo: M(5.4, 3.2, 5.8),
    jp_farol: M(0, 3.05, 4.4), jp_torii: M(-22, 3, 11), jp_noren: M(0, 2.15, 3.62),
  };
  return { grupo: g, marcas, actualizar(t) { animar.forEach((f) => f(t)); } };
}
