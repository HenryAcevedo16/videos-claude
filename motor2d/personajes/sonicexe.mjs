// PERSONAJES del Short de Sonic.exe. Diseños PROPIOS: nada de Sega (ni formas, ni colores exactos, ni guantes, ni zapatillas).
//   mascota      → «Pincho»: mascota azul de juego viejo, tres púas cortas hacia arriba y bufanda amarilla
//   mascotaExe   → la misma, maldita: ojos negros con punto rojo, lágrimas rojas y sonrisa ancha
//   zorrito      → amigo 1: orejas grandes naranjas y una hélice en la gorra
//   equidna      → amigo 2: cresta roja caída hacia atrás y vendas en las manos
//   doctor       → enemigo: casco de piloto, bigote enorme y gafas de soldador
//   tom          → el chico que juega: pelo castaño, sudadera gris y auriculares
//   kyle         → el amigo: gorra al revés y chaqueta azul oscura
//   jugador      → avatar de bloques (Roblox de diseño propio)
import { crearPersonaje } from './base.mjs';
import { T } from '../util.mjs';

const g = (grosor, contenido) => `<g stroke="${T}" stroke-width="${grosor}" stroke-linejoin="round" stroke-linecap="round">${contenido}</g>`;
const AZUL = '#3a6fd6';

const pinchos = g(7, `<path d="M72 96 L58 4 L118 62 Z M122 56 L150 -30 L178 56 Z M182 62 L242 4 L228 96 Z" fill="${AZUL}"/>`);
const orejasMascota = g(7, `<path d="M64 104 L34 40 L104 72 Z M236 104 L266 40 L196 72 Z" fill="${AZUL}"/>`);
const bufanda = g(5, `<path d="M98 236 Q150 256 202 236 L200 260 Q150 280 100 260 Z" fill="#ffcf3a"/><path d="M176 262 L198 318 L172 312 L162 330 L156 270 Z" fill="#ffcf3a"/>`);
const caraMaldita = (t) => {
  const lagrima = 30 + ((t * 18) % 40);
  return `<g stroke="${T}" stroke-width="5">
    <ellipse cx="118" cy="146" rx="30" ry="36" fill="#05030a"/><ellipse cx="182" cy="146" rx="30" ry="36" fill="#05030a"/></g>
    <circle cx="122" cy="148" r="7" fill="#ff1f3d"/><circle cx="178" cy="148" r="7" fill="#ff1f3d"/>
    <path d="M106 176 Q104 ${176 + lagrima / 2} 110 ${176 + lagrima} M192 176 Q196 ${176 + lagrima / 2} 190 ${176 + lagrima}" stroke="#c8102e" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M92 196 Q150 252 208 196 Q150 222 92 196 Z" fill="#2a0008" stroke="${T}" stroke-width="5"/>
    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${104 + i * 18} ${203 + Math.abs(2.5 - i) * -3} l7 13 l7 -13" fill="#fff"/>`).join('')}`;
};

const mascotaBase = (maldita) => crearPersonaje({
  nombre: maldita ? 'mascotaExe' : 'mascota', color: AZUL, mangas: AZUL, piernas: '#2a4fa8', zapatos: '#e8e4dc', sombras: true, fase: .6,
  cuerpoExtra: () => `<ellipse cx="150" cy="310" rx="42" ry="50" fill="#f2d9b0" stroke="${T}" stroke-width="5"/>` + bufanda,
  detras: () => pinchos + orejasMascota,
  delante: (e) => (maldita ? `<circle cx="150" cy="150" r="88" fill="#fff" opacity=".0"/>${caraMaldita(e.t || 0)}` : ''),
});
export const mascota = mascotaBase(false);
export const mascotaExe = mascotaBase(true);

export const zorrito = crearPersonaje({
  nombre: 'zorrito', color: '#f08a2c', mangas: '#f08a2c', piernas: '#c96a18', zapatos: '#33384a', sombras: true, fase: 1.2,
  cuerpoExtra: () => `<ellipse cx="150" cy="305" rx="38" ry="46" fill="#fff4dc" stroke="${T}" stroke-width="5"/>`,
  detras: () => g(7, `<path d="M70 110 L40 10 L120 66 Z M230 110 L260 10 L180 66 Z" fill="#f08a2c"/><path d="M66 84 L56 40 L94 68 Z M234 84 L244 40 L206 68 Z" fill="#fff4dc"/>`),
  delante: (e) => g(6, `<path d="M96 62 Q150 30 204 62 L200 80 Q150 64 100 80 Z" fill="#38c6d9"/><rect x="144" y="18" width="12" height="22" fill="#33384a"/>
    <g transform="rotate(${(e.t || 0) * 900} 150 16)"><ellipse cx="150" cy="16" rx="44" ry="8" fill="#ffd23f"/></g>`),
});

export const equidna = crearPersonaje({
  nombre: 'equidna', color: '#c9364c', mangas: '#c9364c', piernas: '#8a2234', zapatos: '#3f9d58', sombras: true, fase: 2,
  cuerpoExtra: () => `<path d="M118 290 Q150 270 182 290 L176 320 Q150 306 124 320 Z" fill="#f4f1ea" stroke="${T}" stroke-width="5"/>`,
  detras: () => g(7, `<path d="M60 120 Q10 160 30 240 Q60 200 74 180 Z M240 120 Q290 160 270 240 Q240 200 226 180 Z" fill="#c9364c"/>
    <path d="M90 70 Q40 60 26 120 Q70 100 92 104 Z M210 70 Q260 60 274 120 Q230 100 208 104 Z" fill="#a82a3e"/>`),
  delante: () => g(6, `<path d="M70 110 Q90 50 150 48 Q210 50 230 110 Q190 80 150 86 Q110 80 70 110 Z" fill="#c9364c"/>`),
  mano: () => `<g stroke="${T}" stroke-width="4"><rect x="-18" y="-6" width="36" height="12" fill="#f4f1ea"/><rect x="-18" y="8" width="36" height="12" fill="#f4f1ea"/></g>`,
});

export const doctor = crearPersonaje({
  nombre: 'doctor', color: '#6b4a8f', mangas: '#6b4a8f', piernas: '#33384a', zapatos: '#1b1b1f', sombras: true, fase: .9,
  cuerpoExtra: () => g(5, `<rect x="104" y="290" width="92" height="20" fill="#ffd23f"/><circle cx="150" cy="300" r="12" fill="#c9364c"/>`),
  delante: () => g(7, `<path d="M58 112 Q60 26 150 22 Q240 26 242 112 L226 112 Q222 60 150 56 Q78 60 74 112 Z" fill="#7a5a3a"/>
    <path d="M150 190 Q110 168 52 196 Q90 222 150 200 Q210 222 248 196 Q190 168 150 190 Z" fill="#e88a2c"/>
    <rect x="84" y="62" width="56" height="34" rx="12" fill="#5fb7d4"/><rect x="160" y="62" width="56" height="34" rx="12" fill="#5fb7d4"/>
    <path d="M140 79 H160" fill="none"/>`),
});

export const tom = crearPersonaje({
  nombre: 'tom', color: '#8a8f9c', mangas: '#8a8f9c', piernas: '#3a4a6a', zapatos: '#e8e4dc', sombras: true, fase: 1.5,
  cuerpoExtra: () => g(5, `<path d="M112 322 Q150 312 188 322 L194 352 Q150 362 106 352 Z" fill="#767b88"/>`),
  delante: () => g(7, `<path d="M60 128 Q50 40 150 42 Q246 40 240 124 Q214 82 176 92 Q140 70 112 92 Q80 86 60 128 Z" fill="#6b4126"/>
    <path d="M52 150 Q50 40 150 38 Q250 40 248 150" fill="none" stroke="#33384a" stroke-width="16"/>
    <rect x="34" y="128" width="34" height="56" rx="14" fill="#c9364c"/><rect x="232" y="128" width="34" height="56" rx="14" fill="#c9364c"/>`),
});

export const kyle = crearPersonaje({
  nombre: 'kyle', color: '#2f3f66', mangas: '#2f3f66', piernas: '#4a4f66', zapatos: '#c9364c', sombras: true, fase: 2.6,
  cuerpoExtra: () => g(5, `<path d="M150 236 V372" fill="none" stroke="#9aa8b8" stroke-width="6"/>`),
  delante: () => g(7, `<path d="M62 112 Q66 40 150 40 Q234 40 238 112 Z" fill="#3f9d58"/><path d="M60 96 Q30 98 14 116 Q40 124 70 112 Z" fill="#3f9d58"/>
    <path d="M70 120 Q150 98 230 120" fill="none" stroke="#2c7a40" stroke-width="10"/>`),
});

// avatar de bloques: cuerpo y cabeza cuadrados (se dibuja aparte, no usa el molde)
export const jugador = {
  nombre: 'jugador', pie: { x: 150, y: 432 }, cabeza: { x: 150, y: 150 }, alto: 470,
  dibujar({ t = 0, color = '#8ad65a', huye = 0 } = {}) {
    const p = huye ? Math.sin(t * 14) * 24 : 0;
    return g(7, `<rect x="112" y="320" width="34" height="100" fill="#6b4a8f" transform="rotate(${p} 129 320)"/>
      <rect x="154" y="320" width="34" height="100" fill="#6b4a8f" transform="rotate(${-p} 171 320)"/>
      <rect x="70" y="210" width="40" height="110" fill="#e8b48a" transform="rotate(${-p} 90 214)"/>
      <rect x="190" y="210" width="40" height="110" fill="#e8b48a" transform="rotate(${p} 210 214)"/>
      <rect x="108" y="206" width="84" height="120" fill="${color}"/>
      <rect x="96" y="96" width="108" height="108" rx="12" fill="#e8b48a"/><path d="M90 110 V88 Q150 60 210 88 V110 Z M196 104 H236 V116 H196 Z" fill="#c9364c"/>`) +
      `<circle cx="132" cy="144" r="8" fill="${T}"/><circle cx="168" cy="144" r="8" fill="${T}"/>
      <path d="M128 172 Q150 ${huye ? 162 : 186} 172 172" fill="none" stroke="${T}" stroke-width="6" stroke-linecap="round"/>`;
  },
};

// Tom con el CD en la mano (para el gancho)
const cd = `<g><circle r="30" fill="#d8dde6" stroke="${T}" stroke-width="5"/><circle r="30" fill="url(#arcoiris)" opacity=".0"/>
  <path d="M-22 -14 A26 26 0 0 1 14 -24" fill="none" stroke="#9fe0ff" stroke-width="6" opacity=".8"/><circle r="8" fill="#0b0712" stroke="${T}" stroke-width="4"/>
  <text y="20" text-anchor="middle" font-family="Arial" font-weight="900" font-size="9" fill="#c8102e">.EXE</text></g>`;
export const tomCD = crearPersonaje({
  nombre: 'tomCD', color: '#8a8f9c', mangas: '#8a8f9c', piernas: '#3a4a6a', zapatos: '#e8e4dc', sombras: true, fase: 1.5,
  cuerpoExtra: () => g(5, `<path d="M112 322 Q150 312 188 322 L194 352 Q150 362 106 352 Z" fill="#767b88"/>`),
  delante: () => g(7, `<path d="M60 128 Q50 40 150 42 Q246 40 240 124 Q214 82 176 92 Q140 70 112 92 Q80 86 60 128 Z" fill="#6b4126"/>
    <path d="M52 150 Q50 40 150 38 Q250 40 248 150" fill="none" stroke="#33384a" stroke-width="16"/>
    <rect x="34" y="128" width="34" height="56" rx="14" fill="#c9364c"/><rect x="232" y="128" width="34" height="56" rx="14" fill="#c9364c"/>`),
  mano: (e, lado, ang) => (lado === 'der' && e.conCD !== false ? `<g transform="rotate(${-ang}) translate(0 -6)">${cd}</g>` : ''),
});

// el fan que convirtió el cuento en un juego (2012): sudadera naranja, lentes y gorro de lana
export const fan = crearPersonaje({
  nombre: 'fan', color: '#ff8a3d', mangas: '#ff8a3d', piernas: '#3a4a6a', zapatos: '#e8e4dc', sombras: true, lentes: true, fase: 2.1,
  cuerpoExtra: () => g(5, `<path d="M128 250 L150 300 L172 250" fill="none"/>`),
  delante: () => g(7, `<path d="M58 112 Q60 34 150 32 Q240 34 242 112 Q200 92 150 94 Q100 92 58 112 Z" fill="#7a3fbf"/><circle cx="150" cy="26" r="18" fill="#ffd23f"/>`),
});
