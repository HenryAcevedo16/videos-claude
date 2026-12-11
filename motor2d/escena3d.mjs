// ESCENA 2.5D: decorado de papel recortado en 3D con cámara de perspectiva real y plano continuo.
// Mismo dibujo que el motor 2D; cambia la cámara: cada pieza está a su profundidad y se mueve según ella.
//
// Mundo: x a la derecha, y hacia ABAJO (como el SVG), z hacia el fondo. Unidades = las del dibujo.
//
// crearEscena3d({
//   formato, dura, palabras, luz: 'calido',
//   camara: (t) => ({ pos: [x,y,z], mira: [x,y,z], giro: grados, foco: [x,y,z] }),   // foco = lo que va nítido
//   piezas: (L, t) => [
//     { tipo: 'carta', svg: (L, t) => '…', region: [x0, y0, w, h], pos: [x,y,z], yaw: 0, escala: 1, tiras: 1 },
//         // dibujo plano: el centro de region queda en pos; yaw gira la carta sobre su eje vertical
//     { tipo: 'poli', puntos: [[x,y,z], …], fill, stroke, sw, abierto: false, abajo: true },   // abajo = suelo (se dibuja antes)
//     { tipo: 'punto', pos: [x,y,z], r, fill, op },                                         // partículas
//   ],
//   personajes: [{ …como en escena.mjs…, x, y, z }],     // de pie en (x, y, z), siempre de cara a la cámara
//   brillos: [[x,y,z,r], …],                             // resplandores de luz (antorchas)
//   encima: (t, W, H) => svg,
// })
import { FORMATOS } from './camara.mjs';
import { AMBIENTES, capaLuz } from './luz.mjs';
import { agrupar, capaLetras } from './letras.mjs';
import { posicion, dibujarPersonaje } from './escena.mjs';
import { clamp } from './util.mjs';

const resta = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const punto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const f1 = (n) => n.toFixed(1);
const CERCA = 60;   // lo que está más cerca que esto (o detrás) no se dibuja

export function crearCamara3d(c, W, H) {
  const F = H * 0.95;   // distancia focal en píxeles (unos 53° de campo vertical)
  const f = unit(resta(c.mira, c.pos));
  let r = unit(cruz([0, 1, 0], f));
  let d = cruz(f, r);
  if (c.giro) {   // alabeo: inclina el horizonte
    const a = (c.giro * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a);
    [r, d] = [r.map((v, i) => v * co + d[i] * si), d.map((v, i) => v * co - r[i] * si)];
  }
  const prof = (p) => punto(resta(p, c.pos), f);
  const proyectar = (p) => {
    const v = resta(p, c.pos), z = punto(v, f);
    return { x: W / 2 + (F * punto(v, r)) / z, y: H / 2 + (F * punto(v, d)) / z, z };
  };
  const foco = c.foco ? Math.max(CERCA, prof(c.foco)) : 1500;
  // desenfoque (píxeles) según lo lejos que esté algo del plano nítido
  const desenfoque = (z) => clamp(Math.round((Math.abs(z - foco) / z) * (c.apertura ?? 9) * 2) / 2, 0, 14);
  return { F, proyectar, prof, desenfoque };
}

// recorta un polígono 3D por el plano cercano de la cámara (para el suelo que pasa por debajo)
function recortar(puntos, cam) {
  const out = [];
  for (let i = 0; i < puntos.length; i++) {
    const a = puntos[i], b = puntos[(i + 1) % puntos.length];
    const za = cam.prof(a) - CERCA, zb = cam.prof(b) - CERCA;
    if (za >= 0) out.push(a);
    if (za >= 0 !== zb >= 0) { const u = za / (za - zb); out.push([0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * u)); }
  }
  return out;
}

export function crearEscena3d(cfg) {
  const { formato = 'short', palabras = [] } = cfg;
  const { W, H } = FORMATOS[formato];
  const grupos = agrupar(palabras);

  function render(t) {
    const cam = crearCamara3d(cfg.camara(t), W, H);
    const L = { ...AMBIENTES[cfg.luz ?? 'calido'], astroOp: 1 };
    const filtros = new Map();
    const borroso = (z) => {
      const b = cam.desenfoque(z);
      if (!b) return '';
      const id = `dof${String(b).replace('.', '_')}`;
      filtros.set(id, `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="${b}"/></filter>`);
      return ` filter="url(#${id})"`;
    };
    const items = [];   // { z, abajo, svg }

    for (const p of cfg.piezas(L, t)) {
      if (p.tipo === 'carta') {
        const [x0, y0, w, h] = p.region, esc = p.escala ?? 1, n = p.tiras ?? 1;
        const yaw = ((p.yaw ?? 0) * Math.PI) / 180;
        const ex = [Math.cos(yaw) * esc, 0, Math.sin(yaw) * esc], ey = [0, esc, 0];
        const contenido = p.svg(L, t);
        // la carta se parte en tiras verticales, cada una con su propia proyección (perspectiva aproximada)
        for (let k = 0; k < n; k++) {
          const uc = x0 + (w * (k + 0.5)) / n, vc = y0 + h / 2;
          const du = uc - (x0 + w / 2), dv = vc - (y0 + h / 2);
          const C = [0, 1, 2].map((i) => p.pos[i] + ex[i] * du + ey[i] * dv);
          const z = cam.prof(C);
          // si un borde de la tira está casi pegado a la cámara (o detrás), la proyección se dispara: no se dibuja
          const borde = (sx) => cam.prof(C.map((v, i) => v + ex[i] * sx * w / n / 2));
          if (z < CERCA || Math.min(borde(-1), borde(1)) < CERCA * 2) continue;
          const o = cam.proyectar(C);
          const a = cam.proyectar(C.map((v, i) => v + ex[i])), b = cam.proyectar(C.map((v, i) => v + ey[i]));
          const id = `tira_${items.length}`;
          const clip = n > 1 ? `<clipPath id="${id}"><rect x="${f1(x0 + (w * k) / n - 2)}" y="${y0}" width="${f1(w / n + 4)}" height="${h}"/></clipPath>` : '';
          items.push({ z, svg: `${clip}<g${borroso(z)}><g transform="matrix(${[a.x - o.x, a.y - o.y, b.x - o.x, b.y - o.y, o.x, o.y].map(f1).join(' ')}) translate(${f1(-uc)} ${f1(-vc)})"><g${clip ? ` clip-path="url(#${id})"` : ''}>${contenido}</g></g></g>` });
        }
      } else if (p.tipo === 'poli') {
        const pts = p.abierto ? p.puntos.filter((q) => cam.prof(q) > CERCA) : recortar(p.puntos, cam);
        if (pts.length < 2) continue;
        const z = pts.reduce((s, q) => s + cam.prof(q), 0) / pts.length;
        const d = pts.map((q) => { const s = cam.proyectar(q); return `${f1(s.x)} ${f1(s.y)}`; }).join(' L');
        items.push({ z, abajo: p.abajo, svg: `<path d="M${d}${p.abierto ? '' : ' Z'}" fill="${p.fill ?? 'none'}" stroke="${p.stroke ?? 'none'}" stroke-width="${p.sw ?? 0}" stroke-linejoin="round"${p.dash ? ` stroke-dasharray="${p.dash}"` : ''} opacity="${p.op ?? 1}"/>` });
      } else if (p.tipo === 'punto') {
        const s = cam.proyectar(p.pos);
        if (s.z < CERCA) continue;
        items.push({ z: s.z, svg: `<circle cx="${f1(s.x)}" cy="${f1(s.y)}" r="${f1((p.r * cam.F) / s.z)}" fill="${p.fill}" opacity="${p.op ?? 1}"${borroso(s.z)}/>` });
      }
    }

    for (const p of cfg.personajes ?? []) {
      const { x, y } = posicion(p, t);
      const s = cam.proyectar([x, y, p.z]);
      if (s.z < CERCA) continue;
      const anim = p.anim ? (u) => ({ ...p.anim(u), dx: 0, dy: 0 }) : undefined;
      const svg = dibujarPersonaje({ ...p, x: 0, y: 0, camina: [], anim }, t);
      items.push({ z: s.z, svg: `<g${borroso(s.z)}><g transform="translate(${f1(s.x)} ${f1(s.y)}) scale(${(cam.F / s.z).toFixed(4)})">${svg}</g></g>` });
    }

    items.sort((a, b) => (b.abajo ? 1 : 0) - (a.abajo ? 1 : 0) || b.z - a.z);
    const brillos = (cfg.brillos ?? []).map(([x, y, z, r]) => { const s = cam.proyectar([x, y, z]); return { x: s.x, y: s.y, r: (r * cam.F) / Math.max(CERCA, s.z) }; }).filter((b) => b.r > 0);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <defs>${[...filtros.values()].join('')}</defs>
      <rect width="${W}" height="${H}" fill="#1b1b1f"/>
      ${items.map((i) => i.svg).join('')}
      ${capaLuz(L, W, H, brillos)}
      ${cfg.encima ? cfg.encima(t, W, H) : ''}
      ${capaLetras(grupos, t, formato, W, H)}
    </svg>`;
  }

  return { render, W, H, dura: cfg.dura, cortes: cfg.cortes ?? [], formato };
}

// self-check: lo que está justo delante de la cámara cae en el centro de la pantalla, y lo lejano sale más pequeño
{
  const c = crearCamara3d({ pos: [0, 0, -1000], mira: [0, 0, 0] }, 1080, 1920);
  const o = c.proyectar([0, 0, 0]), lejos = c.proyectar([100, 0, 1000]), cerca = c.proyectar([100, 0, 0]);
  console.assert(Math.abs(o.x - 540) < 1e-6 && Math.abs(o.y - 960) < 1e-6, 'centro');
  console.assert(cerca.x - 540 > lejos.x - 540 && lejos.x > 540, 'perspectiva');
}
