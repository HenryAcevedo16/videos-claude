// PERSONAJES del Short de la prueba Trinity (1945). Dibujos propios: se reconocen por la ropa y el pelo, no por la cara.
//   oppenheimer / oppenheimerGafas → sombrero de copa baja con ala ancha, traje, corbata y su pipa
//   oppenheimerViejo               → el mismo años después: sin sombrero, pelo canoso corto
//   fermi('billetes'|'papeles'|'') / fermiGafas → calvo con pelo a los lados, chaleco marrón
//   cientifico / cientificoGafas   → bata blanca, pelo rizado pelirrojo, lentes y tiza
//   militar / militarGafas         → uniforme caqui, gorra con visera y bigote
// Las versiones "Gafas" llevan las gafas oscuras de la madrugada de la prueba.
import { crearPersonaje } from './base.mjs';
import { T } from '../util.mjs';

const gafasOscuras = () => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
  <path d="M60 150 L82 148 M218 148 L240 150" fill="none" stroke-width="10"/>
  <rect x="80" y="134" width="62" height="46" rx="16" fill="#1d2a22"/><rect x="158" y="134" width="62" height="46" rx="16" fill="#1d2a22"/>
  <path d="M142 150 Q150 142 158 150" fill="none"/>
  <path d="M92 146 L108 142 M170 146 L186 142" fill="none" stroke="#9fd8b0" stroke-width="5" stroke-linecap="round"/></g>`;

const corbata = (color, camisa = '#f4f1ea') => `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
  <path d="M122 232 L150 270 L178 232 Z" fill="${camisa}"/>
  <path d="M142 236 L158 236 L154 248 L162 302 L150 316 L138 302 L146 248 Z" fill="${color}"/>
  <path d="M120 232 L134 282 L150 262 M180 232 L166 282 L150 262" fill="none"/></g>`;

const pipa = (t) => `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
  <path d="M-40 -6 Q-12 -2 6 6" fill="none" stroke="#3a2418" stroke-width="10" stroke-linecap="round"/>
  <path d="M-56 -30 H-26 L-30 -2 Q-41 8 -52 -2 Z" fill="#7a4a28"/></g>
  ${[0, 1, 2].map((i) => { const u = (t * 0.5 + i / 3) % 1; return `<circle cx="${-41 + Math.sin(u * 6 + i) * 10}" cy="${-38 - u * 70}" r="${6 + u * 12}" fill="#e8e4dc" opacity="${(0.75 * (1 - u)).toFixed(2)}"/>`; }).join('')}`;

const sombrero = `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
  <path d="M88 82 L96 18 Q122 6 150 20 Q178 6 204 18 L212 82 Z" fill="#6b5a48"/>
  <path d="M90 66 H210 L212 82 H88 Z" fill="#33281e"/>
  <ellipse cx="150" cy="84" rx="132" ry="19" fill="#7a6853"/></g>`;

const oppi = (gafas) => crearPersonaje({
  nombre: gafas ? 'oppenheimerGafas' : 'oppenheimer', color: '#4c5566', mangas: '#4c5566', piernas: '#343a46', sombras: true,
  cuerpoExtra: () => corbata('#8a2f2a'),
  delante: () => `${gafas ? gafasOscuras() : ''}${sombrero}`,
  mano: (e, lado, ang) => (lado === 'der' ? `<g transform="rotate(${-ang})">${pipa(e.t || 0)}</g>` : ''),
});
export const oppenheimer = oppi(false);
export const oppenheimerGafas = oppi(true);

export const oppenheimerViejo = crearPersonaje({
  nombre: 'oppenheimerViejo', color: '#3c3f49', mangas: '#3c3f49', piernas: '#2c2f38', sombras: true,
  cuerpoExtra: () => corbata('#4a4a55', '#e8e6e0'),
  delante: () => `<g stroke="${T}" stroke-width="6" stroke-linejoin="round">
    <path d="M62 128 Q60 50 150 48 Q240 50 238 128 Q226 96 208 90 Q186 76 152 86 Q118 70 92 90 Q74 98 62 128 Z" fill="#c9c9cf"/></g>
    <g fill="none" stroke="${T}" stroke-width="4" stroke-linecap="round" opacity=".55">
    <path d="M116 108 Q150 100 184 108 M126 120 Q150 115 174 120"/><path d="M82 178 Q90 190 102 192 M218 178 Q210 190 198 192"/></g>`,
});

const fer = (objeto, gafas) => crearPersonaje({
  nombre: `fermi${objeto}${gafas ? 'Gafas' : ''}`, color: '#8a5a34', mangas: '#e9e2d0', piernas: '#4a3a2c', sombras: true, fase: 1.4,
  cuerpoExtra: () => `${corbata('#2f5d4a')}<g fill="#ffcf3a" stroke="${T}" stroke-width="4"><circle cx="150" cy="330" r="7"/><circle cx="150" cy="352" r="7"/></g>`,
  delante: () => `<g stroke="${T}" stroke-width="6" stroke-linejoin="round">
    <path d="M60 170 Q44 92 92 76 Q80 110 82 128 Q70 140 72 172 Z" fill="#3a2a1e"/>
    <path d="M240 170 Q256 92 208 76 Q220 110 218 128 Q230 140 228 172 Z" fill="#3a2a1e"/>
    <path d="M128 60 Q140 42 156 54 M152 58 Q166 44 178 60" fill="none" stroke="#3a2a1e" stroke-width="5" stroke-linecap="round"/></g>
    <ellipse cx="120" cy="84" rx="26" ry="12" fill="#fff" opacity=".8" transform="rotate(-28 120 84)"/>${gafas ? gafasOscuras() : ''}`,
  mano: (e, lado, ang) => {
    if (lado !== 'der' || !objeto) return '';
    const cosa = objeto === 'billetes'
      ? [-24, 0, 24].map((g) => `<g transform="rotate(${g})"><rect x="-24" y="-78" width="48" height="80" rx="4" fill="#9ccf8a" stroke="${T}" stroke-width="5"/><circle cx="0" cy="-48" r="13" fill="none" stroke="#3c7a46" stroke-width="5"/></g>`).join('')
      : [[-30, -30, -20], [4, -58, 15], [24, -22, 40]].map(([x, y, g]) => `<path transform="translate(${x} ${y}) rotate(${g + Math.sin((e.t || 0) * 6 + x) * 14})" d="M-14 -10 L14 -13 L11 12 L-12 9 Z" fill="#fff" stroke="${T}" stroke-width="4"/>`).join('');
    return `<g transform="rotate(${-ang})">${cosa}</g>`;
  },
});
export const fermi = (objeto = '') => fer(objeto, false);
export const fermiGafas = fer('', true);

const cient = (gafas) => crearPersonaje({
  nombre: gafas ? 'cientificoGafas' : 'cientifico', color: '#f1f0ea', mangas: '#f1f0ea', piernas: '#46506a', sombras: true, fase: 2.1,
  lentes: !gafas,
  cuerpoExtra: () => `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    <path d="M126 232 L150 268 L174 232 Z" fill="#6fa8d8"/><path d="M150 268 V362" fill="none"/>
    <rect x="112" y="302" width="26" height="32" rx="4" fill="#e4e2da"/><path d="M120 302 V288 M130 302 V292" stroke="#c8402a" stroke-width="6"/></g>`,
  delante: () => `<g stroke="${T}" stroke-width="6" fill="#c8581f">
    ${[[70, 112, 24], [82, 84, 26], [106, 64, 28], [138, 54, 30], [172, 56, 29], [202, 70, 27], [224, 94, 25], [232, 122, 21]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
    <path d="M80 104 Q110 70 150 72 Q196 70 222 106 Q190 88 150 92 Q110 88 80 104 Z" fill="#c8581f"/>${gafas ? gafasOscuras() : ''}`,
  mano: (e, lado, ang) => (lado === 'der' ? `<g transform="rotate(${-ang})"><rect x="-8" y="-42" width="16" height="48" rx="6" fill="#fff" stroke="${T}" stroke-width="5"/></g>` : ''),
});
export const cientifico = cient(false);
export const cientificoGafas = cient(true);

const mil = (gafas) => crearPersonaje({
  nombre: gafas ? 'militarGafas' : 'militar', color: '#a08a58', mangas: '#a08a58', piernas: '#6f6040', zapatos: '#2a2018', sombras: true, fase: 0.4,
  bocaY: 8,
  cuerpoExtra: () => `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    <path d="M128 232 L150 260 L172 232 Z" fill="#cbb98a"/><path d="M144 244 L156 244 L158 290 L150 300 L142 290 Z" fill="#5a4a2a"/>
    <rect x="102" y="338" width="96" height="20" fill="#5a3a22"/><rect x="138" y="336" width="24" height="24" rx="4" fill="#ffcf3a"/>
    <rect x="108" y="272" width="30" height="10" fill="#c8402a"/><rect x="108" y="282" width="30" height="10" fill="#2f5da8"/></g>`,
  delante: () => `${gafas ? gafasOscuras() : ''}<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    <path d="M150 180 Q120 170 102 192 Q128 196 150 188 Q172 196 198 192 Q180 170 150 180 Z" fill="#5a4634"/></g>
    <g stroke="${T}" stroke-width="7" stroke-linejoin="round">
    <path d="M64 90 Q70 22 150 20 Q230 22 236 90 Z" fill="#a08a58"/><rect x="64" y="76" width="172" height="26" fill="#6f6040"/>
    <path d="M70 102 Q150 128 230 102 Q150 94 70 102 Z" fill="#2a2018"/><circle cx="150" cy="62" r="17" fill="#ffcf3a"/></g>`,
});
export const militar = mil(false);
export const militarGafas = mil(true);
