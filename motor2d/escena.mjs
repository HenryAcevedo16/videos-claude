// ESCENA: junta las piezas (lugares + personajes + cámara + luz + letras) y dibuja el segundo t.
//
// crearEscena({
//   lugar: archivo                       // un solo lugar…
//   lugares: { palacio, archivo, mapa }  // …o varios: cada toma dice cuál con  toma.lugar
//   formato: 'short' | 'largo',
//   personajes: [{ id: 'chispa', def: chispa, lugar: 'archivo', x: 1500, y: 1790, escala: 1.5, mira: 1,
//                  caras: [{desde, cara}], poses: [{desde, pose}], habla: [[a, b]],
//                  camina: [{desde, hasta, a}],
//                  anim: (t) => ({ inclinar, salto, paso, dx, dy })   // movimiento propio
//                }],
//   plan: [ ...tomas... ]      // toma.lugar = nombre de lugar o 'negro'; toma.luz = ambiente solo para esa toma
//   luz: 'dia' | [{desde, luz, cambio}],
//   palabras: [{t, w, clave}],
//   encima: (t, W, H, toma) => svg   // letreros y chistes de pantalla
// })
import { lerp, suave, tramo, r1 } from './util.mjs';
import { camaraEn, cortes, FORMATOS } from './camara.mjs';
import { luzEn, capaLuz, AMBIENTES } from './luz.mjs';
import { agrupar, capaLetras } from './letras.mjs';
import { poseEn } from './personajes/base.mjs';

function posicion(p, t) {
  let x = p.x, caminando = false;
  for (const c of p.camina ?? []) {
    if (t >= c.hasta) x = c.a;
    else if (t > c.desde) { x = lerp(x, c.a, suave((t - c.desde) / (c.hasta - c.desde))); caminando = true; }
  }
  const a = p.anim ? p.anim(t) : {};
  return { x: x + (a.dx ?? 0), y: p.y + (a.dy ?? 0), caminando, a };
}

function marcasDePersonajes(personajes, t) {
  const m = {};
  for (const p of personajes) {
    const { x, y } = posicion(p, t);
    const e = p.escala ?? 1, d = p.def;
    m[p.id] = { x, y: y - d.alto * e * 0.45, capa: 'personajes' };
    m[`${p.id}.cara`] = { x: x + (d.cabeza.x - d.pie.x) * e * (p.mira ?? 1), y: y + (d.cabeza.y - d.pie.y) * e, capa: 'personajes' };
    m[`${p.id}.pies`] = { x, y, capa: 'personajes' };
  }
  return m;
}

function dibujarPersonaje(p, t) {
  const { x, y, caminando, a } = posicion(p, t);
  const e = p.escala ?? 1, m = p.mira ?? 1, d = p.def;
  const habla = (p.habla ?? []).some(([i, f]) => t >= i && t < f);
  const cara = tramo(p.caras ?? [{ desde: 0, cara: 'normal' }], t).cara;
  const pose = poseEn(p.poses ?? [{ desde: 0, pose: 'normal' }], t);
  const salto = a.salto ?? (caminando ? Math.abs(Math.sin(t * Math.PI * 4)) * 14 : 0);
  const inclinar = a.inclinar ?? (caminando ? 3 * m : 0);
  const paso = a.paso ?? (caminando ? Math.sin(t * Math.PI * 4) : 0);
  const svg = d.dibujar({ t: t + (p.fase ?? 0), cara, pose, hablando: habla, inclinar, salto, paso, sombras: p.sombras, glitch: a.glitch ?? 0,
    mirada: p.mirada ?? 0, giroCabeza: a.giroCabeza ?? tramo(p.cabeza ?? [{ desde: 0, a: 0 }], t).a });
  const sombra = `<ellipse cx="${x}" cy="${y + 4}" rx="${120 * e}" ry="${20 * e}" fill="#000" opacity="${Math.max(0.05, 0.22 - salto * 0.006)}"/>`;
  return sombra + `<g transform="translate(${r1(x)} ${r1(y)}) scale(${m * e} ${e}) translate(${-d.pie.x} ${-d.pie.y})">${svg}</g>`;
}

export function crearEscena(cfg) {
  const { formato = 'short', personajes = [], plan, luz = 'dia', palabras = [] } = cfg;
  const lugares = cfg.lugares ?? { unico: cfg.lugar };
  const nombreDefecto = Object.keys(lugares)[0];
  const { W, H } = FORMATOS[formato];
  const grupos = agrupar(palabras);
  const { inicios, total } = cortes(plan);

  function tomaEn(t) {
    let i = 0, t0 = 0;
    for (; i < plan.length - 1; i++) { if (t < t0 + plan[i].dura) break; t0 += plan[i].dura; }
    return { i, toma: plan[i], t0 };
  }

  function render(t) {
    const { toma, i: nToma, t0 } = tomaEn(t);
    const nombreLugar = toma.lugar ?? nombreDefecto;
    let cuerpo = '';
    let L = toma.luz ? { ...AMBIENTES[toma.luz], astroOp: 1 } : luzEn(luz, t);
    if (nombreLugar === 'negro') {
      cuerpo = `<rect width="${W}" height="${H}" fill="#050505"/>`;
      L = { ...L, tinteOp: 0, vineta: 0 };
    } else {
      const lugar = lugares[nombreLugar];
      const aqui = personajes.filter((p) => (p.lugar ?? nombreDefecto) === nombreLugar);
      const extra = marcasDePersonajes(aqui, t);
      // la cámara solo ve el plan de este lugar: le pasamos el plan completo pero con el lugar actual
      const cam = camaraEn(plan, t, lugar, formato, extra);
      const rx = lugar.ancho / 2, ry = lugar.alto / 2;
      const vista = (p) => {
        const lx = rx + (cam.cx - rx) * p, ly = ry + (cam.cy - ry) * p;
        return { lx, ly, tr: `translate(${W / 2} ${H / 2}) scale(${cam.zoom}) translate(${-lx} ${-ly})` };
      };
      let capas = '';
      for (const c of lugar.capas) {
        const contenido = c.nombre === 'personajes'
          ? aqui.slice().sort((a, b) => posicion(a, t).y - posicion(b, t).y).map((p) => dibujarPersonaje(p, t)).join('')
          : c.dibujar(L, t);
        // desenfoque (profundidad): capa.desenfoque = píxeles de pantalla; se puede apagar con cfg.desenfoque = false
        const blur = cfg.desenfoque === false ? 0 : (c.desenfoque ?? (c.p < 0.8 ? 2.2 : c.p > 1.2 ? 5 : 0));
        const g = `<g transform="${vista(c.p).tr}">${contenido}</g>`;
        capas += blur ? `<filter id="dof_${c.nombre}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="${blur}"/></filter><g filter="url(#dof_${c.nombre})">${g}</g>` : g;
      }
      const brillos = (lugar.brillos ?? []).map((b) => {
        const p = (lugar.capas.find((c) => c.nombre === b.capa) ?? { p: 1 }).p;
        const { lx, ly } = vista(p);
        return { x: W / 2 + (b.x - lx) * cam.zoom, y: H / 2 + (b.y - ly) * cam.zoom, r: b.r * cam.zoom };
      });
      const girar = cam.giro ? `rotate(${cam.giro} ${W / 2} ${H / 2}) translate(${W / 2} ${H / 2}) scale(1.08) translate(${-W / 2} ${-H / 2})` : '';
      cuerpo = `<rect width="${W}" height="${H}" fill="#1b1b1f"/><g transform="${girar}">${capas}</g>${capaLuz(L, W, H, brillos)}`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      ${cuerpo}
      ${cfg.encima ? cfg.encima(t, W, H, { i: nToma, t0, toma }) : ''}
      ${capaLetras(grupos, t, formato, W, H)}
    </svg>`;
  }

  return { render, W, H, dura: cfg.dura ?? total, cortes: inicios.slice(1), formato };
}
