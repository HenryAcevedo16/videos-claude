// Gancho (0–6.7 s) del short de Mokap. Todo lo mueve la línea de tiempo de GSAP: nada de relojes ni azar.
const DURA = 6.7;
const $ = (s) => document.querySelector(s);
let semilla = 7;
const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const NS = 'http://www.w3.org/2000/svg';
const capa = (id, svg) => { $('#' + id).innerHTML = `<svg xmlns="${NS}" width="1080" height="1920" viewBox="0 0 1080 1920">${svg}</svg>`; };
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

// ───────── Fondo: pared del fondo, neones y techo ─────────
capa('fondo', `
  <defs>
    <linearGradient id="pared" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#05040a"/><stop offset=".55" stop-color="#180a1c"/><stop offset="1" stop-color="#070409"/>
    </linearGradient>
    <radialGradient id="luzR"><stop offset="0" stop-color="#ff1f3d" stop-opacity=".75"/><stop offset="1" stop-color="#ff1f3d" stop-opacity="0"/></radialGradient>
    <radialGradient id="luzC"><stop offset="0" stop-color="#19e6ff" stop-opacity=".7"/><stop offset="1" stop-color="#19e6ff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect x="-700" y="-500" width="2480" height="2900" fill="url(#pared)"/>
  ${rep(150, () => `<ellipse cx="${-500 + azar() * 2100}" cy="${azar() * 1500}" rx="${20 + azar() * 90}" ry="${6 + azar() * 24}" fill="${azar() > .5 ? '#3a1130' : '#0b2330'}" opacity="${.08 + azar() * .14}"/>`)}
  ${rep(12, (i) => `<rect x="${-600 + i * 200}" y="180" width="6" height="1240" fill="#000" opacity=".45"/>`)}
  <ellipse cx="540" cy="860" rx="700" ry="760" fill="url(#luzR)" opacity=".55"/>
  <ellipse cx="-60" cy="520" rx="480" ry="520" fill="url(#luzC)" opacity=".45"/>
  <ellipse cx="1140" cy="620" rx="480" ry="520" fill="url(#luzC)" opacity=".45"/>
  <!-- tubos de neón en perspectiva -->
  <g class="neon" fill="none" stroke-linecap="round">
    <path d="M-420 -60 L300 560 L780 560 L1500 -60" stroke="#ff2344" stroke-width="34" opacity=".25"/>
    <path d="M-420 -60 L300 560 L780 560 L1500 -60" stroke="#ff6d80" stroke-width="9"/>
    <path d="M-420 180 L300 660 M1500 180 L780 660" stroke="#19e6ff" stroke-width="28" opacity=".22"/>
    <path d="M-420 180 L300 660 M1500 180 L780 660" stroke="#9ff4ff" stroke-width="7"/>
  </g>
`);

// ───────── Medio: suelo, máquinas a los lados y la máquina grande ─────────
const maquina = (x, y, e, lado, color) => `
  <g transform="translate(${x} ${y}) scale(${e * lado} ${e})">
    <path d="M0 0 L170 40 L170 150 L132 190 L132 400 L210 470 L210 520 L150 540 L150 860 L0 900 Z" fill="#0d0912" stroke="#000" stroke-width="8"/>
    <path d="M14 20 L152 52 L152 130 L14 112 Z" fill="${color}" opacity=".85"/>
    <path class="parpadea" d="M16 190 L118 206 L118 388 L16 400 Z" fill="${color}" opacity=".55"/>
    <path d="M24 214 L108 226 M24 262 L90 270 M24 330 L104 332" stroke="#fff" stroke-width="7" opacity=".45"/>
    <path d="M18 440 L196 478 L196 508 L18 482 Z" fill="#231a30"/>
    <circle cx="56" cy="462" r="11" fill="#ff2344"/><circle cx="96" cy="472" r="11" fill="#19e6ff"/><circle cx="136" cy="482" r="11" fill="#ffd23f"/>
    <path d="M170 40 L170 150 L132 190 L132 400 L210 470 L210 520" fill="none" stroke="${color}" stroke-width="7" opacity=".9"/>
    <rect x="30" y="600" width="80" height="120" rx="8" fill="#05030a" stroke="#2a2038" stroke-width="5"/>
  </g>`;

capa('medio', `
  <defs>
    <linearGradient id="suelo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b0c1f"/><stop offset="1" stop-color="#040306"/></linearGradient>
    <linearGradient id="mueble" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#220b16"/><stop offset=".5" stop-color="#3b1020"/><stop offset="1" stop-color="#17070f"/></linearGradient>
    <clipPath id="vidrio"><rect x="270" y="600" width="540" height="620" rx="26"/></clipPath>
    <radialGradient id="crt" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#14506a"/><stop offset="1" stop-color="#050c18"/></radialGradient>
  </defs>
  <path d="M-900 2500 L240 1400 L840 1400 L1980 2500 Z" fill="url(#suelo)"/>
  <rect x="-700" y="1400" width="2480" height="1100" fill="url(#suelo)" opacity=".55"/>
  <g stroke="#19e6ff" stroke-width="4" opacity=".22">
    ${rep(15, (i) => `<line x1="${330 + i * 30}" y1="1400" x2="${-900 + i * 206}" y2="2500"/>`)}
    ${rep(8, (i) => `<line x1="-700" y1="${1400 + i * i * 20 + i * 14}" x2="1780" y2="${1400 + i * i * 20 + i * 14}"/>`)}
  </g>
  ${maquina(250, 700, .72, -1, '#19e6ff')}${maquina(830, 700, .72, 1, '#ff2344')}
  ${maquina(90, 650, .95, -1, '#ff2344')}${maquina(990, 650, .95, 1, '#19e6ff')}
  ${maquina(-130, 580, 1.28, -1, '#a24bff')}${maquina(1210, 580, 1.28, 1, '#a24bff')}

  <!-- máquina grande del fondo -->
  <ellipse cx="540" cy="1520" rx="420" ry="70" fill="#000" opacity=".6"/>
  <path d="M230 420 L850 420 L880 560 L870 1240 L930 1330 L900 1510 L180 1510 L150 1330 L210 1240 L200 560 Z" fill="url(#mueble)" stroke="#000" stroke-width="12"/>
  <path d="M230 420 L850 420 L880 560 L870 1240 L930 1330 L900 1510 L180 1510 L150 1330 L210 1240 L200 560 Z" fill="none" stroke="#ff2344" stroke-width="5" opacity=".8"/>
  <rect x="240" y="450" width="600" height="104" rx="14" fill="#ff2344"/>
  <rect x="256" y="464" width="568" height="76" rx="8" fill="#19040a"/>
  <text x="540" y="520" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="50" letter-spacing="14" fill="#ff6d80">ARCADE</text>
  <rect x="250" y="580" width="580" height="660" rx="34" fill="#030208" stroke="#4a2234" stroke-width="10"/>
  <g clip-path="url(#vidrio)">
    <rect x="270" y="600" width="540" height="620" fill="url(#crt)"/>
    <g stroke="#19e6ff" stroke-width="3" opacity=".4">
      ${rep(9, (i) => `<line x1="${270 + i * 68}" y1="1080" x2="${-220 + i * 190}" y2="1230"/>`)}
      <line x1="270" y1="1080" x2="810" y2="1080"/><line x1="270" y1="1130" x2="810" y2="1130"/><line x1="270" y1="1195" x2="810" y2="1195"/>
    </g>

    <!-- espera: signo de pregunta -->
    <g id="duda"><text x="540" y="1010" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="420" fill="#ff2344" stroke="#ffd7dd" stroke-width="7">?</text></g>

    <!-- silueta genérica de un dios: aureola, túnica y vara -->
    <g id="dios">
      <circle cx="540" cy="742" r="104" fill="none" stroke="#ffd23f" stroke-width="12"/>
      ${rep(12, (i) => `<line x1="540" y1="612" x2="540" y2="634" stroke="#ffd23f" stroke-width="9" transform="rotate(${i * 30} 540 742)"/>`)}
      <g fill="#05030a" stroke="#19e6ff" stroke-width="6" stroke-linejoin="round">
        <rect x="716" y="670" width="20" height="520" rx="9"/><path d="M726 610 L766 664 L726 700 L686 664 Z"/>
        <path d="M468 830 Q540 786 612 830 L700 900 L728 868 L750 912 L694 976 L632 934 L668 1190 L412 1190 L448 934 L380 1030 L336 998 L402 884 Z"/>
        <circle cx="540" cy="752" r="62"/>
      </g>
      <circle cx="518" cy="750" r="8" fill="#fff"/><circle cx="562" cy="750" r="8" fill="#fff"/>
    </g>

    <!-- silueta genérica de un monstruo de cuatro brazos -->
    <g id="monstruo">
      <g fill="none" stroke="#19e6ff" stroke-width="66" stroke-linecap="round" stroke-linejoin="round">
        <path class="brazoA" d="M470 880 L368 806 L330 700"/><path class="brazoB" d="M610 880 L712 806 L750 700"/>
        <path class="brazoC" d="M470 960 L360 990 L312 1094"/><path class="brazoD" d="M610 960 L720 990 L768 1094"/>
      </g>
      <g fill="none" stroke="#05030a" stroke-width="52" stroke-linecap="round" stroke-linejoin="round">
        <path class="brazoA" d="M470 880 L368 806 L330 700"/><path class="brazoB" d="M610 880 L712 806 L750 700"/>
        <path class="brazoC" d="M470 960 L360 990 L312 1094"/><path class="brazoD" d="M610 960 L720 990 L768 1094"/>
      </g>
      <g fill="#05030a" stroke="#19e6ff" stroke-width="7" stroke-linejoin="round">
        <path d="M446 850 Q540 800 634 850 L622 1050 L664 1200 L584 1200 L540 1096 L496 1200 L416 1200 L458 1050 Z"/>
        <path d="M478 800 L458 668 L508 728 Q540 716 572 728 L622 668 L602 800 Q586 846 540 846 Q494 846 478 800 Z"/>
      </g>
      <path d="M500 772 L530 784 M580 772 L550 784" stroke="#ff2344" stroke-width="11" stroke-linecap="round"/>
    </g>

    <g id="equisDios" fill="none" stroke="#ff2344" stroke-width="52" stroke-linecap="round"><path class="x1" pathLength="1" d="M340 690 L740 1130"/><path class="x2" pathLength="1" d="M740 690 L340 1130"/></g>
    <g id="equisMons" fill="none" stroke="#ff2344" stroke-width="52" stroke-linecap="round"><path class="x1" pathLength="1" d="M340 690 L740 1130"/><path class="x2" pathLength="1" d="M740 690 L340 1130"/></g>

    ${rep(78, (i) => `<rect x="270" y="${600 + i * 8}" width="540" height="3" fill="#000" opacity=".28"/>`)}
    <rect id="barrido" x="270" y="600" width="540" height="70" fill="#9ff4ff" opacity=".09"/>
    <path d="M290 620 L520 620 L320 920 L290 920 Z" fill="#fff" opacity=".06"/>
  </g>
  <path d="M210 1240 L870 1240 L930 1330 L150 1330 Z" fill="#2c0d1a" stroke="#000" stroke-width="8"/>
  <circle cx="350" cy="1286" r="26" fill="#ff2344" stroke="#000" stroke-width="7"/><rect x="342" y="1236" width="16" height="48" fill="#aaa"/><circle cx="350" cy="1230" r="25" fill="#ff2344" stroke="#000" stroke-width="7"/>
  ${rep(4, (i) => `<ellipse cx="${590 + i * 66}" cy="${1286 + (i % 2) * 8}" rx="27" ry="19" fill="${['#19e6ff', '#ffd23f', '#a24bff', '#ff2344'][i]}" stroke="#000" stroke-width="7"/>`)}
  <rect x="420" y="1380" width="240" height="90" rx="12" fill="#12060d" stroke="#5a2438" stroke-width="6"/>
  <rect x="500" y="1404" width="16" height="42" rx="5" fill="#ffd23f"/><rect x="564" y="1404" width="16" height="42" rx="5" fill="#ffd23f"/>
`);

// ───────── Personaje (ver actor.js) ─────────
capa('personaje', actorSVG(''));

// ───────── Primer plano: siluetas oscuras que enmarcan ─────────
capa('frente', `
  <path d="M-420 560 L-10 700 L-10 960 L70 1060 L70 1130 L10 1160 L40 2300 L-420 2300 Z" fill="#040208"/>
  <path d="M-10 700 L-10 960 L70 1060 L70 1130" fill="none" stroke="#19e6ff" stroke-width="9" opacity=".8"/>
  <path d="M1500 600 L1095 720 L1095 990 L1010 1090 L1010 1160 L1070 1190 L1040 2300 L1500 2300 Z" fill="#040208"/>
  <path d="M1095 720 L1095 990 L1010 1090 L1010 1160" fill="none" stroke="#ff2344" stroke-width="9" opacity=".8"/>
  <g id="motas" fill="#ffd9e0">${rep(38, () => `<circle cx="${azar() * 1080}" cy="${200 + azar() * 1500}" r="${1.5 + azar() * 3.5}" opacity="${.15 + azar() * .4}"/>`)}</g>
`);

// líneas de velocidad (solo en los golpes)
capa('lineas', rep(64, (i) => {
  const a = (i / 64) * Math.PI * 2 + azar() * .06, r0 = 420 + azar() * 260, r1 = 1500, w = .006 + azar() * .012;
  const p = (r, an) => `${540 + Math.cos(an) * r},${900 + Math.sin(an) * r}`;
  return `<polygon points="${p(r0, a)} ${p(r1, a - w)} ${p(r1, a + w)}" fill="#fff" opacity="${.35 + azar() * .6}"/>`;
}));

// grano: una sola textura que salta de sitio
{
  const c = document.createElement('canvas'); c.width = c.height = 300;
  const g = c.getContext('2d'), d = g.createImageData(300, 300);
  for (let i = 0; i < d.data.length; i += 4) { const v = azar() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); $('#grano').style.backgroundImage = `url(${c.toDataURL()})`;
}

// ───────── Subtítulos palabra por palabra (tiempos reales de la voz) ─────────
const GRUPOS = [
  [['¿CUÁL', 0], ['ES EL', .24]], [['PERSONAJE', .48]], [['MÁS', .9], ['RARO', 1.18, 1]], [['DE', 1.48], ['MORTAL', 1.64], ['KOMBAT?', 1.88]],
  [['NO ES', 2.52], ['UN', 2.76], ['DIOS', 2.88, 1]], [['NI UN', 3.06], ['MONSTRUO', 3.34, 1]], [['DE', 3.74], ['4', 3.84, 1], ['BRAZOS.', 4.04]],
  [['ES UN', 4.64], ['TIPO', 4.92]], [['CON UN', 5.1], ['TRAJE', 5.44]], [['LLENO DE', 5.7], ['BOLITAS.', 6.14, 1]],
];
$('#subs').innerHTML = GRUPOS.map((g, i) => `<div class="grupo" id="g${i}">${g.map(([w, , k], j) => `<span class="${k ? 'clave' : ''}" id="g${i}w${j}">${w}</span>`).join(' ')}</div>`).join('');

// ───────── Línea de tiempo ─────────
const tl = gsap.timeline({ paused: true });
document.querySelectorAll('[data-eje]').forEach((el) => gsap.set(el, { svgOrigin: el.dataset.eje }));
document.querySelectorAll('.bola').forEach((el) => gsap.set(el, { svgOrigin: `${el.dataset.x} ${el.dataset.y}` }));

// cámara: punto que mira (fx, fy), zoom (s) y giro (r). Cada capa se mueve según su profundidad (p).
const CAPAS = [['#fondo', .55], ['#medio', 1], ['#personaje', 1], ['#frente', 1.5]];
const pos = (p, { fx, fy, s }) => {
  const e = 1 + (s - 1) * p;
  return { x: 540 - (540 + (fx - 540) * p) * e, y: 960 - (960 + (fy - 960) * p) * e, scale: e };
};
const cam = (t, dura, c, ease = 'power2.inOut') => {
  CAPAS.forEach(([id, p]) => dura ? tl.to(id, { ...pos(p, c), duration: dura, ease }, t) : tl.set(id, pos(p, c), t));
  dura ? tl.to('#mundo', { rotation: c.r ?? 0, duration: dura, ease }, t) : tl.set('#mundo', { rotation: c.r ?? 0 }, t);
};
cam(0, 0, { fx: 540, fy: 820, s: 1.0, r: 0 });
cam(0, 1.1, { fx: 540, fy: 805, s: 1.16 }, 'sine.inOut');                // pasillo, empuje
cam(1.1, .55, { fx: 540, fy: 790, s: 1.36, r: -1.2 }, 'power3.inOut');   // «raro»: a la pantalla
cam(1.65, .75, { fx: 540, fy: 800, s: 1.43, r: -.4 }, 'sine.inOut');
cam(2.4, .4, { fx: 520, fy: 935, s: 1.6, r: 2 }, 'power3.out');          // el dios
cam(2.8, .5, { fx: 535, fy: 930, s: 1.68, r: 1.2 }, 'sine.inOut');
cam(3.3, .35, { fx: 560, fy: 930, s: 1.58, r: -2.2 }, 'power3.inOut');   // el monstruo
cam(3.65, .9, { fx: 545, fy: 925, s: 1.7, r: -1 }, 'sine.inOut');
cam(4.55, .5, { fx: 540, fy: 1050, s: 1.3, r: 0 }, 'expo.out');         // el tipo, cuerpo entero
cam(5.05, .4, { fx: 540, fy: 1040, s: 1.4, r: .6 }, 'sine.inOut');
cam(5.45, .55, { fx: 540, fy: 900, s: 2.15, r: -1.5 }, 'power3.inOut'); // el traje
cam(6.14, .12, { fx: 540, fy: 890, s: 2.55, r: 2.2 }, 'power4.out');    // «bolitas»
cam(6.26, .44, { fx: 540, fy: 930, s: 2.4, r: 1 }, 'sine.out');

// pantalla de la máquina
gsap.set(['#dios', '#monstruo'], { autoAlpha: 0 });
gsap.set('.x1, .x2', { strokeDasharray: 1, strokeDashoffset: 1, autoAlpha: 0 });
gsap.set('#duda', { svgOrigin: '540 870' });
tl.fromTo('#duda', { scale: .85, rotation: -5 }, { scale: 1.08, rotation: 5, duration: .62, ease: 'sine.inOut', repeat: 3, yoyo: true, immediateRender: true }, 0);
tl.set('#duda', { autoAlpha: 0 }, 2.42);
tl.fromTo('#dios', { autoAlpha: 0, x: -520 }, { autoAlpha: 1, x: 0, duration: .34, ease: 'back.out(1.2)', immediateRender: false }, 2.42);
tl.to('#dios', { y: -18, duration: .32, ease: 'sine.inOut', repeat: 1, yoyo: true }, 2.76);
const tachar = (id, t) => {
  tl.set(`${id} .x1`, { autoAlpha: 1 }, t).to(`${id} .x1`, { strokeDashoffset: 0, duration: .1, ease: 'power3.in' }, t);
  tl.set(`${id} .x2`, { autoAlpha: 1 }, t + .09).to(`${id} .x2`, { strokeDashoffset: 0, duration: .1, ease: 'power3.in' }, t + .09);
};
tachar('#equisDios', 2.9);
tl.to('#dios, #equisDios', { x: 560, duration: .22, ease: 'power2.in' }, 3.14);
tl.set('#dios, #equisDios', { autoAlpha: 0 }, 3.36);
tl.fromTo('#monstruo', { autoAlpha: 0, x: -560 }, { autoAlpha: 1, x: 0, duration: .32, ease: 'back.out(1.2)', immediateRender: false }, 3.3);
[['.brazoA', '470 880', -13], ['.brazoB', '610 880', 13], ['.brazoC', '470 960', 11], ['.brazoD', '610 960', -11]].forEach(([c, o, a], i) => {
  gsap.set(c, { svgOrigin: o });
  tl.to(c, { rotation: a, duration: .2, ease: 'sine.inOut', repeat: 5, yoyo: true }, 3.36 + i * .04);
});
tachar('#equisMons', 4.14);
tl.to('#monstruo, #equisMons', { scale: .82, autoAlpha: 0, svgOrigin: '540 900', duration: .2, ease: 'back.in(2)' }, 4.45);
tl.fromTo('#barrido', { y: 0 }, { y: 560, duration: 1.3, ease: 'sine.inOut', repeat: 5, immediateRender: true }, 0);
tl.to('.parpadea', { opacity: .85, duration: .43, ease: 'sine.inOut', repeat: 15, yoyo: true, stagger: { each: .09, from: 'random' } }, 0);
tl.to('.neon', { opacity: .62, duration: .09, ease: 'sine.in', repeat: 1, yoyo: true }, 1.9);
tl.to('.neon', { opacity: .55, duration: .07, ease: 'sine.in', repeat: 3, yoyo: true }, 4.5);

// entra el actor
gsap.set('#actor', { autoAlpha: 0, svgOrigin: '540 1500' });
tl.set('#actor', { autoAlpha: 1 }, 4.52);
tl.fromTo('#actor', { y: -170, scaleX: .86, scaleY: 1.14 }, { y: 0, scaleX: 1, scaleY: 1, duration: .3, ease: 'power3.in', immediateRender: false }, 4.52);
tl.to('#actor', { scaleX: 1.09, scaleY: .91, duration: .08, ease: 'power2.out' }, 4.82);
tl.to('#actor', { scaleX: 1, scaleY: 1, duration: .3, ease: 'elastic.out(1, .5)' }, 4.9);
tl.to('#medio', { filter: 'brightness(0.5) blur(4px)', duration: .35, ease: 'power2.out' }, 4.55);
// reposo: respiración y balanceo
tl.to('#torso', { scaleY: 1.022, y: -4, duration: .45, ease: 'sine.inOut', repeat: 3, yoyo: true }, 4.9);
tl.fromTo('#cuerpo', { x: -7 }, { x: 7, duration: .6, ease: 'sine.inOut', repeat: 2, yoyo: true, immediateRender: true }, 4.9);
// pose: saluda con el brazo y ladea la cabeza
tl.fromTo('#bi', { rotation: 4 }, { rotation: 34, duration: .45, ease: 'back.out(1.8)', immediateRender: true }, 5.0);
tl.to('#bib', { rotation: 24, duration: .4, ease: 'back.out(1.6)' }, 5.08);
tl.fromTo('#bd', { rotation: -4 }, { rotation: -122, duration: .5, ease: 'back.out(1.4)', immediateRender: true }, 5.05);
tl.to('#bdb', { rotation: -62, duration: .42, ease: 'back.out(2)' }, 5.18);
tl.to('#bdb', { rotation: -34, duration: .16, ease: 'sine.inOut', repeat: 3, yoyo: true }, 5.62);
tl.to('#cabeza', { rotation: 9, duration: .35, ease: 'power2.inOut' }, 5.2);
tl.to('#cabeza', { rotation: -3, duration: .25, ease: 'back.out(2)' }, 6.14);
tl.to('#pi', { rotation: 6, duration: .4, ease: 'power2.out' }, 4.95);
tl.to('#pd', { rotation: -6, duration: .4, ease: 'power2.out' }, 4.95);
tl.to('#ojos', { scaleY: .1, duration: .06, ease: 'power1.in', repeat: 1, yoyo: true }, 5.75);
tl.to('#actor .bola', { scale: 1.75, duration: .13, ease: 'back.out(3)', repeat: 1, yoyo: true, stagger: .022 }, 5.46);
tl.to('#actor .bola', { scale: 2, duration: .09, ease: 'power3.out', repeat: 1, yoyo: true }, 6.14);

// golpes: aberración cromática, destello rojo, temblor
const golpe = (t, fuerza = 1) => {
  tl.set('#mundo', { attr: { 'data-ca': 1 } }, t).set('#mundo', { filter: 'url(#ca)' }, t).set('#mundo', { filter: 'none' }, t + .15);
  tl.fromTo('#rojo', { opacity: .55 * fuerza }, { opacity: 0, duration: .3, ease: 'power2.out', immediateRender: false }, t);
  [[18, -11], [-14, 9], [9, -6], [-5, 3], [0, 0]].forEach(([x, y], i) => tl.set('#temblor', { x: x * fuerza, y: y * fuerza }, t + i * .034));
};
golpe(2.99); golpe(4.23); golpe(4.82, .6);
// frame de impacto en «bolitas»: 2 cuadros en blanco y negro
const F = 1 / 60, T = 6.14;
tl.set('#mundo', { filter: 'grayscale(1) contrast(4) brightness(1.15)' }, T);
tl.set('#mundo', { filter: 'grayscale(1) contrast(4) invert(1)' }, T + F);
tl.set('#mundo', { filter: 'none' }, T + 2 * F);
golpe(T + 2 * F, 1.2);
tl.set('#lineas', { autoAlpha: .9 }, T + 2 * F).to('#lineas', { autoAlpha: 0, duration: .45, ease: 'power2.in' }, T + .12);
tl.fromTo('#lineas', { scale: 1 }, { scale: 1.18, duration: .5, ease: 'power2.out', immediateRender: false }, T);
tl.set('#lineas', { autoAlpha: .45 }, 4.55).to('#lineas', { autoAlpha: 0, duration: .3, ease: 'power1.in' }, 4.62);

// título del gancho: visible desde el cuadro 0
tl.fromTo('#titulo', { scale: 1.05 }, { scale: 1, duration: .5, ease: 'power3.out', immediateRender: true }, 0);
tl.fromTo('#titulo .raro', { scale: 1 }, { scale: 1.24, duration: .14, ease: 'back.out(3)', repeat: 1, yoyo: true, immediateRender: false }, 1.18);
tl.to('#titulo', { y: -103, scale: .62, duration: .38, ease: 'power3.inOut' }, 2.34);
tl.to('#titulo', { y: -170, scale: .5, autoAlpha: 0, duration: .25, ease: 'power2.in' }, 4.4);
// etiqueta de la parte
tl.fromTo('#etiqueta', { scale: 1.12 }, { scale: 1, duration: .35, ease: 'back.out(1.7)', immediateRender: true }, 0);
// contador «4» del monstruo
tl.fromTo('#sello4', { autoAlpha: 0, scale: 1.8, rotation: -14 }, { autoAlpha: 1, scale: 1, rotation: -6, duration: .22, ease: 'back.out(2)', immediateRender: true }, 3.84);
tl.to('#sello4', { autoAlpha: 0, scale: .6, duration: .15, ease: 'power2.in' }, 4.45);

// subtítulos: un grupo a la vez, cada palabra aparece cuando se dice
gsap.set('.grupo', { autoAlpha: 0 });
gsap.set('.grupo span', { display: 'none' });
GRUPOS.forEach((g, i) => {
  const fin = i + 1 < GRUPOS.length ? GRUPOS[i + 1][0][1] : DURA;
  tl.set(`#g${i}`, { autoAlpha: 1 }, g[0][1]);
  g.forEach(([, t], j) => tl.set(`#g${i}w${j}`, { display: 'inline-block' }, t));
  g.forEach(([, t], j) => tl.fromTo(`#g${i}w${j}`, { scale: 1.35, y: 14 }, { scale: 1, y: 0, duration: .14, ease: 'back.out(2.4)', immediateRender: false }, t));
  tl.set(`#g${i}`, { autoAlpha: 0 }, fin - .001);
});

// grano que salta y motas que flotan
for (let i = 0; i * .05 < DURA; i++) tl.set('#grano', { x: Math.round(azar() * 140 - 70), y: Math.round(azar() * 140 - 70) }, i * .05);
tl.fromTo('#motas', { y: 30 }, { y: -90, duration: DURA, ease: 'sine.inOut', immediateRender: true }, 0);
tl.set({}, {}, DURA);

window.__timelines = window.__timelines || {};
window.__timelines.main = tl;
