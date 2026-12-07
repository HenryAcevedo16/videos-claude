// Ayudantes comunes del motor 2D.
export const T = '#1b1b1f';          // tinta de contorno
export const PIEL = '#fbfaf5';

export const lerp = (a, b, u) => a + (b - a) * u;
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// suave al empezar y al terminar (cámara calmada)
export const suave = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
// sale rápido y frena (para "golpes" cortos)
export const frena = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);

export function hexARgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mezclaColor(a, b, u) {
  const A = hexARgb(a), B = hexARgb(b);
  return '#' + A.map((x, i) => Math.round(lerp(x, B[i], u)).toString(16).padStart(2, '0')).join('');
}

// números "al azar" que siempre salen iguales (el dibujo no cambia entre cuadros)
export function azarFijo(semilla) {
  let s = semilla;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}

// Busca en una línea de tiempo [{desde, ...}] el tramo activo en t.
export function tramo(lista, t) {
  let actual = lista[0];
  for (const x of lista) if (x.desde <= t) actual = x;
  return actual;
}

export const r1 = (x) => Math.round(x * 10) / 10;
