// LUZ: ambientes con nombre. Un ambiente dice el color del cielo, el tinte
// que se pone encima de todo, la viñeta y cuánto brilla la vela.
// Se pueden encadenar en el tiempo: [{desde: 0, luz: 'dia'}, {desde: 6, luz: 'noche', cambio: 1.5}]
import { lerp, mezclaColor, clamp, suave, tramo } from './util.mjs';

export const AMBIENTES = {
  dia:       { cielo: ['#6fb6ea', '#cfe9fb'], tinte: '#fff4dc', tinteOp: 0.0,  vineta: 0.18, vela: 0.25, estrellas: 0, astro: 'sol',  astroColor: '#fff6c8' },
  atardecer: { cielo: ['#7a5aa0', '#ffb27a'], tinte: '#ff9a50', tinteOp: 0.14, vineta: 0.28, vela: 0.5,  estrellas: 0, astro: 'sol',  astroColor: '#ffe0a0' },
  noche:     { cielo: ['#141a3c', '#3a3f78'], tinte: '#1c2458', tinteOp: 0.3, vineta: 0.45,  vela: 1.0,  estrellas: 1, astro: 'luna', astroColor: '#f4f1d8' },
  interior:  { cielo: ['#2a1a2a', '#5a3a3a'], tinte: '#3a160c', tinteOp: 0.22, vineta: 0.6,  vela: 1.0,  estrellas: 1, astro: 'luna', astroColor: '#f4f1d8', volumen: 0.35 },
  nublado:   { cielo: ['#7d8a93', '#b3b8b4'], tinte: '#1e2a3a', tinteOp: 0.2, vineta: 0.55, vela: 0, estrellas: 0, astro: 'sol', astroColor: '#e8e4d0', volumen: 0.3 },
  calido:    { cielo: ['#7a5aa0', '#ffb27a'], tinte: '#ff9a50', tinteOp: 0.1, vineta: 0.45, vela: 0.8, estrellas: 0, astro: 'sol', astroColor: '#ffe0a0', volumen: 0.3 },
  pergamino: { cielo: ['#6fb6ea', '#cfe9fb'], tinte: '#a8642a', tinteOp: 0.16, vineta: 0.5, vela: 0, estrellas: 0, astro: 'sol', astroColor: '#fff6c8', volumen: 0.2 },
  tormenta:  { cielo: ['#2a3540', '#4a5560'], tinte: '#0e1a2a', tinteOp: 0.32, vineta: 0.65, vela: 0, estrellas: 0, astro: 'luna', astroColor: '#c8d0d8', volumen: 0.35 },
  susto:     { cielo: ['#2a0f1a', '#6a1f2a'], tinte: '#5a0f1f', tinteOp: 0.35, vineta: 0.65, vela: 0.6,  estrellas: 0, astro: 'luna', astroColor: '#ffb0a0' },
};

function mezclar(a, b, u) {
  return {
    cielo: [mezclaColor(a.cielo[0], b.cielo[0], u), mezclaColor(a.cielo[1], b.cielo[1], u)],
    tinte: mezclaColor(a.tinte, b.tinte, u), tinteOp: lerp(a.tinteOp, b.tinteOp, u),
    vineta: lerp(a.vineta, b.vineta, u), vela: lerp(a.vela, b.vela, u),
    estrellas: lerp(a.estrellas, b.estrellas, u), volumen: lerp(a.volumen ?? 0.22, b.volumen ?? 0.22, u),
    astro: u < 0.5 ? a.astro : b.astro, astroColor: mezclaColor(a.astroColor, b.astroColor, u),
    astroOp: u < 0.5 ? 1 - u * 2 : (u - 0.5) * 2,
  };
}

// Devuelve la luz exacta en el segundo t.
export function luzEn(linea, t) {
  if (typeof linea === 'string') return { ...AMBIENTES[linea], astroOp: 1 };
  const i = linea.indexOf(tramo(linea, t));
  const act = linea[i];
  const prev = i > 0 ? linea[i - 1] : act;
  const u = suave(clamp((t - act.desde) / (act.cambio ?? 0.0001), 0, 1));
  return mezclar(AMBIENTES[prev.luz], AMBIENTES[act.luz], u);
}

// Capa que va encima de todo el dibujo (en píxeles de pantalla).
// brillos: [{x, y, r}] en pantalla, para que la vela "abra" la oscuridad.
export function capaLuz(luz, W, H, brillos = []) {
  let s = `<defs>
    <radialGradient id="vineta" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${luz.vineta}"/></radialGradient>
    <radialGradient id="brillo"><stop offset="0" stop-color="#ffcf70" stop-opacity="${0.5 * luz.vela}"/><stop offset="1" stop-color="#ffb040" stop-opacity="0"/></radialGradient>
  </defs>`;
  if (luz.tinteOp > 0.001) s += `<rect width="${W}" height="${H}" fill="${luz.tinte}" opacity="${luz.tinteOp}"/>`;
  const vol = luz.volumen ?? 0.22;
  s += `<defs><linearGradient id="volumen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6e0" stop-opacity="${vol * 0.35}"/><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${vol}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#volumen)"/>`;
  for (const b of brillos) s += `<circle cx="${b.x}" cy="${b.y}" r="${b.r * (0.6 + 0.4 * luz.vela)}" fill="url(#brillo)"/>`;
  s += `<rect width="${W}" height="${H}" fill="url(#vineta)"/>`;
  return s;
}
