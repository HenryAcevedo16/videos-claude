// ESCENA · junta las 4 partes: personaje + lugar + luz + cámara.
// render(t) dibuja exactamente el instante t (en segundos): así luego se puede grabar cuadro por cuadro.
import * as THREE from 'three';
import { crearPersonaje } from './personajes/base.js';
import { ponerLuz } from './luz.js';
import { crearCamara } from './camara.js';

// extras: otros personajes [{ id, personaje: config, marca: 'nombre de marca del lugar', altura, caras: [...] , aparece: [desde, hasta] }]
export async function crearEscena({ canvas, ancho = 1080, alto = 1920, lugar, personaje, luz = 'atardecer', plan, caras = [], extras = [], efectos = null, exposicion = 1, transicion = 0.7, mover = null }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(ancho, alto, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = exposicion;

  const escena = new THREE.Scene();
  const L = lugar; escena.add(L.grupo);
  // luz: un nombre ('dorada') o una lista [{ desde: 0, nombre: 'dorada' }, { desde: 16.6, nombre: 'noche', exposicion: 1.4 }]
  const listaLuz = typeof luz === 'string' ? [{ desde: 0, nombre: luz }] : luz;
  const luces = listaLuz.map((l) => ({ ...l, L: ponerLuz(escena, l.nombre) }));
  let luzActual = luces[0].L;

  // caras: lista [{ desde: segundos, cara: 'sorpresa', pose: 'arriba' }] ordenada (pose es opcional)
  const combos = (lista) => lista.map((k) => [k.cara, k.pose || 'normal']);
  const P = await crearPersonaje(personaje, { altura: 2.4, combos: combos(caras) });
  P.grupo.position.copy(L.marcas.pie); escena.add(P.grupo);

  const puntos = { ...L.marcas, ...P.puntos() };
  // extras: { id, personaje, marca, giro, altura, caras,
  //   aparece: [desde, hasta] o [[desde, hasta], ...],
  //   pasos: [{ desde, marca, giro }]  → cambia de sitio en esos segundos,
  //   mover: (t) => Vector3          → sitio exacto en cada instante (subir una escalera),
  //   inclinar: [{ desde, ang }]     → se tumba (dormido) }
  const otros = [];
  // al caminar se balancea un poco hacia arriba y abajo (solo si se está moviendo)
  const conPaso = (f, t) => {
    const v = f(t), d = v.distanceTo(f(t - 0.08));
    if (d > 0.01) v.y += Math.abs(Math.sin(t * 9)) * Math.min(1, d * 6) * 0.1;
    return v;
  };
  const sitioDe = (x, t) => {
    if (x.mover) return conPaso(x.mover, t);
    let m = x.marca, gi = x.giro || 0;
    for (const p of x.pasos || []) if (t >= p.desde) { m = p.marca; gi = p.giro || 0; }
    const v = L.marcas[m].clone(); v.x += gi; return v;
  };
  for (const x of extras) {
    const E = await crearPersonaje(x.personaje, { altura: x.altura || 2.4, combos: combos(x.caras || []) });
    E.grupo.position.copy(sitioDe(x, 0));
    escena.add(E.grupo);
    const p = E.puntos(); puntos[x.id] = p.personaje; puntos[x.id + 'Cara'] = p.cara;
    otros.push({ E, x });
  }
  const visibleEn = (ap, t) => !ap || (Array.isArray(ap[0]) ? ap.some(([a, b]) => t >= a && t < b) : t >= ap[0] && t < ap[1]);
  const cam = crearCamara({ plan, puntos, aspecto: ancho / alto, transicion });

  const caraEn = (lista, t) => { let c = { cara: 'normal', pose: 'normal', desde: -1 }; for (const k of lista) if (t >= k.desde) c = k; return c; };

  const dibujar = efectos ? await efectos(renderer, escena, cam.camara, ancho, alto) : (() => renderer.render(escena, cam.camara));

  let caraFija = null;
  function render(t) {
    L.actualizar(t);
    if (mover) {   // Onoda también puede caminar: mover(t) → Vector3
      P.grupo.position.copy(conPaso(mover, t));
      const q = P.puntos(); puntos.personaje.copy(q.personaje); puntos.cara.copy(q.cara);
    }
    let act = luces[0]; for (const l of luces) if (t >= l.desde) act = l;
    for (const l of luces) l.L.grupo.visible = l === act;
    escena.background = act.L.fondo; escena.fog = act.L.niebla; luzActual = act.L;
    renderer.toneMappingExposure = act.exposicion ?? exposicion;   // cada luz puede llevar su propia exposición
    luzActual.actualizar?.(t);
    // los extras se colocan ANTES de la cámara, así la cámara puede seguir a uno que se mueve
    for (const { E, x } of otros) {
      E.grupo.position.copy(sitioDe(x, t));
      const p = E.puntos(); puntos[x.id].copy(p.personaje); puntos[x.id + 'Cara'].copy(p.cara);
    }
    const toma = cam.actualizar(t);
    const k = caraEn(caras, t);
    P.ponerCara(caraFija || k.cara, caraFija ? 'normal' : (k.pose || 'normal'));
    P.actualizar(t, cam.camara, k.desde);
    for (const { E, x } of otros) {
      E.grupo.visible = visibleEn(x.aparece, t);
      let ang = 0; for (const k of x.inclinar || []) if (t >= k.desde) ang = k.ang; E.inclinar(ang);
      const kx = caraEn(x.caras || [], t);
      E.ponerCara(kx.cara, kx.pose || 'normal'); E.actualizar(t, cam.camara, kx.desde);
    }
    dibujar(t);
    return { ...toma, cara: P.cara };
  }

  return { render, duracion: cam.duracion, plan, get luz() { return luzActual.nombre; }, lugar: L.nombre, fijarCara: (c) => { caraFija = c; } };
}
