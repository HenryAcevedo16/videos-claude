// PERSONAJES del Short de Final Fantasy X (diseños propios, sin nada oficial).
//   yuYevon       → anciano encapuchado, túnica blanca y dorada, barba gris y báculo con orbe dorado
//   invocador(n)  → invocador con báculo de aro y túnica de color (n cambia color y peinado)
//   aldeano(n)    → aldeano con capa larga y pañuelo (reza: pose 'reza'; la capa tapa las piernas = de rodillas)
//   sacerdote     → sacerdote de Yevon: túnica granate, mitra alta con el símbolo
import { T } from '../util.mjs';
import { crearPersonaje, POSES } from './base.mjs';
import { simboloYevon } from '../simbolo_yevon.mjs';

// pose de rezo: manos juntas delante del pecho
POSES.reza = { izq: { a: -60, l: 0.65 }, der: { a: -60, l: 0.65 } };
POSES.alza = { izq: { a: 165, l: 1 }, der: { a: 165, l: 1 } };

const ORO = '#e0b440', ORO_OSC = '#b88a22';

const faldaLarga = (c, borde = ORO) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
  <path d="M90 300 Q150 318 210 300 L232 430 Q150 450 68 430 Z" fill="${c}"/>
  <path d="M68 430 Q150 450 232 430 L230 416 Q150 436 70 416 Z" fill="${borde}" stroke-width="5"/></g>`;

export const yuYevon = crearPersonaje({
  nombre: 'yuyevon',
  color: '#f4f0e2', mangas: '#f4f0e2', piernas: '#f4f0e2', zapatos: ORO,
  fase: 1.3, bocaY: 6, sombras: true,
  cuerpoExtra: () => faldaLarga('#f4f0e2') + `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    <path d="M150 262 L150 438" stroke="${ORO}" stroke-width="22"/><path d="M150 262 L150 438" stroke="${T}" stroke-width="3" opacity=".5"/>
    <path d="M100 246 Q150 276 200 246 L196 270 Q150 296 104 270 Z" fill="${ORO}"/>
    <path d="M118 330 l32 18 l32 -18 M118 372 l32 18 l32 -18" fill="none" stroke="${ORO_OSC}" stroke-width="5"/>
    <circle cx="150" cy="300" r="11" fill="#d94a4a"/></g>`,
  detras: () => `<path d="M46 175 Q38 40 150 26 Q262 40 254 175 Q252 232 232 256 L68 256 Q48 232 46 175 Z" fill="#e6dfca" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>`,
  delante: () => `<g stroke-linejoin="round" stroke="${T}">
    <path d="M42 178 Q36 26 150 18 Q264 26 258 178 L238 214 Q252 84 150 64 Q48 84 62 214 Z" fill="#f4f0e2" stroke-width="7"/>
    <path d="M62 214 Q48 84 150 64 Q252 84 238 214" fill="none" stroke="${ORO}" stroke-width="9"/>
    <path d="M150 28 L162 48 L150 66 L138 48 Z" fill="${ORO}" stroke-width="5"/>
    <path d="M96 202 Q108 292 150 304 Q192 292 204 202 Q178 240 150 242 Q122 240 96 202 Z" fill="#d9d7d0" stroke-width="6"/>
    <path d="M136 262 Q150 280 164 262 M126 232 Q150 250 174 232" fill="none" stroke="#a8a69e" stroke-width="4"/></g>`,
  mano: (e, lado, ang) => lado === 'der'
    ? `<g transform="rotate(${-ang})"><line x1="0" y1="-210" x2="0" y2="120" stroke="${T}" stroke-width="16" stroke-linecap="round"/>
        <line x1="0" y1="-210" x2="0" y2="120" stroke="#b8862a" stroke-width="8" stroke-linecap="round"/>
        <circle cx="0" cy="-232" r="30" fill="#fff6c8" stroke="${T}" stroke-width="7"/><circle cx="0" cy="-232" r="14" fill="${ORO}" stroke="${T}" stroke-width="4"/>
        <path d="M-34 -200 Q0 -176 34 -200" fill="none" stroke="${ORO}" stroke-width="8" stroke-linecap="round"/></g>`
    : '',
});

const COLORES = ['#3b57a8', '#7a3ba8', '#2f8a7a', '#a8573b', '#3b8aa8'];
const PELOS = ['#3a2a22', '#c9962e', '#8a3a30', '#2a2a3a', '#d8d2c8'];

export function invocador(n = 0) {
  const c = COLORES[n % COLORES.length], p = PELOS[n % PELOS.length];
  return crearPersonaje({
    nombre: 'invocador' + n,
    color: c, mangas: c, piernas: '#2a2a3a', zapatos: '#3a2a22', fase: n * 0.9, sombras: true,
    cuerpoExtra: () => `<g stroke="${T}" stroke-width="6" stroke-linejoin="round">
      <path d="M96 244 L204 244 L214 300 L86 300 Z" fill="#f4f0e2"/>
      <rect x="92" y="316" width="116" height="22" rx="6" fill="${ORO}"/>
      <path d="M150 244 L150 316" stroke="${ORO_OSC}" stroke-width="6"/>
      <path d="M86 300 L214 300 L222 372 Q150 392 78 372 Z" fill="${c}"/>
      <circle cx="150" cy="327" r="9" fill="#d94a4a"/></g>`,
    detras: () => (n % 2 ? `<path d="M52 150 Q44 220 66 262 L100 236 Q80 200 86 156 Z M248 150 Q256 220 234 262 L200 236 Q220 200 214 156 Z" fill="${p}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>` : ''),
    delante: () => `<path d="M56 130 Q58 52 150 50 Q242 52 244 130 Q224 98 200 108 Q182 84 150 98 Q118 84 100 108 Q76 98 56 130 Z" fill="${p}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
      ${n % 2 ? '' : `<circle cx="150" cy="38" r="26" fill="${p}" stroke="${T}" stroke-width="6"/>`}
      <path d="M62 128 Q150 100 238 128" fill="none" stroke="${ORO}" stroke-width="12" stroke-linecap="round"/>
      <path d="M62 128 Q150 100 238 128" fill="none" stroke="${T}" stroke-width="3" opacity=".5"/>
      <path d="M150 104 l10 12 l-10 14 l-10 -14 Z" fill="#6ae0ff" stroke="${T}" stroke-width="4"/>`,
    mano: (e, lado, ang) => lado === 'der'
      ? `<g transform="rotate(${-ang})"><line x1="0" y1="-230" x2="0" y2="130" stroke="${T}" stroke-width="15" stroke-linecap="round"/>
          <line x1="0" y1="-230" x2="0" y2="130" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/>
          <circle cx="0" cy="-262" r="38" fill="none" stroke="${T}" stroke-width="15"/><circle cx="0" cy="-262" r="38" fill="none" stroke="${ORO}" stroke-width="7"/>
          <circle cx="0" cy="-262" r="14" fill="#9ff3fb" stroke="${T}" stroke-width="4"/></g>`
      : '',
  });
}

const CAPAS = ['#7a5a3a', '#5a6a3a', '#6a4a52', '#4a5a6a', '#8a6a3a'];
const PANUELOS = ['#c9a45a', '#b8584a', '#d8d2c0', '#8a9a5a', '#a86a8a'];

export function aldeano(n = 0) {
  const c = CAPAS[n % CAPAS.length], k = PANUELOS[n % PANUELOS.length];
  return crearPersonaje({
    nombre: 'aldeano' + n,
    color: c, mangas: c, piernas: c, zapatos: '#4a3a2a', fase: n * 0.55, sombras: true,
    cuerpoExtra: () => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
      <path d="M90 300 Q150 318 210 300 L238 430 Q150 452 62 430 Z" fill="${c}"/>
      <path d="M62 430 Q150 452 238 430 L236 416 Q150 438 64 416 Z" fill="#000" opacity=".2" stroke="none"/>
      <path d="M96 246 Q150 278 204 246 L200 268 Q150 300 100 268 Z" fill="${k}" stroke-width="5"/></g>
      <g stroke="${T}" stroke-width="4" fill="none" opacity=".5"><path d="M100 340 l24 20 M176 350 l22 24 M130 390 l26 14"/></g>`,
    delante: () => (n % 3 === 0
      ? `<path d="M56 132 Q58 56 150 54 Q242 56 244 132 Q222 112 150 112 Q78 112 56 132 Z" fill="${k}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
         <path d="M236 130 Q272 150 262 206 Q236 176 226 140 Z" fill="${k}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`
      : n % 3 === 1
        ? `<path d="M60 134 Q62 58 150 56 Q238 58 240 134 Q214 102 188 112 Q168 94 150 108 Q132 94 112 112 Q86 102 60 134 Z" fill="${['#3a2a22', '#8a5a30', '#6a6a6a'][n % 3]}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`
        : `<path d="M54 146 Q50 44 150 42 Q250 44 246 146 L230 150 Q222 92 150 90 Q78 92 70 150 Z" fill="${c}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>`),
  });
}

export const sacerdote = crearPersonaje({
  nombre: 'sacerdote',
  color: '#8a2a3a', mangas: '#8a2a3a', piernas: '#8a2a3a', zapatos: '#3a2a22', fase: 2.1, sombras: true,
  cuerpoExtra: () => faldaLarga('#8a2a3a', ORO) + `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    <path d="M104 244 Q150 270 196 244 L190 282 Q150 308 110 282 Z" fill="${ORO}"/>
    <path d="M142 290 L158 290 L164 420 L136 420 Z" fill="${ORO}"/></g>${simboloYevon(150, 340, 26, { color: '#f4f0e2' })}`,
  delante: () => `<g stroke="${T}" stroke-linejoin="round">
    <path d="M70 118 Q76 70 150 66 Q224 70 230 118 Q150 96 70 118 Z" fill="#6a1f2e" stroke-width="6"/>
    <path d="M84 100 L110 -70 Q150 -110 190 -70 L216 100 Q150 76 84 100 Z" fill="#8a2a3a" stroke-width="7"/>
    <path d="M94 74 Q150 56 206 74" fill="none" stroke="${ORO}" stroke-width="8"/></g>${simboloYevon(150, -2, 34, { color: '#f4f0e2' })}`,
});
