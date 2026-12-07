// Molde de personaje: cabeza blanca redonda, contorno negro, brazos y piernas de palito.
// Cada personaje (chispa.js, etc.) solo dice su ropa, sus accesorios y su rasgo único.
import * as THREE from 'three';

const K = 'stroke="#111" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
export const CARAS = ['normal', 'sorpresa', 'presumida', 'susto', 'dormido'];

// POSES de brazos: para cada brazo (i = izquierdo, d = derecho) el codo y la mano.
// Lo que lleva en la mano (enLaMano) se mueve con la mano derecha.
const HOMBRO = { i: [82, 118], d: [138, 118] };
export const POSES = {
  normal: { i: [[70, 141], [58, 166]], d: [[155, 132], [172, 148]] },
  arriba: { i: [[58, 104], [50, 72]], d: [[162, 104], [170, 72]] },      // sorpresa / susto: manos arriba
  senala: { i: [[60, 106], [34, 90]], d: [[155, 132], [172, 148]] },     // señala hacia un lado
  jarras: { i: [[56, 142], [80, 168]], d: [[162, 120], [172, 98]] },     // mano en la cintura, pergamino en alto
  explica: { i: [[70, 141], [58, 166]], d: [[164, 126], [190, 112]] },   // abre la mano al contar algo
};

const OJOS = {
  normal: '<circle cx="-10" cy="-2" r="3.2" fill="#111"/><circle cx="10" cy="-2" r="3.2" fill="#111"/>',
  sorpresa: '<circle cx="-10" cy="-1" r="6" fill="#fff" stroke="#111" stroke-width="2.5"/><circle cx="10" cy="-1" r="6" fill="#fff" stroke="#111" stroke-width="2.5"/><circle cx="-10" cy="-1" r="2" fill="#111"/><circle cx="10" cy="-1" r="2" fill="#111"/>',
  presumida: '<circle cx="-10" cy="-1" r="3.2" fill="#111"/><circle cx="10" cy="-1" r="3.2" fill="#111"/><path d="M-17 -5 L-4 -5 M4 -5 L17 -5" stroke="#111" stroke-width="4.5" stroke-linecap="round"/>',
  susto: '<circle cx="-10" cy="-2" r="5.5" fill="#fff" stroke="#111" stroke-width="2.5"/><circle cx="10" cy="-2" r="5.5" fill="#fff" stroke="#111" stroke-width="2.5"/><circle cx="-10" cy="-2" r="1.5" fill="#111"/><circle cx="10" cy="-2" r="1.5" fill="#111"/>',
  dormido: '<path d="M-16 -1 Q-10 4 -4 -1 M4 -1 Q10 4 16 -1" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
};
const CEJAS = {
  normal: ['-15 -11', '-6 -12', '6 -12', '15 -11'], sorpresa: ['-15 -21', '-6 -23', '6 -23', '15 -21'],
  presumida: ['-16 -14', '-6 -18', '6 -11', '15 -11'], susto: ['-16 -13', '-6 -19', '6 -19', '16 -13'],
  dormido: ['-15 -9', '-6 -9', '6 -9', '15 -9'],
};
const BOCA = {
  normal: '<path d="M-7 12 Q0 15 7 12" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
  sorpresa: '<ellipse cx="0" cy="13" rx="5" ry="7" fill="#111"/>',
  presumida: '<path d="M-8 11 Q4 17 12 8" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>',
  dormido: '<ellipse cx="2" cy="13" rx="3.5" ry="4" fill="#111"/><g font-family="Arial Black, sans-serif" font-weight="900" fill="#fff" stroke="#111" stroke-width="1.5"><text x="30" y="-28" font-size="16">Z</text><text x="44" y="-44" font-size="12">z</text></g>',
  susto: '<path d="M-11 14 l4 -4 l4 4 l4 -4 l4 4 l4 -4" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 -10 q-5 8 0 10 q5 -2 0 -10z" fill="#5ec8ff" stroke="#111" stroke-width="2"/>',
};
const ANTEOJOS = '<circle cx="-10" cy="-2" r="10.5" fill="#bfe6ff" fill-opacity=".12" stroke="#111" stroke-width="2.6"/><circle cx="10" cy="-2" r="10.5" fill="#bfe6ff" fill-opacity=".12" stroke="#111" stroke-width="2.6"/><path d="M-0.5 -3 L0.5 -3" stroke="#111" stroke-width="2.6"/>'
  + '<path d="M-16 -7 Q-14 -10 -10 -10.5 M4 -7 Q6 -10 10 -10.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/>'
  + '<path d="M-20.5 -2 L-30 -6 M20.5 -2 L30 -6" stroke="#111" stroke-width="2"/>';

// Detalles comunes a todos los personajes: grano de papel, sombra suave de la cabeza.
// Un personaje puede usar filter="url(#grano)" para darle textura de tela o papel a lo que quiera.
const DEFS = `<filter id="grano" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="4" result="r"/><feColorMatrix in="r" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1.3 -0.45" result="n"/><feComposite in="n" in2="SourceGraphic" operator="in"/></filter>
<clipPath id="cabezaClip"><circle r="30"/></clipPath>`;
// La cabeza: base gris clarito + círculo blanco corrido hacia arriba-izquierda = sombra en media luna abajo a la derecha.
const CABEZA = `<circle r="30" fill="#dfe2ea"/><g clip-path="url(#cabezaClip)"><circle cx="-5" cy="-6" r="31" fill="#fff"/><circle r="30" fill="#000" opacity=".06" filter="url(#grano)"/></g>
<ellipse cx="-17" cy="10" rx="5.5" ry="3.2" fill="#ff8fa3" opacity=".45"/><ellipse cx="17" cy="10" rx="5.5" ry="3.2" fill="#ff8fa3" opacity=".45"/>`;

// Proporciones del dibujo (en unidades del SVG): ancho 210, alto 290, centro de la cabeza a 82 desde arriba.
const ANCHO = 210, ALTO = 290, CABEZA_Y = 82;

function brazos(cfg, pose) {
  const P = POSES[pose] || POSES.normal;
  let lineas = '', mangas = '';
  for (const lado of ['i', 'd']) {
    const [hx, hy] = HOMBRO[lado], [[ex, ey], [mx, my]] = P[lado];
    lineas += `M${hx} ${hy} Q${ex} ${ey} ${mx} ${my} `;
    if (cfg.manga) { const dx = ex - hx, dy = ey - hy, L = Math.hypot(dx, dy) || 1; mangas += cfg.manga(`M${hx + 2} ${hy - 1} L${(hx + dx * 22 / L).toFixed(1)} ${(hy + dy * 22 / L).toFixed(1)}`); }
  }
  return { lineas, mangas, i: P.i[1], d: P.d[1] };
}

export function svgPersonaje(cfg, cara = 'normal', res = 840, pose = 'normal') {
  const c = CEJAS[cara], B = brazos(cfg, pose);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="10 -10 ${ANCHO} ${ALTO}" width="${res}" height="${Math.round(res * ALTO / ANCHO)}"><defs>${DEFS}${cfg.defs || ''}</defs><g stroke-linecap="round">
<path d="M95 200 L90 258 M125 200 L130 258" fill="none" stroke="#111" stroke-width="4.5"/>
<ellipse cx="86" cy="264" rx="12" ry="6" fill="#2a2420" ${K}/><ellipse cx="134" cy="264" rx="12" ry="6" fill="#2a2420" ${K}/>
<path d="M78 261 q5 -3 11 -2 M126 261 q5 -3 11 -2" fill="none" stroke="#fff" stroke-width="1.6" opacity=".55"/>
<path d="${B.lineas}" fill="none" stroke="#111" stroke-width="4.5"/>${B.mangas}
${pose === 'jarras' ? '' : `<circle cx="${B.i[0]}" cy="${B.i[1]}" r="6" fill="#fff" ${K}/>`}
${cfg.cuerpo || ''}${pose === 'jarras' ? `<circle cx="${B.i[0]}" cy="${B.i[1]}" r="6" fill="#fff" ${K}/>` : ''}<g transform="translate(${B.d[0] - 172} ${B.d[1] - 148})">${cfg.enLaMano || ''}</g>
<circle cx="${B.d[0]}" cy="${B.d[1]}" r="6" fill="#fff" ${K}/>
<g transform="translate(110 72)">${CABEZA}${cfg.bajoOjos || ''}<circle r="30" fill="none" ${K}/>${OJOS[cara]}${cfg.anteojos ? ANTEOJOS : ''}
<path d="M${c[0]} L${c[1]} M${c[2]} L${c[3]}" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>
${BOCA[cara]}${cfg.cabeza || ''}</g></g></svg>`;
}

function cargarTextura(svg) {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; ok(t); };
    img.onerror = mal;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

// Crea el personaje dentro del mundo 3D: una hoja plana que siempre mira a la cámara.
// combos: otras parejas [cara, pose] que la escena va a usar (se cargan antes de grabar).
export async function crearPersonaje(cfg, { altura = 2.4, combos = [] } = {}) {
  const texturas = {};
  const todas = new Set([...CARAS.map((c) => `${c}|normal`), ...combos.map(([c, p]) => `${c}|${p || 'normal'}`)]);
  await Promise.all([...todas].map(async (k) => { const [c, p] = k.split('|'); texturas[k] = await cargarTextura(svgPersonaje(cfg, c, 840, p)); }));

  const grupo = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ map: texturas['normal|normal'], transparent: true, alphaTest: 0.05, side: THREE.DoubleSide });
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(altura * ANCHO / ALTO, altura), mat);
  hoja.position.y = altura / 2; grupo.add(hoja);
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.02; sombra.scale.set(1, 0.55, 1); grupo.add(sombra);

  let caraActual = 'normal', poseActual = 'normal';
  return {
    grupo,
    ponerCara(c, pose = 'normal') {
      const k = `${c}|${pose}`;
      if ((c !== caraActual || pose !== poseActual) && texturas[k]) { mat.map = texturas[k]; mat.needsUpdate = true; caraActual = c; poseActual = pose; }
    },
    get cara() { return caraActual; },
    get pose() { return poseActual; },
    // tumbarse de lado (ang en radianes, ej. 1.3 = dormido en el suelo)
    inclinar(ang) { hoja.rotation.z = ang; hoja.userData.ang = ang; },
    // Puntos a los que la cámara puede mirar.
    puntos() {
      const p = grupo.position;
      return {
        personaje: new THREE.Vector3(p.x, p.y + altura * 0.5, p.z),
        cara: new THREE.Vector3(p.x, p.y + altura * (1 - CABEZA_Y / ALTO), p.z),
      };
    },
    // tCambio: segundo en que cambió la cara o la pose → un saltito rápido para que se note (estilo dibujo animado).
    actualizar(t, camara, tCambio = -1) {
      const dx = camara.position.x - grupo.position.x, dz = camara.position.z - grupo.position.z;
      hoja.rotation.y = Math.atan2(dx, dz);
      const k = t - tCambio, salto = tCambio > 0 && k >= 0 && k < 0.22 ? Math.sin(Math.PI * k / 0.22) : 0;
      const respira = 1 + Math.sin(t * 2.2) * 0.012 + salto * 0.05;
      const ang = hoja.userData.ang || 0, dormido = ang ? 1 + Math.sin(t * 1.4) * 0.03 : 1;
      hoja.scale.y = respira * dormido; hoja.scale.x = 1 - salto * 0.03;
      hoja.position.y = (altura / 2) * respira * (ang ? Math.max(0.55, Math.cos(ang)) : 1);
    },
  };
}
