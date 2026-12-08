// CÁMARA: lee un plan de tomas y dice dónde mira en cada instante.
// Estilo Historically: corte seco entre tomas y, dentro de cada toma, un movimiento lento y corto.
//
// Una toma:
//   { dura: 1.4, mira: 'chispa.cara', alto: 760,
//     mov: 'fijo' | 'acercar' | 'alejar' | 'deslizar' | 'subir' | 'bajar',
//     fuerza: 0.1,          // cuánto se acerca/aleja (10 % por defecto) o cuánto se desliza
//     desde: 'globo',       // solo para 'deslizar': de qué marca sale
//     entre: ['chispa.cara', 'globo'],  // encuadrar dos cosas a la vez (en vez de 'mira')
//     dx, dy,               // correr el encuadre (unidades del escenario)
//     golpe: true,          // zoom rápido al empezar (para remarcar una palabra)
//     sacudida: 0.5,        // temblor (0 a 1) durante la toma
//     golpes: [1.5, 2.1],   // temblor corto solo en esos segundos (impactos)
//     altoDesde: 1900,      // empieza con este 'alto' y llega al 'alto' de la toma (zoom lento)
//     giro: 0 }             // inclinar la cámara en grados (holandés)
//
// "alto" = cuántas unidades del escenario se ven de arriba a abajo. Así el mismo plan
// sirve en vertical (short) y en horizontal (video largo): el horizontal ve más a los lados.
import { lerp, suave, frena, clamp } from './util.mjs';

export const FORMATOS = {
  short: { W: 1080, H: 1920 },
  largo: { W: 1920, H: 1080 },
};

// Centro de cámara que deja la marca en el centro de la pantalla, teniendo en cuenta
// que su capa se desliza a otra velocidad (paralaje).
function centroPara(marca, lugar) {
  const capa = lugar.capas.find((c) => c.nombre === marca.capa) ?? { p: 1 };
  const rx = lugar.ancho / 2, ry = lugar.alto / 2;
  return { x: rx + (marca.x - rx) / capa.p, y: ry + (marca.y - ry) / capa.p };
}

export function marcaDe(nombre, lugar, extra) {
  const m = extra[nombre] ?? lugar.marcas[nombre];
  if (!m) throw new Error(`La cámara no conoce la marca "${nombre}"`);
  return m;
}

// Inicio de cada toma (para saber dónde caen los cortes y poner el "swish").
export function cortes(plan) {
  const r = []; let t = 0;
  for (const toma of plan) { r.push(t); t += toma.dura; }
  return { inicios: r, total: t };
}

export function camaraEn(plan, t, lugar, formato, extra = {}) {
  const { W, H } = FORMATOS[formato];
  const aspecto = W / H;
  // toma activa
  let i = 0, t0 = 0;
  for (; i < plan.length - 1; i++) {
    if (t < t0 + plan[i].dura) break;
    t0 += plan[i].dura;
  }
  const toma = plan[i];
  const u = clamp((t - t0) / toma.dura, 0, 1);
  const us = suave(u);

  // a quién mira
  let objetivo, alto = toma.alto ?? 1200;
  if (toma.entre) {
    const [a, b] = toma.entre.map((n) => centroPara(marcaDe(n, lugar, extra), lugar));
    objetivo = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const necesita = Math.max(Math.abs(a.y - b.y) * 1.8, (Math.abs(a.x - b.x) * 1.6) / aspecto);
    alto = Math.max(alto, necesita);
  } else {
    objetivo = centroPara(marcaDe(toma.mira ?? 'todo', lugar, extra), lugar);
  }
  objetivo = { x: objetivo.x + (toma.dx ?? 0), y: objetivo.y + (toma.dy ?? 0) };

  // movimiento dentro de la toma (lento y corto: cámara calmada)
  if (toma.altoDesde) alto = lerp(toma.altoDesde, alto, us);
  const f = toma.fuerza ?? 0.1;
  let cx = objetivo.x, cy = objetivo.y;
  switch (toma.mov ?? 'acercar') {
    case 'acercar': alto *= lerp(1 + f, 1, us); break;
    case 'alejar': alto *= lerp(1, 1 + f, us); break;
    case 'subir': cy += lerp(alto * f, -alto * f, us) / 2; break;
    case 'bajar': cy += lerp(-alto * f, alto * f, us) / 2; break;
    case 'deslizar': {
      const d = toma.desde ? centroPara(marcaDe(toma.desde, lugar, extra), lugar) : { x: objetivo.x - alto * 0.25, y: objetivo.y };
      cx = lerp(d.x, objetivo.x, us); cy = lerp(d.y, objetivo.y, us);
      break;
    }
    case 'fijo': default: break;
  }
  // golpe: arranca 12 % más cerca y vuelve rápido
  if (toma.golpe) alto *= lerp(0.88, 1, frena(clamp((t - t0) / 0.3, 0, 1)));
  // golpes de zoom en los impactos: entra rápido (0,08 s) y frena suave (0,5 s)
  for (const h of toma.zooms ?? []) {
    const d = t - h;
    if (d > -0.08 && d < 0.5) alto *= 1 - 0.14 * (d < 0 ? frena((d + 0.08) / 0.08) : 1 - frena(d / 0.5));
  }

  // la cámara nunca está del todo quieta: deriva lenta a un lado (alterna en cada toma) y balanceo leve
  const deriva = toma.deriva ?? 0.035;
  cx += (i % 2 ? 1 : -1) * alto * aspecto * deriva * (us - 0.5);
  cy += Math.sin(t * 0.9) * alto * 0.004;

  // nunca enseñar fuera del escenario
  alto = Math.min(alto, lugar.alto, lugar.ancho / aspecto);
  const ancho = alto * aspecto;
  cx = clamp(cx, ancho / 2, lugar.ancho - ancho / 2);
  cy = clamp(cy, alto / 2, lugar.alto - alto / 2);

  // barrido en los cortes: la cámara sale disparada hacia un lado y la siguiente toma entra desde el otro
  const B = 0.1, quedan = t0 + toma.dura - t, pasado = t - t0;
  let barrido = 0;
  if (i < plan.length - 1 && quedan < B) barrido = 1 - quedan / B;
  else if (i > 0 && pasado < B) barrido = -(1 - pasado / B);
  if ((barrido > 0 ? toma : plan[i - 1])?.corteSeco) barrido = 0;   // corteSeco: true en la toma = corte seco al salir de ella
  cx += Math.sign(barrido) * barrido * barrido * ancho * 0.45;

  // temblor
  let sx = 0, sy = 0;
  const enGolpe = toma.golpes ? toma.golpes.reduce((m, h) => Math.max(m, Math.exp(-(((t - h) / 0.1) ** 2))), 0) : 0;
  if (toma.sacudida || enGolpe) {
    const k = (toma.golpes ? 1.4 * enGolpe : toma.sacudida) * alto * 0.012 * (toma.golpes ? 1 : (1 - u * 0.6));
    sx = k * Math.sin(t * 61) * Math.sin(t * 7.3); sy = k * Math.cos(t * 53) * Math.sin(t * 5.1 + 1);
  }
  return { cx: cx + sx, cy: cy + sy, alto, zoom: H / alto, giro: (toma.giro ?? 0) + Math.sin(t * 0.6 + i) * 0.35, toma: i, W, H, barrido };
}
