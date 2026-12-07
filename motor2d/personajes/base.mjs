// MOLDE de personaje: cabeza redonda blanca, cuerpo pequeño, brazos que giran en el hombro.
// Cada personaje (Chispa, Augusto, un legionario…) es este molde con su ropa y sus detalles.
//
// crearPersonaje({
//   nombre, color (cuerpo), mangas, piernas, zapatos,
//   cuerpoExtra:  svg encima del cuerpo (botones, toga, cinturón)
//   detras(e):    svg detrás de la cabeza (pelo largo, capa)       e = estado + {cara}
//   delante(e):   svg encima de la cara (mechón, corona, casco, barba)
//   mano(e, lado, ang): svg en la mano ('izq'/'der'), en coordenadas de la mano; ang = giro del brazo
//                 (rotate(-ang) deja el objeto derecho respecto al cuerpo)
//   lentes, bocaY, sombras (true = sombra pintada en ropa y cabeza)
// })
import { T, PIEL, lerp, suave, clamp } from '../util.mjs';
import { cara as dibujarCara } from './caras.mjs';

export const POSES = {
  normal:    { izq: { a: 19, l: 1 },   der: { a: 19, l: 1 } },
  brazos:    { izq: { a: 32, l: 1 },   der: { a: 32, l: 1 } },
  arriba:    { izq: { a: 150, l: 1 },  der: { a: 150, l: 1 } },
  senala:    { izq: { a: 19, l: 1 },   der: { a: 100, l: 1.05 } },
  senalaIzq: { izq: { a: 100, l: 1.05 }, der: { a: 19, l: 1 } },
  encoge:    { izq: { a: 72, l: 0.7 }, der: { a: 72, l: 0.7 } },
  pensar:    { izq: { a: 19, l: 1 },   der: { a: -142, l: 0.6 }, delante: true },
  susto:     { izq: { a: 160, l: 0.8 }, der: { a: 160, l: 0.8 } },
  explica:   { izq: { a: 19, l: 1 },   der: { a: 125, l: 0.9 } },
  grita:     { izq: { a: 55, l: 0.95 }, der: { a: 55, l: 0.95 } },          // puños abiertos hacia abajo
  golpea:    { izq: { a: 120, l: 0.85 }, der: { a: 120, l: 0.85 } },        // manos contra la puerta
  marcha:    { izq: { a: 8, l: 1 },    der: { a: 60, l: 0.8 } },            // escudo abajo, lanza arriba
};

const poseObjeto = (p) => (typeof p === 'string' ? POSES[p] : p);

export function mezclarPose(a, b, u) {
  a = poseObjeto(a); b = poseObjeto(b);
  const m = (x, y) => ({ a: lerp(x.a, y.a, u), l: lerp(x.l, y.l, u) });
  return { izq: m(a.izq, b.izq), der: m(a.der, b.der), delante: u < 0.5 ? a.delante : b.delante };
}

export function poseEn(linea, t, cambio = 0.25) {
  let i = 0;
  for (let k = 0; k < linea.length; k++) if (linea[k].desde <= t) i = k;
  const act = linea[i], prev = linea[Math.max(0, i - 1)];
  const u = suave(clamp((t - act.desde) / cambio, 0, 1));
  return mezclarPose(prev.pose, act.pose, i === 0 ? 1 : u);
}

export function crearPersonaje(o) {
  const color = o.color, mangas = o.mangas ?? o.color, piel = o.piel ?? PIEL;
  const sombraColor = '#000';

  function brazo(x, y, ang, largo, mano, sombras) {
    const L = 84 * largo;
    return `<g transform="translate(${x} ${y}) rotate(${ang})">
      <line x1="0" y1="0" x2="0" y2="${L}" stroke="${T}" stroke-width="26" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="0" y2="${L}" stroke="${mangas}" stroke-width="13" stroke-linecap="round"/>
      ${sombras ? `<line x1="4" y1="4" x2="4" y2="${L}" stroke="${sombraColor}" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/>` : ''}
      <g transform="translate(0 ${L + 4})">${mano}</g>
      <circle cx="0" cy="${L + 6}" r="14" fill="${piel}" stroke="${T}" stroke-width="5"/></g>`;
  }

  return {
    nombre: o.nombre,
    pie: { x: 150, y: 432 },
    cabeza: { x: 150, y: 150 },
    alto: 470,
    dibujar(estado = {}) {
      const { t = 0, cara = 'normal', pose = 'normal', hablando = false, inclinar = 0, giroCabeza = 0, mirada = 0, salto = 0, paso = 0 } = estado;
      const sombras = o.sombras ?? estado.sombras ?? false;
      const P = poseObjeto(pose);
      const bob = Math.sin(t * 2 * Math.PI * 0.45) * 2.5;
      const boca = hablando ? clamp(0.55 + 0.45 * Math.sin(t * 44) * Math.sin(t * 17 + 1), 0, 1) : 0;
      const parpadeo = ((t + (o.fase ?? 0.7)) % 3.4) < 0.12;
      const e = { ...estado, cara, t, sombras };
      // piernas (paso: -1..1 adelanta una pierna al caminar)
      const pz = o.zapatos ?? T;
      const piernas = `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
        <g transform="rotate(${paso * 12} 125 360)"><rect x="112" y="355" width="26" height="62" rx="10" fill="${o.piernas ?? '#3a3340'}"/><ellipse cx="120" cy="420" rx="22" ry="12" fill="${pz}"/></g>
        <g transform="rotate(${-paso * 12} 175 360)"><rect x="162" y="355" width="26" height="62" rx="10" fill="${o.piernas ?? '#3a3340'}"/><ellipse cx="180" cy="420" rx="22" ry="12" fill="${pz}"/></g></g>`;
      const sombraCuerpo = sombras
        ? `<path d="M170 240 Q200 238 202 238 L214 368 Q190 376 168 378 Q182 300 170 240 Z" fill="${sombraColor}" opacity=".14"/>` : '';
      const cuerpo = `<g transform="translate(0 ${-bob * 0.4})">
        <path d="M98 238 Q150 226 202 238 L214 368 Q150 384 86 368 Z" fill="${color}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
        ${sombraCuerpo}${o.cuerpoExtra ? o.cuerpoExtra(e) : ''}</g>`;
      const bIzq = brazo(102, 250 - bob * 0.4, P.izq.a, P.izq.l, o.mano ? o.mano(e, 'izq', P.izq.a) : '', sombras);
      const bDer = brazo(198, 250 - bob * 0.4, -P.der.a, P.der.l, o.mano ? o.mano(e, 'der', -P.der.a) : '', sombras);
      const sombraCabeza = sombras
        ? `<path d="M150 245 A95 95 0 0 0 245 150 Q232 214 150 245 Z" fill="${sombraColor}" opacity=".10"/>
           <ellipse cx="112" cy="96" rx="26" ry="14" fill="#fff" opacity=".7" transform="rotate(-30 112 96)"/>` : '';
      const cabeza = `<g transform="translate(0 ${-bob}) rotate(${giroCabeza} 150 236)">
        ${o.detras ? o.detras(e) : ''}
        <circle cx="150" cy="150" r="95" fill="${piel}" stroke="${T}" stroke-width="7"/>
        ${sombraCabeza}
        ${dibujarCara(cara, { boca, parpadeo, lentes: o.lentes, mirada, bocaY: o.bocaY ?? 0 })}
        ${o.delante ? o.delante(e) : ''}</g>`;
      const arriba = P.delante ? cuerpo + bIzq + cabeza + bDer : cuerpo + bIzq + bDer + cabeza;
      return `<g transform="translate(0 ${-salto})">${piernas}<g transform="rotate(${inclinar} 150 372)">${arriba}</g></g>`;
    },
  };
}
