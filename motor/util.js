// Herramientas pequeñas que usan todas las partes del motor.
import * as THREE from 'three';

// Números "al azar" que siempre salen iguales con la misma semilla (así cada video se repite idéntico).
export function azar(semilla = 11) {
  let s = semilla;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

export const mate = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });

export function pieza(geo, mat, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  return o;
}

export const brillo = (color, opacidad = 0.15) => new THREE.MeshBasicMaterial({
  color, transparent: true, opacity: opacidad, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
});

export function degradado(paradas) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256);
  paradas.forEach(([p, col]) => g.addColorStop(p, col));
  x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const lerp = (a, b, u) => a + (b - a) * u;
export const suave = (u) => u * u * (3 - 2 * u);
export const suaveFuerte = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

// Bandada de pájaros que vuela en círculos. Devuelve una función para moverlos.
export function pajaros(grupo, R, { cx = 0, cy = 7, cz = -20, radio = 12, n = 10, color = 0x2a2230, tam = 1 } = {}) {
  const lista = [];
  for (let i = 0; i < n; i++) {
    const b = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const a1 = new THREE.Mesh(new THREE.PlaneGeometry(0.5 * tam, 0.14 * tam), mat), a2 = a1.clone();
    a1.position.x = -0.25 * tam; a2.position.x = 0.25 * tam; b.add(a1, a2);
    b.userData = { fase: R() * 6.28, r: radio * (0.6 + R() * 0.6), vel: 0.12 + R() * 0.2, y: cy + R() * 2, a1, a2 };
    grupo.add(b); lista.push(b);
  }
  return (t) => {
    for (const b of lista) {
      const d = b.userData, a = t * d.vel + d.fase;
      b.position.set(cx + Math.cos(a) * d.r, d.y + Math.sin(t + d.fase) * 0.3, cz + Math.sin(a) * d.r * 0.5);
      b.rotation.y = -a;
      const f = Math.sin(t * 8 + d.fase) * 0.5; d.a1.rotation.z = f; d.a2.rotation.z = -f;
    }
  };
}

// Recorrido a pie: [[segundo, Vector3], ...] → función (t) => Vector3 que camina de un punto al siguiente
// (quieto antes del primero y después del último; entre dos puntos con el mismo sitio se queda parado).
export function recorrido(paradas) {
  return (t) => {
    if (t <= paradas[0][0]) return paradas[0][1].clone();
    for (let i = 1; i < paradas.length; i++) {
      const [t0, a] = paradas[i - 1], [t1, b] = paradas[i];
      if (t < t1) { const u = (t - t0) / (t1 - t0); return a.clone().lerp(b, u * u * (3 - 2 * u) * 0.3 + u * 0.7); }
    }
    return paradas[paradas.length - 1][1].clone();
  };
}
