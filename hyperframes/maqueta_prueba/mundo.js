// Prueba "maqueta": ciudad vista desde arriba con franja nítida. Todo sale de pintar(t): sin relojes ni azar sin semilla.
const W = 1080, H = 1920, DURA = 8;
let semilla = 7;
const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + azar() * (b - a);
const uno = (l) => l[Math.floor(azar() * l.length)];

const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#lienzo'), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const escena = new THREE.Scene();
escena.background = new THREE.Color('#bfe0ff');
escena.fog = new THREE.Fog('#cfe4fb', 190, 420);
const camara = new THREE.PerspectiveCamera(36, W / H, 1, 900);

escena.add(new THREE.HemisphereLight('#a9ccff', '#8a7358', 1.25));
const sol = new THREE.DirectionalLight('#fff0d0', 3.1);
sol.position.set(-70, 110, 55); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
Object.assign(sol.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 10, far: 360 });
sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.12; escena.add(sol);

const MAT = new Map();
const mat = (c) => { if (!MAT.has(c)) MAT.set(c, new THREE.MeshStandardMaterial({ color: c, roughness: .82 })); return MAT.get(c); };
const CUBO = new THREE.BoxGeometry(1, 1, 1);
function caja(sx, sy, sz, c, x, y, z, padre = escena) {
  const o = new THREE.Mesh(CUBO, typeof c === 'string' ? mat(c) : c);
  o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o;
}
function cil(r1, r2, h, c, x, y, z, lados = 10, padre = escena) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, lados), mat(c));
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; padre.add(o); return o;
}

// ───── fachadas pintadas: una celda = una ventana de un piso ─────
const PARED = ['#f2dcc0', '#e8845c', '#c4573f', '#9fd9c0', '#f7e08a', '#9cc8ec', '#f3f0e8', '#e9a7ac', '#d9b98e'];
function fachada(color, ancha) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.fillStyle = color; x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, 118, 128, 10);
  const w = ancha ? 88 : 54, i = (128 - w) / 2;
  x.fillStyle = '#fbf7ef'; x.fillRect(i - 6, 24, w + 12, 80);
  const g = x.createLinearGradient(0, 30, 0, 98); g.addColorStop(0, '#16304f'); g.addColorStop(1, '#6fa8d8');
  x.fillStyle = g; x.fillRect(i, 30, w, 68);
  x.fillStyle = '#fbf7ef'; x.fillRect(62, 30, 4, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map: t, roughness: .8 });
}
const FACH = PARED.flatMap((c) => [[c, fachada(c, false)], [c, fachada(c, true)]]);

function edificio(cx, cz, an, fo, pisos) {
  const [color, m] = uno(FACH), alto = pisos * 3.1;
  const g = new THREE.BoxGeometry(an, alto, fo), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const cara = Math.floor(i / 4), largo = cara < 2 ? fo : an;
    uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(largo / 2.4)), uv.getY(i) * pisos);
  }
  const techo = mat(uno(['#b9b2a8', '#8d8f94', '#a86f52', '#cfc9bd']));
  const o = new THREE.Mesh(g, [m, m, techo, techo, m, m]);
  o.position.set(cx, alto / 2 + .3, cz); o.castShadow = o.receiveShadow = true; escena.add(o);
  const y = alto + .3;
  // borde del techo
  for (const s of [-1, 1]) { caja(an + .3, .7, .35, color, cx, y + .3, cz + s * fo / 2); caja(.35, .7, fo + .3, color, cx + s * an / 2, y + .3, cz); }
  // cosas en el techo
  for (let i = 0, n = 1 + Math.floor(azar() * 3); i < n; i++) caja(entre(.9, 2), entre(.6, 1.3), entre(.9, 2), '#e4e2dc', cx + entre(-.3, .3) * an, y + .5, cz + entre(-.3, .3) * fo);
  if (pisos > 3 && azar() < .35) {
    const tx = cx + an * .18, tz = cz - fo * .18;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caja(.2, 1.8, .2, '#5b4636', tx + a * .8, y + .9, tz + b * .8);
    cil(1.25, 1.25, 2, '#a9744a', tx, y + 2.8, tz); cil(0, 1.45, .9, '#6d4a33', tx, y + 4.25, tz);
  }
  if (azar() < .35) cil(.07, .07, 4, '#555a60', cx - an * .25, y + 2, cz + fo * .2, 6);
  // toldos y letrero en la planta baja
  if (azar() < .75) {
    const c = uno(['#e8352e', '#1f8fe0', '#21a35a', '#ffb321', '#8e3fc4']);
    for (const s of [-1, 1]) {
      caja(an * .8, .25, 1.3, c, cx, 2.9, cz + s * (fo / 2 + .55)).rotation.x = s * .25;
      caja(an * .45, .8, .15, '#fff8e8', cx, 3.8, cz + s * (fo / 2 + .08));
    }
  }
}

function arbol(x, z, s = 1) {
  cil(.2 * s, .3 * s, 1.6 * s, '#7a5236', x, .3 + .8 * s, z, 7);
  const c = uno(['#2f8f2f', '#4bab33', '#6fc22f', '#2b7a3c']);
  for (const [dx, dy, dz, r] of [[0, 2.3, 0, 1.35], [.6, 1.9, .4, .9], [-.5, 2, -.4, .8]]) {
    const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 1), mat(c));
    o.position.set(x + dx * s, .3 + dy * s, z + dz * s); o.castShadow = o.receiveShadow = true; escena.add(o);
  }
}
// muñeco de cabeza blanca
const CABEZA = new THREE.SphereGeometry(.55, 14, 10), CUERPO = new THREE.CapsuleGeometry(.34, .5, 4, 10);
function persona(c = uno(['#e8352e', '#1f8fe0', '#ffb321', '#8e3fc4', '#222a3a', '#ff6fa5'])) {
  const g = new THREE.Group();
  const b = new THREE.Mesh(CUERPO, mat(c)); b.position.y = .6; const h = new THREE.Mesh(CABEZA, mat('#ffffff')); h.position.y = 1.55;
  b.castShadow = h.castShadow = true; g.add(b, h); escena.add(g); return g;
}
function carro(c) {
  const g = new THREE.Group();
  caja(4.2, .9, 2, c, 0, .85, 0, g); caja(2.2, .8, 1.85, '#1d2b40', -.2, 1.65, 0, g); caja(2, .12, 1.9, c, -.2, 2.1, 0, g);
  for (const a of [-1.35, 1.35]) for (const b of [-1, 1]) cil(.45, .45, .35, '#15161a', a, .45, b * .95, 10, g).rotation.x = Math.PI / 2;
  escena.add(g); return g;
}

// ───── suelo, calles y manzanas ─────
caja(900, 1, 900, '#4c515a', 0, -.5, 0);
const PX = 40, PZ = 34, ANCHO = 30, FONDO = 24; // paso de manzana y tamaño de la acera
for (let i = -5; i <= 5; i++) for (let j = -6; j <= 4; j++) {
  const cx = i * PX, cz = j * PZ;
  caja(ANCHO, .3, FONDO, '#d6d0c4', cx, .15, cz);
  if (i === 0 && j === 0) { // plaza central
    caja(ANCHO - 4, .1, FONDO - 4, '#63b83a', cx, .32, cz);
    caja(ANCHO - 4, .06, 3, '#e8d7ae', cx, .39, cz); caja(3, .06, FONDO - 4, '#e8d7ae', cx, .4, cz);
    cil(4.2, 4.4, .8, '#e9e4d8', cx, .7, cz, 24); cil(3.7, 3.7, .2, '#35b9e6', cx, 1.12, cz, 24); cil(.5, .7, 2.4, '#e9e4d8', cx, 2, cz);
    for (let k = 0; k < 26; k++) { const x = entre(-12, 12), z = entre(-9, 9); if (Math.hypot(x, z) > 7 && Math.abs(x) > 2.5 && Math.abs(z) > 2.5) arbol(cx + x, cz + z, entre(.8, 1.25)); }
    for (const [x, z, c] of [[-9, -6.5, '#e8352e'], [9, -6.5, '#1f8fe0'], [-9, 6.5, '#ffb321'], [9, 6.5, '#8e3fc4']]) { // puestos con toldo
      for (const a of [-1.4, 1.4]) for (const b of [-1, 1]) caja(.15, 2.4, .15, '#6b4a33', x + a, 1.5, z + b);
      caja(2.8, 1, 1.6, '#c99a63', x, .85, z);
      for (let k = 0; k < 6; k++) caja(.55, .18, 2.5, k % 2 ? '#fff8e8' : c, x - 1.38 + k * .55, 2.8, z);
      for (let k = 0; k < 7; k++) caja(.3, .3, .3, uno(['#e8352e', '#ffb321', '#6fc22f']), x + entre(-1.1, 1.1), 1.5, z + entre(-.5, .5));
    }
    for (const s of [-1, 1]) for (const t of [-1, 1]) {
      caja(2.4, .25, .8, '#a9744a', s * 5.5, .85, t * 10); caja(2.4, .7, .15, '#a9744a', s * 5.5, 1.3, t * 10.35);
      cil(.12, .16, 4, '#2c3038', s * 2.2, 2.3, t * 8.4, 8); cil(.45, .3, .5, '#ffe7a0', s * 2.2, 4.5, t * 8.4, 8);
    }
    continue;
  }
  const altoMax = j < -1 ? 7 : j > 0 ? 3 : 5; // delante de la cámara bajito, para no tapar la calle
  for (const fila of [-1, 1]) {
    let x = -ANCHO / 2 + 2;
    while (x < ANCHO / 2 - 8) {
      const an = Math.min(entre(7, 11), ANCHO / 2 - 2 - x);
      edificio(cx + x + an / 2, cz + fila * 5, an - .5, 8.4, 2 + Math.floor(azar() * (altoMax - 1)));
      x += an;
    }
  }
  for (let x = -12; x <= 12; x += 6) for (const s of [-1, 1]) if (azar() < .75) arbol(cx + x, cz + s * 10.8, .75);
}
// pintura de las calles
for (let j = -6; j <= 4; j++) for (let x = -200; x < 200; x += 5) caja(2.4, .04, .22, '#f4f1e6', x, .02, j * PZ + PZ / 2);
for (let i = -5; i <= 5; i++) for (let z = -220; z < 160; z += 5) caja(.22, .04, 2.4, '#ffd23f', i * PX + PX / 2, .03, z);
for (let i = -3; i <= 2; i++) for (let j = -3; j <= 2; j++) {
  const x = i * PX + PX / 2, z = j * PZ + PZ / 2;
  for (let k = -4; k <= 4; k += 1.6) { caja(.8, .05, 2.6, '#ffffff', x + k, .04, z + 7); caja(.8, .05, 2.6, '#ffffff', x + k, .04, z - 7); }
}

// ───── lo que se mueve ─────
// carros: solo entra el que no se toca con ninguno durante toda la toma
const carros = [];
const vuelta = (v, m) => ((v + m) % (2 * m) + 2 * m) % (2 * m) - m;
const donde = (c, t) => { const p = vuelta(c.ini + c.v * t, 175); return c.eje === 'x' ? [p, c.fijo, 2.6, 1.3] : [c.fijo, p, 1.3, 2.6]; };
function choca(a, b) {
  for (let t = 0; t <= DURA; t += .1) { const [ax, az, aw, ah] = donde(a, t), [bx, bz, bw, bh] = donde(b, t); if (Math.abs(ax - bx) < aw + bw && Math.abs(az - bz) < ah + bh) return true; }
  return false;
}
function mete(eje, fijo, v, n, colores) {
  let puestos = 0;
  for (let k = 0; k < 300 && puestos < n; k++) {
    const c = { eje, fijo, v, ini: entre(-170, 170) };
    if (carros.some((o) => choca(c, o))) continue;
    c.o = carro(uno(colores)); carros.push(c); puestos++;
  }
}
for (let j = -4; j <= 3; j++) for (const s of [-1, 1]) mete('x', j * PZ + PZ / 2 + s * 2.4, s * 11, 5, ['#e8352e', '#ffc71f', '#1f8fe0', '#f4f4f0', '#22252d', '#27b36a']);
for (let i = -3; i <= 2; i++) for (const s of [-1, 1]) mete('z', i * PX + PX / 2 + s * 2.4, -s * 10, 3, ['#e8352e', '#ffc71f', '#1f8fe0', '#f4f4f0']);
console.log('carros', carros.length);
const gente = [];
for (let i = -2; i <= 2; i++) for (let j = -3; j <= 2; j++) for (let k = 0; k < 8; k++) {
  const s = k % 2 ? 1 : -1;
  gente.push({ o: persona(), x: i * PX + entre(-13, 13), z: j * PZ + s * entre(11.2, 11.9), v: entre(1.4, 2.8) * (azar() < .5 ? -1 : 1), fase: azar() * 6 });
}
for (let k = 0; k < 26; k++) gente.push({ o: persona(), r: entre(5.2, 8.6), a: azar() * 6.28, v: entre(.12, .3) * (azar() < .5 ? -1 : 1), fase: azar() * 6 });

// ───── desenfoque de maqueta + color ─────
const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const post = new THREE.ShaderMaterial({
  uniforms: { img: { value: rt.texture }, centro: { value: .5 } },
  vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D img; uniform float centro; varying vec2 v;
  vec3 aSRGB(vec3 c){ return mix(c*12.92, 1.055*pow(c,vec3(1./2.4))-.055, step(.0031308,c)); }
  void main(){
    float r = 34.*pow(clamp((abs(v.y-centro)-.14)/.34,0.,1.),1.2);
    float giro = fract(sin(dot(v,vec2(12.9898,78.233)))*43758.5453)*6.2831;
    vec3 s=vec3(0.); const int N=96;
    for(int i=0;i<N;i++){ float a=float(i)*2.39996+giro, d=sqrt((float(i)+.5)/float(N))*r;
      s+=texture2D(img, v+vec2(cos(a),sin(a))*d/vec2(${W}.,${H}.)).rgb; }
    vec3 c=aSRGB(clamp(s/float(N),0.,1.));
    float l=dot(c,vec3(.2126,.7152,.0722));
    c=mix(vec3(l),c,1.38);
    c=(c-.5)*1.1+.5;
    c*=vec3(1.04,1.0,.95);
    vec2 q=(v-.5)*vec2(1.25,1.);
    c*=1.-.32*smoothstep(.25,.75,length(q));
    gl_FragColor=vec4(c,1.);
  }`,
});
const pantalla = new THREE.Scene(); pantalla.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
const fija = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

function pintar(t) {
  const ts = Math.floor(t * 10) / 10; // el mundo a saltitos (10 por segundo); la cámara suave
  for (const c of carros) {
    const p = vuelta(c.ini + c.v * ts, 175);
    if (c.eje === 'x') { c.o.position.set(p, 0, c.fijo); c.o.rotation.y = c.v > 0 ? 0 : Math.PI; }
    else { c.o.position.set(c.fijo, 0, p); c.o.rotation.y = c.v > 0 ? -Math.PI / 2 : Math.PI / 2; }
  }
  for (const g of gente) {
    const y = .3 + Math.abs(Math.sin(ts * 9 + g.fase)) * .3;
    if (g.r) g.o.position.set(Math.cos(g.a + g.v * ts) * g.r, y, Math.sin(g.a + g.v * ts) * g.r * .9);
    else g.o.position.set(g.x + g.v * ts, y, g.z);
  }
  const u = t / DURA, e = u * u * (3 - 2 * u);
  const giro = -.65 + .45 * e, dist = 160 - 35 * e, alto = .86;
  camara.position.set(Math.sin(giro) * Math.cos(alto) * dist, Math.sin(alto) * dist, Math.cos(giro) * Math.cos(alto) * dist);
  camara.lookAt(0, 2, 0);
  renderer.setRenderTarget(rt); renderer.render(escena, camara);
  renderer.setRenderTarget(null); renderer.render(pantalla, fija);
}
pintar(0);
const reloj = { t: 0 };
const tl = gsap.timeline({ paused: true });
tl.to(reloj, { t: DURA, duration: DURA, ease: 'none', onUpdate: () => pintar(reloj.t) });
window.__timelines = window.__timelines || {}; window.__timelines.main = tl;
window.pintar = pintar;
