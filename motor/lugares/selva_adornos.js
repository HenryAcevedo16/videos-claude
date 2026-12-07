// ADORNOS DE LA SELVA · flores tropicales, mariposas, pájaros, loros y rayos de luz entre las palmeras.
// Se ponen encima de la selva (usa su altura del suelo). No tapan las marcas del claro.
import * as THREE from 'three';
import { azar, mate, pieza, pajaros } from '../util.js';
import { altura } from './selva.js';

export function crearAdornos({ semilla = 17 } = {}) {
  const g = new THREE.Group(), R = azar(semilla), animar = [];
  const libre = (x, z) => Math.hypot(x, z) > 2.2 && Math.hypot(x + 2.8, z - 1.9) > 1 && Math.hypot(x - 2.8, z - 1.8) > 1 && Math.hypot(x + 3.4, z + 1.8) > 1.3 && z < 8.5;

  // ---- flores: hibisco (5 pétalos) en rojo, rosa, naranja, amarillo y blanco ----
  const colores = [0xe8283c, 0xff5fa2, 0xff8a1f, 0xffd23a, 0xfaf3ea, 0xb04ad8];
  const petalo = new THREE.SphereGeometry(0.1, 8, 6);
  const centroM = mate(0xffe066, { emissive: 0x553300, emissiveIntensity: 0.3 });
  const hojaM = mate(0x2f8a3a, { side: THREE.DoubleSide });
  let n = 0;
  for (let i = 0; i < 400 && n < 110; i++) {
    const a = R() * 6.28, r = 3.2 + R() * 9, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (!libre(x, z)) continue;
    n++;
    const f = new THREE.Group(), col = mate(colores[Math.floor(R() * colores.length)], { roughness: 0.6, emissiveIntensity: 0.12 });
    col.emissive = col.color.clone();
    const tam = 0.5 + R() * 0.5;
    for (let k = 0; k < 5; k++) {
      const p = new THREE.Mesh(petalo, col), an = k / 5 * 6.28;
      p.scale.set(1.5, 0.35, 0.9); p.position.set(Math.cos(an) * 0.12, 0, Math.sin(an) * 0.12); p.rotation.y = -an; f.add(p);
    }
    f.add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), centroM));
    for (let k = 0; k < 3; k++) { const h = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.42), hojaM); h.position.set(Math.cos(k * 2.1) * 0.15, -0.18, Math.sin(k * 2.1) * 0.15); h.rotation.set(-0.9, k * 2.1, 0); f.add(h); }
    f.scale.setScalar(tam); f.rotation.x = -0.5 + R() * 0.4; f.rotation.y = R() * 6.28;
    f.position.set(x, altura(x, z) + 0.2 + R() * 0.45, z); g.add(f);
  }

  // ---- mariposas que revolotean por el claro ----
  const alaGeo = new THREE.CircleGeometry(0.13, 10); alaGeo.translate(0.13, 0, 0);
  const mariposas = [];
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Group(), mat = new THREE.MeshBasicMaterial({ color: [0x38a8ff, 0xffb320, 0xff5a8a, 0xfff36a, 0x9d6bff][i % 5], side: THREE.DoubleSide });
    const a1 = new THREE.Mesh(alaGeo, mat), a2 = new THREE.Mesh(alaGeo, mat); a2.rotation.y = Math.PI; m.add(a1, a2);
    m.userData = { a1, a2, cx: (R() - 0.5) * 12, cz: (R() - 0.5) * 10, r: 0.8 + R() * 1.8, v: 0.4 + R() * 0.5, f: R() * 6, y: 0.8 + R() * 1.6 };
    g.add(m); mariposas.push(m);
  }
  animar.push((t) => mariposas.forEach((m) => {
    const d = m.userData, a = t * d.v + d.f;
    m.position.set(d.cx + Math.cos(a) * d.r, d.y + Math.sin(t * 2.3 + d.f) * 0.35, d.cz + Math.sin(a * 1.3) * d.r);
    m.rotation.y = -a; const b = Math.sin(t * 18 + d.f) * 1.1; d.a1.rotation.x = b; d.a2.rotation.x = -b;
  }));

  // ---- pájaros en el cielo y loros de colores entre las palmeras ----
  animar.push(pajaros(g, R, { cx: 0, cy: 16, cz: -14, radio: 18, n: 9, color: 0x1f2a24 }));
  const loros = [];
  for (let i = 0; i < 4; i++) {
    const l = new THREE.Group(), cuerpoM = mate([0xe22b2b, 0x23a05a, 0x2a7de1, 0xf1b81c][i]);
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), cuerpoM); c.scale.set(1.6, 1, 1); l.add(c);
    const cola = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.6, 6), cuerpoM); cola.rotation.z = Math.PI / 2; cola.position.x = -0.5; l.add(cola);
    const ala1 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.55), new THREE.MeshBasicMaterial({ color: 0xffd23a, side: THREE.DoubleSide })), ala2 = ala1.clone();
    ala1.position.z = 0.3; ala2.position.z = -0.3; l.add(ala1, ala2);
    l.userData = { ala1, ala2, f: R() * 6, r: 7 + R() * 5, y: 5 + R() * 3, v: 0.25 + R() * 0.15 };
    g.add(l); loros.push(l);
  }
  animar.push((t) => loros.forEach((l) => {
    const d = l.userData, a = t * d.v + d.f;
    l.position.set(Math.cos(a) * d.r, d.y + Math.sin(t * 1.5 + d.f) * 0.6, -3 + Math.sin(a) * d.r * 0.6);
    l.rotation.y = -a - Math.PI / 2; const b = Math.sin(t * 12 + d.f) * 0.9; d.ala1.rotation.x = b; d.ala2.rotation.x = -b;
  }));

  // ---- rayos de luz que bajan entre las hojas (suaves, se mecen un poco) ----
  const rayoTex = (() => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
    const gr = x.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, 'rgba(255,240,190,0)'); gr.addColorStop(0.5, 'rgba(255,240,190,1)'); gr.addColorStop(1, 'rgba(255,240,190,0)');
    x.fillStyle = gr; x.fillRect(0, 0, 64, 256);
    const v = x.createLinearGradient(0, 0, 0, 256); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.25, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = v; x.fillRect(0, 0, 64, 256);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const rayoM = new THREE.MeshBasicMaterial({ map: rayoTex, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const rayos = [];
  for (const [x, z] of [[-3, -4], [3.5, -3], [-6, 1], [6, -0.5], [0.5, -6.5], [-1.5, 4.5]]) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + R(), 9), rayoM.clone()); r.position.set(x, 4.3, z); r.rotation.set(0, R() * 3, 0.35); g.add(r); rayos.push(r);
  }
  animar.push((t) => rayos.forEach((r, i) => { r.material.opacity = 0.16 + Math.sin(t * 0.7 + i * 1.7) * 0.07; }));

  return { grupo: g, actualizar(t) { animar.forEach((f) => f(t)); } };
}
