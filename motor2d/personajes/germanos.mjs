// PERSONAJES de la segunda parte de Teutoburgo.
//   varo        → general romano: coraza de bronce, capa roja, pelo corto gris
//   arminio({casco}) → oficial "romano" de pelo rubio largo; casco(t) dice cuánto se lo ha quitado (0 puesto, 1 en la mano)
//   germano(n)  → guerrero germano: chaleco de piel, pelo largo, escudo redondo de madera, lanza o hacha
//   suetonio    → historiador romano: toga blanca, calvo, rollo de papiro y pluma
import { T } from '../util.mjs';
import { crearPersonaje } from './base.mjs';

const capaRoja = (c = '#a8231f') => `<g stroke="${T}" stroke-width="6" stroke-linejoin="round">
  <path d="M92 236 Q70 300 82 372 L104 370 Q96 300 112 246 Z" fill="${c}"/>
  <path d="M208 236 Q230 300 218 372 L196 370 Q204 300 188 246 Z" fill="${c}"/>
  <path d="M96 238 Q150 262 204 238 L198 228 Q150 246 102 228 Z" fill="${c}"/>
  <circle cx="112" cy="242" r="9" fill="#e0b040"/></g>`;

export const varo = crearPersonaje({
  nombre: 'varo',
  color: '#c9973a', mangas: '#b8302c', piernas: '#7a5a3a', zapatos: '#5a3418',
  fase: 2.6, bocaY: 2,
  cuerpoExtra: () => `<g stroke="${T}" stroke-width="5" fill="none" stroke-linejoin="round">
      <path d="M118 262 Q134 284 150 270 Q166 284 182 262"/><path d="M150 276 L150 330"/>
      <path d="M126 304 Q150 314 174 304"/></g>
    <g stroke="${T}" stroke-width="5">${[0, 1, 2, 3, 4].map((k) => `<rect x="${98 + k * 22}" y="350" width="18" height="34" fill="#a8231f"/>`).join('')}</g>
    ${capaRoja()}`,
  delante: () => `<path d="M60 128 Q62 52 150 50 Q238 52 240 128 Q226 96 210 104 Q200 78 178 92 Q166 70 150 88 Q134 70 120 92 Q100 78 90 104 Q74 96 60 128 Z"
      fill="#a9a5a0" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M60 128 Q56 160 66 178 M240 128 Q244 160 234 178" fill="none" stroke="#a9a5a0" stroke-width="16" stroke-linecap="round"/>`,
});

const RUBIO = '#e6c25a', RUBIO_OSC = '#c49a32';

export function arminio({ casco = () => 0 } = {}) {
  return crearPersonaje({
    nombre: 'arminio',
    color: '#b8302c', mangas: '#b8302c', piernas: '#6b4a2b', zapatos: '#5a3418',
    fase: 0, bocaY: 2,
    cuerpoExtra: () => {
      let s = `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">`;
      for (let k = 0; k < 3; k++) s += `<path d="M${100 - k} ${246 + k * 28} L${202 + k} ${246 + k * 28} L${204 + k} ${270 + k * 28} L${98 - k} ${270 + k * 28} Z" fill="${k % 2 ? '#a7acb3' : '#bfc4ca'}"/>`;
      return s + `<rect x="92" y="340" width="118" height="16" fill="#6b4a2b"/></g>` + capaRoja('#7a1a18');
    },
    detras: () => `<path d="M58 150 Q40 230 70 280 L110 262 Q84 220 92 160 Z M242 150 Q260 230 230 280 L190 262 Q216 220 208 160 Z"
      fill="${RUBIO}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`,
    delante: ({ t }) => {
      const u = Math.max(0, Math.min(1, casco(t)));
      const pelo = `<path d="M58 140 Q60 56 150 52 Q240 56 242 140 Q220 100 196 108 Q180 84 150 96 Q120 84 104 108 Q80 100 58 140 Z" fill="${RUBIO}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M100 210 Q112 262 150 266 Q188 262 200 210 Q186 236 150 238 Q114 236 100 210 Z" fill="${RUBIO_OSC}" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`;
      const casco0 = `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
        <path d="M54 140 Q56 50 150 46 Q244 50 246 140 L230 142 Q226 92 150 88 Q74 92 70 142 Z" fill="#c9973a"/>
        <path d="M62 132 L74 214 L100 200 L92 138 Z" fill="#b8892f"/><path d="M238 132 L226 214 L200 200 L208 138 Z" fill="#b8892f"/>
        <path d="M98 60 Q96 4 150 0 Q204 4 202 60 Q150 46 98 60 Z" fill="#e0453a"/></g>`;
      const tr = `translate(${u * 520} ${-u * 260 + u * u * 300}) rotate(${u * 160} 150 100)`;
      return pelo + (u < 1 ? `<g transform="${tr}" opacity="${1 - u * u}">${casco0}</g>` : '');
    },
  });
}

const TUNICAS = ['#5a7a3a', '#7a5a3a', '#4a5a7a', '#6a4a5a'];
const PELOS = ['#c49a32', '#a0522d', '#5a3a22', '#d8b060'];

export function germano(n = 0) {
  const pelo = PELOS[n % 4], tunica = TUNICAS[(n * 3 + 1) % 4], hacha = n % 2 === 1;
  return crearPersonaje({
    nombre: `germano${n}`,
    color: tunica, mangas: tunica, piernas: '#4a3a2a', zapatos: '#3a2a1a',
    fase: (n * 0.91) % 3.4, bocaY: 4,
    cuerpoExtra: () => `<path d="M98 238 Q150 228 202 238 L206 300 L194 292 L184 306 L172 294 L160 308 L150 294 L138 308 L126 294 L114 306 L104 292 L94 300 Z"
      fill="#b08a5a" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
      <rect x="92" y="342" width="118" height="14" fill="#3a2a1a" stroke="${T}" stroke-width="4"/>`,
    detras: () => `<path d="M54 140 Q30 250 64 ${290 + (n % 3) * 20} L108 270 Q86 220 94 160 Z M246 140 Q270 250 236 ${290 + (n % 3) * 20} L192 270 Q214 220 206 160 Z"
      fill="${pelo}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`,
    delante: () => `<path d="M56 138 Q58 50 150 48 Q242 50 244 138 Q218 92 190 104 Q172 78 150 94 Q128 78 110 104 Q82 92 56 138 Z" fill="${pelo}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M86 210 Q96 280 150 292 Q204 280 214 210 Q200 246 182 240 Q170 262 150 254 Q130 262 118 240 Q100 246 86 210 Z" fill="${pelo}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M96 150 l22 -6 M182 144 l22 6" stroke="#2f5fa0" stroke-width="7" stroke-linecap="round"/>`,
    mano: (e, lado, ang) => lado === 'izq'
      ? `<g transform="rotate(${-ang})"><circle cx="0" cy="0" r="82" fill="#8a5a2a" stroke="${T}" stroke-width="7"/>
          <path d="M-80 -10 L80 -10 M-78 24 L78 24 M-70 -42 L70 -42" stroke="#6a4220" stroke-width="5"/>
          <circle cx="0" cy="0" r="22" fill="#9da3aa" stroke="${T}" stroke-width="6"/></g>`
      : hacha ? `<g transform="rotate(${-ang})"><line x1="0" y1="60" x2="0" y2="-150" stroke="${T}" stroke-width="14" stroke-linecap="round"/>
          <line x1="0" y1="60" x2="0" y2="-150" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/>
          <path d="M0 -150 Q60 -170 66 -100 Q30 -118 0 -104 Z" fill="#b8bec6" stroke="${T}" stroke-width="6" stroke-linejoin="round"/></g>`
      : `<g transform="rotate(${-ang})"><line x1="0" y1="70" x2="0" y2="-250" stroke="${T}" stroke-width="14" stroke-linecap="round"/>
          <line x1="0" y1="70" x2="0" y2="-240" stroke="#8a5a2a" stroke-width="7" stroke-linecap="round"/>
          <path d="M-14 -240 L0 -300 L14 -240 Z" fill="#b8bec6" stroke="${T}" stroke-width="6" stroke-linejoin="round"/></g>`,
  });
}

export const suetonio = crearPersonaje({
  nombre: 'suetonio',
  color: '#f1ece0', mangas: '#f1ece0', piernas: '#e7dfcc', zapatos: '#7a4a26',
  fase: 1.2, bocaY: 2,
  cuerpoExtra: () => `<path d="M100 246 L206 330 L210 344 L94 258 Z" fill="#b8302c" stroke="${T}" stroke-width="4"/>`,
  delante: () => `<path d="M58 150 Q54 104 80 92 Q74 130 84 160 Z M242 150 Q246 104 220 92 Q226 130 216 160 Z" fill="#8a7a6a" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M116 112 q12 -5 24 0 M160 112 q12 -5 24 0" stroke="${T}" stroke-width="3" opacity=".5" fill="none"/>`,
  mano: (e, lado, ang) => lado === 'izq'
    ? `<g transform="rotate(${-ang})"><rect x="-20" y="-70" width="40" height="120" rx="10" fill="#f1dfb0" stroke="${T}" stroke-width="6"/>
        <ellipse cx="0" cy="-70" rx="26" ry="10" fill="#d8c08a" stroke="${T}" stroke-width="5"/><ellipse cx="0" cy="50" rx="26" ry="10" fill="#d8c08a" stroke="${T}" stroke-width="5"/>
        <path d="M-10 -40 h20 M-10 -20 h16 M-10 0 h20 M-10 20 h12" stroke="${T}" stroke-width="3"/></g>`
    : `<g transform="rotate(${-ang})"><path d="M0 10 L-4 -90 Q20 -120 26 -150 Q30 -100 6 -70 L4 10 Z" fill="#f2f2f2" stroke="${T}" stroke-width="5" stroke-linejoin="round"/></g>`,
});
