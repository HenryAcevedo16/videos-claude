// PERSONAJES ROMANOS para la historia de Teutoburgo.
//   augusto     → emperador viejo: corona de laurel, pelo y barba largos y revueltos, toga con franja púrpura
//   legionario(n) → casco con penacho rojo, armadura de láminas, escudo rojo y lanza
import { T } from '../util.mjs';
import { crearPersonaje } from './base.mjs';

const GRIS = '#c9c6bf', GRIS_OSC = '#9d9a93';

export const augusto = crearPersonaje({
  nombre: 'augusto',
  color: '#f1ece0', mangas: '#f1ece0', piernas: '#e7dfcc', zapatos: '#7a4a26',
  fase: 1.9,
  bocaY: 4,
  cuerpoExtra: () => `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    <path d="M100 246 L206 330 L210 352 L94 262 Z" fill="#6a2a7a"/>
    <path d="M112 250 Q150 300 196 252" fill="none" stroke="#cfc6b2" stroke-width="5"/>
    <path d="M100 300 Q150 340 206 300" fill="none" stroke="#cfc6b2" stroke-width="5"/></g>`,
  // pelo largo y revuelto detrás de la cabeza (meses sin cortarse el pelo)
  detras: ({ t }) => {
    const v = Math.sin(t * 3) * 3;
    return `<path d="M52 150 Q30 90 70 60 Q60 30 110 40 Q140 10 180 36 Q230 26 240 70 Q280 100 254 150 Q290 200 250 236 Q262 262 222 262 L78 262 Q38 262 50 236 Q14 200 52 150 Z"
      transform="translate(0 ${v * 0.3})" fill="${GRIS}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>`;
  },
  delante: ({ cara }) => {
    // barba larga revuelta (deja la boca a la vista) + arrugas + corona de laurel
    const barba = `<path d="M84 200 Q96 252 150 262 Q204 252 216 200 Q206 236 186 226 Q176 248 150 240 Q124 248 114 226 Q94 236 84 200 Z"
      fill="${GRIS}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M118 232 Q150 290 182 232 Q172 300 150 312 Q128 300 118 232 Z" fill="${GRIS_OSC}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
    const arrugas = `<g stroke="${T}" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round">
      <path d="M112 106 q14 -5 28 0"/><path d="M160 106 q14 -5 28 0"/><path d="M78 168 q6 6 4 14"/><path d="M222 168 q-6 6 -4 14"/></g>`;
    let laurel = '';
    for (let i = 0; i < 7; i++) {
      for (const lado of [-1, 1]) {
        const a = (-160 + i * 17) * Math.PI / 180;
        const x = 150 + lado * Math.cos(a) * -92, y = 112 + Math.sin(a) * 60;
        laurel += `<ellipse cx="${x}" cy="${y}" rx="17" ry="8" fill="${i % 2 ? '#6aa84f' : '#83bf5f'}" stroke="${T}" stroke-width="4" transform="rotate(${lado * (i * 18 - 40)} ${x} ${y})"/>`;
      }
    }
    laurel = `<path d="M62 108 Q150 52 238 108" fill="none" stroke="#c9973a" stroke-width="7"/>` + laurel;
    return arrugas + barba + laurel + (cara === 'enojo' ? '' : '');
  },
});

// Legionario. n cambia pequeños detalles (bigote, color de penacho) para que no sean clones.
export function legionario(n = 0, { aguila = false } = {}) {
  const bigote = n % 3 === 1, barbilla = n % 3 === 2;
  return crearPersonaje({
    nombre: `legionario${n}`,
    color: '#b8302c', mangas: '#b8302c', piernas: '#6b4a2b', zapatos: '#5a3418',
    fase: (n * 0.77) % 3.4,
    cuerpoExtra: () => {
      let s = `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">`;
      for (let k = 0; k < 4; k++) s += `<path d="M${100 - k} ${244 + k * 26} L${202 + k} ${244 + k * 26} L${204 + k} ${268 + k * 26} L${98 - k} ${268 + k * 26} Z" fill="${k % 2 ? '#a7acb3' : '#bfc4ca'}"/>`;
      s += `<rect x="92" y="352" width="118" height="16" fill="#6b4a2b"/>`;
      for (let k = 0; k < 6; k++) s += `<line x1="${110 + k * 16}" y1="368" x2="${110 + k * 16}" y2="392" stroke-width="6"/>`;
      return s + '</g>';
    },
    mano: (e, lado, ang) => lado === 'izq'
      ? `<g transform="rotate(${-ang})"><rect x="-58" y="-90" width="116" height="170" rx="18" fill="#b8302c" stroke="${T}" stroke-width="7"/>
          <rect x="-46" y="-78" width="92" height="146" rx="12" fill="none" stroke="#f2c14e" stroke-width="6"/>
          <circle cx="0" cy="-5" r="18" fill="#c9973a" stroke="${T}" stroke-width="6"/>
          <path d="M-30 -50 L30 40 M30 -50 L-30 40" stroke="#f2c14e" stroke-width="5"/></g>`
      : aguila ? `<g transform="rotate(${-ang})"><line x1="0" y1="80" x2="0" y2="-300" stroke="${T}" stroke-width="16" stroke-linecap="round"/>
          <line x1="0" y1="80" x2="0" y2="-300" stroke="#9a6a3a" stroke-width="8" stroke-linecap="round"/>
          <rect x="-40" y="-330" width="80" height="22" rx="6" fill="#c9973a" stroke="${T}" stroke-width="6"/>
          <g stroke="${T}" stroke-width="6" stroke-linejoin="round" fill="#e0b040">
            <path d="M-8 -336 Q-90 -400 -110 -470 Q-60 -440 -40 -460 Q-30 -420 -8 -400 Z"/>
            <path d="M8 -336 Q90 -400 110 -470 Q60 -440 40 -460 Q30 -420 8 -400 Z"/>
            <ellipse cx="0" cy="-372" rx="20" ry="38"/><circle cx="0" cy="-420" r="17"/>
            <path d="M10 -424 L30 -416 L12 -408 Z" fill="#f2a33a"/></g>
          <circle cx="4" cy="-424" r="3.5" fill="${T}"/></g>`
      : `<g transform="rotate(${-ang})"><line x1="0" y1="80" x2="0" y2="-260" stroke="${T}" stroke-width="14" stroke-linecap="round"/>
          <line x1="0" y1="80" x2="0" y2="-250" stroke="#9a6a3a" stroke-width="7" stroke-linecap="round"/>
          <path d="M-12 -250 L0 -300 L12 -250 Z" fill="#c8ccd2" stroke="${T}" stroke-width="6" stroke-linejoin="round"/></g>`,
    delante: () => {
      const casco = `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
        <path d="M54 140 Q56 50 150 46 Q244 50 246 140 L230 142 Q226 92 150 88 Q74 92 70 142 Z" fill="#c9973a"/>
        <path d="M62 132 L74 214 L100 200 L92 138 Z" fill="#b8892f"/><path d="M238 132 L226 214 L200 200 L208 138 Z" fill="#b8892f"/>
        <path d="M60 98 L240 98" stroke="#8a6420" stroke-width="6"/>
        <path d="M98 60 Q96 4 150 0 Q204 4 202 60 Q150 46 98 60 Z" fill="${n % 2 ? '#d23b2f' : '#e0453a'}"/>
        <path d="M112 50 Q114 16 150 12 M150 12 Q186 16 188 50" fill="none" stroke="#8a1f1a" stroke-width="4"/></g>`;
      const extra = bigote
        ? `<path d="M150 186 C130 176 110 182 106 196 C122 192 138 194 150 190 C162 194 178 192 194 196 C190 182 170 176 150 186 Z" fill="${T}"/>`
        : barbilla ? `<path d="M128 236 Q150 252 172 236" fill="none" stroke="${T}" stroke-width="5" stroke-linecap="round"/>` : '';
      return extra + casco;
    },
  });
}
