// Teutoburgo · primeros 15 s · versión 2 (corregida tras compararla con Historically)
// Cambios frente a la v1:
//   - 7 tomas en vez de 12: menos saltos de lugar; cada toma cambia POR DENTRO (zoom lento, golpes, letreros)
//   - sombras pintadas en los personajes, papel tapiz y vetas en el palacio, luz más oscura y con volumen
//   - cámara inclinada (giro) en los momentos de tensión y primer plano extremo de la puerta
//   - Augusto actúa más (cabeza que se sacude al gritar) y un chiste de pantalla tipo videojuego
import { configV1, palabras, GOLPES } from './teutoburgo_15s_v1.mjs';
import { clamp, frena, T } from '../motor2d/util.mjs';

const golpe = (t) => GOLPES.reduce((m, h) => Math.max(m, Math.exp(-(((t - h) / 0.12) ** 2))), 0);

function encimaV2(t, W, H) {
  let s = '';
  // barra de "videojuego": la DIGNIDAD de Augusto baja con cada golpe (chiste, no dato)
  if (t >= 3.2 && t < 7.0) {
    const quedan = GOLPES.filter((g) => g <= t).length;
    const v = Math.max(0.04, 1 - quedan * 0.19);
    const bw = 560, x = (W - bw) / 2, y = H * 0.1;
    s += `<g font-family="'Arial Black', Arial" font-weight="900">
      <text x="${x}" y="${y - 18}" font-size="40" fill="#fff" stroke="${T}" stroke-width="8" paint-order="stroke">DIGNIDAD</text>
      <rect x="${x}" y="${y}" width="${bw}" height="46" rx="8" fill="#2a2a2a" stroke="${T}" stroke-width="8"/>
      <rect x="${x + 6}" y="${y + 6}" width="${(bw - 12) * v}" height="34" rx="4" fill="${v > 0.4 ? '#4cd964' : '#ff3b30'}"/></g>`;
  }
  // "AÑO 9 d. C." que cae como sello
  if (t >= 7.75 && t < 10.7) {
    const u = frena(clamp((t - 7.75) / 0.25, 0, 1));
    s += `<g transform="translate(${W / 2} ${H * 0.14}) scale(${1.8 - 0.8 * u}) rotate(-4)" opacity="${u}">
      <rect x="-320" y="-80" width="640" height="150" rx="20" fill="#f1dfb0" stroke="${T}" stroke-width="10"/>
      <text x="0" y="28" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="92" fill="#7a2a20">AÑO 9 d. C.</text></g>`;
  }
  // contador de soldados
  if (t >= 10.8 && t < 13.6) {
    const n = Math.round(20000 * frena(clamp((t - 10.85) / 0.7, 0, 1)) / 10) * 10;
    s += `<g transform="translate(${W / 2} ${H * 0.14})">
      <rect x="-300" y="-85" width="600" height="150" rx="24" fill="#1b1b1f" opacity=".85"/>
      <text x="0" y="30" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="100" fill="#fff">${n.toLocaleString('es-ES')}</text></g>`;
  }
  return s;
}

export function configV2() {
  const c = configV1();
  for (const p of c.personajes) p.sombras = true;
  const aug = c.personajes.find((p) => p.id === 'augusto');
  aug.anim = (t) => {
    const g = golpe(t);
    const grita = t > 0.4 && t < 2.95 ? Math.sin(t * 11) * 5 : 0;
    return { inclinar: 20 * g, dx: 40 * g, giroCabeza: grita };
  };
  const chi = c.personajes.find((p) => p.id === 'chispa');
  chi.poses = [{ desde: 0, pose: 'susto' }];
  chi.caras = [{ desde: 0, cara: 'sorpresa' }];
  chi.anim = (t) => ({ salto: 40 * Math.max(0, 1 - Math.abs(t - 7.15) / 0.2) });

  const G = (a, b) => GOLPES.filter((g) => g >= a && g < b);
  c.plan = [
    // 1 · el grito: primer plano de Augusto, cámara torcida
    { dura: 1.35, lugar: 'palacio', luz: 'interior', mira: 'augusto.cara', alto: 620, mov: 'acercar', fuerza: 0.06, giro: -4, golpe: true },
    // 2 · primer plano extremo: cabeza contra la puerta (3 golpes en la misma toma)
    { dura: 1.65, lugar: 'palacio', luz: 'interior', entre: ['augusto.cara', 'aldaba'], alto: 700, mov: 'fijo', giro: 5, golpes: G(1.3, 3) },
    // 3 · "el hombre más poderoso del mundo, gritando contra una puerta": de lejos a cerca, sin cortar
    { dura: 4.0, lugar: 'palacio', luz: 'interior', entre: ['augusto.cara', 'aldaba'], altoDesde: 1850, alto: 950, mov: 'fijo', golpes: G(3, 7) },
    // 4 · Chispa: "¿qué pasó?"
    { dura: 0.75, lugar: 'archivo', luz: 'calido', mira: 'chispa.cara', alto: 640, mov: 'fijo', golpe: true },
    // 5 · mapa en una sola toma: año 9, la flecha crece, la cámara se acerca a Germania
    { dura: 3.05, lugar: 'mapa', luz: 'pergamino', mira: 'germania', desde: 'ruta', alto: 1950, dx: 160, mov: 'deslizar' },
    // 6 · la columna: 20.000 soldados, la cámara sube al águila
    { dura: 2.8, lugar: 'camino', luz: 'nublado', mira: 'aguila.cara', dy: -200, altoDesde: 1500, alto: 1050, mov: 'fijo' },
    // 7 · el bosque mira
    { dura: 1.4, lugar: 'camino', luz: 'susto', mira: 'bosque', alto: 1000, mov: 'acercar', fuerza: 0.14, giro: -3 },
  ];
  c.encima = encimaV2;
  return c;
}

export { palabras };
export default () => configV2();
