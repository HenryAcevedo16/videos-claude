// TEXTURA: piezas para que los lugares no se vean de color plano, sino "pintados".
//   DEFS                      → degradados que usan las manchas (poner una vez por capa)
//   manchas(zona, op)         → manchas suaves claras y oscuras (pintura irregular)
//   trazos(zona, op)          → pinceladas cortas (pared, hierba, madera)
//   vetas(zona, op)           → vetas de madera
//   hierba(x0, x1, y, op)     → matas de hierba a lo largo del suelo
//   piedras(zona, op)         → piedritas y guijarros
//   hojas(zona, op)           → hojas caídas
//   niebla(y, alto, op)       → banda de niebla (aire entre capas: da profundidad)
//   texturizar(lugar, extra)  → devuelve el lugar con textura añadida a cada capa
//      extra = { fondo: (luz, t) => svg, medio: ..., frente: ... }  (detalles propios del lugar)
import { T, azarFijo } from './util.mjs';

export const DEFS = `<defs>
  <radialGradient id="tx_osc"><stop offset="0" stop-color="#000" stop-opacity="1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="tx_cla"><stop offset="0" stop-color="#fff8e8" stop-opacity="1"/><stop offset="1" stop-color="#fff8e8" stop-opacity="0"/></radialGradient>
  <linearGradient id="tx_niebla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8d4d0" stop-opacity="0"/><stop offset=".5" stop-color="#c8d4d0" stop-opacity="1"/><stop offset="1" stop-color="#c8d4d0" stop-opacity="0"/></linearGradient>
</defs>`;

const r0 = (v) => Math.round(v);

export function manchas({ x, y, w, h }, { n = 30, op = 0.12, tam = 260, semilla = 1, claras = 0.4 } = {}) {
  const az = azarFijo(semilla); let s = '';
  for (let i = 0; i < n; i++) {
    const cx = x + az() * w, cy = y + az() * h, rx = tam * (0.5 + az()), ry = rx * (0.4 + az() * 0.5);
    const clara = az() < claras;
    s += `<ellipse cx="${r0(cx)}" cy="${r0(cy)}" rx="${r0(rx)}" ry="${r0(ry)}" fill="url(#${clara ? 'tx_cla' : 'tx_osc'})" opacity="${(op * (0.5 + az())).toFixed(3)}"/>`;
  }
  return s;
}

export function trazos({ x, y, w, h }, { n = 120, op = 0.1, largo = 60, ang = -70, ancho = 7, color = '#000', semilla = 2, varia = 25 } = {}) {
  const az = azarFijo(semilla); let d = '';
  for (let i = 0; i < n; i++) {
    const cx = x + az() * w, cy = y + az() * h, l = largo * (0.5 + az()), a = (ang + (az() - 0.5) * varia) * Math.PI / 180;
    d += `M${r0(cx)} ${r0(cy)} q${r0(Math.cos(a) * l * 0.5 + 6)} ${r0(Math.sin(a) * l * 0.5)} ${r0(Math.cos(a) * l)} ${r0(Math.sin(a) * l)} `;
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" opacity="${op}"/>`;
}

export function vetas({ x, y, w, h }, { n = 14, op = 0.25, color = '#2a1608', semilla = 3, vertical = false } = {}) {
  const az = azarFijo(semilla); let d = '';
  for (let i = 0; i < n; i++) {
    if (vertical) {
      const vx = x + az() * w;
      d += `M${r0(vx)} ${y} q${r0((az() - 0.5) * 30)} ${r0(h / 2)} ${r0((az() - 0.5) * 20)} ${h} `;
    } else {
      const vy = y + az() * h;
      d += `M${x} ${r0(vy)} q${r0(w / 2)} ${r0((az() - 0.5) * 24)} ${w} ${r0((az() - 0.5) * 16)} `;
    }
  }
  // nudos
  for (let i = 0; i < Math.max(1, n / 6); i++) {
    const cx = x + az() * w, cy = y + az() * h;
    d += `M${r0(cx - 12)} ${r0(cy)} a12 7 0 1 0 24 0 a12 7 0 1 0 -24 0 `;
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="4" opacity="${op}"/>`;
}

export function hierba(x0, x1, y, { op = 1, color = '#3f6a2e', claro = '#5f8a3e', paso = 70, alto = 50, semilla = 4 } = {}) {
  const az = azarFijo(semilla); let a = '', b = '';
  for (let x = x0; x < x1; x += paso * (0.5 + az())) {
    const yy = y + (az() - 0.5) * 30, h = alto * (0.6 + az() * 0.8);
    const mata = `M${r0(x - 14)} ${r0(yy)} q4 ${r0(-h * 0.6)} -6 ${r0(-h)} q14 ${r0(h * 0.4)} 12 ${r0(h)} q2 ${r0(-h * 0.8)} 10 ${r0(-h * 1.1)} q2 ${r0(h * 0.6)} -2 ${r0(h * 1.1)} q10 ${r0(-h * 0.5)} 18 ${r0(-h * 0.8)} q-4 ${r0(h * 0.5)} -10 ${r0(h * 0.8)} Z `;
    if (az() < 0.5) a += mata; else b += mata;
  }
  return `<g opacity="${op}" stroke="${T}" stroke-width="4" stroke-linejoin="round"><path d="${a}" fill="${color}"/><path d="${b}" fill="${claro}"/></g>`;
}

export function piedras({ x, y, w, h }, { n = 20, op = 1, color = '#8a8478', semilla = 5, tam = 22 } = {}) {
  const az = azarFijo(semilla); let s = '';
  for (let i = 0; i < n; i++) {
    const cx = x + az() * w, cy = y + az() * h, r = tam * (0.5 + az());
    s += `<ellipse cx="${r0(cx)}" cy="${r0(cy)}" rx="${r0(r)}" ry="${r0(r * 0.6)}" fill="${color}" stroke="${T}" stroke-width="4"/>
      <ellipse cx="${r0(cx - r * 0.25)}" cy="${r0(cy - r * 0.2)}" rx="${r0(r * 0.35)}" ry="${r0(r * 0.15)}" fill="#fff" opacity=".35"/>`;
  }
  return `<g opacity="${op}">${s}</g>`;
}

export function hojas({ x, y, w, h }, { n = 40, op = 0.9, colores = ['#8a6a2a', '#6a5a22', '#9a4a22'], semilla = 6 } = {}) {
  const az = azarFijo(semilla); let s = '';
  for (let i = 0; i < n; i++) {
    const cx = x + az() * w, cy = y + az() * h, a = az() * 180, c = colores[Math.floor(az() * colores.length)];
    s += `<path transform="translate(${r0(cx)} ${r0(cy)}) rotate(${r0(a)})" d="M-14 0 Q0 -9 14 0 Q0 9 -14 0 Z" fill="${c}" stroke="${T}" stroke-width="2.5"/>`;
  }
  return `<g opacity="${op}">${s}</g>`;
}

export function niebla(y, alto, { op = 0.35, x = -400, w = 4200, t = 0, vel = 0 } = {}) {
  const dx = (t * vel) % 400;
  return `<rect x="${x - dx}" y="${y - alto / 2}" width="${w}" height="${alto}" fill="url(#tx_niebla)" opacity="${op}"/>`;
}

// Añade a cada capa del lugar: DEFS + lo que ya tenía + los detalles extra de esa capa.
export function texturizar(lugar, extra = {}) {
  return {
    ...lugar,
    capas: lugar.capas.map((c) => (!c.dibujar ? c : {
      ...c,
      dibujar: (luz, t) => DEFS + (extra[`${c.nombre}Detras`] ? extra[`${c.nombre}Detras`](luz, t) : '') + c.dibujar(luz, t) + (extra[c.nombre] ? extra[c.nombre](luz, t) : ''),
    })),
  };
}

// ---------- luz y vida (cosas que se mueven solas) ----------
// rayos de luz que entran en diagonal (ventana, claro del bosque)
export function rayos(x, y, { n = 4, ang = 28, largo = 1800, ancho = 160, sep = 220, color = '#fff2c8', op = 0.14, t = 0 } = {}) {
  let s = `<defs><linearGradient id="tx_rayo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity="1"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>`;
  for (let i = 0; i < n; i++) {
    const o = op * (0.75 + 0.25 * Math.sin(t * 0.9 + i * 1.7));
    const w = ancho * (0.6 + ((i * 37) % 10) / 10);
    s += `<g transform="translate(${x + i * sep} ${y}) rotate(${-ang})"><path d="M${-w / 2} 0 L${w / 2} 0 L${w} ${largo} L${-w} ${largo} Z" fill="url(#tx_rayo)" opacity="${o.toFixed(3)}"/></g>`;
  }
  return s;
}

// resplandor redondo (antorcha, fuego, lámpara)
export function resplandor(x, y, r, { color = '#ffb050', op = 0.35, t = 0 } = {}) {
  const k = 1 + 0.06 * Math.sin(t * 11 + x) + 0.03 * Math.sin(t * 23);
  const id = `tx_glow_${color.slice(1)}`;
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity="1"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${x}" cy="${y}" r="${(r * k).toFixed(0)}" fill="url(#${id})" opacity="${op}"/>`;
}

// humo que sube y se deshace
export function humo(x, y, t, { n = 7, alto = 600, color = '#8a8a8a', op = 0.35, tam = 60 } = {}) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const u = ((t * 0.35 + i / n) % 1);
    const cx = x + Math.sin(u * 5 + i) * 40 + u * 120, cy = y - u * alto, r = tam * (0.6 + u * 1.6);
    s += `<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="${color}" opacity="${(op * Math.sin(u * Math.PI)).toFixed(3)}"/>`;
  }
  return s;
}

// pájaros lejanos (V que aletean y cruzan)
export function pajaros(x, y, t, { n = 5, vel = 90, ancho = 3400, color = '#2a2a2a' } = {}) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const px = ((x + i * 160 + t * vel) % (ancho + 400)) - 200, py = y + ((i * 53) % 120) + Math.sin(t * 2 + i) * 10;
    const a = 10 + 8 * Math.sin(t * 9 + i * 2);
    d += `M${(px - 22).toFixed(0)} ${(py - a).toFixed(0)} Q${(px - 10).toFixed(0)} ${py.toFixed(0)} ${px.toFixed(0)} ${py.toFixed(0)} Q${(px + 10).toFixed(0)} ${py.toFixed(0)} ${(px + 22).toFixed(0)} ${(py - a).toFixed(0)} `;
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round"/>`;
}

// motas de polvo flotando en un rayo de luz
export function polvo({ x, y, w, h }, t, { n = 30, op = 0.6, semilla = 7 } = {}) {
  const az = azarFijo(semilla); let s = '';
  for (let i = 0; i < n; i++) {
    const bx = x + az() * w, by = y + az() * h, f = az() * 6;
    const px = bx + Math.sin(t * 0.5 + f) * 30, py = by + Math.cos(t * 0.4 + f) * 24;
    s += `<circle cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" r="${(3 + az() * 4).toFixed(1)}" fill="#fff6d8" opacity="${(op * (0.5 + 0.5 * Math.sin(t * 2 + f))).toFixed(2)}"/>`;
  }
  return s;
}

// salpicaduras de lluvia en el suelo
export function salpicaduras({ x, y, w, h }, t, { n = 40, semilla = 8, color = '#b8c8d0' } = {}) {
  const az = azarFijo(semilla); let d = '';
  for (let i = 0; i < n; i++) {
    const cx = x + az() * w, cy = y + az() * h, f = az();
    const u = (t * 2.2 + f) % 1;
    if (u > 0.35) continue;
    const k = u / 0.35, r = 6 + k * 16;
    d += `M${(cx - r).toFixed(0)} ${cy.toFixed(0)} q${(r * 0.3).toFixed(0)} ${(-r * 0.9).toFixed(0)} ${(r * 0.6).toFixed(0)} ${(-r * 0.2).toFixed(0)} M${(cx + r).toFixed(0)} ${cy.toFixed(0)} q${(-r * 0.3).toFixed(0)} ${(-r * 0.9).toFixed(0)} ${(-r * 0.6).toFixed(0)} ${(-r * 0.2).toFixed(0)} `;
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
}
