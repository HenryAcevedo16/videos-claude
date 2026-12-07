// LUZ Y CIELO · ambientes listos para usar en cualquier lugar.
import * as THREE from 'three';
import { degradado, azar } from './util.js';

export const AMBIENTES = {
  atardecer: {
    cielo: [[0, '#2a2a6e'], [0.4, '#d8587c'], [0.68, '#ffa968'], [1, '#ffe0a0']],
    niebla: [0xf0a478, 14, 80],
    ambiente: [0xffd7b0, 0x6a4a7a, 1.1],
    sol: { color: 0xffc27a, fuerza: 2.4, desde: [-8, 5, -14] },
    disco: { color: 0xfff2c8, radio: 7, pos: [-12, 3, -70] },
    nubes: { n: 14, color: 0xffc0a8, opacidad: 0.85 },
  },
  // Hora dorada más luminosa (v2): menos niebla y más luz, como los videos de referencia.
  dorada: {
    cielo: [[0, '#3a6fc0'], [0.45, '#8fb8e8'], [0.75, '#ffc98a'], [1, '#ffe6b8']],
    niebla: [0xf6cf9e, 35, 150],
    ambiente: [0xfff0d8, 0x8a6a7a, 1.5],
    sol: { color: 0xffd08a, fuerza: 3.0, desde: [-8, 7, -12] },
    disco: { color: 0xfff6d8, radio: 6, pos: [-14, 6, -70] },
    nubes: { n: 14, color: 0xfff0e0, opacidad: 0.9 },
  },
  // Amanecer: rosado y dorado, el sol bajito por el otro lado.
  amanecer: {
    cielo: [[0, '#4a6aa8'], [0.5, '#f0a8b0'], [0.8, '#ffd0a0'], [1, '#fff0d0']],
    niebla: [0xf8d0b8, 28, 130],
    ambiente: [0xffe8e0, 0x7a6a8a, 1.3],
    sol: { color: 0xffc8a0, fuerza: 2.5, desde: [10, 5, -12] },
    disco: { color: 0xfff0d0, radio: 6, pos: [18, 5, -70] },
    nubes: { n: 12, color: 0xffd0c8, opacidad: 0.85 },
  },
  mediodia: {
    cielo: [[0, '#2f7fd0'], [0.6, '#8cc8f0'], [1, '#e8f6ff']],
    niebla: [0xcfe6f5, 20, 110],
    ambiente: [0xeaf6ff, 0xc9b08a, 1.2],
    sol: { color: 0xfff6e0, fuerza: 2.8, desde: [6, 14, 6] },
    disco: null,
    nubes: { n: 16, color: 0xffffff, opacidad: 0.95 },
  },
  // Dentro de la librería: cálido y bajito. Las lámparas del cuarto hacen el resto.
  interior: {
    cielo: [[0, '#3a2a3a'], [0.6, '#b8805a'], [1, '#f0c890']],
    niebla: [0x8a6a4a, 60, 220],
    ambiente: [0xffe2b8, 0x6a4a34, 1.25],
    sol: { color: 0xffd49a, fuerza: 1.0, desde: [-8, 6, 6] },
    disco: null,
    nubes: null,
  },
  noche: {
    cielo: [[0, '#070a1f'], [0.6, '#1b2350'], [1, '#3a3f78']],
    niebla: [0x1b2350, 18, 90],
    ambiente: [0x8f9ff0, 0x3a3048, 1.05],
    sol: { color: 0xb8c8ff, fuerza: 1.2, desde: [10, 12, -10] },
    disco: { color: 0xf4f6ff, radio: 3, pos: [18, 22, -70] },
    nubes: { n: 8, color: 0x5a6090, opacidad: 0.6 },
  },
};

export function ponerLuz(escena, nombre = 'atardecer') {
  const A = AMBIENTES[nombre];
  const grupo = new THREE.Group();
  const fondo = degradado(A.cielo), niebla = new THREE.Fog(...A.niebla);
  escena.background = fondo; escena.fog = niebla;
  grupo.add(new THREE.HemisphereLight(...A.ambiente));
  const sol = new THREE.DirectionalLight(A.sol.color, A.sol.fuerza);
  sol.position.set(...A.sol.desde);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, far: 60 });
  sol.shadow.bias = -0.0005;
  grupo.add(sol, sol.target);
  if (A.disco) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(A.disco.radio, 32, 16), new THREE.MeshBasicMaterial({ color: A.disco.color, fog: false }));
    d.position.set(...A.disco.pos); grupo.add(d);
  }
  let moverNubes = () => {};
  if (A.nubes) {
    const R = azar(5), tex = texturaNube();
    const nubes = [];
    for (let i = 0; i < A.nubes.n; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: tex, color: A.nubes.color, transparent: true, opacity: A.nubes.opacidad * (0.6 + R() * 0.4), depthWrite: false, fog: false }));
      const ang = -Math.PI * 0.85 + R() * Math.PI * 0.7, dist = 60 + R() * 40;
      m.position.set(Math.sin(ang) * dist, 10 + R() * 22, -Math.cos(ang) * dist * 0.9 - 10);
      m.scale.set(18 + R() * 22, 6 + R() * 6, 1); m.lookAt(0, m.position.y * 0.6, 0);
      m.userData.vel = 0.2 + R() * 0.3; m.userData.x0 = m.position.x; grupo.add(m); nubes.push(m);
    }
    moverNubes = (t) => nubes.forEach((m) => { m.position.x = m.userData.x0 + t * m.userData.vel; });
  }
  escena.add(grupo);
  return { nombre, grupo, sol, fondo, niebla, actualizar: moverNubes };
}

// Una nube suave hecha de varios círculos difuminados.
function texturaNube() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const x = c.getContext('2d'); const R = azar(9);
  for (let i = 0; i < 14; i++) {
    const cx = 40 + R() * 176, cy = 55 + R() * 30, r = 20 + R() * 30;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 6.3); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
