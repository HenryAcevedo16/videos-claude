// PERSONAJE: Pixel, el gamer (sustituye a Chispa SOLO en videos de videojuegos).
// Cabeza redonda blanca como los demás personajes (radio 95), cuerpo pequeño hecho de píxeles cian y morado,
// ojos grandes de píxel, antena corta, bracitos finos, flota (sin piernas) y borde que brilla. Diseño propio.
// Extra en el estado: glitch (0..1) = entrada/salida con parpadeo y franjas desplazadas.
import { T, PIEL } from '../util.mjs';

const CIAN = '#2fd6ea', CIAN2 = '#9ff3fb', MORADO = '#7b4dff', MORADO2 = '#5a2fd1';
const P = 19; // lado de un píxel

const OJOS = {
  normal: { alto: 3, pupila: [1, 1] },
  feliz: { alto: 1, pupila: null },
  sorpresa: { alto: 3, pupila: [1, 1], grande: true },
  pensando: { alto: 2, pupila: [2, 0] },
  susto: { alto: 3, pupila: [1, 1], chico: true },
  malvado: { alto: 2, pupila: [1, 1], ceja: true },
};

function ojo(x0, y0, o, parpadeo, mirada) {
  if (parpadeo) return `<rect x="${x0}" y="${y0 + P}" width="${3 * P}" height="${P * 0.6}" fill="${T}"/>`;
  const g = o.grande ? 1.15 : 1;
  let s = `<g transform="translate(${x0 + 1.5 * P} ${y0 + 1.5 * P}) scale(${g}) translate(${-1.5 * P} ${-1.5 * P})">`;
  if (o.alto === 1) {
    s += `<rect x="0" y="${P}" width="${P}" height="${P}" fill="${T}"/><rect x="${P}" y="0" width="${P}" height="${P}" fill="${T}"/><rect x="${2 * P}" y="${P}" width="${P}" height="${P}" fill="${T}"/>`;
  } else {
    const yy = (3 - o.alto) * P;
    s += `<rect x="-4" y="${yy - 4}" width="${3 * P + 8}" height="${o.alto * P + 8}" fill="${T}"/>`;
    s += `<rect x="0" y="${yy}" width="${3 * P}" height="${o.alto * P}" fill="${CIAN2}"/>`;
    if (o.pupila) {
      const tam = o.chico ? 0.6 : 1;
      const px = Math.max(0, Math.min(2, o.pupila[0] + Math.round(mirada)));
      const py = Math.max(yy / P, o.pupila[1] + (o.alto === 2 ? 1 : 0));
      s += `<rect x="${px * P + (1 - tam) * P / 2}" y="${py * P + (1 - tam) * P / 2}" width="${P * tam}" height="${P * tam}" fill="${T}"/>`;
    }
    if (o.ceja) s += `<path d="M-6 ${yy - 14} L${3 * P + 6} ${yy - 2}" stroke="${T}" stroke-width="9"/>`;
  }
  return s + '</g>';
}

function boca(cara, abierta) {
  const x = 150, y = 196;
  if (abierta > 0.15) return `<rect x="${x - P}" y="${y - 4}" width="${2 * P}" height="${P * (0.6 + abierta)}" fill="${T}"/><rect x="${x - P / 2}" y="${y + P * 0.5 * abierta}" width="${P}" height="${P * 0.5}" fill="#ff5d8f"/>`;
  if (cara === 'feliz') return `<path d="M${x - 1.5 * P} ${y} h${P} v${P / 2} h${P} v${-P / 2} h${P} v${P / 2} h${-P / 2} v${P / 2} h${-2 * P} v${-P / 2} h${-P / 2} Z" fill="${T}"/>`;
  if (cara === 'sorpresa' || cara === 'susto') return `<rect x="${x - P / 2}" y="${y - 6}" width="${P}" height="${P * 1.2}" fill="${T}"/>`;
  if (cara === 'malvado') return `<path d="M${x - 1.5 * P} ${y + P / 2} h${3 * P} v${-P / 2} h${-P}" stroke="${T}" stroke-width="8" fill="none"/>`;
  return `<rect x="${x - P}" y="${y}" width="${2 * P}" height="${P / 2}" fill="${T}"/>`;
}

export const pixel = {
  nombre: 'pixel',
  pie: { x: 150, y: 430 },
  cabeza: { x: 150, y: 150 },
  alto: 400,
  dibujar(estado = {}) {
    const { t = 0, cara = 'normal', pose = 'normal', hablando = false, mirada = 0, glitch = 0, salto = 0 } = estado;
    const flota = Math.sin(t * 2.2) * 10 + salto;
    const parpadeo = (t % 3.7) < 0.12;
    const abierta = hablando ? (Math.sin(t * 22) * 0.5 + 0.5) * 0.9 : 0;
    const bx = 93, by = 246, N = 6; // cuerpo 6×6 píxeles, tapado por arriba con la cabeza

    let pix = '';
    for (let f = 0; f < N; f++) for (let c = 0; c < N; c++) {
      const h = (f * 7 + c * 13) % 11;
      let col = f < 3 ? CIAN : MORADO;
      if (f === 2 && c % 2 === 0) col = MORADO;
      if (h === 0) col = f < 3 ? CIAN2 : MORADO2;
      pix += `<rect x="${bx + c * P}" y="${by + f * P}" width="${P + 0.6}" height="${P + 0.6}" fill="${col}"/>`;
    }
    const brillo = 0.55 + Math.sin(t * 3) * 0.2;
    const ang = { normal: [25, -25], arriba: [150, -150], senala: [25, -100], encoge: [70, -70], pensar: [25, -140] }[pose] ?? [25, -25];
    const brazo = (x, a) => `<g transform="translate(${x} 275) rotate(${a})">
      <line x1="0" y1="0" x2="0" y2="62" stroke="${T}" stroke-width="14" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="0" y2="62" stroke="${MORADO}" stroke-width="5" stroke-linecap="round"/>
      <rect x="-11" y="56" width="22" height="22" fill="${CIAN}" stroke="${T}" stroke-width="5"/></g>`;
    const antena = `<g transform="rotate(${Math.sin(t * 3.1) * 8} 150 58)">
      <line x1="150" y1="60" x2="150" y2="22" stroke="${T}" stroke-width="9"/>
      <rect x="${150 - P * 0.75}" y="${22 - P * 1.5}" width="${P * 1.5}" height="${P * 1.5}" fill="${MORADO}" stroke="${T}" stroke-width="6"/>
      <rect x="${150 - P * 0.4}" y="${22 - P * 1.15}" width="${P * 0.5}" height="${P * 0.5}" fill="#fff" opacity=".8"/></g>`;
    // píxeles sueltos de color en el borde de la cabeza: se ve "hecha de píxeles"
    const bordes = [[-62, -70, CIAN], [-43, -83, CIAN2], [44, -78, MORADO], [63, -62, CIAN], [-80, 20, MORADO2], [80, 30, CIAN2]]
      .map(([dx, dy, c]) => `<rect x="${150 + dx - P / 2}" y="${150 + dy - P / 2}" width="${P}" height="${P}" fill="${c}"/>`).join('');
    const oj = OJOS[cara] ?? OJOS.normal;
    const cuerpo = `
      <circle cx="150" cy="150" r="104" fill="${CIAN2}" opacity="${brillo * 0.55}" filter="url(#pxBrillo)"/>
      ${brazo(bx + 4, ang[0])}${brazo(bx + N * P - 4, ang[1])}
      ${antena}
      <clipPath id="pxForma"><rect x="${bx}" y="${by}" width="${N * P}" height="${N * P}" rx="14"/></clipPath>
      <g clip-path="url(#pxForma)">${pix}<rect x="${bx}" y="${by + N * P * 0.68}" width="${N * P}" height="${N * P * 0.32}" fill="#000" opacity=".16"/></g>
      <rect x="${bx}" y="${by}" width="${N * P}" height="${N * P}" rx="14" fill="none" stroke="${T}" stroke-width="7"/>
      <circle cx="150" cy="150" r="95" fill="${PIEL}" stroke="${T}" stroke-width="7"/>
      <clipPath id="pxCabeza"><circle cx="150" cy="150" r="93"/></clipPath>
      <g clip-path="url(#pxCabeza)">${bordes}
        <ellipse cx="170" cy="215" rx="95" ry="52" fill="#000" opacity=".08"/></g>
      ${ojo(150 - 8 - 3 * P, 112, oj, parpadeo, mirada)}${ojo(150 + 8, 112, oj, parpadeo, mirada)}
      ${boca(cara, abierta)}
      <rect x="${150 - 3 * P - 22}" y="178" width="${P}" height="${P * 0.6}" fill="#ff7fb0" opacity=".6"/>
      <rect x="${150 + 3 * P + 3}" y="178" width="${P}" height="${P * 0.6}" fill="#ff7fb0" opacity=".6"/>`;
    const defs = `<defs><filter id="pxBrillo" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs>`;
    const sombra = `<ellipse cx="150" cy="${this.pie.y}" rx="${70 - flota * 1.5}" ry="12" fill="#000" opacity=".22"/>`;

    if (glitch <= 0) return defs + sombra + `<g transform="translate(0 ${-flota})">${cuerpo}</g>`;
    const k = Math.min(1, glitch), sem = Math.floor(t * 30);
    let s = defs + `<g opacity="${(sem % 2 ? 1 : 0.35) * (1 - k * 0.6)}">`;
    for (let i = 0; i < 10; i++) {
      const y = -20 + i * 40, dx = (((sem * 31 + i * 17) % 13) - 6) * 14 * k;
      s += `<clipPath id="pxF${i}"><rect x="-200" y="${y}" width="700" height="40"/></clipPath>
        <g clip-path="url(#pxF${i})" transform="translate(${dx} ${-flota})">${cuerpo}</g>`;
    }
    return s + `<g transform="translate(${-12 * k} ${-flota})" opacity="${0.35 * k}" style="mix-blend-mode:screen">${cuerpo}</g></g>`;
  },
};
