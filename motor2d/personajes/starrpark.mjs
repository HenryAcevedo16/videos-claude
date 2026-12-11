// PERSONAJES del Short de los niños perdidos de Starr Park. Diseños PROPIOS: nada oficial del juego.
//   nina        → gorro de fiesta con estrella, pelo negro corto y su osito de parches
//   nino        → sudadera verde con capucha puesta
//   papa / mama → los padres de la atracción
//   arquero     → sombrero de guardabosques con pluma roja y arco
//   acrobata    → la hermana mayor: casco de carreras y traje rojo
//   peque       → la hermana menor: dos coletas y gafas de piloto
//   robot       → robot de acrobacias con foco en la cabeza y bufanda
//   ninoGlobo   → niño pálido en pijama con su perrito de globo
import { crearPersonaje } from './base.mjs';
import { T } from '../util.mjs';

const g = (grosor, contenido) => `<g stroke="${T}" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round">${contenido}</g>`;
const estrella = (x, y, r, color = '#ffd23f') => {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.46 : r;
    return `${(x + Math.cos(a) * d).toFixed(1)},${(y + Math.sin(a) * d).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${p}" fill="${color}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
};

const osito = g(5, `<circle cx="-18" cy="2" r="11" fill="#c9874a"/><circle cx="18" cy="2" r="11" fill="#c9874a"/>
  <ellipse cx="0" cy="52" rx="24" ry="28" fill="#c9874a"/><circle cx="0" cy="20" r="26" fill="#c9874a"/>
  <ellipse cx="0" cy="30" rx="12" ry="9" fill="#f1d3a6"/><rect x="2" y="48" width="16" height="16" fill="#5fb7d4"/>`) +
  `<g fill="${T}"><circle cx="-10" cy="16" r="4"/><circle cx="10" cy="16" r="4"/><circle cx="0" cy="27" r="4"/></g>`;

export const nina = crearPersonaje({
  nombre: 'nina', color: '#6cc6e0', mangas: '#6cc6e0', piernas: '#3d4a7a', sombras: true, fase: 0.3,
  cuerpoExtra: () => estrella(150, 292, 26, '#ff6b8b'),
  detras: () => g(7, `<path d="M52 150 Q44 52 150 46 Q256 52 248 150 L252 224 Q228 236 212 214 L88 214 Q72 236 48 224 Z" fill="#2a1d2e"/>`),
  delante: () => g(7, `<path d="M62 124 Q76 62 150 58 Q224 62 238 124 Q190 100 150 104 Q104 100 62 124 Z" fill="#2a1d2e"/>
    <path d="M104 70 L150 -42 L196 70 Q150 54 104 70 Z" fill="#ff5d73"/>
    <path d="M122 28 Q150 36 178 28" fill="none" stroke="#fff" stroke-width="8"/>`) + estrella(150, -46, 28),
  mano: (e, lado, ang) => (lado === 'izq' ? `<g transform="rotate(${-ang}) translate(0 -14)">${osito}</g>` : ''),
});

export const nino = crearPersonaje({
  nombre: 'nino', color: '#3f9d58', mangas: '#3f9d58', piernas: '#5a4636', zapatos: '#e8e4dc', sombras: true, fase: 1.1,
  cuerpoExtra: () => g(5, `<path d="M112 322 Q150 312 188 322 L196 356 Q150 366 104 356 Z" fill="#35854a"/>
    <path d="M134 238 L130 286 M166 238 L170 286" fill="none" stroke="#f4f1ea" stroke-width="6"/>`),
  detras: () => g(7, `<path d="M34 190 Q20 22 150 20 Q280 22 266 190 Q262 244 214 258 L86 258 Q38 244 34 190 Z" fill="#3f9d58"/>`),
  delante: () => g(7, `<path d="M50 188 Q38 42 150 40 Q262 42 250 188 Q232 78 150 76 Q68 78 50 188 Z" fill="#4fb56a"/>
    <path d="M86 94 Q118 66 150 82 Q170 68 214 96 Q190 92 178 106 Q158 88 134 104 Q114 90 86 94 Z" fill="#6b4126"/>`),
});

export const papa = crearPersonaje({
  nombre: 'papa', color: '#e0a13a', mangas: '#e0a13a', piernas: '#4a4f66', sombras: true, fase: 1.9,
  cuerpoExtra: () => g(5, `<path d="M126 234 L150 262 L174 234" fill="#f4f1ea"/>`) +
    [286, 314, 342].map((y) => `<circle cx="150" cy="${y}" r="6" fill="${T}"/>`).join(''),
  delante: () => g(7, `<path d="M60 132 Q54 44 150 46 Q240 44 242 128 Q222 82 172 88 Q120 96 96 82 Q70 96 60 132 Z" fill="#7a4a28"/>`),
});

export const mama = crearPersonaje({
  nombre: 'mama', color: '#e8798f', mangas: '#e8798f', piernas: '#7a4058', sombras: true, fase: 2.4,
  cuerpoExtra: () => `<path d="M96 300 Q150 312 206 300" fill="none" stroke="${T}" stroke-width="12"/>`,
  detras: () => g(7, `<path d="M56 140 Q40 36 150 38 Q260 36 244 140 Q276 200 232 236 L196 216 L104 216 L68 236 Q24 200 56 140 Z" fill="#3a2418"/>`),
  delante: () => g(7, `<path d="M60 128 Q70 52 150 54 Q230 52 240 128 Q200 78 152 98 Q108 76 60 128 Z" fill="#3a2418"/>
    <path d="M62 104 Q150 52 238 104" fill="none" stroke="#ffd23f" stroke-width="13"/>`),
});

const arco = g(6, `<path d="M0 -90 Q60 0 0 90" fill="none" stroke="#8a5a34" stroke-width="15"/>
  <path d="M0 -90 L0 90" fill="none" stroke="#f4f1ea" stroke-width="4"/>`);

export const arquero = crearPersonaje({
  nombre: 'arquero', color: '#7a5436', mangas: '#c9a06a', piernas: '#3f5a3a', zapatos: '#3a2418', sombras: true, fase: 0.9,
  cuerpoExtra: () => g(5, `<path d="M128 234 L150 336 L172 234" fill="#c9a06a"/>
    <path d="M92 332 H208" fill="none" stroke="#33281e" stroke-width="14"/>
    <path d="M100 242 L196 326" fill="none" stroke="#33281e" stroke-width="10"/>`),
  delante: () => g(7, `<path d="M190 44 Q226 -44 262 -50 Q252 18 210 60 Z" fill="#d9453a"/>
    <path d="M82 84 Q86 6 150 14 Q214 6 218 84 Z" fill="#4f6b3a"/>
    <path d="M84 66 H216 L218 84 H82 Z" fill="#33281e"/>
    <ellipse cx="150" cy="86" rx="124" ry="17" fill="#5d7d45"/>
    <path d="M118 216 Q150 202 182 216" fill="none" stroke="#4a2f1c" stroke-width="12"/>`),
  mano: (e, lado, ang) => (lado === 'izq' ? `<g transform="rotate(${-ang})">${arco}</g>` : ''),
});

export const acrobata = crearPersonaje({
  nombre: 'acrobata', color: '#d9453a', mangas: '#d9453a', piernas: '#a82f2c', zapatos: '#f4f1ea', sombras: true, fase: 1.6,
  cuerpoExtra: () => g(5, `<path d="M100 288 H204 L206 310 H98 Z" fill="#f4f1ea"/>`) + estrella(150, 264, 20),
  detras: () => g(7, `<path d="M62 150 Q20 210 50 268 Q92 250 90 206 Z" fill="#8a4fbf"/>
    <path d="M238 150 Q280 210 250 268 Q208 250 210 206 Z" fill="#8a4fbf"/>`),
  delante: () => g(7, `<path d="M52 140 Q46 30 150 32 Q254 30 248 140 Q226 96 150 94 Q74 96 52 140 Z" fill="#f4f1ea"/>
    <path d="M132 33 H168 L166 94 H134 Z" fill="#d9453a"/>
    <path d="M62 112 Q150 66 238 112" fill="none" stroke="#33384a" stroke-width="12"/>`),
});

export const peque = crearPersonaje({
  nombre: 'peque', color: '#f08a2c', mangas: '#f08a2c', piernas: '#c96a18', zapatos: '#33384a', sombras: true, fase: 2.1,
  cuerpoExtra: () => g(5, `<path d="M150 236 V372" fill="none"/><path d="M100 300 H128 M172 300 H200" fill="none" stroke="#f4f1ea" stroke-width="10"/>`),
  detras: () => g(7, `<circle cx="44" cy="106" r="44" fill="#e8b23a"/><circle cx="256" cy="106" r="44" fill="#e8b23a"/>`),
  delante: () => g(7, `<path d="M60 126 Q62 52 150 54 Q238 52 240 126 Q206 92 178 110 Q152 84 124 110 Q96 90 60 126 Z" fill="#e8b23a"/>
    <path d="M58 100 Q150 56 242 100" fill="none" stroke="#33384a" stroke-width="13"/>
    <circle cx="116" cy="78" r="24" fill="#8fe0ee"/><circle cx="184" cy="78" r="24" fill="#8fe0ee"/>`),
});

export const robot = crearPersonaje({
  nombre: 'robot', color: '#3b6ea8', mangas: '#9aa8b8', piernas: '#6d7a8c', zapatos: '#33384a', piel: '#d3dbe4', sombras: true, fase: 0.5,
  cuerpoExtra: () => g(5, `<path d="M100 232 Q150 262 200 232 L196 260 Q150 286 104 260 Z" fill="#d9453a"/>
    <path d="M178 262 L206 322 L180 316 L168 336 L162 272 Z" fill="#d9453a"/>
    <circle cx="120" cy="330" r="12" fill="#ffd23f"/>`),
  delante: (e) => g(7, `<path d="M150 55 V14" fill="none" stroke-width="9"/>
    <circle cx="150" cy="2" r="22" fill="${Math.sin((e.t || 0) * 5) > -0.3 ? '#ffe36b' : '#c9a63a'}"/>
    <rect x="34" y="128" width="34" height="52" rx="10" fill="#8d9bad"/><rect x="232" y="128" width="34" height="52" rx="10" fill="#8d9bad"/>
    <path d="M78 94 Q150 70 222 94" fill="none" stroke="#8d9bad" stroke-width="12"/>`) +
    [92, 208].map((x) => `<circle cx="${x}" cy="108" r="6" fill="${T}"/>`).join(''),
});

const globoPerro = (t) => {
  const vaiven = Math.sin(t * 1.8) * 9;
  const bola = (cx, cy, rx, ry, a = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#b9f27a" transform="rotate(${a} ${cx} ${cy})"/>`;
  return `<path d="M0 0 Q${-20 + vaiven} -80 ${vaiven} -190" fill="none" stroke="#f4f1ea" stroke-width="4"/>
    <g transform="translate(${vaiven} -205)">${g(5, `${bola(-28, 26, 12, 30, 15)}${bola(30, 26, 12, 30, -15)}${bola(0, 0, 44, 17)}
      ${bola(52, -48, 12, 26, 35)}${bola(-46, -16, 11, 28, -35)}${bola(34, -20, 15, 28, 35)}${bola(60, -22, 27, 18)}`)}
      <circle cx="62" cy="-27" r="5" fill="${T}"/><circle cx="84" cy="-22" r="6" fill="${T}"/></g>`;
};

export const ninoGlobo = crearPersonaje({
  nombre: 'ninoGlobo', color: '#8c86c9', mangas: '#8c86c9', piernas: '#6a649f', zapatos: '#4a456e', piel: '#e4f0f6', sombras: true, fase: 2.8,
  cuerpoExtra: () => `<g stroke="#e6e3ff" stroke-width="7" opacity=".7"><path d="M122 238 L114 372 M150 234 V374 M178 238 L186 372"/></g>`,
  delante: () => g(7, `<path d="M58 134 Q40 76 86 74 Q74 34 126 52 Q134 14 164 48 Q206 22 210 70 Q258 70 242 134 Q222 96 196 108 Q176 82 152 104 Q122 82 104 108 Q78 98 58 134 Z" fill="#a9c4d6"/>`),
  mano: (e, lado, ang) => (lado === 'der' ? `<g transform="rotate(${-ang})">${globoPerro(e.t || 0)}</g>` : ''),
});

export const presentador = crearPersonaje({
  nombre: 'presentador', color: '#6a3d8f', mangas: '#6a3d8f', piernas: '#4a2a66', sombras: true, fase: 1.3,
  cuerpoExtra: () => g(5, `<path d="M122 232 L150 292 L178 232 Z" fill="#f4f1ea"/>
    <path d="M150 248 L126 236 V264 Z M150 248 L174 236 V264 Z" fill="#ffd23f"/>`),
  delante: () => g(7, `<path d="M58 130 Q48 36 150 40 Q226 30 244 104 Q196 76 150 88 Q92 82 58 130 Z" fill="#22252e"/>
    <path d="M150 186 Q124 172 96 190 Q116 208 150 196 Q184 208 204 190 Q176 172 150 186 Z" fill="#22252e"/>`),
});

export const empleada = crearPersonaje({
  nombre: 'empleada', color: '#f4f1ea', mangas: '#f4f1ea', piernas: '#e0a13a', sombras: true, fase: 2.2,
  cuerpoExtra: () => g(5, `<path d="M96 322 H208" fill="none" stroke="#e0a13a" stroke-width="16"/>`) + estrella(176, 266, 17),
  detras: () => g(7, `<path d="M220 100 Q296 120 262 220 Q238 190 224 170 Z" fill="#33211a"/>`),
  delante: () => g(7, `<path d="M64 112 Q78 62 150 60 Q222 62 236 112 Q150 90 64 112 Z" fill="#33211a"/>
    <path d="M70 92 Q80 26 150 28 Q220 26 230 92 Z" fill="#ffcf3a"/>
    <path d="M60 96 Q150 70 240 96 Q150 106 60 96 Z" fill="#e0a13a"/>`),
});

// inversor: traje gris, corbata roja y peinado engominado (para la sala del video de inversores)
export const inversor = crearPersonaje({
  nombre: 'inversor', color: '#5a6070', mangas: '#5a6070', piernas: '#3a3f4a', zapatos: '#1a1a1a', sombras: true, fase: 1.1,
  cuerpoExtra: () => g(5, `<path d="M130 238 L150 262 L170 238 Z" fill="#ffffff"/><path d="M144 256 L156 256 L162 330 L150 344 L138 330 Z" fill="#c9364c"/>`),
  delante: () => g(7, `<path d="M60 120 Q60 46 150 44 Q240 46 240 120 Q228 76 150 80 Q90 80 60 120 Z" fill="#2a2a33"/>`),
});
