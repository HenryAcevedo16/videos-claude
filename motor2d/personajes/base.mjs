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
  cruza:     { izq: { a: 10, l: 0.62 }, der: { a: 14, l: 0.6 }, delante: true },  // brazos cruzados
  rasca:     { izq: { a: 19, l: 1 },   der: { a: 168, l: 0.55 } },          // se rasca la cabeza
  retrocede: { izq: { a: 120, l: 0.7 }, der: { a: 120, l: 0.7 } },        // manos delante, del susto
};

const poseObjeto = (p) => (typeof p === 'string' ? POSES[p] : p);

export function mezclarPose(a, b, u) {
  a = poseObjeto(a); b = poseObjeto(b);
  const m = (x, y) => ({ a: lerp(x.a, y.a, u), l: lerp(x.l, y.l, u) });
  return { izq: m(a.izq, b.izq), der: m(a.der, b.der), delante: u < 0.5 ? a.delante : b.delante };
}

// u 0→1 con un pequeño impulso hacia atrás al empezar y un rebote al llegar (k = fuerza)
const conRebote = (u, k = 1.2) => {
  u = clamp(u, 0, 1);
  return u < 0.5 ? (2 * u) ** 2 * ((k + 1) * 2 * u - k) / 2 : ((2 * u - 2) ** 2 * ((k + 1) * (2 * u - 2) + k) + 2) / 2;
};

// El brazo derecho sale un poco después que el izquierdo: los dos a la vez se ve robótico.
export function poseEn(linea, t, cambio = 0.42) {
  let i = 0;
  for (let k = 0; k < linea.length; k++) if (linea[k].desde <= t) i = k;
  const act = poseObjeto(linea[i].pose), prev = poseObjeto(linea[Math.max(0, i - 1)].pose);
  if (i === 0) return act;
  const t0 = linea[i].desde;
  const brazoEn = (lado, retraso) => {
    const u = (t - t0 - retraso) / cambio;
    return { a: lerp(prev[lado].a, act[lado].a, conRebote(u)), l: lerp(prev[lado].l, act[lado].l, suave(u)) };
  };
  return { izq: brazoEn('izq', 0), der: brazoEn('der', 0.07), delante: t - t0 < cambio / 2 ? prev.delante : act.delante };
}

export function crearPersonaje(o) {
  const color = o.color, mangas = o.mangas ?? o.color, piel = o.piel ?? PIEL;
  const sombraColor = '#000';

  // Brazo con codo: dos tramos iguales; "largo" < 1 dobla el codo en vez de encoger el brazo.
  // lado: 1 izquierdo, -1 derecho (el codo dobla hacia el cuerpo).
  const codoDe = (largo, lado) => -lado * 2 * Math.acos(clamp(largo, 0, 0.96)) * 180 / Math.PI;
  function brazo(x, y, ang, largo, codo, mano, sombras) {
    const s = 42 * Math.max(1, largo);
    const tramo = (extra) => `<line x1="0" y1="0" x2="0" y2="${s}" stroke="${T}" stroke-width="26" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="0" y2="${s}" stroke="${mangas}" stroke-width="13" stroke-linecap="round"/>
      ${sombras ? `<line x1="4" y1="4" x2="4" y2="${s}" stroke="${sombraColor}" stroke-opacity=".16" stroke-width="5" stroke-linecap="round"/>` : ''}${extra}`;
    const antebrazo = tramo(`<g transform="translate(0 ${s + 4})">${mano}</g>
      <circle cx="0" cy="${s + 6}" r="14" fill="${piel}" stroke="${T}" stroke-width="5"/>`);
    return `<g transform="translate(${x} ${y}) rotate(${ang})">${tramo('')}<g transform="translate(0 ${s}) rotate(${codo})">${antebrazo}</g></g>`;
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
      const fase = t * 2 * Math.PI * 0.45;
      const bob = Math.sin(fase) * 4;
      const respiro = 1 + Math.sin(fase) * 0.015;
      const vaiven = (k) => Math.sin(fase + k) * 3;   // los brazos nunca quedan del todo quietos
      const boca = hablando ? clamp(0.55 + 0.45 * Math.sin(t * 44) * Math.sin(t * 17 + 1), 0, 1) : 0;
      // parpadeo al azar: uno en cada ventana de 3 s, en un momento distinto (quedan 2–4 s entre parpadeos)
      const tf = t + (o.fase ?? 0.7) * 3.7, n = Math.floor(tf / 3), r = (Math.sin(n * 12.9898 + (o.fase ?? 0.7) * 78.2) * 43758.5453) % 1;
      const parpadeo = Math.abs(tf - (n * 3 + 1 + Math.abs(r))) < 0.06;
      const e = { ...estado, cara, t, sombras };
      // piernas (paso: -1..1 adelanta una pierna al caminar)
      const pz = o.zapatos ?? T;
      const piernas = `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
        <g transform="rotate(${paso * 22} 125 360)"><rect x="112" y="355" width="26" height="62" rx="10" fill="${o.piernas ?? '#3a3340'}"/><ellipse cx="120" cy="420" rx="22" ry="12" fill="${pz}"/></g>
        <g transform="rotate(${-paso * 22} 175 360)"><rect x="162" y="355" width="26" height="62" rx="10" fill="${o.piernas ?? '#3a3340'}"/><ellipse cx="180" cy="420" rx="22" ry="12" fill="${pz}"/></g></g>`;
      const sombraCuerpo = sombras
        ? `<path d="M170 240 Q200 238 202 238 L214 368 Q190 376 168 378 Q182 300 170 240 Z" fill="${sombraColor}" opacity=".14"/>` : '';
      const cuerpo = `<g transform="translate(0 ${-bob * 0.4}) translate(150 368) scale(1 ${respiro}) translate(-150 -368)">
        <path d="M98 238 Q150 226 202 238 L214 368 Q150 384 86 368 Z" fill="${color}" stroke="${T}" stroke-width="7" stroke-linejoin="round"/>
        ${sombraCuerpo}${o.cuerpoExtra ? o.cuerpoExtra(e) : ''}</g>`;
      // al caminar los brazos se balancean al revés que las piernas
      const aIzq = P.izq.a + vaiven(0) - paso * 14, cIzq = codoDe(P.izq.l, 1);
      const aDer = -P.der.a - vaiven(0.8) + paso * 14, cDer = codoDe(P.der.l, -1);
      const bIzq = brazo(102, 250 - bob * 0.4, aIzq, P.izq.l, cIzq, o.mano ? o.mano(e, 'izq', aIzq + cIzq) : '', sombras);
      const bDer = brazo(198, 250 - bob * 0.4, aDer, P.der.l, cDer, o.mano ? o.mano(e, 'der', aDer + cDer) : '', sombras);
      const sombraCabeza = sombras
        ? `<path d="M150 245 A95 95 0 0 0 245 150 Q232 214 150 245 Z" fill="${sombraColor}" opacity=".10"/>
           <ellipse cx="112" cy="96" rx="26" ry="14" fill="#fff" opacity=".7" transform="rotate(-30 112 96)"/>` : '';
      const cabeza = `<g transform="translate(0 ${-bob}) rotate(${giroCabeza + Math.sin(fase * 0.7 + 1) * 2} 150 236)">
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
