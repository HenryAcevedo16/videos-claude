// Gancho (0–4.76 s): el parque alegre, la familia feliz y los papás que desaparecen. Todo sale del tiempo: nada de relojes ni azar.
const DURA = 4.76;
const $ = (s) => document.querySelector(s);
let semilla = 11;
const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const svg = (cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${cuerpo}</svg>`;
const capa = (id, cuerpo) => { $('#' + id).innerHTML = svg(cuerpo); };
const T = '#1b1b1f';
const estrella = (x, y, r, color, extra = '') => `<polygon ${extra} points="${Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .46 : r;
  return `${x + Math.cos(a) * d},${y + Math.sin(a) * d}`;
}).join(' ')}" fill="${color}" stroke="${T}" stroke-width="6" stroke-linejoin="round"/>`;
const COLORES = ['#ff4d6a', '#ffd23f', '#38c6d9', '#8ad65a', '#b06be8'];

// ───────── Fondo: cielo, nubes, noria y montaña rusa ─────────
const noria = (cx, cy, r) => `
  <g stroke="#7a5aa8" stroke-width="14" fill="none"><path d="M${cx - 170} 1300 L${cx} ${cy} L${cx + 170} 1300"/></g>
  <g id="rueda">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#fff" stroke-width="16"/>
    <circle cx="${cx}" cy="${cy}" r="${r - 46}" fill="none" stroke="#ff8fa3" stroke-width="8"/>
    ${rep(10, (i) => { const a = i * Math.PI / 5, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#fff" stroke-width="7"/>
        <rect x="${x - 34}" y="${y - 22}" width="68" height="52" rx="18" fill="${COLORES[i % 5]}" stroke="${T}" stroke-width="5"/>`; })}
    <circle cx="${cx}" cy="${cy}" r="34" fill="#ffd23f" stroke="${T}" stroke-width="6"/>
  </g>`;
const RIEL = 'M-120 900 C80 560 230 560 330 860 S540 1130 660 830 S880 470 1200 760';
capa('fondo', `
  <defs><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3fa9f5"/><stop offset=".55" stop-color="#9fe0ff"/><stop offset="1" stop-color="#ffe3b0"/></linearGradient></defs>
  <rect x="-300" y="-300" width="1680" height="2520" fill="url(#cielo)"/>
  ${rep(90, () => `<ellipse cx="${azar() * 1080}" cy="${azar() * 1100}" rx="${30 + azar() * 90}" ry="${8 + azar() * 20}" fill="#fff" opacity="${.05 + azar() * .1}"/>`)}
  <g id="nubes" fill="#fff" opacity=".95">
    ${[[130, 560, 1], [880, 470, .8], [620, 640, .6]].map(([x, y, e]) => `<g transform="translate(${x} ${y}) scale(${e})"><ellipse rx="130" ry="48"/><circle cx="-40" cy="-30" r="56"/><circle cx="42" cy="-20" r="44"/></g>`).join('')}
  </g>
  ${noria(830, 880, 270)}
  <g fill="none">
    ${rep(24, (i) => `<line x1="${-100 + i * 54}" y1="${720 + Math.sin(i * .62) * 150}" x2="${-100 + i * 54}" y2="1340" stroke="#a8673c" stroke-width="10"/>`)}
    <path id="riel" d="${RIEL}" stroke="#7a3f2a" stroke-width="30"/><path d="${RIEL}" stroke="#ffcf7a" stroke-width="10"/>
  </g>
  <g id="carrito"><rect x="-52" y="-62" width="104" height="46" rx="18" fill="#ff4d6a" stroke="${T}" stroke-width="6"/>
    <circle cx="-20" cy="-70" r="18" fill="#fff" stroke="${T}" stroke-width="5"/><circle cx="24" cy="-70" r="18" fill="#fff" stroke="${T}" stroke-width="5"/></g>
`);

// ───────── Medio: suelo, carpas, arco de entrada y faroles ─────────
const carpa = (x, color) => `<g stroke="${T}" stroke-width="7" stroke-linejoin="round">
  <rect x="${x - 150}" y="1080" width="300" height="230" fill="#fff4dc"/>
  ${rep(3, (i) => `<rect x="${x - 150 + i * 120}" y="1080" width="60" height="230" fill="${color}" stroke="none"/>`)}
  <path d="M${x - 185} 1090 L${x} 900 L${x + 185} 1090 Z" fill="${color}"/>
  <path d="M${x} 900 L${x - 62} 1090 L${x + 62} 1090 Z" fill="#fff4dc"/>
  <path d="M${x} 900 V850 L${x + 60} 870 L${x} 892" fill="#ffd23f"/></g>`;
const farol = (x) => `<g stroke="${T}" stroke-width="6"><rect x="${x - 10}" y="1020" width="20" height="330" fill="#4a3a78"/>
  <circle class="luz" cx="${x}" cy="1000" r="34" fill="#fff3b0"/></g>`;
capa('medio', `
  ${carpa(120, '#ff4d6a')}${carpa(965, '#38c6d9')}
  <rect x="-300" y="1290" width="1680" height="930" fill="#e6a96a"/>
  <path d="M300 1290 L780 1290 L1240 2000 L-160 2000 Z" fill="#f4c98e"/>
  ${rep(220, () => `<ellipse cx="${azar() * 1080}" cy="${1310 + azar() * 610}" rx="${5 + azar() * 22}" ry="${3 + azar() * 7}" fill="${azar() > .5 ? '#c4814c' : '#ffe2b4'}" opacity=".5"/>`)}
  <g stroke="${T}" stroke-width="8" stroke-linejoin="round">
    <path d="M150 1310 V760 Q540 420 930 760 V1310 H850 V790 Q540 530 230 790 V1310 Z" fill="#7a4fc0"/>
    <rect x="130" y="1240" width="120" height="80" rx="12" fill="#ffd23f"/><rect x="830" y="1240" width="120" height="80" rx="12" fill="#ffd23f"/>
    <path d="M250 610 Q540 500 830 610 L810 750 Q540 650 270 750 Z" fill="#ff4d6a"/>
  </g>
  <path id="arcoTexto" d="M285 705 Q540 612 795 705" fill="none"/>
  <text font-family="Montserrat" font-weight="900" font-size="74" fill="#fff" stroke="${T}" stroke-width="10" paint-order="stroke">
    <textPath href="#arcoTexto" startOffset="50%" text-anchor="middle">STARR PARK</textPath></text>
  ${estrella(540, 500, 74, '#ffd23f', 'id="estrellaArco"')}
  ${rep(17, (i) => { const u = i / 16, x = 250 + 580 * u, y = (1 - u) ** 2 * 610 + 2 * (1 - u) * u * 500 + u ** 2 * 610;
    return `<circle class="luz" cx="${x}" cy="${y}" r="13" fill="#fff3b0" stroke="${T}" stroke-width="4"/>`; })}
  ${farol(70)}${farol(1010)}
  ${rep(2, (f) => rep(13, (i) => { const x = i * 90 - 20, y = 812 + f * 62 + Math.sin(i / 12 * Math.PI) * 52;
    return f ? '' : `<path d="M${x} ${y} L${x + 66} ${y + 6} L${x + 30} ${y + 68} Z" fill="${COLORES[i % 5]}" stroke="${T}" stroke-width="5" opacity=".95"/>`; }))}
`);

// ───────── Frente: globos y arbustos ─────────
const globo = (x, y, color) => `<g class="globo"><path d="M${x} ${y + 70} q-26 90 10 190" fill="none" stroke="#fff" stroke-width="5"/>
  <ellipse cx="${x}" cy="${y}" rx="58" ry="72" fill="${color}" stroke="${T}" stroke-width="7"/><ellipse cx="${x - 20}" cy="${y - 28}" rx="14" ry="22" fill="#fff" opacity=".55"/></g>`;
const arbusto = (x, flor) => `<g transform="translate(${x} 1880)" stroke="${T}" stroke-width="7">
  <circle cx="-90" cy="20" r="110" fill="#3f9d58"/><circle cx="90" cy="30" r="120" fill="#35854a"/><circle cy="-40" r="120" fill="#4fb56a"/>
  ${rep(6, (i) => `<circle cx="${-120 + i * 48}" cy="${-60 + (i % 3) * 36}" r="18" fill="${flor}"/>`)}</g>`;
capa('frente', `${globo(55, 640, '#ff4d6a')}${globo(1035, 560, '#ffd23f')}${globo(990, 760, '#38c6d9')}${arbusto(30, '#ff8fa3')}${arbusto(1060, '#ffd23f')}`);

// ───────── La noche cae sobre el parque (encima del fondo y del medio, nunca de los personajes) ─────────
for (const id of ['fondo', 'medio']) {
  $('#' + id + ' svg').insertAdjacentHTML('beforeend', `<rect class="noche" x="-300" y="-300" width="1680" height="2520" fill="#2a1256" opacity="0" style="mix-blend-mode:multiply"/>`);
}

// ───────── Personajes (se redibujan en cada cuadro) ─────────
const SUELO = 1420;
const poner = (nombre, x, s, estado) => `<g transform="translate(${x - 150 * s} ${SUELO - 432 * s}) scale(${s})">${PJ[nombre].dibujar(estado)}</g>`;
const sombraSuelo = (x, rx, op = .28) => `<ellipse cx="${x}" cy="${SUELO + 4}" rx="${rx}" ry="${rx * .18}" fill="#3a1d10" opacity="${op}"/>`;
const caraNino = (t) => (t < 2.8 ? 'feliz' : t < 3.72 ? 'sorpresa' : 'susto');
const poses = {
  nino: [{ desde: 0, pose: 'brazos' }, { desde: 0.9, pose: 'arriba' }, { desde: 2.7, pose: 'normal' }, { desde: 3.75, pose: 'retrocede' }],
  nina: [{ desde: 0, pose: 'normal' }, { desde: 1.3, pose: 'senala' }, { desde: 2.7, pose: 'normal' }, { desde: 3.85, pose: 'susto' }],
};
function pintarPersonajes(t) {
  // los papás: parpadean como una señal rota, se estiran hacia arriba y ya no están (3.5 → 3.8)
  const u = Math.min(1, Math.max(0, (t - 3.5) / .3));
  const papa = (nombre, x, estado) => {
    if (u >= 1) return '';
    const vivo = u === 0 || Math.floor(t * 30) % 2 === 0;
    return `<g opacity="${vivo ? 1 - u * .6 : .15}" transform="translate(${x} ${SUELO}) scale(${1 - u * .75} ${1 + u * .7}) translate(${-x} ${-SUELO - u * u * 260})">${poner(nombre, x, 1.12, estado)}</g>`;
  };
  const hueco = (x) => (t < 3.74 ? '' : `<g opacity="${Math.min(1, (t - 3.74) / .2)}">
    <ellipse cx="${x}" cy="${SUELO + 4}" rx="72" ry="17" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="18 14"/>
    <text x="${x}" y="${SUELO - 190 - Math.sin(t * 6 + x) * 12}" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="170" fill="#fff" stroke="${T}" stroke-width="14" paint-order="stroke">?</text></g>`);
  const chispas = (x) => (t < 3.55 || t > 4.3 ? '' : rep(10, (i) => { const k = (t - 3.55) / .75, a = i * 2.4;
    return `<rect x="${x + Math.cos(a) * 150 * k - 10}" y="${SUELO - 260 + Math.sin(a) * 200 * k - 220 * k - 10}" width="20" height="20" fill="${i % 2 ? '#fff' : '#b9f6ff'}" opacity="${1 - k}" transform="rotate(${k * 200 + i * 30} ${x + Math.cos(a) * 150 * k} ${SUELO - 260 + Math.sin(a) * 200 * k - 220 * k})"/>`; }));
  const salto = (k) => (t < 2.7 ? Math.abs(Math.sin(t * 5 + k)) * 18 : t > 3.72 && t < 4.02 ? Math.sin((t - 3.72) / .3 * Math.PI) * 42 : 0);
  const mira = t > 3.45 && t < 4.15 ? (t < 3.8 ? -1 : 1) : 0;   // miran a un lado y al otro
  $('#personajes').innerHTML = svg(`
    ${u < 1 ? sombraSuelo(180, 95, .28 * (1 - u)) + sombraSuelo(900, 95, .28 * (1 - u)) : ''}
    ${sombraSuelo(420, 78)}${sombraSuelo(660, 78)}
    ${hueco(205)}${hueco(875)}
    ${papa('papa', 180, { t, cara: 'feliz', pose: PJ.poseEn([{ desde: 0, pose: 'normal' }, { desde: 1.6, pose: 'explica' }], t) })}
    ${papa('mama', 900, { t: t + .4, cara: 'feliz', pose: PJ.poseEn([{ desde: 0, pose: 'brazos' }, { desde: 2, pose: 'normal' }], t) })}
    ${poner('nino', 420, .9, { t, cara: caraNino(t), pose: PJ.poseEn(poses.nino, t), mirada: mira, salto: salto(0) })}
    ${poner('nina', 660, .9, { t: t + .2, cara: caraNino(t), pose: PJ.poseEn(poses.nina, t), mirada: mira, salto: salto(1.4) })}
    ${chispas(180)}${chispas(900)}`);
}

// ───────── Subtítulos: un grupo a la vez, cada palabra cuando se dice ─────────
const GRUPOS = [
  [['¿Qué', 0], ['pasaría', .2]], [['si', .58], ['el', .74], ['parque', .84]], [['más', 1.1], ['alegre', 1.28]],
  [['de', 1.64], ['Brawl', 1.76], ['Stars', 2.08]], [['hiciera', 2.28], ['desaparecer', 2.8, 1]],
  [['a', 3.4], ['los', 3.5], ['padres', 3.66, 1]], [['de', 3.86], ['los', 4.06], ['niños?', 4.18, 1]],
];
$('#subs').innerHTML = GRUPOS.map((g, i) => `<div class="grupo" id="g${i}">${g.map(([p, , c], j) => `<span id="g${i}w${j}"${c ? ' class="clave"' : ''}>${p}</span>`).join(' ')}</div>`).join('');

// ───────── Línea de tiempo ─────────
const tl = gsap.timeline({ paused: true });
const reloj = { t: 0 };
const riel = $('#riel'), largo = riel.getTotalLength();
function pintar() {
  const t = reloj.t;
  pintarPersonajes(t);
  const d = ((.12 + t * .13) % 1) * largo, p = riel.getPointAtLength(d), q = riel.getPointAtLength(Math.min(largo, d + 6));
  $('#carrito').setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI})`);
  const giro = t < 2.8 ? t * 14 : 39.2 + 14 * .9 * (1 - Math.exp(-(t - 2.8) / .9));   // la noria se va frenando
  $('#rueda').setAttribute('transform', `rotate(${giro} 830 880)`);
}
tl.to(reloj, { t: DURA, duration: DURA, ease: 'none', onUpdate: pintar }, 0);
pintar();

// cámara: se acerca despacio y al final un poco más a los niños solos
tl.fromTo('#mundo', { scale: 1 }, { scale: 1.07, duration: 3.5, ease: 'sine.inOut' }, 0);
tl.to('#mundo', { scale: 1.26, duration: 1.1, ease: 'power2.inOut' }, 3.66);
tl.fromTo('#nubes', { x: -20 }, { x: 40, duration: DURA, ease: 'none' }, 0);
document.querySelectorAll('.globo').forEach((g, i) => tl.fromTo(g, { y: 14 }, { y: -26 - i * 8, duration: DURA, ease: 'sine.inOut' }, 0));
tl.fromTo('#estrellaArco', { scale: 1, svgOrigin: '540 500' }, { scale: 1.16, duration: .45, ease: 'sine.inOut', repeat: 5, yoyo: true }, 0);

// «desaparecer»: se apagan las luces y cae la noche
tl.to('.noche', { opacity: .82, duration: .9, ease: 'power2.in' }, 2.75);
tl.to('.luz', { attr: { fill: '#4a3a66' }, duration: .05, stagger: .028 }, 2.85);
tl.to('#estrellaArco', { attr: { fill: '#8a6bb0' }, duration: .3 }, 3.2);

// golpe cuando desaparecen: destello y temblor
const golpe = (t, fuerza) => {
  tl.fromTo('#destello', { opacity: .75 * fuerza }, { opacity: 0, duration: .22, ease: 'power2.out', immediateRender: false }, t);
  [[18, -11], [-14, 9], [9, -6], [-5, 3], [0, 0]].forEach(([x, y], i) => tl.set('#temblor', { x: x * fuerza, y: y * fuerza }, t + i * .034));
};
golpe(3.66, 1); golpe(4.18, .35);

// título desde el cuadro 0; subtítulos palabra a palabra
tl.fromTo('#titulo', { scale: 1.07 }, { scale: 1, duration: .5, ease: 'power3.out' }, 0);
gsap.set('.grupo', { autoAlpha: 0 });
gsap.set('.grupo span', { display: 'none' });
GRUPOS.forEach((g, i) => {
  tl.set(`#g${i}`, { autoAlpha: 1 }, g[0][1]);
  g.forEach(([, t], j) => {
    tl.set(`#g${i}w${j}`, { display: 'inline-block' }, t);
    tl.fromTo(`#g${i}w${j}`, { scale: 1.3, y: 14 }, { scale: 1, y: 0, duration: .14, ease: 'back.out(2.4)', immediateRender: false }, t);
  });
  if (i + 1 < GRUPOS.length) tl.set(`#g${i}`, { autoAlpha: 0 }, GRUPOS[i + 1][0][1] - .001);
});
for (let i = 0; i * .05 < DURA; i++) tl.set('#grano', { x: Math.round(azar() * 140 - 70), y: Math.round(azar() * 140 - 70) }, i * .05);

window.__timelines = window.__timelines || {};
window.__timelines.main = tl;
