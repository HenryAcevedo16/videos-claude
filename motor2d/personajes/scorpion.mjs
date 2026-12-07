// PERSONAJES del Short de Scorpion (diseños propios: nada oficial de Mortal Kombat).
//   hanzo           → ninja amarillo y negro, capucha y máscara negras, katana a la espalda (clan Shirai Ryu inventado)
//   scorpion        → Hanzo convertido en espectro: ojos blancos brillantes, llamas, ropa chamuscada
//   scorpionEspalda → el espectro visto por detrás (sin cara): la espalda con el emblema, la katana y llamas
//   subzero         → ninja azul y negro con escarcha, hombreras de cristal de hielo y daga de hielo
//   silueta         → ninja negro de espaldas (escena 1)      siluetaHielo → silueta envuelta en hielo
//   esposa, hijo    → familia de Hanzo (kimonos)
//   quanchi         → hechicero calvo y pálido, túnica oscura con runas verdes, perilla y báculo con orbe verde
import { T, PIEL } from '../util.mjs';
import { crearPersonaje, POSES } from './base.mjs';

POSES.alza ??= { izq: { a: 165, l: 1 }, der: { a: 165, l: 1 } };
POSES.reza ??= { izq: { a: -60, l: 0.65 }, der: { a: -60, l: 0.65 } };
POSES.tiende = { izq: { a: 19, l: 1 }, der: { a: 95, l: 1.1 } };      // brazo derecho estirado (lanza un hechizo / hielo)
POSES.lanza = { izq: { a: 100, l: 1.05 }, der: { a: 100, l: 1.05 } };  // los dos brazos al frente
POSES.guardia = { izq: { a: 55, l: 0.8 }, der: { a: 70, l: 0.8 } };    // listo para pelear

const ORO = '#e0b440';

// una lengua de fuego (en coordenadas del personaje)
const llama = (x, y, h, t, k, c1 = '#ff6a1a', c2 = '#ffd23a') => {
  const f = 1 + 0.2 * Math.sin(t * 11 + k * 2.3) + 0.1 * Math.sin(t * 23 + k), w = h * 0.3, sw = 0.12 * Math.sin(t * 7 + k);
  return `<g transform="translate(${x} ${y}) scale(${(0.9 + 0.1 * f).toFixed(2)} ${f.toFixed(2)})">
    <path d="M0 0 Q${-w * 1.3} ${-h * 0.4} ${(-w * 0.3 + sw * h).toFixed(0)} ${-h} Q${w * 0.2} ${-h * 0.55} ${w} ${-h * 0.8} Q${w * 1.4} ${-h * 0.3} 0 0 Z" fill="${c1}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M0 -4 Q${-w * 0.6} ${-h * 0.3} ${-w * 0.1} ${-h * 0.62} Q${w * 0.5} ${-h * 0.3} 0 -4 Z" fill="${c2}"/></g>`;
};

// ---------- molde de ninja: capucha + máscara que tapan la cara menos una banda de ojos ----------
function ninja(o) {
  const cap = o.capucha ?? '#16131c', ac = o.acento ?? '#16131c', c = o.color, pantalon = o.pantalon ?? '#16131c';
  return crearPersonaje({
    nombre: o.nombre, color: c, mangas: o.mangas ?? c, piernas: pantalon, zapatos: o.zapatos ?? '#0c0a10', fase: o.fase ?? 0, sombras: o.siluetaPlana ? false : true,
    piel: o.piel,
    cuerpoExtra: (e) => `<g stroke="${T}" stroke-width="6" stroke-linejoin="round">
      ${o.espalda ? '' : `<path d="M98 238 Q150 226 202 238 L206 262 Q150 250 94 262 Z" fill="${ac}" opacity=".9"/>`}
      <path d="M92 312 Q150 326 208 312 L210 340 Q150 354 90 340 Z" fill="${o.cinto ?? ac}"/>
      <path d="M150 340 L132 384 M150 340 L170 380" fill="none" stroke="${o.cinto ?? ac}" stroke-width="12" stroke-linecap="round"/>
      ${o.espalda ? `<path d="M104 244 L196 324 M196 244 L104 324" stroke="${ac}" stroke-width="12" fill="none"/>` : `<path d="M112 244 L190 326" stroke="${ac}" stroke-width="10" fill="none"/>`}</g>
      ${o.emblema ? o.emblema(e, !!o.espalda) : ''}${o.cuerpoExtra ? o.cuerpoExtra(e) : ''}`,
    detras: (e) => {
      const rev = Math.sin(e.t * 3) * 6;
      return `<g stroke="${T}" stroke-width="6" stroke-linejoin="round">
        <path d="M236 196 Q290 ${190 + rev} 316 ${232 + rev * 2} Q276 ${214 + rev} 238 224 Z" fill="${cap}"/>
        <path d="M232 214 Q276 ${236 + rev} 300 ${278 + rev * 2} Q262 ${252 + rev} 230 240 Z" fill="${cap}"/></g>${o.detras ? o.detras(e) : ''}`;
    },
    delante: (e) => {
      if (o.espalda) { // por detrás: toda la cabeza es capucha, con el nudo y la cinta
        return `<g stroke="${T}" stroke-linejoin="round"><circle cx="150" cy="150" r="97" fill="${cap}" stroke-width="7"/>
          <path d="M70 120 Q150 92 230 120 L226 140 Q150 114 74 140 Z" fill="${ac}" stroke-width="5"/>
          <path d="M150 112 L150 232" stroke="#000" stroke-opacity=".35" stroke-width="5" fill="none"/>
          <circle cx="228" cy="178" r="15" fill="${cap}" stroke-width="5"/></g>${o.delanteExtra ? o.delanteExtra(e) : ''}`;
      }
      return `<g stroke="${T}" stroke-linejoin="round">
        <path d="M50 160 Q42 30 150 28 Q258 30 250 160 L240 150 Q236 108 150 104 Q64 108 60 150 Z" fill="${cap}" stroke-width="7"/>
        <path d="M60 150 Q66 108 150 104 Q234 108 240 150" fill="none" stroke="${ac === cap ? o.cinta ?? '#444' : ac}" stroke-width="8"/>
        <path d="M54 178 Q150 160 246 178 Q240 244 150 258 Q60 244 54 178 Z" fill="${cap}" stroke-width="7"/>
        ${o.mascara ? o.mascara(e) : ''}</g>${o.delanteExtra ? o.delanteExtra(e) : ''}`;
    },
    mano: o.mano,
  });
}

// ---------- HANZO ----------
const emblemaShirai = (e, espalda) => `<g transform="translate(150 ${espalda ? 282 : 282})"><circle r="${espalda ? 30 : 22}" fill="#16131c" stroke="${T}" stroke-width="5"/>
  <path d="M-12 -10 L12 -10 M-12 0 L12 0 M-12 10 L12 10" stroke="#f0be2a" stroke-width="${espalda ? 7 : 5}" stroke-linecap="round" transform="rotate(-30)"/></g>`;
const katanaEspalda = () => `<g stroke="${T}" stroke-linejoin="round" stroke-linecap="round">
  <line x1="214" y1="228" x2="262" y2="150" stroke-width="16"/><line x1="214" y1="228" x2="262" y2="150" stroke="#b8272c" stroke-width="8"/>
  <line x1="262" y1="150" x2="278" y2="124" stroke-width="16"/><line x1="262" y1="150" x2="278" y2="124" stroke="${ORO}" stroke-width="8"/></g>`;

export const hanzo = ninja({
  nombre: 'hanzo', color: '#f0be2a', cinto: '#16131c', acento: '#16131c', cinta: '#f0be2a', fase: 0.4,
  emblema: emblemaShirai, detras: katanaEspalda,
});

// ---------- SCORPION (espectro) ----------
const ojosBlancos = (e) => {
  const p = 0.85 + 0.15 * Math.sin(e.t * 5);
  return `<g><path d="M62 134 Q150 118 238 134 L234 186 Q150 174 66 186 Z" fill="#0a0810" stroke="none"/>
    <ellipse cx="112" cy="158" rx="${26 * p}" ry="${15 * p}" fill="#fff" opacity=".25"/><ellipse cx="188" cy="158" rx="${26 * p}" ry="${15 * p}" fill="#fff" opacity=".25"/>
    <path d="M86 160 Q112 140 138 156 Q112 170 86 160 Z" fill="#fff" stroke="none"/><path d="M162 156 Q188 140 214 160 Q188 170 162 156 Z" fill="#fff" stroke="none"/></g>`;
};
const fuegoEspectro = (e) => llama(36, 250, 130, e.t, 1) + llama(264, 250, 130, e.t, 2) + llama(118, 40, 100, e.t, 3) + llama(184, 36, 120, e.t, 4) + llama(150, 22, 90, e.t, 5, '#ff4a1a', '#ffb23a');
export const scorpion = ninja({
  nombre: 'scorpion', color: '#c98a18', cinto: '#16131c', acento: '#16131c', cinta: '#ffb23a', fase: 0.4,
  emblema: emblemaShirai, detras: (e) => katanaEspalda() + fuegoEspectro(e),
  mascara: ojosBlancos,
  cuerpoExtra: (e) => `<path d="M104 340 q10 18 22 4 q10 22 24 6 q12 22 26 2 q14 20 24 -2" fill="none" stroke="#ff6a1a" stroke-width="7" stroke-linecap="round" opacity=".8"/>`,
});
export const scorpionEspalda = ninja({
  nombre: 'scorpionEspalda', color: '#c98a18', cinto: '#16131c', acento: '#16131c', cinta: '#ffb23a', fase: 0.4, espalda: true,
  emblema: emblemaShirai, detras: (e) => katanaEspalda() + fuegoEspectro(e),
});

// ---------- SUB-ZERO (ninja de hielo, original) ----------
const cristal = (x, y, s, r) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0 L-16 -34 L-6 -96 L10 -40 Z" fill="#bff0ff" stroke="${T}" stroke-width="${5 / s}" stroke-linejoin="round"/><path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0 L-6 -96 L2 -40 Z" fill="#fff" opacity=".6"/>`;
export const subzero = ninja({
  nombre: 'subzero', color: '#2a62b4', cinto: '#0e1a3a', acento: '#0e1a3a', capucha: '#13204a', pantalon: '#0e1a3a', cinta: '#9fe6ff', fase: 1.7,
  emblema: (e) => `<g transform="translate(150 284)" stroke="${T}" stroke-width="5" stroke-linejoin="round"><path d="M0 -26 L8 -8 L26 0 L8 8 L0 26 L-8 8 L-26 0 L-8 -8 Z" fill="#bff0ff"/></g>`,
  cuerpoExtra: () => cristal(100, 250, 0.7, -35) + cristal(200, 250, 0.7, 35) + cristal(92, 262, 0.5, -70) + cristal(208, 262, 0.5, 70),
  mascara: () => `<path d="M70 196 L96 226 L124 202 L150 238 L176 202 L204 226 L230 196" fill="none" stroke="#bff0ff" stroke-width="7" stroke-linejoin="round" opacity=".9"/>`,
  detras: (e) => cristal(60, 130, 0.8, -50) + cristal(244, 130, 0.8, 50) + cristal(150, 70, 1.0, 0),
  mano: (e, lado, ang) => lado === 'der'
    ? `<g transform="rotate(${-ang})"><path d="M-12 8 L0 -90 L12 8 L0 30 Z" fill="#bff0ff" stroke="${T}" stroke-width="6" stroke-linejoin="round"/><path d="M0 -90 L0 20" stroke="#fff" stroke-width="4" opacity=".8"/></g>` : '',
});

// ---------- SILUETAS (escena 1): ninjas casi negros, de espaldas ----------
export const silueta = ninja({
  nombre: 'silueta', color: '#0b0910', capucha: '#0b0910', acento: '#0b0910', pantalon: '#0b0910', zapatos: '#0b0910', piel: '#0b0910', cinta: '#0b0910',
  espalda: true, siluetaPlana: true, detras: (e) => katanaEspalda(),
});
export const siluetaHielo = ninja({
  nombre: 'siluetaHielo', color: '#0a1020', capucha: '#0a1020', acento: '#0a1020', pantalon: '#0a1020', zapatos: '#0a1020', piel: '#0a1020', cinta: '#0a1020',
  espalda: false, siluetaPlana: true,
  mascara: () => '',
  detras: (e) => cristal(40, 250, 1.3, -40) + cristal(262, 250, 1.3, 40) + cristal(70, 140, 1.1, -25) + cristal(236, 140, 1.1, 25) + cristal(150, 40, 1.2, 0),
  cuerpoExtra: () => cristal(112, 330, 1.0, -20) + cristal(190, 340, 1.0, 20) + cristal(150, 400, 0.9, 0),
  delanteExtra: () => `<g fill="#9fe6ff" opacity=".85"><path d="M82 160 Q110 146 134 158 Q110 168 82 160 Z"/><path d="M166 158 Q190 146 218 160 Q190 168 166 158 Z"/></g>`,
});

// ---------- FAMILIA ----------
const kimono = (c, obi, borde) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
  <path d="M90 300 Q150 318 210 300 L232 430 Q150 450 68 430 Z" fill="${c}"/>
  <path d="M68 430 Q150 450 232 430 L230 416 Q150 436 70 416 Z" fill="${borde}" stroke-width="5"/>
  <path d="M96 246 Q150 280 204 246 L198 276 Q150 306 102 276 Z" fill="#f4eee0" stroke-width="5"/>
  <rect x="96" y="296" width="108" height="34" rx="6" fill="${obi}"/></g>`;
export const esposa = crearPersonaje({
  nombre: 'esposa', color: '#c0445a', mangas: '#c0445a', piernas: '#c0445a', zapatos: '#3a2a22', fase: 2.2, sombras: true,
  cuerpoExtra: () => kimono('#c0445a', '#f4d98a', '#f4d98a') + `<g fill="#f4eee0" stroke="${T}" stroke-width="3" opacity=".9"><circle cx="120" cy="372" r="9"/><circle cx="176" cy="392" r="9"/><circle cx="146" cy="346" r="7"/></g>`,
  detras: () => `<path d="M48 150 Q40 232 70 268 L96 232 Q74 196 80 150 Z M252 150 Q260 232 230 268 L204 232 Q226 196 220 150 Z" fill="#14101a" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`,
  delante: () => `<g stroke="${T}" stroke-linejoin="round"><path d="M52 150 Q46 40 150 38 Q254 40 248 150 Q232 92 150 92 Q68 92 52 150 Z" fill="#14101a" stroke-width="7"/>
    <circle cx="150" cy="30" r="32" fill="#14101a" stroke-width="7"/><path d="M118 40 L194 6" stroke="${ORO}" stroke-width="7" stroke-linecap="round"/><circle cx="196" cy="6" r="9" fill="#e0453a" stroke-width="4"/></g>`,
});
export const hijo = crearPersonaje({
  nombre: 'hijo', color: '#3a78c0', mangas: '#3a78c0', piernas: '#2a3a58', zapatos: '#3a2a22', fase: 0.9, sombras: true,
  cuerpoExtra: () => `<g stroke="${T}" stroke-width="6" stroke-linejoin="round"><rect x="98" y="316" width="104" height="28" rx="6" fill="#f4d98a"/><path d="M96 246 Q150 280 204 246 L198 272 Q150 300 102 272 Z" fill="#f4eee0" stroke-width="5"/></g>`,
  delante: () => `<g stroke="${T}" stroke-linejoin="round"><path d="M56 138 Q56 54 150 52 Q244 54 244 138 Q222 100 196 108 Q172 84 150 100 Q126 84 104 108 Q78 100 56 138 Z" fill="#14101a" stroke-width="6"/>
    <circle cx="150" cy="36" r="22" fill="#14101a" stroke-width="6"/></g>`,
});

// ---------- QUAN CHI-like: hechicero original ----------
const PALIDO = '#d3dccb', VERDE = '#4cff9a';
export const quanchi = crearPersonaje({
  nombre: 'hechicero', color: '#1e1a30', mangas: '#1e1a30', piernas: '#1e1a30', zapatos: '#0c0a10', piel: PALIDO, fase: 1.1, bocaY: 4, sombras: true,
  cuerpoExtra: (e) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
    <path d="M90 300 Q150 318 210 300 L238 430 Q150 452 62 430 Z" fill="#1e1a30"/>
    <path d="M150 262 L150 438" stroke="#3a2f5a" stroke-width="20"/>
    <path d="M62 430 Q150 452 238 430 L236 416 Q150 438 64 416 Z" fill="#2c6a4a" stroke-width="5"/></g>
    <g fill="none" stroke="${VERDE}" stroke-width="5" stroke-linecap="round" opacity="${0.6 + 0.3 * Math.sin(e.t * 3)}"><path d="M112 340 l12 -16 l12 16 M164 352 l12 -16 l12 16 M130 392 l20 0 M118 372 l0 16"/></g>
    <path d="M150 268 l14 18 l-14 22 l-14 -22 Z" fill="${VERDE}" stroke="${T}" stroke-width="5"/>`,
  detras: () => `<path d="M64 170 L40 40 L100 120 L150 20 L200 120 L260 40 L236 170 Q150 270 64 170 Z" fill="#14101e" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>`,
  delante: () => `<g stroke="${T}" stroke-linejoin="round"><path d="M118 214 Q150 288 182 214 Q150 234 118 214 Z" fill="#14101e" stroke-width="5"/>
    <path d="M70 176 Q70 150 100 138 M230 176 Q230 150 200 138" fill="none" stroke="${VERDE}" stroke-width="0"/>
    <path d="M118 66 Q150 52 182 66" fill="none" stroke="#9fb0a0" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>`,
  mano: (e, lado, ang) => lado === 'der'
    ? `<g transform="rotate(${-ang})"><line x1="0" y1="-220" x2="0" y2="120" stroke="${T}" stroke-width="15" stroke-linecap="round"/><line x1="0" y1="-220" x2="0" y2="120" stroke="#3a2a22" stroke-width="7" stroke-linecap="round"/>
        <circle cx="0" cy="-246" r="${30 + 3 * Math.sin(e.t * 4)}" fill="${VERDE}" stroke="${T}" stroke-width="6"/><circle cx="0" cy="-246" r="14" fill="#d9ffe9" stroke="none"/>
        <path d="M-28 -214 Q0 -194 28 -214" fill="none" stroke="#2c6a4a" stroke-width="9" stroke-linecap="round"/></g>`
    : '',
});
