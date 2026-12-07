// LA AZOTEA · el hogar de Chispa: un techo sobre una ciudad de tejados rojos, con torres de reloj.
// Solo objetos: la luz y el cielo vienen de luz.js.
import * as THREE from 'three';
import { azar, mate, pieza, brillo, pajaros } from '../util.js';
import { materialTextura as tex } from '../texturas.js';

// eventos: { toldos: se abren los toldos, puertas: se cierran las puertas, campana: empieza a sonar,
//           campana2: suena la campana de la otra torre, parar: se detiene la maquinaria, sacos: aparecen los sacos en la puerta del banco } (en segundos)
// interior: true añade el dentro de la torre (escalera de caracol y maquinaria), lejos de la ciudad.
export function crearAzotea({ semilla = 11, reloj = null, reloj2 = null, eventos = {}, interior = false } = {}) {
  const R = azar(semilla);
  const g = new THREE.Group();
  const animar = [];

  // --- la terraza ---
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), tex('baldosas', { rep: [3, 3], relieve: 0.03 }));
  piso.rotation.x = -Math.PI / 2; piso.position.y = 0.002; piso.receiveShadow = true; g.add(piso);
  g.add(pieza(new THREE.BoxGeometry(8, 0.6, 8), mate(0x8a6a4a), 0, -0.3, 0));
  const ladrilloMuro = tex('ladrillo', { rep: [3, 0.5], relieve: 0.05 }), ladrilloLado = tex('ladrillo', { rep: [0.5, 0.5] });
  for (const [x, z, w, d] of [[0, -4.15, 8, 0.3], [-4.15, 0, 0.3, 8], [4.15, 0, 0.3, 8]]) {
    g.add(pieza(new THREE.BoxGeometry(w, 0.55, d), [ladrilloLado, ladrilloLado, mate(0xb99c74), mate(0xb99c74), ladrilloMuro, ladrilloMuro].map((m, i) => (w > d ? m : [ladrilloMuro, ladrilloMuro, m, m, ladrilloLado, ladrilloLado][i])), x, 0.28, z));
    g.add(pieza(new THREE.BoxGeometry(w + 0.12, 0.08, d + 0.12), tex('piedra', { rep: [2, 0.2] }), x, 0.59, z));
  }
  // hiedra sobre el muro del fondo
  for (let i = 0; i < 40; i++) g.add(pieza(new THREE.SphereGeometry(0.09 + R() * 0.07, 6, 5), mate([0x3c8f4e, 0x2f7a40, 0x4fa85a][i % 3]), -3.8 + R() * 2.4, 0.15 + R() * 0.5, -3.98));
  const chimenea = tex('ladrillo', { rep: [1, 2] });
  g.add(pieza(new THREE.BoxGeometry(1, 2.2, 1), chimenea, -3, 1.1, -2.5));
  g.add(pieza(new THREE.BoxGeometry(1.2, 0.2, 1.2), tex('piedra', { rep: [1, 0.3] }), -3, 2.3, -2.5));
  g.add(pieza(new THREE.CylinderGeometry(0.35, 0.28, 0.5, 16), mate(0xc0623a), 1.3, 0.25, -3.5));
  g.add(pieza(new THREE.SphereGeometry(0.4, 16, 12), mate(0x3c8f4e), 1.3, 0.8, -3.5));
  // puerta de la escalera (casita en la esquina)
  const caseta = new THREE.Group();
  caseta.add(pieza(new THREE.BoxGeometry(1.6, 2.4, 1.4), tex('estuco', { color: 0xf0dcb8, rep: [1, 1.5] }), 0, 1.2, 0));
  caseta.add(pieza(new THREE.BoxGeometry(1.8, 0.15, 1.6), tex('tejas', { color: 0xb5543a, rep: [1, 1] }), 0, 2.47, 0));
  caseta.add(pieza(new THREE.BoxGeometry(0.75, 1.6, 0.06), tex('madera', { rep: [1, 1] }), 0.1, 0.8, 0.72));
  caseta.add(pieza(new THREE.SphereGeometry(0.04, 8, 6), mate(0xe8b92f, { metalness: 0.6, roughness: 0.3 }), 0.38, 0.8, 0.77));
  const farolPared = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd27a })); farolPared.position.set(-0.55, 1.9, 0.78); caseta.add(farolPared);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), brillo(0xffb15c, 0.3)); halo.position.copy(farolPared.position); caseta.add(halo);
  caseta.position.set(2.9, 0, -3.1); g.add(caseta);
  // mesita de historiadora: libros, farol y un mapa
  const mesa = new THREE.Group(), madera = tex('madera', { rep: [1, 1] });
  mesa.add(pieza(new THREE.BoxGeometry(1.2, 0.08, 0.7), madera, 0, 0.75, 0));
  for (const [dx, dz] of [[-0.52, -0.28], [0.52, -0.28], [-0.52, 0.28], [0.52, 0.28]]) mesa.add(pieza(new THREE.BoxGeometry(0.06, 0.75, 0.06), madera, dx, 0.37, dz));
  for (let i = 0; i < 4; i++) { const l = pieza(new THREE.BoxGeometry(0.38, 0.08, 0.27), mate([0xc0392b, 0x2c4a8a, 0xe8b92f, 0x2f8f6b][i]), -0.32, 0.83 + i * 0.08, 0); l.rotation.y = (R() - 0.5) * 0.4; mesa.add(l); }
  const mapa = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38), new THREE.MeshStandardMaterial({ color: 0xefe0b0, roughness: 1 })); mapa.rotation.x = -Math.PI / 2; mapa.rotation.z = 0.2; mapa.position.set(0.2, 0.795, 0); mesa.add(mapa);
  mesa.add(pieza(new THREE.CylinderGeometry(0.07, 0.09, 0.08, 10), mate(0x2a2a2a), 0.4, 0.83, -0.18));
  const llama = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd27a })); llama.position.set(0.4, 0.95, -0.18); mesa.add(llama);
  const halo2 = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), brillo(0xffb15c, 0.3)); halo2.position.copy(llama.position); mesa.add(halo2);
  mesa.position.set(-2.4, 0, 1.6); mesa.rotation.y = 0.5; g.add(mesa);
  animar.push((t) => { const f = 1 + Math.sin(t * 11) * 0.08 + Math.sin(t * 17) * 0.05; llama.scale.setScalar(f); halo2.scale.setScalar(f); });

  // --- luces de feria ---
  const colores = [0xffd27a, 0xff8fa3, 0x9be7ff, 0xfff1b0];
  for (const [x, z] of [[-3.9, -3.9], [3.9, -3.9], [-3.9, 3.9], [3.9, 3.9]]) g.add(pieza(new THREE.CylinderGeometry(0.04, 0.05, 2.9, 8), mate(0x5a3a22), x, 1.45, z));
  for (const [a, b] of [[[-3.9, 2.9, -3.9], [3.9, 2.9, -3.9]], [[-3.9, 2.9, -3.9], [-3.9, 2.9, 3.9]], [[3.9, 2.9, -3.9], [3.9, 2.9, 3.9]]]) {
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14, cae = 0.55 * (1 - Math.pow(2 * u - 1, 2));
      const P = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - cae, a[2] + (b[2] - a[2]) * u];
      pts.push(new THREE.Vector3(...P));
      if (i > 0 && i < 14) {
        const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: colores[i % 4] }));
        f.position.set(P[0], P[1] - 0.1, P[2]); g.add(f);
        const h = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), brillo(colores[i % 4], 0.22));
        h.position.copy(f.position); g.add(h);
      }
    }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x222222 })));
  }

  // --- ropa tendida ---
  const ropas = [];
  for (let i = 0; i < 4; i++) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.65), new THREE.MeshStandardMaterial({ color: [0xf3e3c3, 0xc0392b, 0x2c4a8a, 0xe8b92f][i], side: THREE.DoubleSide, roughness: 0.9 }));
    r.position.set(-3.5, 2.05, -2 + i * 1.2); r.rotation.y = Math.PI / 2; r.userData.fase = i; r.castShadow = true; g.add(r); ropas.push(r);
  }
  const cuerda = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 4.6, 6), new THREE.MeshBasicMaterial({ color: 0x333333 }));
  cuerda.rotation.x = Math.PI / 2; cuerda.position.set(-3.5, 2.4, 0.4); g.add(cuerda);
  animar.push((t) => ropas.forEach((r) => { r.rotation.z = Math.sin(t * 1.5 + r.userData.fase) * 0.18; }));

  // --- barriles, cajas, catalejo, macetas ---
  const duela = tex('madera', { rep: [2, 1], color: 0xc89a6a });
  for (const [x, z] of [[3.2, 1.8], [3.75, 1.2]]) {
    g.add(pieza(new THREE.CylinderGeometry(0.34, 0.31, 0.7, 18), duela, x, 0.35, z));
    for (const y of [0.12, 0.35, 0.58]) g.add(pieza(new THREE.CylinderGeometry(0.355, 0.355, 0.05, 18), mate(0x2a2a2a, { metalness: 0.4 }), x, y, z));
  }
  const cajaMat = tex('madera', { rep: [1, 1], color: 0xd8b080 });
  g.add(pieza(new THREE.BoxGeometry(0.7, 0.6, 0.7), cajaMat, 2.5, 0.3, 2.4));
  const caja2 = pieza(new THREE.BoxGeometry(0.5, 0.45, 0.5), cajaMat, 2.45, 0.83, 2.4); caja2.rotation.y = 0.3; g.add(caja2);
  for (let i = 0; i < 3; i++) {
    const p = pieza(new THREE.CylinderGeometry(0.035, 0.045, 1.3, 8), mate(0x5a3a22), -1.2 + Math.cos(i * 2.1) * 0.35, 0.62, -3.3 + Math.sin(i * 2.1) * 0.3);
    p.rotation.x = Math.sin(i * 2.1) * 0.2; p.rotation.z = -Math.cos(i * 2.1) * 0.2; g.add(p);
  }
  const catalejo = new THREE.Group();
  catalejo.add(pieza(new THREE.CylinderGeometry(0.13, 0.11, 0.7, 16), mate(0xc9a14a, { metalness: 0.3, roughness: 0.5 }), 0, 0.2, 0));
  catalejo.add(pieza(new THREE.CylinderGeometry(0.1, 0.09, 0.55, 16), mate(0xb88a3a, { metalness: 0.3, roughness: 0.5 }), 0, -0.4, 0));
  catalejo.add(pieza(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 16), mate(0x2a2a2a), 0, 0.56, 0));
  catalejo.add(pieza(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 12), mate(0x2a2a2a), 0, -0.72, 0));
  catalejo.position.set(-1.2, 1.35, -3.3); catalejo.rotation.x = -(Math.PI / 2 - 0.35); catalejo.rotation.z = 0.3; g.add(catalejo);
  for (let i = 0; i < 6; i++) {
    g.add(pieza(new THREE.BoxGeometry(0.45, 0.22, 0.25), mate(0x6a3a2a), -3.5 + i * 0.5, 0.66, 3.88));
    for (let j = 0; j < 3; j++) g.add(pieza(new THREE.SphereGeometry(0.07, 8, 6), mate([0xff6f91, 0xffd23f, 0xffffff][j]), -3.65 + i * 0.5 + j * 0.14, 0.84, 3.88));
  }

  // --- la ciudad ---
  const techos = [0xb5543a, 0xc0623a, 0x9a3f2e, 0xd07a4a].map((c) => tex('tejas', { color: c, rep: [2, 2], relieve: 0.06 }));
  const muros = [0xf3e3c3, 0xe9d2a8, 0xf7ead0, 0xdfc08c, 0xf0c9b0, 0xd9e2c8].map((c) => tex('estuco', { color: c, rep: [1, 3] }));
  const marcoMat = mate(0xf7f0e0), puertaMat = tex('madera', { rep: [1, 1], color: 0x9a6a40 });
  const postigos = [0x2f6f8f, 0x3c8f4e, 0x8a3d2a, 0x5b3f8c].map((c) => mate(c));
  const luzVentana = new THREE.MeshBasicMaterial({ color: 0xffd27a }), oscuraVentana = new THREE.MeshBasicMaterial({ color: 0x3a2a4a });
  const suelo = pieza(new THREE.PlaneGeometry(220, 220), tex('piedra', { rep: [40, 40], color: 0xb39c82 }), 0, -7, -20); suelo.rotation.x = -Math.PI / 2; g.add(suelo);
  for (let i = 0; i < 200; i++) {
    const z = -60 + R() * 95, x = (R() - 0.5) * 70;
    if (Math.abs(x) < 8 && z > -19 && z < 7) continue; // la calle, el banco y las tiendas
    const delante = z > -6; // casas detrás de la cámara: más bajas para no tapar
    const w = 2 + R() * 2.5, d = 2 + R() * 2.5, arriba = delante ? -3.2 + R() * 1.2 : -1.4 + R() * 2.2, h = 8;
    const lejos = z < -24;
    const casa = pieza(new THREE.BoxGeometry(w, h, d), muros[Math.floor(R() * muros.length)], x, arriba - h / 2, z);
    casa.castShadow = !lejos; g.add(casa);
    const t = pieza(new THREE.ConeGeometry(Math.max(w, d) * 0.78, 1 + R() * 0.9, 4), techos[Math.floor(R() * 4)], x, arriba + 0.6, z);
    t.rotation.y = Math.PI / 4; t.castShadow = !lejos; g.add(t);
    // alero: una franja oscura bajo el techo
    g.add(pieza(new THREE.BoxGeometry(w + 0.1, 0.12, d + 0.1), mate(0x6a4a3a), x, arriba + 0.02, z));
    const frente = z + d / 2 + 0.02, pisos = lejos ? 1 : 2;
    for (let piso = 0; piso < pisos; piso++) {
      const vy = arriba - 0.9 - piso * 1.5;
      for (let k = 0; k < 3; k++) {
        if (R() < 0.2) continue;
        const vx = x - w / 3 + k * w / 3;
        if (!lejos) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.74), marcoMat); m.position.set(vx, vy, frente - 0.005); g.add(m); }
        const v = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.6), R() < 0.45 ? luzVentana : oscuraVentana); v.position.set(vx, vy, frente); g.add(v);
        if (!lejos && R() < 0.5) {
          const pm = postigos[Math.floor(R() * postigos.length)];
          for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.62), pm); p.position.set(vx + s * 0.33, vy, frente + 0.01); g.add(p); }
        }
        if (!lejos && piso === 0 && R() < 0.3) {
          g.add(pieza(new THREE.BoxGeometry(0.5, 0.12, 0.18), mate(0x6a3a2a), vx, vy - 0.38, frente + 0.09));
          for (let f = 0; f < 3; f++) g.add(pieza(new THREE.SphereGeometry(0.06, 6, 5), mate([0xff6f91, 0xffd23f, 0x3c8f4e][f]), vx - 0.15 + f * 0.15, vy - 0.28, frente + 0.12));
        }
      }
      if (!lejos && piso === 1 && R() < 0.25) {
        g.add(pieza(new THREE.BoxGeometry(w * 0.5, 0.08, 0.5), mate(0x8a7a66), x, vy - 0.45, frente + 0.25));
        for (let b = 0; b < 7; b++) g.add(pieza(new THREE.BoxGeometry(0.03, 0.4, 0.03), mate(0x2a2a2a), x - w * 0.23 + b * (w * 0.46 / 6), vy - 0.23, frente + 0.48));
      }
    }
    if (!lejos && R() < 0.4) { const pt = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.2), puertaMat); pt.position.set(x + (R() - 0.5) * w * 0.4, arriba - 4.0, frente); g.add(pt); }
    if (R() < 0.45) g.add(pieza(new THREE.BoxGeometry(0.5, 1.2, 0.5), mate(0x8a3d2a), x + w * 0.22, arriba + 1.1, z));
  }

  // --- torres de reloj ---
  const torre = new THREE.Group();
  torre.add(pieza(new THREE.BoxGeometry(3.2, 23, 3.2), tex('piedra', { rep: [1.5, 8], relieve: 0.06 }), 0, 4.5, 0));
  for (const y of [10.5, 15.5]) torre.add(pieza(new THREE.BoxGeometry(3.5, 0.3, 3.5), tex('piedra', { rep: [1.5, 0.2] }), 0, y, 0));
  for (const y of [4, 7]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.2), new THREE.MeshBasicMaterial({ color: 0x2a1f30 })); v.position.set(0, y, 1.62); torre.add(v); }
  // campanario abierto encima del reloj: 4 pilares, un techo y la campana colgando (se ve desde fuera)
  for (const [px, pz] of [[-1.35, -1.35], [1.35, -1.35], [-1.35, 1.35], [1.35, 1.35]]) torre.add(pieza(new THREE.BoxGeometry(0.5, 2.6, 0.5), tex('piedra', { rep: [0.3, 1] }), px, 17.3, pz));
  torre.add(pieza(new THREE.BoxGeometry(3.5, 0.35, 3.5), tex('piedra', { rep: [1.5, 0.2] }), 0, 18.7, 0));
  const yugo = new THREE.Group(); yugo.position.set(0, 18.3, 0); torre.add(yugo);
  yugo.add(pieza(new THREE.BoxGeometry(2.8, 0.18, 0.18), tex('madera', { rep: [1, 1], color: 0x5a3a20 }), 0, 0.1, 0));
  const perfil = [[0.05, 0], [0.32, -0.05], [0.42, -0.35], [0.5, -0.9], [0.72, -1.25], [0.78, -1.38], [0.7, -1.42]].map(([x, y]) => new THREE.Vector2(x, y));
  const bronce = new THREE.MeshStandardMaterial({ color: 0xc9902f, metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide });
  const campana = new THREE.Mesh(new THREE.LatheGeometry(perfil, 24), bronce); campana.castShadow = true; yugo.add(campana);
  yugo.add(pieza(new THREE.SphereGeometry(0.14, 10, 8), mate(0x4a3a2a), 0, -1.3, 0));
  const punta = pieza(new THREE.ConeGeometry(2.6, 4, 4), tex('tejas', { color: 0x9a3f2e, rep: [3, 3] }), 0, 20.9, 0); punta.rotation.y = Math.PI / 4; torre.add(punta);
  const esfera = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshBasicMaterial({ color: 0xfff4d6 })); esfera.position.set(0, 13, 1.65); torre.add(esfera);
  // agujas con su eje en el centro del reloj (minutero largo, horario corto)
  const aguja = (largo, ancho) => { const eje = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(ancho, largo, 0.05), new THREE.MeshBasicMaterial({ color: 0x222222 })); m.position.y = largo / 2 - 0.08; eje.add(m); eje.position.set(0, 13, 1.7); torre.add(eje); return eje; };
  for (let h = 0; h < 12; h++) { const mk = new THREE.Mesh(new THREE.BoxGeometry(0.05, h % 3 ? 0.12 : 0.22, 0.03), new THREE.MeshBasicMaterial({ color: 0x5a4a3a })); const a = h * Math.PI / 6; mk.position.set(Math.sin(a) * 0.95, 13 + Math.cos(a) * 0.95, 1.68); mk.rotation.z = -a; torre.add(mk); }
  const aguja1 = aguja(0.95, 0.07), aguja2 = aguja(0.6, 0.11);
  const centro = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), new THREE.MeshBasicMaterial({ color: 0x222222 })); centro.position.set(0, 13, 1.72); torre.add(centro);
  const agujasDe = (T) => [T.children[torre.children.indexOf(aguja1)], T.children[torre.children.indexOf(aguja2)]];
  const horaEn = ([a1, a2], h, m) => { a1.rotation.z = -(m / 60) * Math.PI * 2; a2.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2; };
  const ponerHora = (h, m) => horaEn([aguja1, aguja2], h, m);
  torre.position.set(7, 0, -26); g.add(torre);
  const torre2 = torre.clone(); torre2.scale.setScalar(0.7); torre2.position.set(-14, 0, -38); g.add(torre2);
  const agujas2 = agujasDe(torre2);
  const yugo2 = torre2.children[torre.children.indexOf(yugo)];
  // reloj2: la hora de la segunda torre, fija { hora, minuto } o función (t) => [hora, minuto]
  if (reloj2) { if (typeof reloj2 === 'function') animar.push((t) => horaEn(agujas2, ...reloj2(t))); else horaEn(agujas2, reloj2.hora, reloj2.minuto); }
  // reloj: fijo a una hora (ej. { hora: 11, minuto: 59 }), función (t) => [hora, minuto], o avanzando desde las 6:40
  // la campana se balancea desde eventos.campana (segundos) y se va calmando
  const balanceo = (t0, t) => { const k = t0 == null ? -1 : t - t0; return k < 0 ? 0 : Math.sin(k * 7) * 0.45 * Math.exp(-k * 0.6); };
  animar.push((t) => { yugo.rotation.z = balanceo(eventos.campana, t); yugo2.rotation.z = balanceo(eventos.campana2, t); });
  if (typeof reloj === 'function') animar.push((t) => ponerHora(...reloj(t)));
  else if (reloj) ponerHora(reloj.hora, reloj.minuto);
  else animar.push((t) => ponerHora(6, 40 + t * 0.5));

  animar.push(pajaros(g, R, { cx: 0, cy: 7, cz: -20, radio: 12, n: 12, color: 0x2a1f36, tam: 1.2 }));

  // --- LA CALLE DE ABAJO (suelo a y = -7) ---
  const SUELO = -7;
  // el edificio de Chispa, debajo de la terraza
  g.add(pieza(new THREE.BoxGeometry(8, 6.4, 8), tex('estuco', { color: 0xf0d8b0, rep: [2, 2] }), 0, SUELO + 3.2, 0));
  for (let piso = 0; piso < 2; piso++) for (let k = 0; k < 4; k++) {
    const v = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1), k % 2 ? new THREE.MeshBasicMaterial({ color: 0xffd27a }) : new THREE.MeshBasicMaterial({ color: 0x3a2a4a }));
    v.position.set(-2.7 + k * 1.8, SUELO + 2 + piso * 2.4, -4.02); v.rotation.y = Math.PI; g.add(v);
  }
  // el banco, al fondo de la calle
  const banco = new THREE.Group(), piedraB = tex('piedra', { rep: [3, 2] });
  banco.add(pieza(new THREE.BoxGeometry(9, 6.5, 2), piedraB, 0, 3.25, 0));
  banco.add(pieza(new THREE.BoxGeometry(9.6, 0.4, 2.4), piedraB, 0, 6.6, 0.1));
  const fronton = pieza(new THREE.CylinderGeometry(0.01, 5.2, 1.6, 3, 1), piedraB, 0, 7.6, 0.4); fronton.rotation.set(Math.PI / 2, 0, 0); fronton.scale.set(1, 0.45, 1); fronton.rotation.z = Math.PI; banco.add(fronton);
  for (const x of [-3.2, -1.6, 1.6, 3.2]) { banco.add(pieza(new THREE.CylinderGeometry(0.3, 0.36, 5.6, 16), mate(0xe9e2d2), x, 3.2, 1.4)); banco.add(pieza(new THREE.BoxGeometry(0.8, 0.25, 0.8), mate(0xe9e2d2), x, 6.1, 1.4)); }
  for (const [w, y, z] of [[7, 0.12, 1.9], [7.6, -0.1, 2.3]]) banco.add(pieza(new THREE.BoxGeometry(w, 0.25, 1), piedraB, 0, y + 0.12, z));
  banco.add(pieza(new THREE.BoxGeometry(1.8, 3, 0.1), tex('madera', { rep: [1, 1], color: 0x8a5a30 }), 0, 1.6, 1.02));
  const cartel = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.fillStyle = '#2a2218'; x.fillRect(0, 0, 512, 96); x.fillStyle = '#e8b92f'; x.font = '900 64px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BANCO', 256, 52); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.68), new THREE.MeshBasicMaterial({ map: cartel })); letrero.position.set(0, 5.3, 1.03); banco.add(letrero);
  for (const x of [-1.4, 1.4]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd27a })); f.position.set(x, 3.4, 1.2); banco.add(f); const h = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), brillo(0xffb15c, 0.25)); h.position.copy(f.position); banco.add(h); }
  banco.position.set(0, SUELO, -16); g.add(banco);
  // tiendas a los lados de la calle: toldos que se abren y puertas que se cierran
  const toldoTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#f3efe6' : '#c0392b'; x.fillRect(i * 16, 0, 16, 64); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const toldoTex2 = toldoTex.clone(); const toldos = [], puertas = [];
  for (const [lado, z, col] of [[-1, -8, 0xf3e3c3], [-1, -11.5, 0xe9d2a8], [1, -8.5, 0xdfc08c], [1, -12, 0xf0c9b0]]) {
    const tienda = new THREE.Group();
    tienda.add(pieza(new THREE.BoxGeometry(3, 4.5, 3), tex('estuco', { color: col, rep: [1, 1.5] }), 0, 2.25, 0));
    const vitrina = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); vitrina.position.set(-0.5, 1.6, 1.51); tienda.add(vitrina);
    const bisagra = new THREE.Group(); bisagra.position.set(0.55, 0, 1.52); tienda.add(bisagra);
    const hoja = pieza(new THREE.BoxGeometry(0.8, 2, 0.06), tex('madera', { rep: [1, 1], color: 0x8a5a30 }), -0.4, 1, 0); bisagra.add(hoja); puertas.push(bisagra);
    const eje = new THREE.Group(); eje.position.set(0, 2.9, 1.5); tienda.add(eje);
    const lona = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.2), new THREE.MeshStandardMaterial({ map: R() < 0.5 ? toldoTex : toldoTex2, side: THREE.DoubleSide, roughness: 0.9 }));
    lona.position.y = -0.6; lona.castShadow = true; eje.add(lona); toldos.push(eje);
    tienda.position.set(lado * 5.4, SUELO, z); tienda.rotation.y = -lado * Math.PI / 2; g.add(tienda);
  }
  const abrir = (t, t0) => (t0 == null ? 1 : Math.min(1, Math.max(0, (t - t0) / 0.6)));
  animar.push((t) => {
    const a = abrir(t, eventos.toldos), e = a * a * (3 - 2 * a);
    toldos.forEach((x) => { x.rotation.x = -(1 - e) * 0.05 - e * 1.15; });       // de colgando a abierto
    const c = eventos.puertas == null ? 0 : Math.min(1, Math.max(0, (t - eventos.puertas) / 0.5));
    puertas.forEach((x) => { x.rotation.y = (1 - c) * 1.4; });                   // de abiertas a cerradas
  });
  // faroles de la calle
  for (const [x, z] of [[-3.6, -6], [3.6, -6], [-3.6, -13], [3.6, -13]]) {
    g.add(pieza(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 8), mate(0x222222), x, SUELO + 1.6, z));
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd27a })); f.position.set(x, SUELO + 3.3, z); g.add(f);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), brillo(0xffb15c, 0.22)); h.position.copy(f.position); g.add(h);
  }

  // sacos de los ladrones en la puerta del banco (aparecen con eventos.sacos)
  const sacos = new THREE.Group();
  const lonaSaco = mate(0xb08a5a);
  for (const [x, z, r] of [[-1.4, -13.9, 0.2], [0, -13.6, -0.3], [1.3, -13.9, 0.5]]) {
    const s = pieza(new THREE.SphereGeometry(0.45, 14, 10), lonaSaco, x, SUELO + 0.38, z); s.scale.set(1.2, 0.85, 0.9); s.rotation.y = r; sacos.add(s);
    sacos.add(pieza(new THREE.CylinderGeometry(0.1, 0.16, 0.25, 8), lonaSaco, x, SUELO + 0.82, z));
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), mate(0xe8b92f)); m.position.set(x, SUELO + 0.45, z + 0.42); sacos.add(m);
  }
  g.add(sacos); sacos.visible = false;
  animar.push((t) => { sacos.visible = eventos.sacos != null && t >= eventos.sacos; });

  const extra = interior ? crearInterior(g, animar, eventos) : {};

  return {
    nombre: 'La azotea',
    grupo: g,
    // Lugares con nombre: dónde se para el personaje y a qué puede mirar la cámara.
    marcas: {
      pie: new THREE.Vector3(0.4, 0, 0.8),
      torre: new THREE.Vector3(7, 13, -26),
      reloj: new THREE.Vector3(7, 13, -24.3),
      calle: new THREE.Vector3(0, -6, -10),
      banco: new THREE.Vector3(0, -4.5, -14.5),
      tiendas: new THREE.Vector3(-4.2, -5.2, -9.8),
      ladron1: new THREE.Vector3(-1.8, -7, -9.5), ladron2: new THREE.Vector3(-0.6, -7, -10.2), ladron3: new THREE.Vector3(-2.9, -7, -10.6),
      guardia1: new THREE.Vector3(1.0, -7, -13.2), guardia2: new THREE.Vector3(2.2, -7, -12.9),
      ciudad: new THREE.Vector3(0, 0.5, -22),
      campana: new THREE.Vector3(7, 17.4, -26),
      reloj2: new THREE.Vector3(-14, 9.1, -36.8),
      campana2: new THREE.Vector3(-14, 12.2, -38),
      relojes: new THREE.Vector3(-3.5, 11, -30.5),
      callejon: new THREE.Vector3(-2.4, -7, -12.6),
      esquina: new THREE.Vector3(-2.8, -7, -5.6),
      espia: new THREE.Vector3(-3.3, -7, -9.75),
      sacos: new THREE.Vector3(0, -6.3, -13.8),
      ...extra,
      puerta: new THREE.Vector3(-3.9, -6, -8.15),
      catalejo: new THREE.Vector3(-1.2, 1.35, -3.3),
      luces: new THREE.Vector3(0, 2.4, -3.9),
    },
    actualizar(t) { animar.forEach((f) => f(t)); },
  };
}

// --- DENTRO DE LA TORRE: escalera de caracol y la maquinaria del reloj (lejos, en x = 60) ---
const DENTRO = new THREE.Vector3(60, 0, 0);
export const ESCALERA = { radio: 2.1, alto: 14, vueltas: 3.2, centro: DENTRO };
export function puntoEscalera(u) { // u = 0 abajo … 1 arriba
  const a = u * ESCALERA.vueltas * Math.PI * 2;
  return new THREE.Vector3(DENTRO.x + Math.cos(a) * ESCALERA.radio, u * ESCALERA.alto, DENTRO.z + Math.sin(a) * ESCALERA.radio);
}
function crearInterior(g, animar, eventos) {
  const T = new THREE.Group(); T.position.copy(DENTRO); g.add(T);
  const piedra = tex('piedra', { rep: [6, 6], relieve: 0.06 });
  const muro = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.6, 24, 32, 1, true), piedra.clone()); muro.material.side = THREE.BackSide; muro.position.y = 9; muro.receiveShadow = true; T.add(muro);
  T.add(pieza(new THREE.CylinderGeometry(0.55, 0.55, 24, 16), piedra, 0, 9, 0));
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), piedra); suelo.rotation.x = -Math.PI / 2; T.add(suelo);
  // 300 escalones no caben: hacemos 64 en caracol (la cámara no los cuenta)
  const madera = tex('madera', { rep: [1, 1], color: 0x8a5a30 });
  const n = 64;
  for (let i = 0; i < n; i++) {
    const u = i / n, a = u * ESCALERA.vueltas * Math.PI * 2;
    const e = pieza(new THREE.BoxGeometry(2.9, 0.16, 0.75), madera, Math.cos(a) * 2.0, u * ESCALERA.alto, Math.sin(a) * 2.0); e.rotation.y = -a; T.add(e);
  }
  // antorchas con resplandor y ventanitas
  for (let k = 0; k < 6; k++) {
    const a = k * 2.1, y = 1.5 + k * 2.4;
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffc060 })); f.position.set(Math.cos(a) * 3.45, y, Math.sin(a) * 3.45); T.add(f);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.7, 10, 8), brillo(0xff9a40, 0.3)); h.position.copy(f.position); T.add(h);
    const l = new THREE.PointLight(0xffa050, 6, 7, 1.6); l.position.copy(f.position).multiplyScalar(0.9); T.add(l);
  }
  // la sala de la maquinaria, arriba (piso a y = 16)
  const piso = new THREE.Mesh(new THREE.CircleGeometry(3.6, 32), madera); piso.rotation.x = -Math.PI / 2; piso.position.y = 16; piso.receiveShadow = true; T.add(piso);
  const laton = new THREE.MeshStandardMaterial({ color: 0xd4a440, metalness: 0.7, roughness: 0.3 });
  const hierro = new THREE.MeshStandardMaterial({ color: 0x4a4640, metalness: 0.6, roughness: 0.5 });
  const rueda = (r, dientes, mat) => {
    const w = new THREE.Group();
    w.add(pieza(new THREE.CylinderGeometry(r, r, 0.18, 32), mat));
    for (let i = 0; i < dientes; i++) { const d = pieza(new THREE.BoxGeometry(0.16, 0.18, 0.22), mat); const a = (i / dientes) * Math.PI * 2; d.position.set(Math.cos(a) * (r + 0.08), 0, Math.sin(a) * (r + 0.08)); d.rotation.y = -a; w.add(d); }
    for (let i = 0; i < 4; i++) { const h = pieza(new THREE.BoxGeometry(r * 1.7, 0.2, 0.12), hierro); h.rotation.y = i * Math.PI / 4; w.add(h); }
    w.rotation.x = Math.PI / 2; const eje = new THREE.Group(); eje.add(w); return eje;
  };
  const ruedas = [];
  for (const [x, y, r, nd, vel, mat] of [[-1.2, 18.2, 1.0, 22, 0.9, laton], [0.65, 18.9, 0.6, 14, -1.5, hierro], [0.2, 17.2, 0.45, 10, 2.0, laton], [1.5, 17.6, 0.75, 16, -1.2, laton], [-0.3, 19.9, 0.5, 12, 1.8, hierro]]) {
    const w = rueda(r, nd, mat); w.position.set(x, y, -2.4); T.add(w); ruedas.push([w, vel]);
  }
  // la esfera del reloj vista desde dentro: un círculo que deja pasar la luz
  const esfera = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshBasicMaterial({ color: 0xd8c8a0, side: THREE.DoubleSide })); esfera.position.set(0, 18.6, -3.4); T.add(esfera);
  const halo = new THREE.Mesh(new THREE.CircleGeometry(2.0, 40), brillo(0xffd890, 0.08)); halo.position.set(0, 18.6, -3.38); T.add(halo);
  // palanca para frenar la maquinaria
  const palanca = new THREE.Group(); palanca.position.set(2.2, 16, -1.2); T.add(palanca);
  palanca.add(pieza(new THREE.BoxGeometry(0.4, 0.5, 0.4), hierro, 0, 0.25, 0));
  const brazo = new THREE.Group(); brazo.position.y = 0.5; palanca.add(brazo);
  brazo.add(pieza(new THREE.CylinderGeometry(0.06, 0.06, 1.4, 8), hierro, 0, 0.7, 0));
  brazo.add(pieza(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshStandardMaterial({ color: 0xb0302a }), 0, 1.4, 0));
  const luzSala = new THREE.PointLight(0xffe0a0, 2.5, 10, 1.4); luzSala.position.set(0, 19, -1); T.add(luzSala);
  animar.push((t) => {
    const parar = eventos.parar ?? Infinity, tt = Math.min(t, parar);
    ruedas.forEach(([w, v]) => { w.rotation.z = tt * v * 0.6; });
    const k = Math.min(1, Math.max(0, (t - (parar - 0.35)) / 0.35));
    brazo.rotation.z = -0.5 + k * 1.1;
  });
  const P = (x, y, z) => new THREE.Vector3(DENTRO.x + x, y, DENTRO.z + z);
  return {
    escalera: P(0, 7, 0), escaleraArriba: P(0, 15, 0), escaleraAbajo: P(0, 1, 0),
    maquina: P(0, 18.3, -2.4), palanca: P(2.2, 17, -1.2), relojeroMaquina: P(1.5, 16, 0.2), esferaDentro: P(0, 18.6, -3.4),
  };
}
