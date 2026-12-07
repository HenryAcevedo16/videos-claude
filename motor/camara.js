// CÁMARA · la pieza más importante del estilo.
// Un "plan" es una lista de tomas: { mov: 'avance', dura: 3.5, ...ajustes }.
// La cámara nunca corta: en los últimos segundos de cada toma vuela suavemente hacia la siguiente.
import * as THREE from 'three';
import { lerp, suave, suaveFuerte } from './util.js';

// Curva de los movimientos. 'suave' = sin acelerones (por defecto); 'fuerte' = arranca y frena con más energía.
let curvaActual = suave;
export const ponerCurva = (nombre) => { curvaActual = nombre === 'fuerte' ? suaveFuerte : suave; };
const curva = (u) => curvaActual(u);

const alrededor = (T, ang, dist, alto) => new THREE.Vector3(T.x + Math.sin(ang) * dist, T.y + alto, T.z + Math.cos(ang) * dist);
const vec = (a) => (Array.isArray(a) ? new THREE.Vector3(...a) : a.clone());

// Cada movimiento recibe u (0 = empieza la toma, 1 = termina), sus ajustes p y los puntos P del mundo.
// Devuelve dónde está la cámara (pos), a dónde mira (mirar) y qué tan abierta es (fov).
export const MOVIMIENTOS = {
  // Vaivén suave de lado a lado, mirando al personaje.
  vaiven: (u, p, P) => {
    const T = P[p.a || 'personaje'];
    const ang = (p.ang ?? 0) + Math.sin(u * Math.PI * 2) * (p.amp ?? 0.18);
    return { pos: alrededor(T, ang, p.dist ?? 5, p.alto ?? 0.5), mirar: T.clone(), fov: p.fov ?? 50 };
  },
  // Se acerca de lejos a cerca.
  avance: (u, p, P) => {
    const T = P[p.a || 'personaje'], e = curva(u);
    return { pos: alrededor(T, p.ang ?? 0, lerp(p.desde ?? 8, p.hasta ?? 3.6, e), lerp(p.altoDesde ?? 1.2, p.alto ?? 0.3, e)), mirar: T.clone(), fov: p.fov ?? 50 };
  },
  // Se aleja de cerca a lejos (para mostrar dónde está).
  retroceso: (u, p, P) => {
    const T = P[p.a || 'personaje'], e = curva(u);
    return { pos: alrededor(T, p.ang ?? 0.2, lerp(p.desde ?? 2.5, p.hasta ?? 9, e), lerp(p.altoDesde ?? 0.2, p.alto ?? 2.5, e)), mirar: T.clone(), fov: p.fov ?? 52 };
  },
  // Gira alrededor del personaje.
  orbita: (u, p, P) => {
    const T = P[p.a || 'personaje'];
    return { pos: alrededor(T, lerp(p.desde ?? -0.9, p.hasta ?? 0.9, curva(u)), p.dist ?? 4.5, p.alto ?? 0.6), mirar: T.clone(), fov: p.fov ?? 50 };
  },
  // Baja desde el cielo hasta la altura de los ojos.
  caida: (u, p, P) => {
    const T = P[p.a || 'personaje'];
    return { pos: alrededor(T, p.ang ?? 0.3, p.dist ?? 5.5, lerp(p.desde ?? 7, p.hasta ?? 0.4, curva(u))), mirar: T.clone(), fov: p.fov ?? 52 };
  },
  // Primer plano de la cara, se acerca un poquito.
  cara: (u, p, P) => {
    const T = P[p.a || 'cara'];
    return { pos: alrededor(T, (p.ang ?? 0) + u * 0.08, lerp(p.desde ?? 2.6, p.hasta ?? 1.7, suave(u)), p.alto ?? 0.05), mirar: T.clone(), fov: p.fov ?? 40 };
  },
  // Empieza mirando algo lejano (la torre) y gira hasta encontrar al personaje.
  revelar: (u, p, P) => {
    const A = P[p.desdeMirar || 'torre'], T = P[p.a || 'personaje'];
    return { pos: alrededor(T, p.ang ?? -0.35, p.dist ?? 6, p.alto ?? 1.2), mirar: new THREE.Vector3().lerpVectors(A, T, curva(u)), fov: p.fov ?? 55 };
  },
  // Vuela desde un punto (o desde donde terminó la toma anterior) hasta quedar frente a algo.
  // Con "medio": [x,y,z] el vuelo hace una curva pasando cerca de ese punto (para no atravesar edificios).
  vuelo: (u, p, P) => {
    const T = P[p.a || 'personaje'];
    const ini = vec(p.inicio || [6, 9, -14]), fin = alrededor(T, p.ang ?? 0, p.dist ?? 5, p.alto ?? 0.5);
    const e = curva(u);
    let pos;
    if (p.medio) {
      const M = vec(p.medio), a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, c = e * e;
      pos = new THREE.Vector3(a * ini.x + b * M.x + c * fin.x, a * ini.y + b * M.y + c * fin.y, a * ini.z + b * M.z + c * fin.z);
    } else pos = new THREE.Vector3().lerpVectors(ini, fin, e);
    const mirar = p.mirarAntes ? new THREE.Vector3().lerpVectors(vec(p.mirarAntes), T, Math.min(1, e * 1.6)) : T.clone();
    return { pos, mirar, fov: lerp(p.fovAntes ?? p.fov ?? 52, p.fov ?? 52, e) };
  },
  // Encuadra dos cosas a la vez (ej. Chispa delante y la torre detrás) mientras se acerca un poco.
  entre: (u, p, P) => {
    const A = P[p.a || 'personaje'], B = P[p.b || 'torre'];
    const mirar = new THREE.Vector3().lerpVectors(A, B, p.peso ?? 0.3);
    return { pos: alrededor(A, (p.ang ?? 0) + u * (p.giro ?? 0.1), lerp(p.desde ?? 5, p.hasta ?? 4, suave(u)), p.alto ?? -0.3), mirar, fov: p.fov ?? 55 };
  },
  // Cámara puesta en un sitio fijo (pos: [x,y,z] o marca) que se desliza hasta "hacia" (opcional), mirando a "a".
  fija: (u, p, P) => {
    const T = P[p.a || 'personaje'], A = typeof p.pos === 'string' ? P[p.pos].clone() : vec(p.pos);
    const pos = p.hacia ? A.lerp(vec(p.hacia), suave(u)) : A;
    return { pos, mirar: T.clone(), fov: lerp(p.fov ?? 50, p.fovFin ?? p.fov ?? 50, suave(u)) };
  },
  // Movimiento a medida: p.f(u, P) devuelve { pos, mirar, fov } (ej. seguir a alguien que sube una escalera).
  funcion: (u, p, P) => p.f(u, P),
  // Mira un objeto del lugar (detalle), sin moverse casi.
  detalle: (u, p, P) => {
    const T = P[p.a || 'catalejo'];
    return { pos: alrededor(T, (p.ang ?? 0.4) + u * 0.15, p.dist ?? 2.2, p.alto ?? 0.4), mirar: T.clone(), fov: p.fov ?? 45 };
  },
};

export function crearCamara({ plan, puntos, aspecto = 9 / 16, transicion = 0.7, temblor = 0.015, curva: nombreCurva = 'suave' }) {
  ponerCurva(nombreCurva);
  const camara = new THREE.PerspectiveCamera(50, aspecto, 0.1, 300);
  const inicios = []; let total = 0;
  for (const toma of plan) { inicios.push(total); total += toma.dura; }

  // Un vuelo sin "inicio" arranca exactamente donde terminó la toma anterior (posición, mirada y apertura).
  const resueltas = [];
  const resolver = (i) => {
    if (resueltas[i]) return resueltas[i];
    let toma = plan[i];
    if (toma.mov === 'vuelo' && !toma.inicio && i > 0) {
      const fin = MOVIMIENTOS[resolver(i - 1).mov](1, resolver(i - 1), puntos);
      toma = { ...toma, inicio: fin.pos, mirarAntes: fin.mirar, fovAntes: fin.fov };
    }
    return (resueltas[i] = toma);
  };
  const evaluar = (i, u) => {
    const toma = resolver(i), mov = MOVIMIENTOS[toma.mov];
    if (!mov) throw new Error(`No existe el movimiento de cámara "${toma.mov}"`);
    return mov(Math.min(1, Math.max(0, u)), toma, puntos);
  };

  function tomaEn(t) {
    let i = plan.length - 1;
    for (let k = 0; k < plan.length; k++) if (t < inicios[k] + plan[k].dura) { i = k; break; }
    return i;
  }

  function actualizar(t) {
    const i = tomaEn(t), toma = plan[i];
    const u = (t - inicios[i]) / toma.dura;
    let { pos, mirar, fov } = evaluar(i, u);
    const fin = inicios[i] + toma.dura, tr = toma.corte ? 0 : Math.min(transicion, toma.dura * 0.4);   // corte: true = cambio de lugar, sin vuelo
    if (i < plan.length - 1 && tr > 0 && t > fin - tr) {
      const w = suave((t - (fin - tr)) / tr), B = evaluar(i + 1, 0);
      pos = pos.lerp(B.pos, w); mirar = mirar.lerp(B.mirar, w); fov = lerp(fov, B.fov, w);
    }
    // temblor de "cámara en mano", muy pequeño
    pos.x += Math.sin(t * 1.7) * temblor; pos.y += Math.sin(t * 2.3 + 1) * temblor; mirar.x += Math.sin(t * 1.1 + 2) * temblor;
    camara.position.copy(pos); camara.fov = fov; camara.updateProjectionMatrix(); camara.lookAt(mirar);
    return { indice: i, mov: toma.mov, u: Math.min(1, u) };
  }

  return { camara, actualizar, duracion: total, inicios, plan };
}
