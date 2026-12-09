// PERSONAJES nuevos de la parte 2 (1954–2022). Dibujos propios: se reconocen por la ropa y el pelo.
//   politico   → traje oscuro, corbatín rojo, pelo engominado con raya, cejas pobladas y puro
//   fiscal     → traje marrón a rayas, calvo arriba, lentes y carpeta roja en la mano
//   secretaria → (2022) traje azul claro, pelo corto castaño con flequillo, collar y pluma para firmar
//   espia      → silueta con sombrero y gabardina (el miedo de la época, no una persona real)
import { crearPersonaje } from './base.mjs';
import { T } from '../util.mjs';

const solapas = (camisa = '#f4f1ea') => `<g stroke="${T}" stroke-width="5" stroke-linejoin="round"><path d="M122 232 L150 270 L178 232 Z" fill="${camisa}"/><path d="M120 232 L134 282 L150 262 M180 232 L166 282 L150 262" fill="none"/></g>`;

export const politico = crearPersonaje({
  nombre: 'politico', color: '#2b2f3d', mangas: '#2b2f3d', piernas: '#20232e', sombras: true, fase: 0.9,
  cuerpoExtra: () => `${solapas()}<path d="M150 244 L126 232 V258 Z M150 244 L174 232 V258 Z" fill="#c4271e" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`,
  delante: () => `<g stroke="${T}" stroke-width="6" stroke-linejoin="round" fill="#4a3426">
    <path d="M58 128 Q54 40 150 44 Q246 40 242 128 Q232 84 190 80 Q150 96 120 66 Q80 82 58 128 Z"/>
    <path d="M86 124 Q112 108 138 128 M214 124 Q188 108 162 128" fill="none" stroke="#4a3426" stroke-width="13" stroke-linecap="round"/></g>`,
  mano: (e, lado, ang) => (lado === 'izq' ? `<g transform="rotate(${-ang})"><rect x="-6" y="-12" width="52" height="16" rx="7" fill="#7a4a28" stroke="${T}" stroke-width="5"/><circle cx="48" cy="-4" r="8" fill="#ff7a1f"/></g>` : ''),
});

export const fiscal = crearPersonaje({
  nombre: 'fiscal', color: '#6b4a38', mangas: '#6b4a38', piernas: '#4a3328', sombras: true, fase: 1.9, lentes: true,
  cuerpoExtra: () => `${solapas()}<path d="M144 244 H156 L158 296 L150 308 L142 296 Z" fill="#2f4a7a" stroke="${T}" stroke-width="5"/><g stroke="#e9d9c0" stroke-width="3" opacity=".4"><path d="M114 270 V356 M186 270 V356"/></g>`,
  delante: () => `<g stroke="${T}" stroke-width="6" stroke-linejoin="round" fill="#2a2220"><path d="M60 160 Q46 96 90 78 Q82 112 84 130 Q72 142 74 164 Z"/><path d="M240 160 Q254 96 210 78 Q218 112 216 130 Q228 142 226 164 Z"/></g>
    <ellipse cx="118" cy="86" rx="26" ry="11" fill="#fff" opacity=".8" transform="rotate(-28 118 86)"/>`,
  mano: (e, lado, ang) => (lado === 'der' ? `<g transform="rotate(${-ang})"><rect x="-30" y="-76" width="60" height="78" rx="5" fill="#c4271e" stroke="${T}" stroke-width="6"/><rect x="-18" y="-60" width="36" height="14" fill="#fff" stroke="${T}" stroke-width="3"/></g>` : ''),
});

export const secretaria = crearPersonaje({
  nombre: 'secretaria', color: '#4f86c6', mangas: '#4f86c6', piernas: '#33415a', sombras: true, fase: 2.6,
  cuerpoExtra: () => `${solapas()}<g fill="#fff6d8" stroke="${T}" stroke-width="3">${[[124, 244], [135, 256], [150, 261], [165, 256], [176, 244]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7"/>`).join('')}</g>`,
  delante: () => `<path d="M52 186 Q36 40 150 42 Q264 40 248 186 Q232 200 220 186 Q232 130 214 102 Q170 100 140 78 Q116 108 86 106 Q70 134 80 186 Q66 200 52 186 Z" fill="#8a4a2a" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>`,
  mano: (e, lado, ang) => (lado === 'der' ? `<g transform="rotate(${-ang + 25})"><rect x="-7" y="-70" width="14" height="76" rx="6" fill="#20232e" stroke="${T}" stroke-width="4"/><path d="M-7 6 L0 22 L7 6 Z" fill="#ffcf3a" stroke="${T}" stroke-width="3"/></g>` : ''),
});

export const espia = crearPersonaje({
  nombre: 'espia', color: '#3a3440', mangas: '#3a3440', piernas: '#26222c', sombras: true, fase: 3.1,
  delante: () => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round"><path d="M86 84 L96 26 Q150 4 204 26 L214 84 Z" fill="#1d1a24"/><ellipse cx="150" cy="86" rx="128" ry="20" fill="#26222c"/>
    <path d="M70 108 Q150 96 230 108 L228 134 Q150 124 72 134 Z" fill="#000" opacity=".35" stroke="none"/></g>`,
  cuerpoExtra: () => `<path d="M118 232 L150 290 L182 232 L196 250 L162 306 H138 L104 250 Z" fill="#524a5c" stroke="${T}" stroke-width="5"/>`,
});
