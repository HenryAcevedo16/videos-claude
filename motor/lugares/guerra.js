// LA GUERRA · una playa de batalla del Pacífico, lejos de la selva (en x = -300).
// Barcos de guerra en el mar que disparan, aviones de combate, explosiones en la arena, sacos y alambre de púas.
// Solo objetos: la luz y el cielo vienen de luz.js.
//
// eventos (segundos, opcionales):
//   fuego: [[desde, hasta], …]  tramos con explosiones, disparos y aviones; fuera de ellos todo está quieto
//   paz: segundo                 aparece una bandera blanca clavada en la arena y el humo se aclara
//
// marcas: guerra (centro de la playa), g_barcos, g_barco1, g_sacos, g_cielo, g_avion (se mueve), g_bandera, g_explosion
import * as THREE from 'three';
import { azar, mate, pieza, brillo } from '../util.js';

const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const textura = (c, rep) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};

export function crearGuerra({ origen = new THREE.Vector3(-300, 0, 0), eventos = {} } = {}) {
  const g = new THREE.Group(); g.position.copy(origen);
  const R = azar(31), animar = [];
  const tramos = eventos.fuego || [], paz = eventos.paz ?? 1e9;
  const enFuego = (t) => tramos.some(([a, b]) => t >= a && t < b);
  const V = (x, y, z) => new THREE.Vector3(origen.x + x, origen.y + y, origen.z + z);

  // ---- arena con huellas y cráteres ----
  const arena = textura(lienzo(512, 512, (x, w, h) => {
    x.fillStyle = '#c9a66b'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${90 + R() * 60},${70 + R() * 40},${40 + R() * 30},${0.08 + R() * 0.1})`; x.fillRect(R() * w, R() * h, 2 + R() * 4, 2 + R() * 3); }
  }), [8, 8]);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(160, 90), new THREE.MeshStandardMaterial({ map: arena, roughness: 1 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(0, 0, -35); suelo.receiveShadow = true; g.add(suelo);
  // el mar (sur, z > 10) con olas que se mueven
  const agua = new THREE.MeshStandardMaterial({ color: 0x2f6f86, roughness: 0.35, metalness: 0.1 });
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(190, 300, 40, 30), agua);
  mar.rotation.x = -Math.PI / 2; mar.position.set(0, -0.25, 160); g.add(mar);
  const base = mar.geometry.attributes.position.array.slice();
  animar.push((t) => {
    const a = mar.geometry.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) a[i + 2] = base[i + 2] + Math.sin(base[i] * 0.08 + t * 1.2) * 0.25 + Math.cos(base[i + 1] * 0.1 + t) * 0.2;
    mar.geometry.attributes.position.needsUpdate = true;
  });
  // espuma en la orilla
  const espuma = new THREE.Mesh(new THREE.PlaneGeometry(160, 1.2), new THREE.MeshBasicMaterial({ color: 0xf4f1e6, transparent: true, opacity: 0.7 }));
  espuma.rotation.x = -Math.PI / 2; espuma.position.set(0, 0.02, 10.2); g.add(espuma);
  animar.push((t) => { espuma.position.z = 10.2 + Math.sin(t * 0.9) * 0.5; });

  // cráteres oscuros
  const crater = new THREE.MeshBasicMaterial({ color: 0x3b2c1e, transparent: true, opacity: 0.75, depthWrite: false });
  for (let i = 0; i < 14; i++) {
    const c = new THREE.Mesh(new THREE.CircleGeometry(0.8 + R() * 1.6, 18), crater);
    c.rotation.x = -Math.PI / 2; c.position.set(-20 + R() * 40, 0.015, -14 + R() * 22); g.add(c);
  }
  // colinas de selva quemada al fondo (norte)
  for (let i = 0; i < 9; i++) {
    const h = 6 + R() * 8;
    const c = pieza(new THREE.SphereGeometry(12 + R() * 8, 16, 10), mate(new THREE.Color().setHSL(0.27, 0.35, 0.2 + R() * 0.08)), -60 + i * 15, -h * 0.6, -45 - R() * 15);
    c.scale.y = 0.7; g.add(c);
  }
  // palmeras rotas
  const troncoM = mate(0x5a4030);
  for (let i = 0; i < 7; i++) {
    const h = 1.5 + R() * 3, tr = pieza(new THREE.CylinderGeometry(0.16, 0.22, h, 7), troncoM, -18 + R() * 36, h / 2, -10 - R() * 10);
    tr.rotation.z = (R() - 0.5) * 0.5; g.add(tr);
  }

  // ---- sacos de arena y alambre de púas (trinchera) ----
  const saco = mate(0x9a8458, { roughness: 1 });
  for (let fila = 0; fila < 3; fila++) for (let i = 0; i < 14; i++) {
    const s = pieza(new THREE.SphereGeometry(0.42, 10, 6), saco, -4.2 + i * 0.62 + (fila % 2) * 0.31, 0.22 + fila * 0.34, -2.2);
    s.scale.set(1, 0.5, 0.62); g.add(s);
  }
  const fierro = mate(0x3a3530, { metalness: 0.4 });
  for (let i = 0; i < 9; i++) {
    const x = -12 + i * 3;
    const p1 = pieza(new THREE.CylinderGeometry(0.05, 0.05, 1.3, 5), fierro, x, 0.65, 4); p1.rotation.z = 0.5; g.add(p1);
    const p2 = p1.clone(); p2.rotation.z = -0.5; g.add(p2);
    if (i < 8) for (const y of [0.45, 0.85]) {
      const w = pieza(new THREE.CylinderGeometry(0.015, 0.015, 3, 4), fierro, x + 1.5, y, 4); w.rotation.z = Math.PI / 2; g.add(w);
    }
  }

  // ---- barcos de guerra en el mar ----
  const gris = mate(0x6c737b, { roughness: 0.6, metalness: 0.2 }), oscuro = mate(0x434a52);
  const fogonazos = [];
  const barco = (x, z, esc, giro) => {
    const b = new THREE.Group();
    b.add(pieza(new THREE.BoxGeometry(14, 1.6, 2.6), gris, 0, 0.6, 0));
    const proa = pieza(new THREE.ConeGeometry(1.3, 3.5, 4), gris, 8.6, 0.6, 0); proa.rotation.z = -Math.PI / 2; proa.rotation.x = Math.PI / 4; proa.scale.set(1, 1, 0.75); b.add(proa);
    b.add(pieza(new THREE.BoxGeometry(4, 2.2, 1.8), gris, -0.5, 2.4, 0));
    b.add(pieza(new THREE.BoxGeometry(1.6, 2.2, 1.2), oscuro, -0.2, 4.4, 0));
    b.add(pieza(new THREE.CylinderGeometry(0.35, 0.45, 2.6, 8), oscuro, -3.2, 3.2, 0));
    b.add(pieza(new THREE.CylinderGeometry(0.06, 0.06, 4, 4), oscuro, 0.2, 6.5, 0));
    for (const tx of [4.5, -5.5]) {
      b.add(pieza(new THREE.CylinderGeometry(0.75, 0.85, 0.7, 10), gris, tx, 1.75, 0));
      const cañon = pieza(new THREE.CylinderGeometry(0.1, 0.12, 3, 6), oscuro, tx + Math.sign(tx) * 1.6, 1.9, 0);
      cañon.rotation.z = Math.PI / 2 - 0.15 * Math.sign(tx); b.add(cañon);
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), brillo(0xffc35a, 0.9)); f.position.set(tx + Math.sign(tx) * 3.3, 2.1, 0); b.add(f);
      fogonazos.push({ m: f, fase: R() * 10 });
    }
    b.position.set(x, -0.2, z); b.scale.setScalar(esc); b.rotation.y = giro; g.add(b); return b;
  };
  const barcos = [barco(-16, 48, 1.3, 0.25), barco(14, 62, 1.6, -0.15), barco(38, 80, 1.8, 0.1), barco(-42, 74, 1.5, 0.3)];
  animar.push((t) => {
    barcos.forEach((b, i) => { b.rotation.z = Math.sin(t * 0.7 + i) * 0.02; b.position.y = -0.2 + Math.sin(t * 0.9 + i * 2) * 0.12; });
    const f = enFuego(t);
    for (const k of fogonazos) {
      const u = ((t + k.fase) % 2.3) / 2.3;
      k.m.visible = f && u < 0.09; k.m.scale.setScalar(0.6 + u * 12);
    }
  });

  // ---- aviones de combate (círculo rojo en las alas) ----
  const circulo = new THREE.MeshBasicMaterial({ map: textura(lienzo(64, 64, (x) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#c8202c'; x.beginPath(); x.arc(32, 32, 26, 0, 6.3); x.fill(); })) });
  const verde = mate(0x4f6b3a, { roughness: 0.6 });
  const avion = () => {
    const a = new THREE.Group();
    const cuerpo = pieza(new THREE.CylinderGeometry(0.32, 0.18, 4.2, 10), verde, 0, 0, 0); cuerpo.rotation.z = Math.PI / 2; a.add(cuerpo);
    a.add(pieza(new THREE.BoxGeometry(1.3, 0.1, 6.4), verde, 0.3, -0.1, 0));
    a.add(pieza(new THREE.BoxGeometry(0.7, 0.08, 2), verde, -1.9, 0.05, 0));
    a.add(pieza(new THREE.BoxGeometry(0.6, 0.8, 0.08), verde, -1.9, 0.4, 0));
    const cabina = pieza(new THREE.SphereGeometry(0.34, 10, 8), mate(0x9fc7d8, { metalness: 0.4, roughness: 0.2 }), 0.4, 0.28, 0); cabina.scale.set(1.6, 0.8, 0.8); a.add(cabina);
    for (const z of [-2.2, 2.2]) { const c = new THREE.Mesh(new THREE.CircleGeometry(0.42, 16), circulo); c.rotation.x = -Math.PI / 2; c.position.set(0.3, -0.04, z); a.add(c); }
    const helice = pieza(new THREE.BoxGeometry(0.05, 1.6, 0.14), oscuro, 2.15, 0, 0); a.add(helice);
    a.userData.helice = helice; a.scale.setScalar(0.9); g.add(a); return a;
  };
  const aviones = [0, 1, 2].map(() => avion());
  const marcaAvion = V(0, 12, 10);
  animar.push((t) => {
    aviones.forEach((a, i) => {
      // cada avión pasa en picada sobre la playa cada 5 s, de izquierda a derecha, desfasados
      const u = ((t * 0.2 + i * 0.33) % 1);
      a.visible = enFuego(t) || enFuego(t - 1);
      const x = -60 + u * 120, y = 14 - Math.sin(u * Math.PI) * 6 + i * 1.5, z = 6 + i * 6;
      a.position.set(x, y, z); a.rotation.set(0.15 * Math.sin(t * 2 + i), 0, -Math.cos(u * Math.PI) * 0.3);
      a.userData.helice.rotation.x = t * 50;
      if (i === 0) marcaAvion.set(origen.x + x, origen.y + y, origen.z + z);
    });
  });

  // ---- explosiones en la arena y en el agua ----
  const fuegoM = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false });
  const humoM = new THREE.MeshStandardMaterial({ color: 0x3a3634, transparent: true, roughness: 1, depthWrite: false });
  const sitios = [[-6, -6], [5, -9], [-12, -3], [9, 1], [0, -14], [-3, 16], [12, 22], [-15, 12], [3, 6], [-8, 28], [6, 34], [-2, -10]];
  const explosiones = sitios.map(([x, z], i) => {
    const e = new THREE.Group(); e.position.set(x, 0, z);
    const bola = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), fuegoM(0xff7a1a)), nucleo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 1), fuegoM(0xffe27a));
    const humo = []; for (let k = 0; k < 5; k++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), humoM.clone()); h.userData.d = [(R() - 0.5) * 1.6, R() * 0.8, (R() - 0.5) * 1.6]; humo.push(h); e.add(h); }
    const tierra = []; for (let k = 0; k < 8; k++) { const p = pieza(new THREE.BoxGeometry(0.2, 0.2, 0.2), mate(z > 10 ? 0xdff2f7 : 0x6b5236), 0, 0, 0); p.userData.v = [(R() - 0.5) * 6, 5 + R() * 5, (R() - 0.5) * 6]; tierra.push(p); e.add(p); }
    const luz = new THREE.PointLight(0xff8a30, 0, 18, 1.6);
    e.add(bola, nucleo, luz); g.add(e);
    return { e, bola, nucleo, humo, tierra, luz, per: 1.6 + R() * 0.8, fase: i * 0.29 + R() * 0.4 };
  });
  animar.push((t) => {
    const f = enFuego(t);
    for (const x of explosiones) {
      const u = ((t + x.fase) % x.per), on = f && u < 1.4;
      x.e.visible = on; if (!on) continue;
      const k = u / 1.4, b = Math.min(1, u / 0.18);
      x.bola.scale.setScalar(0.4 + b * 2.4); x.bola.position.y = 1 + b * 1.2; x.bola.material.opacity = Math.max(0, 1 - k * 1.6);
      x.nucleo.scale.setScalar(0.3 + b * 1.6); x.nucleo.position.y = x.bola.position.y; x.nucleo.material.opacity = Math.max(0, 1 - k * 2.5);
      x.luz.intensity = Math.max(0, 1 - k * 3) * 60; x.luz.position.y = 2;
      x.humo.forEach((h) => { const [dx, dy, dz] = h.userData.d; h.position.set(dx * (1 + k), 1.5 + dy + k * 3, dz * (1 + k)); h.scale.setScalar(0.6 + k * 1.8); h.material.opacity = Math.min(0.85, k * 2) * (1 - k * 0.6); });
      x.tierra.forEach((p) => { const [vx, vy, vz] = p.userData.v, s = u * 0.9; p.position.set(vx * s, Math.max(0, vy * s - 4.9 * s * s), vz * s); p.rotation.set(s * 8, s * 5, 0); });
    }
  });

  // ---- columnas de humo negro que suben (siempre, se aclaran con la paz) ----
  const columnas = [];
  for (let c = 0; c < 4; c++) {
    const cx = -25 + c * 16 + R() * 6, cz = -20 - R() * 15, bolas = [];
    for (let k = 0; k < 10; k++) { const h = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 1), humoM.clone()); h.material.opacity = 0.7; g.add(h); bolas.push(h); }
    columnas.push({ cx, cz, bolas, fase: R() * 5 });
  }
  animar.push((t) => {
    const k = t > paz ? Math.max(0, 1 - (t - paz) / 1.2) : 1;
    for (const c of columnas) c.bolas.forEach((h, i) => {
      const u = ((t * 0.12 + i / 10 + c.fase) % 1);
      h.position.set(c.cx + Math.sin(u * 4 + i) * 1.2 + u * 6, 1 + u * 22, c.cz); h.scale.setScalar(1 + u * 3);
      h.material.opacity = 0.75 * (1 - u) * k; h.visible = k > 0.01;
    });
  });

  // ---- bandera blanca (la paz) ----
  const asta = pieza(new THREE.CylinderGeometry(0.05, 0.05, 3, 6), mate(0x6b4a2e), -1.5, 1.5, 0.5);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.85, 8, 2), new THREE.MeshStandardMaterial({ color: 0xf6f4ee, side: THREE.DoubleSide, roughness: 1 }));
  tela.position.set(-0.85, 2.55, 0.5); g.add(asta, tela);
  const baseTela = tela.geometry.attributes.position.array.slice();
  animar.push((t) => {
    asta.visible = tela.visible = t >= paz;
    const a = tela.geometry.attributes.position.array;
    for (let i = 0; i < a.length; i += 3) a[i + 2] = Math.sin(baseTela[i] * 4 + t * 5) * 0.12 * (baseTela[i] + 0.65);
    tela.geometry.attributes.position.needsUpdate = true;
  });

  const marcas = {
    guerra: V(0, 1.2, -2), g_barcos: V(0, 3, 62), g_barco1: V(-16, 2.5, 48), g_sacos: V(0, 0.8, -2.2),
    g_cielo: V(0, 12, 12), g_avion: marcaAvion, g_bandera: V(-1.5, 2.2, 0.5), g_explosion: V(-6, 2, -6),
  };
  return { grupo: g, marcas, actualizar(t) { animar.forEach((f) => f(t)); } };
}
