// LETRAS: subtítulos palabra por palabra, como Historically.
// palabras = [{ t: 0.0, w: 'ESTE', clave: false }, ...]  (t = cuándo se dice)
// Se agrupan de 1 a 3 palabras; cada palabra entra con un pequeño "pop".
// La palabra clave sale en rojo, más grande, y se encoge al entrar.
import { T, frena, clamp } from './util.mjs';

const FUENTE = `'Arial Black', 'Arial', sans-serif`;
// ancho aproximado de las mayúsculas de Arial Black (en "em")
const anchoLetra = (c) => (c === ' ' ? 0.33 : /[IJ1.,!¡¿?':]/.test(c) ? 0.42 : /[MW]/.test(c) ? 1.05 : 0.8);
const anchoPalabra = (w, size) => [...w].reduce((s, c) => s + anchoLetra(c), 0) * size;

export function agrupar(palabras, max = 3) {
  const grupos = [];
  let g = [];
  palabras.forEach((p, i) => {
    const sig = palabras[i + 1];
    g.push(p);
    const pausa = sig ? sig.t - p.t > 0.65 : true;
    if (g.length >= max || /[.,!?;:]$/.test(p.w) || pausa || p.clave) { grupos.push(g); g = []; }
  });
  if (g.length) grupos.push(g);
  // cada grupo dura hasta que empieza el siguiente
  return grupos.map((g, i) => ({ palabras: g, desde: g[0].t, hasta: grupos[i + 1] ? grupos[i + 1][0].t : g.at(-1).t + 1.2 }));
}

export function capaLetras(grupos, t, formato, W, H) {
  const g = grupos.find((x) => t >= x.desde && t < x.hasta);
  if (!g) return '';
  let size = formato === 'short' ? 56 : 48;
  {
    const est = g.palabras.reduce((s, p) => s + anchoPalabra(p.w.toUpperCase(), p.clave ? size * 1.2 : size), 0) + size * 0.42 * (g.palabras.length - 1);
    if (est > W * 0.86) size *= (W * 0.86) / est;
  }
  const y = formato === 'short' ? H * 0.66 : H * 0.86;
  const vis = g.palabras.filter((p) => p.t <= t);
  const tam = vis.map((p) => (p.clave ? size * 1.2 : size));
  const anchos = vis.map((p, i) => anchoPalabra(p.w.toUpperCase(), tam[i]));
  const hueco = size * 0.42;
  const total = anchos.reduce((a, b) => a + b, 0) + hueco * Math.max(0, vis.length - 1);
  let x = W / 2 - total / 2;
  let s = '';
  vis.forEach((p, i) => {
    const cx = x + anchos[i] / 2;
    const u = frena(clamp((t - p.t) / 0.16, 0, 1));
    const esc = (p.clave ? 1.45 : 1.18) + ((1) - (p.clave ? 1.45 : 1.18)) * u;
    const color = p.color ?? (p.clave ? '#ff3b30' : '#ffffff');
    const texto = p.w.toUpperCase().replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const base = `x="${cx}" y="${y}" text-anchor="middle" font-family="${FUENTE}" font-weight="900" font-size="${tam[i]}"`;
    s += `<g transform="translate(${cx} ${y - tam[i] * 0.35}) scale(${esc}) translate(${-cx} ${-(y - tam[i] * 0.35)})">
      <text ${base} fill="none" stroke="${T}" stroke-width="${tam[i] * 0.18}" stroke-linejoin="round">${texto}</text>
      <text ${base} fill="${color}">${texto}</text></g>`;
    x += anchos[i] + hueco;
  });
  return s;
}
