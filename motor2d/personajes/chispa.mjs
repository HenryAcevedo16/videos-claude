// PERSONAJE: Chispa, la historiadora. Levita turquesa, pañuelo rojo, lentes redondos,
// pluma en la mano derecha y su rasgo único: el mechón amarillo en forma de rayo.
import { T } from '../util.mjs';
import { crearPersonaje, POSES, poseEn, mezclarPose } from './base.mjs';

export { POSES, poseEn, mezclarPose };

export const chispa = crearPersonaje({
  nombre: 'chispa',
  color: '#24a8a6',
  lentes: true,
  cuerpoExtra: () => `<g stroke="${T}" stroke-width="5" stroke-linejoin="round">
    <path d="M128 232 L150 262 L172 232 Z" fill="#fff"/>
    <path d="M138 236 L150 252 L162 236 L160 272 L150 262 L140 272 Z" fill="#e0453a"/>
    <circle cx="150" cy="300" r="7" fill="#ffcf3a"/><circle cx="150" cy="330" r="7" fill="#ffcf3a"/></g>`,
  mano: (e, lado) => lado === 'der'
    ? `<path transform="rotate(-28)" d="M2 0 Q22 -52 12 -88 Q-6 -46 -4 -2 Z" fill="#fff" stroke="${T}" stroke-width="5" stroke-linejoin="round"/>`
    : '',
  delante: ({ t, cara }) => {
    const m = Math.sin(t * 2.3) * 5 + (cara === 'sorpresa' || cara === 'susto' ? Math.sin(t * 25) * 6 : 0);
    return `<path transform="rotate(${m} 152 72)" d="M138 62 L170 14 L160 40 L188 30 L152 80 L160 54 Z" fill="#ffcf3a" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
  },
});
