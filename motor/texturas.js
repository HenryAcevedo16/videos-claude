// TEXTURAS · dibujadas por el propio motor (sin descargar imágenes).
// Cada textura sirve de color (map) y de relieve (bumpMap). Se crean una sola vez y se comparten.
import * as THREE from 'three';
import { azar } from './util.js';

const R = azar(77);
const cache = {};

function lienzo(tam, dibujar) {
  const c = document.createElement('canvas'); c.width = c.height = tam;
  dibujar(c.getContext('2d'), tam); return c;
}
function motas(x, tam, n, colores, min = 1, max = 3) {
  for (let i = 0; i < n; i++) {
    x.fillStyle = colores[Math.floor(R() * colores.length)];
    const s = min + R() * (max - min); x.fillRect(R() * tam, R() * tam, s, s);
  }
}
function manchas(x, tam, n, color, alfa = 0.08) {
  for (let i = 0; i < n; i++) {
    const cx = R() * tam, cy = R() * tam, r = 20 + R() * 90;
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, color.replace('A', alfa)); g.addColorStop(1, color.replace('A', 0));
    x.fillStyle = g; x.fillRect(cx - r, cy - r, r * 2, r * 2);
  }
}

const DIBUJOS = {
  // Piso de baldosas de barro
  baldosas: (x, t) => {
    x.fillStyle = '#a8896a'; x.fillRect(0, 0, t, t);
    const n = 8, s = t / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const v = Math.floor(195 + R() * 30);
      x.fillStyle = `rgb(${v},${Math.floor(v * 0.78)},${Math.floor(v * 0.58)})`;
      x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      if (R() < 0.12) { x.strokeStyle = 'rgba(70,45,25,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(i * s + R() * s, j * s + 4); x.lineTo(i * s + R() * s, j * s + s - 4); x.stroke(); }
    }
    manchas(x, t, 25, 'rgba(60,35,20,A)', 0.12); motas(x, t, 1500, ['rgba(255,240,210,.25)', 'rgba(60,35,20,.25)']);
  },
  // Ladrillo con mezcla
  ladrillo: (x, t) => {
    x.fillStyle = '#d9c3a0'; x.fillRect(0, 0, t, t);
    const h = t / 12, w = t / 4;
    for (let r = 0; r < 12; r++) for (let c = -1; c < 5; c++) {
      const v = 150 + R() * 45, off = r % 2 ? w / 2 : 0;
      x.fillStyle = `rgb(${v + 30},${v * 0.45},${v * 0.32})`;
      x.fillRect(c * w + off + 2, r * h + 2, w - 4, h - 4);
    }
    manchas(x, t, 20, 'rgba(40,20,10,A)', 0.15); motas(x, t, 1200, ['rgba(0,0,0,.2)', 'rgba(255,230,200,.2)']);
  },
  // Estuco claro (se tiñe con el color de cada casa)
  estuco: (x, t) => {
    x.fillStyle = '#f2f0ec'; x.fillRect(0, 0, t, t);
    manchas(x, t, 40, 'rgba(120,100,80,A)', 0.1); manchas(x, t, 20, 'rgba(255,255,255,A)', 0.25);
    motas(x, t, 2500, ['rgba(0,0,0,.12)', 'rgba(255,255,255,.3)'], 1, 2.5);
    x.strokeStyle = 'rgba(90,70,50,.25)'; x.lineWidth = 1;
    for (let i = 0; i < 6; i++) { x.beginPath(); let px = R() * t, py = R() * t; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (R() - 0.5) * 30; py += R() * 20; x.lineTo(px, py); } x.stroke(); }
  },
  // Tejas de barro en filas (se tiñen con el color del techo)
  tejas: (x, t) => {
    x.fillStyle = '#8c8c8c'; x.fillRect(0, 0, t, t);
    const fil = 10, col = 8, h = t / fil, w = t / col;
    for (let r = 0; r < fil; r++) for (let c = -1; c <= col; c++) {
      const off = r % 2 ? w / 2 : 0, v = 200 + R() * 50;
      const g = x.createLinearGradient(c * w + off, 0, c * w + off + w, 0);
      g.addColorStop(0, `rgb(${v * 0.75},${v * 0.75},${v * 0.75})`); g.addColorStop(0.5, `rgb(${v},${v},${v})`); g.addColorStop(1, `rgb(${v * 0.7},${v * 0.7},${v * 0.7})`);
      x.fillStyle = g; x.beginPath(); x.ellipse(c * w + off + w / 2, r * h + h * 0.55, w / 2 - 1, h * 0.62, 0, 0, Math.PI); x.fill();
      x.fillRect(c * w + off + 1, r * h, w - 2, h * 0.55);
    }
    motas(x, t, 800, ['rgba(0,0,0,.2)', 'rgba(255,255,255,.2)']);
  },
  // Tablas de madera con vetas
  madera: (x, t) => {
    const n = 6, w = t / n;
    for (let i = 0; i < n; i++) {
      const v = 150 + R() * 40; x.fillStyle = `rgb(${v},${v * 0.68},${v * 0.42})`; x.fillRect(i * w, 0, w, t);
      x.strokeStyle = 'rgba(60,35,15,.35)'; x.lineWidth = 1.2;
      for (let k = 0; k < 7; k++) { const px = i * w + 4 + R() * (w - 8); x.beginPath(); x.moveTo(px, 0); for (let y = 0; y <= t; y += 32) x.lineTo(px + Math.sin(y * 0.05 + k) * 3, y); x.stroke(); }
      x.fillStyle = 'rgba(40,20,8,.6)'; x.fillRect(i * w, 0, 2, t);
      if (R() < 0.5) { x.fillStyle = 'rgba(50,28,10,.6)'; x.beginPath(); x.ellipse(i * w + w / 2, R() * t, 5, 9, 0, 0, 6.3); x.fill(); }
    }
  },
  // Bloques de piedra
  piedra: (x, t) => {
    x.fillStyle = '#9b9283'; x.fillRect(0, 0, t, t);
    const fil = 6, h = t / fil;
    for (let r = 0; r < fil; r++) {
      let c = r % 2 ? -40 : 0;
      while (c < t) {
        const w = 60 + R() * 70, v = 200 + R() * 35;
        x.fillStyle = `rgb(${v},${v * 0.93},${v * 0.82})`; x.fillRect(c + 2, r * h + 2, w - 4, h - 4); c += w;
      }
    }
    manchas(x, t, 30, 'rgba(60,50,40,A)', 0.15); motas(x, t, 2000, ['rgba(0,0,0,.18)', 'rgba(255,255,255,.2)']);
  },
};

// Devuelve un material con textura de color + relieve. rep = cuántas veces se repite.
export function materialTextura(nombre, { color = 0xffffff, rep = [1, 1], relieve = 0.03, aspereza = 0.85, tam = 512 } = {}) {
  const clave = `${nombre}|${rep}`;
  if (!cache[clave]) {
    const base = cache[nombre] || (cache[nombre] = lienzo(tam, DIBUJOS[nombre]));
    const map = new THREE.CanvasTexture(base); map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(...rep); map.anisotropy = 4;
    const bump = new THREE.CanvasTexture(base); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(...rep);
    cache[clave] = { map, bump };
  }
  const { map, bump } = cache[clave];
  return new THREE.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: relieve, color, roughness: aspereza });
}
