// Escenas 2 a 12 (6,7 s – 55,167 s). Usa tl, rep, azar, golpe, F de gancho.js y actorSVG de actor.js.
const TOTAL = 55.167;
const mundo = $('#mundo');

// ───────── herramientas ─────────
const svg = (c) => `<svg xmlns="${NS}" width="1080" height="1920" viewBox="0 0 1080 1920">${c}</svg>`;
const escena = (id, capas) => {
  const d = document.createElement('div');
  d.id = id; d.className = 'llena escena';
  d.innerHTML = ['fondo', 'medio', 'personaje', 'frente'].map((n) => `<div class="llena c-${n}">${svg(capas[n] ?? '')}</div>`).join('');
  mundo.appendChild(d);
};
const PROF = [['c-fondo', .55], ['c-medio', 1], ['c-personaje', 1], ['c-frente', 1.4]];
const mira = (fx, fy, s, r = 0) => ({ fx, fy, s, r });
const donde = (p, { fx, fy, s }) => {
  const e = 1 + (s - 1) * p;
  return { x: 540 - (540 + (fx - 540) * p) * e, y: 960 - (960 + (fy - 960) * p) * e, scale: e };
};
// plan de cámara: [[t, vista, dura?, ease?], ...]; la primera vista es la de arranque
const camara = (id, plan) => {
  plan.forEach(([t, v, d, ease = 'power2.inOut'], i) => {
    PROF.forEach(([c, p]) => (i ? tl.to(`#${id} .${c}`, { ...donde(p, v), duration: d, ease }, t) : tl.set(`#${id} .${c}`, donde(p, v), t)));
    i ? tl.to(`#${id}`, { rotation: v.r, duration: d, ease }, t) : tl.set(`#${id}`, { rotation: v.r }, t);
  });
};
// personaje puesto en (x, pies y) con escala s
const en = (x, y, s, dentro, id = '') => `<g ${id ? `id="${id}"` : ''}><g transform="translate(${x} ${y}) scale(${s}) translate(-540 -1500)">${dentro}</g></g>`;

// silueta genérica con las mismas articulaciones que el actor
const silueta = (p, { luz = '#19e6ff', relleno = '#07050d', extra = '', gafas = false } = {}) => {
  const tubo = (d, w) => `<path d="${d}" fill="none" stroke="${luz}" stroke-width="${w + 12}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${relleno}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const miembro = (id, a, b, c, w) => `<g id="${p}${id}" data-eje="${a}">${tubo(`M${a} L${b}`, w)}<g id="${p}${id}b" data-eje="${b}">${tubo(`M${b} L${c}`, w * .82)}</g></g>`;
  return `<g id="${p}actor"><ellipse cx="540" cy="1512" rx="170" ry="28" fill="#000" opacity=".55"/><g id="${p}cuerpo">
    ${miembro('pi', '498 1090', '474 1285', '462 1480', 66)}${miembro('pd', '582 1090', '606 1285', '618 1480', 66)}
    <g id="${p}torso" data-eje="540 1090">
      <path d="M458 830 Q540 794 622 830 L600 1000 L608 1100 Q540 1130 472 1100 L480 1000 Z" fill="${relleno}" stroke="${luz}" stroke-width="7" stroke-linejoin="round"/>
      ${miembro('bi', '470 862', '420 998', '398 1128', 50)}${miembro('bd', '610 862', '660 998', '682 1128', 50)}
      <g id="${p}cabeza" data-eje="540 808"><circle cx="540" cy="698" r="104" fill="${relleno}" stroke="${luz}" stroke-width="8"/>
        ${gafas ? '<path d="M462 674 L618 674 L606 712 Q578 730 556 700 L524 700 Q502 730 474 712 Z" fill="#e9fbff"/><path d="M478 682 L520 712 M562 682 L604 712" stroke="#19e6ff" stroke-width="8"/>' : ''}${extra}
      </g>
    </g></g></g>`;
};

// pose: ángulos de las articulaciones (brazo izq. + = hacia fuera, brazo der. − = hacia fuera)
const pose = (p, q, t, d = .35, ease = 'back.out(1.5)') => Object.entries(q).forEach(([k, a]) => tl.to(`#${p}${k}`, { rotation: a, duration: d, ease }, t));
// respiración y balanceo
const vivo = (p, t0, t1, fase = 0) => {
  const n = Math.max(1, Math.floor((t1 - t0 - fase) / .55));
  tl.to(`#${p}torso`, { scaleY: 1.025, y: -5, duration: .55, ease: 'sine.inOut', repeat: n - 1, yoyo: true }, t0 + fase);
  tl.fromTo(`#${p}cuerpo`, { x: -7 }, { x: 7, duration: .55, ease: 'sine.inOut', repeat: n - 1, yoyo: true, immediateRender: false }, t0 + fase);
};
const aparece = (sel, t, desde = {}, d = .26) => {
  gsap.set(sel, { autoAlpha: 0 });
  tl.fromTo(sel, { autoAlpha: 0, scale: 1.6, ...desde }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: d, ease: 'back.out(2)', immediateRender: false }, t);
};
// cartel de pantalla (arriba)
let nrot = 0;
const rotulo = (html, t0, t1, top = 200, clase = '', size = 84) => {
  const d = document.createElement('div');
  d.id = `r${nrot++}`; d.className = `rot ${clase}`; d.style.top = `${top}px`; d.style.fontSize = `${size}px`;
  d.innerHTML = clase.includes('caja') ? `<span>${html}</span>` : html;
  $('#rotulos').appendChild(d);
  aparece(`#${d.id}`, t0);
  tl.set(`#${d.id}`, { autoAlpha: 0 }, t1);
};
const texto = (x, y, t, size, color, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="${size}" fill="${color}" stroke="#08060c" stroke-width="${size * .14}" paint-order="stroke" ${extra}>${t}</text>`;
const equis = (x, y, r, id) => `<g id="${id}" stroke="#ff2344" stroke-width="${r * .28}" stroke-linecap="round"><path d="M${x - r} ${y - r} L${x + r} ${y + r} M${x + r} ${y - r} L${x - r} ${y + r}"/></g>`;
const fondoNeon = (c1, c2, base = '#07040d') => `
  <rect x="-700" y="-500" width="2480" height="2900" fill="${base}"/>
  ${rep(110, () => `<ellipse cx="${-400 + azar() * 1900}" cy="${azar() * 1500}" rx="${20 + azar() * 90}" ry="${6 + azar() * 24}" fill="${azar() > .5 ? c1 : c2}" opacity="${.05 + azar() * .1}"/>`)}
  <ellipse cx="80" cy="500" rx="560" ry="620" fill="${c1}" opacity=".16"/><ellipse cx="1000" cy="900" rx="560" ry="620" fill="${c2}" opacity=".16"/>`;
const suelo = (y, color = '#19e6ff', base = '#0d0814') => `
  <rect x="-700" y="${y}" width="2480" height="1200" fill="${base}"/>
  <g stroke="${color}" stroke-width="4" opacity=".28">${rep(17, (i) => `<line x1="${150 + i * 49}" y1="${y}" x2="${-1100 + i * 205}" y2="${y + 900}"/>`)}${rep(7, (i) => `<line x1="-700" y1="${y + i * i * 18 + i * 20}" x2="1780" y2="${y + i * i * 18 + i * 20}"/>`)}</g>`;
const cortinas = (c1 = '#19e6ff', c2 = '#ff2344') => `
  <path d="M-400 -200 L60 -200 Q-10 700 44 2200 L-400 2200 Z" fill="#050309"/><path d="M60 -200 Q-10 700 44 2200" fill="none" stroke="${c1}" stroke-width="8" opacity=".7"/>
  <path d="M1480 -200 L1020 -200 Q1092 700 1036 2200 L1480 2200 Z" fill="#050309"/><path d="M1020 -200 Q1092 700 1036 2200" fill="none" stroke="${c2}" stroke-width="8" opacity=".7"/>`;
const foco = (x, color, ancho = 300, base = 1500) => `<path d="M${x - 40} -100 L${x + 40} -100 L${x + ancho} ${base} L${x - ancho} ${base} Z" fill="${color}" opacity=".11"/><ellipse cx="${x}" cy="${base}" rx="${ancho}" ry="52" fill="${color}" opacity=".16"/>`;

// ───────── e1 · MOKAP (6,72 – 13,72) ─────────
const icono = (y, dibujo, id) => `<g id="${id}"><circle cx="850" cy="${y}" r="108" fill="#120a1c" stroke="#fff" stroke-width="9"/>${dibujo}${equis(850, y, 70, id + 'x')}</g>`;
escena('e1', {
  fondo: fondoNeon('#ff2344', '#19e6ff'),
  medio: `${suelo(1340, '#ff2344')}
    <rect x="90" y="480" width="900" height="820" rx="50" fill="#04101c" stroke="#ff2344" stroke-width="12"/>
    <rect x="112" y="502" width="856" height="776" rx="34" fill="none" stroke="#19e6ff" stroke-width="5" opacity=".8"/>
    ${rep(97, (i) => `<rect x="112" y="${502 + i * 8}" width="856" height="3" fill="#000" opacity=".3"/>`)}
    <g id="nombre">${texto(540, 700, 'MOKAP', 220, '#fff')}</g>`,
  personaje: en(540, 1520, .84, actorSVG('a1'), 'm1') + icono(640, '<path d="M815 590 L885 590 L915 690 Q850 665 785 690 Z" fill="#ff2344"/>', 'ic1') + icono(900, '<path d="M900 840 L920 850 L830 950 L808 930 Z" fill="#dfe8ff"/><path d="M795 915 L845 965 M800 962 L820 942" stroke="#ffd23f" stroke-width="18" stroke-linecap="round"/>', 'ic2') + icono(1160, '<path d="M850 1096 Q912 1150 896 1196 Q884 1232 850 1232 Q810 1232 802 1194 Q796 1160 826 1140 Q828 1170 846 1172 Q830 1130 850 1096 Z" fill="#ff7a1f"/>', 'ic3'),
  frente: cortinas(),
});
// ───────── e2 · Chicago (13,72 – 16,9) ─────────
escena('e2', {
  fondo: `${fondoNeon('#ff2344', '#ff7a1f', '#140a10')}
    <rect x="40" y="520" width="1000" height="600" fill="#0a1630" stroke="#2a1420" stroke-width="26"/>
    <circle cx="860" cy="650" r="60" fill="#ffe9b0"/>
    ${rep(14, (i) => { const x = 60 + i * 70, h = 150 + ((i * 97) % 260); return `<rect x="${x}" y="${1110 - h}" width="62" height="${h}" fill="#070b18"/>${rep(Math.floor(h / 40), (j) => `<rect x="${x + 12 + (j % 2) * 20}" y="${1126 - h + j * 38}" width="12" height="14" fill="#ffd23f" opacity=".7"/>`)}`; })}
    <rect x="500" y="640" width="70" height="470" fill="#070b18"/><path d="M518 640 L518 560 M552 640 L552 580" stroke="#070b18" stroke-width="10"/>
    <path d="M290 520 L290 1120 M540 520 L540 1120 M790 520 L790 1120" stroke="#2a1420" stroke-width="16"/>`,
  medio: `${suelo(1180, '#ffb020', '#231018')}
    <g fill="#3a1a16" stroke="#000" stroke-width="6"><rect x="-40" y="500" width="60" height="700"/><rect x="1060" y="500" width="60" height="700"/></g>
    ${[170, 910].map((x) => `<line x1="${x}" y1="300" x2="${x}" y2="560" stroke="#000" stroke-width="6"/><ellipse cx="${x}" cy="620" rx="52" ry="68" fill="#ff2344" stroke="#000" stroke-width="7"/><ellipse cx="${x}" cy="620" rx="110" ry="130" fill="#ff7a1f" opacity=".18"/>`).join('')}`,
  personaje: en(560, 1330, .66, actorSVG('a2')) + en(190, 1540, .58, silueta('al1', { luz: '#ff2344' })) + en(540, 1630, .55, silueta('al2', { luz: '#ff7a1f' })) + en(900, 1545, .58, silueta('al3', { luz: '#ff2344' })),
  frente: cortinas('#ffb020', '#ff2344'),
});
// ───────── e3 · plató de cine (16,9 – 20,78) ─────────
const letrero = 'HOLLYWOOD'.split('').map((l, i) => { const x = 130 + i * 102, y = 825 - Math.sin((i / 8) * Math.PI) * 55; return `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + 90}" stroke="#3a2a40" stroke-width="10"/>${texto(x, y, l, 106, ['#ffd23f', '#19e6ff', '#ff5d73'][i % 3])}`; }).join('');
escena('e3', {
  fondo: `${fondoNeon('#a24bff', '#ff2344', '#150a22')}<path d="M-600 900 Q200 520 540 640 Q900 520 1700 900 L1700 1400 L-600 1400 Z" fill="#1b1030"/>${rep(60, () => `<circle cx="${-200 + azar() * 1500}" cy="${azar() * 460}" r="${1.5 + azar() * 3}" fill="#fff" opacity="${.3 + azar() * .6}"/>`)}`,
  medio: `${letrero}${suelo(1280, '#a24bff')}${foco(250, '#ffd23f', 260, 1520)}${foco(820, '#19e6ff', 260, 1520)}
    ${[60, 1010].map((x, i) => `<path d="M${x} 1500 L${x} 860" stroke="#08060c" stroke-width="18"/><rect x="${x - 70}" y="780" width="140" height="100" rx="14" fill="#2a2238" stroke="#000" stroke-width="8" transform="rotate(${i ? -18 : 18} ${x} 830)"/>`).join('')}
    <g id="claqueta"><rect x="430" y="1330" width="220" height="150" rx="10" fill="#111" stroke="#fff" stroke-width="7"/><g id="tapa"><rect x="430" y="1290" width="220" height="38" fill="#fff"/>${rep(4, (i) => `<path d="M${450 + i * 54} 1290 l26 0 l-24 38 l-26 0 Z" fill="#111"/>`)}</g></g>`,
  personaje: en(280, 1520, .7, silueta('cg', { luz: '#ffd23f', gafas: true })) + en(800, 1520, .7, actorSVG('a3'))
    + `<g id="telA"><rect x="352" y="918" width="40" height="84" rx="10" fill="#fff" stroke="#000" stroke-width="6"/></g><g id="ondas" fill="none" stroke="#ffd23f" stroke-width="10" stroke-linecap="round"><path d="M430 920 q26 36 0 74"/><path d="M466 896 q46 60 0 122"/><path d="M502 872 q66 84 0 170"/></g>`,
  frente: cortinas('#ffd23f', '#19e6ff'),
});
// ───────── e4 · el marco (20,78 – 24,12) ─────────
escena('e4', {
  fondo: `${fondoNeon('#ff2344', '#ffd23f', '#16080e')}${rep(9, (i) => `<rect x="${-300 + i * 210}" y="0" width="14" height="1500" fill="#000" opacity=".4"/>`)}`,
  medio: `${suelo(1370, '#ffd23f', '#1a0c10')}${foco(540, '#ffe9b0', 420, 1380)}
    <rect x="240" y="500" width="600" height="700" rx="18" fill="#c9962c" stroke="#08060c" stroke-width="12"/>
    <rect x="268" y="528" width="544" height="644" fill="none" stroke="#ffe08a" stroke-width="12"/>
    <rect x="296" y="556" width="488" height="588" fill="#0a1626" stroke="#08060c" stroke-width="8"/>
    <g fill="#04070d" stroke="#19e6ff" stroke-width="8"><path d="M340 1140 Q352 960 470 930 L610 930 Q728 960 740 1140 Z"/><circle cx="540" cy="808" r="128"/></g>
    <g id="duda4">${texto(540, 862, '?', 150, '#ff2344')}</g>
    <g id="placa"><rect x="230" y="1215" width="620" height="116" rx="14" fill="#08060c" stroke="#ffd23f" stroke-width="9"/>${texto(540, 1298, 'CARLOS PESINA', 62, '#fff')}</g>`,
  personaje: en(190, 1620, .55, actorSVG('a4')),
  frente: cortinas('#ffd23f', '#ff2344'),
});
// ───────── e5 · se alejan (24,12 – 26,25) ─────────
escena('e5', {
  fondo: `${fondoNeon('#19e6ff', '#a24bff', '#060a1c')}<circle cx="540" cy="880" r="330" fill="#19e6ff" opacity=".18"/><circle cx="540" cy="880" r="210" fill="#bff8ff" opacity=".35"/>
    <g id="rayo5" fill="none" stroke="#fff" stroke-width="12" stroke-linejoin="round"><path d="M180 420 L250 600 L200 610 L300 820"/><path d="M900 460 L830 640 L890 650 L800 860"/></g>`,
  medio: `${suelo(1080, '#19e6ff', '#08101e')}<path d="M440 1080 L640 1080 L900 1900 L180 1900 Z" fill="#19e6ff" opacity=".12"/>`,
  personaje: en(430, 1480, .74, silueta('v1'), 'se1') + en(660, 1480, .74, silueta('v2', { luz: '#a24bff' }), 'se2'),
  frente: cortinas('#19e6ff', '#a24bff'),
});
// ───────── e6 · estudio de captura (26,25 – 29,68) ─────────
const camaraCap = (x, y, g) => `<path d="M${x} ${y} L${x} ${y + 130}" stroke="#08060c" stroke-width="14"/><g transform="rotate(${g} ${x} ${y})"><rect x="${x - 55}" y="${y - 34}" width="110" height="68" rx="12" fill="#2a2238" stroke="#000" stroke-width="7"/><circle cx="${x}" cy="${y}" r="20" fill="#ff2344"/><circle cx="${x}" cy="${y}" r="44" fill="#ff2344" opacity=".22"/></g>`;
escena('e6', {
  fondo: `${fondoNeon('#19e6ff', '#ff2344')}${rep(10, (i) => `<line x1="${-300 + i * 200}" y1="0" x2="${-300 + i * 200}" y2="1300" stroke="#19e6ff" stroke-width="3" opacity=".18"/>`)}${rep(8, (i) => `<line x1="-600" y1="${200 + i * 160}" x2="1700" y2="${200 + i * 160}" stroke="#19e6ff" stroke-width="3" opacity=".18"/>`)}`,
  medio: `${suelo(1300)}
    <g id="midway"><g transform="translate(0 85)"><rect x="300" y="520" width="480" height="130" rx="18" fill="#08060c" stroke="#19e6ff" stroke-width="9"/>${texto(540, 618, 'MIDWAY', 84, '#fff')}</g></g>
    ${camaraCap(110, 640, 25)}${camaraCap(970, 640, -25)}
    <rect x="70" y="760" width="450" height="360" rx="22" fill="#03101a" stroke="#cfd8ff" stroke-width="12"/>
    <path d="M295 1120 L295 1190 M210 1196 L380 1196" stroke="#cfd8ff" stroke-width="20"/>
    <g stroke="#19e6ff" stroke-width="12" stroke-linecap="round" fill="#fff">
      <path d="M295 850 L295 970 L250 1080 M295 970 L340 1080" fill="none"/><circle cx="295" cy="822" r="28"/>
      <g id="esqI"><path d="M295 880 L225 940 L185 1010" fill="none"/><circle cx="185" cy="1010" r="13"/></g><g id="esqD"><path d="M295 880 L365 940 L405 1010" fill="none"/><circle cx="405" cy="1010" r="13"/></g></g>
    <rect x="40" y="1200" width="520" height="40" rx="8" fill="#3a2a40" stroke="#000" stroke-width="7"/><path d="M90 1240 L90 1420 M510 1240 L510 1420" stroke="#3a2a40" stroke-width="22"/>
    <rect x="200" y="1164" width="190" height="34" rx="6" fill="#222" stroke="#000" stroke-width="5"/>`,
  personaje: en(790, 1490, .74, actorSVG('a6')),
  frente: cortinas(),
});
// ───────── e7 · los hermanos (29,68 – 33,72) ─────────
const ninja = (x, luz, id) => `<g id="${id}">${en(x, 1130, .42, silueta(id + 's', { luz, extra: `<path d="M448 672 L632 672 L622 724 L458 724 Z" fill="${luz}" opacity=".9"/><circle cx="508" cy="698" r="11" fill="#fff"/><circle cx="572" cy="698" r="11" fill="#fff"/><path d="M630 640 q70 -10 96 60" fill="none" stroke="${luz}" stroke-width="22" stroke-linecap="round"/>` }))}</g>`;
escena('e7', {
  fondo: fondoNeon('#a24bff', '#19e6ff'),
  medio: `${suelo(1240, '#a24bff')}<rect x="75" y="560" width="930" height="620" rx="30" fill="#050c1a" stroke="#19e6ff" stroke-width="12"/>
    ${rep(76, (i) => `<rect x="81" y="${566 + i * 8}" width="918" height="3" fill="#19e6ff" opacity=".07"/>`)}`,
  personaje: ninja(230, '#19e6ff', 'n1') + ninja(540, '#ff2344', 'n2') + ninja(850, '#a24bff', 'n3')
    + en(330, 1700, .72, silueta('h1', { luz: '#ff2344', relleno: '#0b0712' })) + en(750, 1700, .68, silueta('h2', { relleno: '#0b0712' })),
  frente: cortinas('#a24bff', '#19e6ff'),
});
// ───────── e8 · personaje secreto (33,72 – 39,1) ─────────
const casilla = (i) => { const x = 150 + (i % 3) * 270, y = 500 + Math.floor(i / 3) * 255; return `<rect x="${x}" y="${y}" width="240" height="230" rx="18" fill="#150d24" stroke="#4b3a6b" stroke-width="8"/>${i === 4 ? '' : `<circle cx="${x + 120}" cy="${y + 100}" r="52" fill="#322447"/><path d="M${x + 40} ${y + 226} q10 -70 80 -70 q70 0 80 70 Z" fill="#322447"/>`}`; };
escena('e8', {
  fondo: fondoNeon('#a24bff', '#ffd23f'),
  medio: `${suelo(1330, '#a24bff')}${rep(9, casilla)}
    <rect id="marca8" x="420" y="755" width="240" height="230" rx="18" fill="none" stroke="#ff2344" stroke-width="14"/>
    <g id="duda8">${texto(540, 928, '?', 170, '#ff2344')}</g>
    <g id="carta"><rect x="420" y="755" width="240" height="230" rx="18" fill="#062a36" stroke="#19e6ff" stroke-width="10"/><svg style="overflow:hidden" x="428" y="761" width="224" height="218" viewBox="420 575 240 234">${actorSVG('k8').replace(/<ellipse[^>]*opacity=".65"\/>/, '')}</svg></g>
    <g id="premio">${foco(540, '#ffd23f', 330, 1300)}</g>`,
  personaje: en(190, 1640, .55, silueta('c1', { luz: '#ffd23f' })) + en(900, 1640, .55, silueta('c2', { luz: '#ffd23f' })) + en(540, 1650, .5, actorSVG('a8'), 'm8'),
  frente: cortinas('#ffd23f', '#a24bff') + `<g id="confeti">${rep(60, (i) => `<rect x="${azar() * 1080}" y="${-600 + azar() * 900}" width="16" height="30" rx="4" fill="${['#ffd23f', '#19e6ff', '#ff2344', '#fff'][i % 4]}" transform="rotate(${azar() * 360})" style="transform-box:fill-box;transform-origin:center"/>`)}</g>`,
});
// ───────── e9 · del lado del bien (39,1 – 42,95) ─────────
escena('e9', {
  fondo: `<rect x="-700" y="-500" width="1240" height="2900" fill="#04202e"/><rect x="540" y="-500" width="1240" height="2900" fill="#2a0510"/>${rep(80, () => `<ellipse cx="${-300 + azar() * 1700}" cy="${azar() * 1500}" rx="${20 + azar() * 80}" ry="${6 + azar() * 20}" fill="#fff" opacity="${.02 + azar() * .04}"/>`)}`,
  medio: `${suelo(1270, '#fff', '#0d0814')}<path id="grieta" d="M560 300 L505 560 L575 720 L500 940 L580 1120 L520 1380" fill="none" stroke="#fff" stroke-width="14" stroke-linejoin="round"/>`,
  personaje: en(120, 1330, .46, silueta('b1')) + en(300, 1420, .52, silueta('b2')) + en(960, 1330, .46, silueta('d1', { luz: '#ff2344' })) + en(790, 1420, .52, silueta('d2', { luz: '#ff2344' })) + en(540, 1560, .64, actorSVG('a9'), 'm9'),
  frente: cortinas(),
});
// ───────── e10 · mensaje: los hilos (42,95 – 48,38) ─────────
const hilo = (id, x1, x2) => `<line id="${id}" x1="${x1}" y1="618" x2="${x2}" y2="1130" stroke="#bff8ff" stroke-width="7" stroke-linecap="round"/>`;
escena('e10', {
  fondo: `${fondoNeon('#19e6ff', '#ff2344', '#05030a')}<circle cx="540" cy="760" r="420" fill="#19e6ff" opacity=".1"/>`,
  medio: `${suelo(1360)}<rect x="330" y="960" width="420" height="34" rx="12" fill="#2a1a3a" stroke="#ff2344" stroke-width="7"/>${foco(540, '#bff8ff', 330, 970)}`,
  personaje: `<g id="hilos">${hilo('s1', 329, 240)}${hilo('s2', 329, 520)}${hilo('s3', 751, 560)}${hilo('s4', 751, 840)}</g>`
    + en(540, 972, .56, actorSVG('a10'))
    + en(230, 1400, .38, silueta('t1', { luz: '#ff2344' }), 'p1') + en(540, 1400, .38, silueta('t2', { luz: '#ffd23f' }), 'p2') + en(850, 1400, .38, silueta('t3', { luz: '#a24bff' }), 'p3')
    + `<g id="mons10"><g fill="#05030a" stroke="#19e6ff" stroke-width="9" stroke-linejoin="round"><path d="M470 1120 L380 1060 L360 990 M610 1120 L700 1060 L720 990 M480 1200 L390 1230 L360 1310 M600 1200 L690 1230 L720 1310" fill="none" stroke-width="34" stroke="#19e6ff"/><path d="M470 1100 L460 1010 L500 1050 Q540 1036 580 1050 L620 1010 L610 1100 L620 1330 L574 1330 L540 1250 L506 1330 L460 1330 Z"/></g>${equis(540, 1170, 150, 'x10')}</g>`,
  frente: cortinas(),
});
// ───────── e11 · sigue la cuenta (48,38 – 51,38) ─────────
escena('e11', {
  fondo: fondoNeon('#ff2344', '#19e6ff'),
  medio: `${suelo(1330, '#ff2344')}${foco(540, '#19e6ff', 380, 1480)}
    <g id="candado"><path d="M490 500 v-40 a50 50 0 0 1 100 0 v40" fill="none" stroke="#ffd23f" stroke-width="22"/><rect x="460" y="496" width="160" height="130" rx="20" fill="#ffd23f" stroke="#08060c" stroke-width="9"/><circle cx="540" cy="550" r="18" fill="#08060c"/></g>
    <g id="boton"><rect x="190" y="690" width="700" height="190" rx="95" fill="#ff2344" stroke="#fff" stroke-width="12"/><g id="btA">${texto(540, 814, 'SEGUIR  +', 96, '#fff')}</g><g id="btB">${texto(540, 814, 'SIGUIENDO ✓', 80, '#fff')}</g></g>`,
  personaje: en(540, 1580, .62, actorSVG('a11')) + `<g id="dedo"><path d="M742 884 l0 120 l34 -30 l26 58 l34 -16 l-26 -56 l46 -4 Z" fill="#fff" stroke="#08060c" stroke-width="8" stroke-linejoin="round"/></g>`,
  frente: cortinas(),
});

// estados de partida de todo lo nuevo
document.querySelectorAll('.escena [data-eje]').forEach((el) => gsap.set(el, { svgOrigin: el.dataset.eje }));
document.querySelectorAll('.escena .bola').forEach((el) => gsap.set(el, { svgOrigin: `${el.dataset.x} ${el.dataset.y}` }));

// ───────── animación de cada escena ─────────
// e1: MOKAP; el actor camina hacia la cámara
camara('e1', [[6.72, mira(540, 760, 1.35, -2)], [6.74, mira(540, 950, 1.0), .8, 'expo.out'], [8.2, mira(540, 940, 1.07, 1), .7], [10.1, mira(540, 1000, 1.22, -1), .6, 'power3.inOut'], [11.35, mira(540, 940, 1.04), .5], [12.6, mira(560, 960, 1.1, .8), 1.0, 'sine.inOut']]);
aparece('#nombre', 7.2);
tl.to('#nombre', { autoAlpha: 0, y: -60, duration: .25, ease: 'power2.in' }, 11.3);
gsap.set('#nombre', { transformOrigin: '50% 50%' });
gsap.set('#m1', { svgOrigin: '540 760' });
tl.fromTo('#m1', { scale: .52 }, { scale: 1, duration: 3.3, ease: 'power1.inOut', immediateRender: false }, 6.75);
for (let i = 0; i < 10; i++) {
  const t = 6.78 + i * .32, a = i % 2 ? 'pi' : 'pd', b = i % 2 ? 'pd' : 'pi';
  tl.to(`#a1${a}`, { scaleY: .88, duration: .16, ease: 'sine.inOut', repeat: 1, yoyo: true }, t);
  tl.to('#a1cuerpo', { y: -22, duration: .16, ease: 'sine.out', repeat: 1, yoyo: true }, t);
  tl.to(['#a1bi', '#a1bd'], { rotation: i % 2 ? 11 : -11, duration: .3, ease: 'sine.inOut' }, t);
  tl.to(`#a1${b}`, { scaleY: 1, duration: .16, ease: 'sine.inOut' }, t);
}
pose('a1', { bi: 62, bib: 40, bd: -62, bdb: -40, cabeza: 7 }, 10.2);
pose('a1', { bi: 4, bib: 0, bd: -4, bdb: 0, cabeza: 0 }, 11.2, .3, 'power2.inOut');
tl.to('#m1', { x: -230, duration: .4, ease: 'power3.inOut' }, 11.25);
[['ic1', 11.55], ['ic2', 12.25], ['ic3', 12.98]].forEach(([id, t]) => {
  gsap.set(`#${id}`, { transformOrigin: '50% 50%' });
  aparece(`#${id}`, t - .12);
  aparece(`#${id}x`, t + .14, {}, .16);
  gsap.set(`#${id}x`, { transformOrigin: '50% 50%' });
  golpe(t + .14, .35);
});
pose('a1', { bd: -118, bdb: -50 }, 12.25);
pose('a1', { bd: -4, bdb: 0, cabeza: -10 }, 13.1);
vivo('a1', 10.1, 13.7);
rotulo('DEADLY ALLIANCE<br><b>2002</b>', 8.3, 11.4, 210, '', 78);
rotulo('PERSONAJE SECRETO', 10.2, 11.4, 440, 'caja', 54);
rotulo('SIN CAPA · SIN ARMAS', 11.5, 13.7, 220, '', 64);
rotulo('<b>SIN VENGANZA</b>', 13.0, 13.7, 320, '', 82);

// e2: clase en Chicago, paneo
camara('e2', [[13.72, mira(300, 1050, 1.45, -1.5)], [13.74, mira(430, 1060, 1.35), 1.2, 'sine.inOut'], [14.95, mira(660, 1060, 1.35, 1), 1.0, 'power2.inOut'], [16.25, mira(540, 930, 1.08), .5, 'power3.out']]);
const kata = (p, t) => {
  pose(p, { bi: 88, bib: 0, bd: -25, bdb: -110, pi: 20, pd: -20 }, t, .22);
  pose(p, { bi: 25, bib: 110, bd: -88, bdb: 0 }, t + .62, .2);
  pose(p, { bi: 130, bib: 30, bd: -130, bdb: -30, pi: 4, pd: -4 }, t + 1.28, .26);
  pose(p, { bi: 90, bib: -20, bd: -20, bdb: -100, pd: -46, pdb: 30 }, t + 1.9, .22);
  pose(p, { bi: 10, bib: 0, bd: -10, bdb: 0, pd: -6, pdb: 0 }, t + 2.5, .3);
};
kata('a2', 13.82);
['al1', 'al2', 'al3'].forEach((p, i) => { kata(p, 13.95 + i * .05); vivo(p, 13.74, 16.9, i * .1); });
vivo('a2', 13.74, 16.9);
rotulo('MAESTRO DE<br><b>ARTES MARCIALES</b>', 15.02, 16.9, 190, '', 76);
rotulo('CHICAGO', 16.4, 16.9, 390, 'caja cian', 62);

// e3: la llamada
camara('e3', [[16.9, mira(330, 1050, 1.55, 1.5)], [16.92, mira(360, 1040, 1.45), .65, 'sine.out'], [17.65, mira(760, 1040, 1.45, -1.5), .4, 'power3.inOut'], [18.5, mira(540, 940, 1.02), .5, 'power3.out'], [19.62, mira(780, 1060, 1.5, 1.5), .45, 'power3.inOut'], [20.1, mira(760, 1050, 1.58), .65, 'sine.inOut']]);
pose('cg', { bd: -28, bdb: -142, cabeza: -8 }, 16.92, .3);
tl.fromTo('#ondas path', { autoAlpha: 0 }, { autoAlpha: 1, duration: .14, ease: 'sine.in', stagger: .09, repeat: 5, yoyo: true, immediateRender: false }, 17.0);
tl.set('#ondas', { autoAlpha: 0 }, 18.4);
gsap.set('#telA', { autoAlpha: 0 });
tl.set('#telA', { autoAlpha: 1 }, 17.2);
pose('a3', { bi: 25, bib: 140, cabeza: 8 }, 17.65);
pose('cg', { bi: 70, bib: 40 }, 18.0);
gsap.set('#tapa', { svgOrigin: '430 1328' });
tl.fromTo('#tapa', { rotation: -28 }, { rotation: 0, duration: .12, ease: 'power4.in', immediateRender: false }, 18.55);
golpe(18.67, .4);
pose('a3', { bi: 110, bib: 30, bd: -110, bdb: -30, pi: 22, pd: -22, cabeza: 0 }, 19.4);
pose('a3', { bi: 40, bib: 90, bd: -150, bdb: -20, pd: -4 }, 19.95);
tl.to('#a3actor .bola', { scale: 1.8, duration: .14, ease: 'back.out(3)', repeat: 1, yoyo: true, stagger: .018 }, 19.7);
vivo('a3', 16.92, 20.75); vivo('cg', 16.92, 20.75, .2);
rotulo('JOHNNY CAGE<br><b>LLAMANDO…</b>', 17.02, 18.45, 200, '', 76);
rotulo('¡A GRABAR!', 18.6, 19.6, 240, 'caja', 70);
rotulo('CAPTURA DE<br><b>MOVIMIENTO</b>', 19.68, 20.75, 200, '', 80);

// e4: una persona real
camara('e4', [[20.78, mira(250, 1200, 1.6, -2)], [20.8, mira(420, 1100, 1.3), .9, 'sine.out'], [21.7, mira(540, 860, 1.28, 1), .65, 'power3.inOut'], [23.15, mira(540, 990, 1.12), .35, 'power3.out'], [23.5, mira(540, 1000, 1.2, -.8), .6, 'sine.inOut']]);
pose('a4', { bd: -105, bdb: -20, cabeza: 12 }, 21.0);
vivo('a4', 20.8, 24.1);
gsap.set('#duda4', { svgOrigin: '540 810' });
tl.to('#duda4', { scale: 1.2, duration: .4, ease: 'sine.inOut', repeat: 5, yoyo: true }, 20.8);
gsap.set('#placa', { svgOrigin: '540 1273' });
aparece('#placa', 23.24);
golpe(23.28, .6);
rotulo('<b>PERSONA REAL</b>', 22.3, 24.1, 240, '', 90);

// e5: se alejan
camara('e5', [[24.12, mira(540, 1100, 1.35, 1.5)], [24.14, mira(540, 980, 1.08), .6, 'power3.out'], [25.2, mira(540, 940, 1.2, -1.2), .9, 'sine.inOut']]);
['se1', 'se2'].forEach((id, i) => {
  gsap.set(`#${id}`, { svgOrigin: '545 940' });
  tl.fromTo(`#${id}`, { scale: 1.08 }, { scale: .52, duration: 2.1, ease: 'sine.in', immediateRender: false }, 24.14);
  const p = `v${i + 1}`;
  for (let k = 0; k < 6; k++) {
    const t = 24.14 + k * .34 + i * .1;
    tl.to(`#${p}${k % 2 ? 'pi' : 'pd'}`, { scaleY: .86, duration: .17, ease: 'sine.inOut', repeat: 1, yoyo: true }, t);
    tl.to(`#${p}cuerpo`, { y: -18, duration: .17, ease: 'sine.out', repeat: 1, yoyo: true }, t);
  }
});
gsap.set('#rayo5', { autoAlpha: 0 });
[24.74, 24.92, 25.8].forEach((t) => tl.set('#rayo5', { autoAlpha: 1 }, t).set('#rayo5', { autoAlpha: 0 }, t + .09));
golpe(24.76, .6);
rotulo('RAIDEN', 24.72, 26.2, 230, 'caja cian', 110);
rotulo('PRIMEROS JUEGOS', 25.36, 26.2, 450, '', 60);

// e6: animador en Midway
camara('e6', [[26.25, mira(540, 700, 1.5, -1.5)], [26.27, mira(540, 950, 1.0), .7, 'expo.out'], [27.35, mira(330, 990, 1.45, 1), .55, 'power3.inOut'], [28.45, mira(750, 1060, 1.4, -1.2), .55, 'power3.inOut'], [29.05, mira(540, 960, 1.06), .6, 'sine.inOut']]);
gsap.set('#midway', { svgOrigin: '540 670' });
tl.to('#midway', { autoAlpha: 0, duration: .15, ease: 'power1.in' }, 28.3);
aparece('#midway', 26.86);
gsap.set(['#esqI', '#esqD'], { svgOrigin: '295 880' });
[[27.4, 60, -20], [27.9, 10, -110], [28.5, 100, -100], [29.0, 20, -40], [29.35, 70, -70]].forEach(([t, a, b]) => {
  pose('a6', { bi: a, bd: b, bib: a * .4, bdb: b * .3 }, t, .3);
  tl.to('#esqI', { rotation: a, duration: .3, ease: 'back.out(1.5)' }, t + .08);
  tl.to('#esqD', { rotation: b, duration: .3, ease: 'back.out(1.5)' }, t + .08);
});
vivo('a6', 26.27, 29.65);
rotulo('<b>ANIMADOR</b>', 27.44, 28.45, 240, '', 90);
rotulo('ARTISTA DE<br><b>CAPTURA</b>', 28.45, 29.65, 200, '', 82);

// e7: el hermano
camara('e7', [[29.68, mira(540, 1300, 1.4, 1.5)], [29.7, mira(540, 1050, 1.06), .6, 'power3.out'], [30.72, mira(330, 880, 1.45, -1.2), .35, 'power3.inOut'], [31.38, mira(540, 880, 1.45, 1), .35, 'power3.inOut'], [32.1, mira(750, 880, 1.45, -1), .35, 'power3.inOut'], [32.9, mira(540, 1000, 1.04), .55, 'power2.inOut']]);
[['n1', 30.8], ['n2', 31.46], ['n3', 32.16]].forEach(([id, t], i) => {
  gsap.set(`#${id}`, { opacity: .3 });
  tl.to(`#${id}`, { opacity: 1, duration: .12, ease: 'power2.out' }, t);
  pose(`${id}s`, [{ bi: 120, bd: -30, bdb: -100, pi: 28, pd: -28 }, { bi: 85, bib: 20, bd: -85, bdb: -20, pi: 35, pd: -35 }, { bi: 20, bib: 130, bd: -140, pi: 10, pd: -40 }][i], t, .24);
  golpe(t, .35);
});
pose('h1', { bd: -62, bdb: -30, cabeza: 8 }, 30.15);
pose('h2', { cabeza: -10 }, 30.3);
vivo('h1', 29.7, 33.7); vivo('h2', 29.7, 33.7, .25);
rotulo('SU HERMANO<br><b>DANIEL PESINA</b>', 29.86, 30.76, 200, '', 80);
rotulo('SCORPION', 30.8, 31.42, 260, 'caja cian', 80);
rotulo('SUB-ZERO', 31.46, 32.12, 260, 'caja cian', 80);
rotulo('JOHNNY CAGE', 32.16, 32.85, 260, 'caja cian', 80);
rotulo('<b>DANIEL PESINA</b><br>PRIMER JUEGO', 32.95, 33.7, 200, '', 76);

// e8: personaje secreto y homenaje
camara('e8', [[33.72, mira(540, 1250, 1.35, -1.5)], [33.74, mira(540, 990, 1.0), .8, 'power3.out'], [35.35, mira(540, 880, 1.45, 1.2), .6, 'power3.inOut'], [36.9, mira(540, 900, 1.25, -1), .7], [38.35, mira(540, 1080, 1.1), .4, 'power3.out'], [38.75, mira(540, 1100, 1.18, .8), .35, 'sine.out']]);
gsap.set(['#carta', '#marca8', '#duda8'], { svgOrigin: '540 870' });
tl.fromTo('#marca8', { scale: 1.12 }, { scale: 1, duration: .3, ease: 'sine.inOut', repeat: 5, yoyo: true, immediateRender: false }, 33.75);
gsap.set('#carta', { autoAlpha: 0 });
pose('c1', { bd: -140, bdb: -10 }, 34.6); pose('c2', { bi: 140, bib: 10 }, 34.7);
tl.set('#duda8', { autoAlpha: 0 }, 35.55);
tl.fromTo('#carta', { autoAlpha: 1, y: 700, rotation: -25, scale: 1.5 }, { autoAlpha: 1, y: 0, rotation: 0, scale: 1, duration: .55, ease: 'back.out(1.3)', immediateRender: false }, 35.52);
golpe(36.05, .6);
gsap.set(['#premio', '#confeti'], { autoAlpha: 0 });
tl.set(['#premio', '#confeti'], { autoAlpha: 1 }, 38.4);
tl.fromTo('#confeti rect', { y: 0 }, { y: 1300, duration: 1.5, ease: 'power1.in', stagger: .006, immediateRender: false }, 38.4);
pose('a8', { bi: 55, bib: 100, cabeza: 14 }, 38.45);
['c1', 'c2'].forEach((p, i) => { vivo(p, 33.74, 39.05, i * .2); });
vivo('a8', 33.74, 39.05);
rotulo('LOS CREADORES', 34.2, 35.4, 250, '', 72);
rotulo('SU ACTOR DE<br><b>CAPTURA</b>', 35.5, 37.1, 190, '', 76);
rotulo('SECRETO DESBLOQUEADO', 37.5, 38.35, 270, 'caja', 54);
rotulo('UN <b>HOMENAJE</b>', 38.42, 39.05, 250, '', 100);

// e9: del lado del bien
camara('e9', [[39.1, mira(540, 700, 1.5, 2)], [39.12, mira(540, 960, 1.0), .7, 'expo.out'], [40.2, mira(360, 1130, 1.35, -1.5), .55, 'power3.inOut'], [41.45, mira(540, 960, 1.02), .45, 'power3.out'], [42.2, mira(540, 1120, 1.28, 1.2), .4, 'power3.out']]);
['b1', 'b2', 'd1', 'd2'].forEach((p, i) => {
  vivo(p, 39.12, 42.9, i * .08);
  pose(p, i < 2 ? { bi: 40, bib: 100, bd: -100, bdb: -20, pi: 16, pd: -16 } : { bi: 100, bib: 20, bd: -40, bdb: -100, pi: 16, pd: -16 }, 39.4 + i * .06);
});
tl.to('#m9', { y: -130, duration: .22, ease: 'power2.out', repeat: 1, yoyo: true }, 40.25);
tl.to('#m9', { x: -110, duration: .44, ease: 'sine.inOut' }, 40.25);
pose('a9', { bi: 120, bib: 40, bd: -35, bdb: -110, pi: 24, pd: -24 }, 40.5);
pose('a9', { bi: 55, bib: 95, bd: -55, bdb: -95, pi: 6, pd: -6, cabeza: 13 }, 41.55);
tl.to('#a9torso', { y: -26, duration: .16, ease: 'back.out(3)', repeat: 1, yoyo: true }, 42.28);
gsap.set('#grieta', { strokeDasharray: 1400, strokeDashoffset: 1400 });
tl.to('#grieta', { strokeDashoffset: 0, duration: .35, ease: 'power3.in' }, 39.3);
golpe(39.65, .6);
vivo('a9', 39.12, 40.2);
rotulo('DEL LADO<br>DEL <b>BIEN</b>', 40.3, 41.45, 200, '', 90);
rotulo('RESULTADO:', 41.6, 42.9, 220, '', 80);
rotulo('EL MISMO', 42.28, 42.9, 350, 'caja', 76);

// e10: los hilos
camara('e10', [[42.95, mira(540, 600, 1.6, -2)], [42.97, mira(540, 760, 1.4), .9, 'sine.out'], [44.2, mira(540, 990, 1.0), .6, 'power3.inOut'], [45.6, mira(540, 1140, 1.35, 1.5), .45, 'power3.inOut'], [46.35, mira(540, 960, 1.02), .5, 'power3.out'], [47.3, mira(540, 900, 1.14, -1), 1.0, 'sine.inOut']]);
pose('a10', { bi: 74, bib: 6, bd: -74, bdb: -6 }, 43.0, .5);
gsap.set('#mons10', { autoAlpha: 0 }); gsap.set('#x10', { autoAlpha: 0, transformOrigin: '50% 50%' });
tl.set('#p2', { autoAlpha: 0 }, 44.95).set('#mons10', { autoAlpha: 1 }, 44.95);
tl.fromTo('#x10', { autoAlpha: 0, scale: 1.8 }, { autoAlpha: 1, scale: 1, duration: .18, ease: 'power4.in', immediateRender: false }, 45.76);
golpe(45.92, .8);
tl.set('#mons10', { autoAlpha: 0 }, 46.3).set('#p2', { autoAlpha: 1 }, 46.3);
['t1', 't2', 't3'].forEach((p) => pose(p, { bi: 70, bib: 50, bd: -70, bdb: -50, pi: 14, pd: -14 }, 43.1, .4));
for (let i = 0; i < 11; i++) {
  const t = 43.5 + i * .44, a = i % 2 ? 1 : -1;
  tl.to('#a10bi', { rotation: 74 + 16 * a, duration: .4, ease: 'sine.inOut' }, t);
  tl.to('#a10bd', { rotation: -74 + 16 * a, duration: .4, ease: 'sine.inOut' }, t);
  tl.to('#a10cabeza', { rotation: 6 * a, duration: .4, ease: 'sine.inOut' }, t);
  // punta de los hilos pegada a las manos
  const mano = (ang) => { const r = ang * Math.PI / 180, x = 464 - 76 * Math.cos(r) - 290 * Math.sin(r), y = 860 - 76 * Math.sin(r) + 290 * Math.cos(r); return [540 + (x - 540) * .56, 972 + (y - 1500) * .56]; };
  const [ix, iy] = mano(74 + 16 * a), [dx, dy] = mano(74 - 16 * a);
  tl.to(['#s1', '#s2'], { attr: { x1: ix, y1: iy }, duration: .4, ease: 'sine.inOut' }, t);
  tl.to(['#s3', '#s4'], { attr: { x1: 1080 - dx, y1: dy }, duration: .4, ease: 'sine.inOut' }, t);
  [['#p1', a, 's1'], ['#p2', -a, 's2'], ['#p3', -a, 's4']].forEach(([id, d, hiloId]) => {
    tl.to(id, { y: 34 * d, duration: .4, ease: 'sine.inOut' }, t + .03);
    tl.to(`#${hiloId}`, { attr: { y2: 1130 + 34 * d }, duration: .4, ease: 'sine.inOut' }, t + .03);
  });
  tl.to('#s3', { attr: { y2: 1130 - 34 * a }, duration: .4, ease: 'sine.inOut' }, t + .03);
  ['t1', 't2', 't3'].forEach((p, k) => {
    tl.to(`#${p}bi`, { rotation: 70 + 45 * (k % 2 ? -a : a), duration: .4, ease: 'sine.inOut' }, t + .03);
    tl.to(`#${p}bd`, { rotation: -70 + 45 * (k % 2 ? -a : a), duration: .4, ease: 'sine.inOut' }, t + .03);
  });
}
vivo('a10', 42.97, 48.35);
rotulo('EL MÁS <b>BIZARRO</b>', 43.82, 44.95, 220, '', 80);
rotulo('NO DE UN <b>MONSTRUO</b>', 45.04, 46.3, 220, '', 66);
rotulo('NACIÓ DE QUIEN<br><b>MOVÍA A LOS DEMÁS</b>', 46.34, 48.35, 200, '', 72);

// e11: sigue la cuenta
camara('e11', [[48.38, mira(540, 600, 1.45, 1.5)], [48.4, mira(540, 940, 1.04), .7, 'expo.out'], [49.55, mira(540, 1100, 1.2, -1.2), .55, 'power3.inOut'], [50.4, mira(540, 850, 1.3), .4, 'power3.out'], [50.85, mira(540, 940, 1.08, 1), .5, 'sine.inOut']]);
gsap.set('#boton', { svgOrigin: '540 785' }); gsap.set('#candado', { svgOrigin: '540 560' });
gsap.set('#btB', { autoAlpha: 0 });
aparece('#candado', 49.0);
tl.to('#candado', { rotation: 12, duration: .13, ease: 'sine.inOut', repeat: 5, yoyo: true }, 49.3);
pose('a11', { bi: 150, bib: 10, cabeza: -8 }, 49.4);
tl.to('#boton', { scale: 1.07, duration: .28, ease: 'sine.inOut', repeat: 5, yoyo: true }, 48.6);
tl.fromTo('#dedo', { x: 220, y: 380 }, { x: -60, y: -60, duration: .5, ease: 'power3.out', immediateRender: true }, 49.95);
tl.to('#dedo', { y: -90, duration: .08, ease: 'power2.in', repeat: 1, yoyo: true }, 50.46);
tl.set('#btA', { autoAlpha: 0 }, 50.55).set('#btB', { autoAlpha: 1 }, 50.55);
tl.set('#boton rect', { attr: { fill: '#0f7f94' } }, 50.55);
golpe(50.56, .5);
pose('a11', { bi: 140, bib: 20, bd: -140, bdb: -20, cabeza: 0 }, 50.6);
vivo('a11', 48.4, 51.35);
rotulo('SIGUE LA <b>CUENTA</b>', 50.46, 51.35, 220, '', 80);
rotulo('OTRO <b>SECRETO</b>', 49.0, 50.4, 220, '', 80);

// e12: cierre en el pasillo del principio (escena e0) y bucle
const CORTE = 54.72;
cam(51.38, 0, { fx: 540, fy: 1060, s: 1.25, r: 0 });
cam(51.4, 1.4, { fx: 540, fy: 1030, s: 1.4, r: -.8 }, 'sine.inOut');
cam(52.9, .35, { fx: 540, fy: 930, s: 1.55, r: 1.4 }, 'power3.out');
cam(53.3, .7, { fx: 540, fy: 920, s: 1.65, r: .6 }, 'sine.inOut');
cam(54.0, .4, { fx: 540, fy: 1030, s: 1.3, r: 0 }, 'power3.inOut');
tl.set('#duda', { autoAlpha: 1 }, 51.38);
tl.set(['#bi', '#bib', '#bd', '#bdb', '#cabeza', '#pi', '#pd'], { rotation: 0 }, 51.38);
pose('', { bi: 4, bd: -4 }, 51.45, .3);
pose('', { bi: 48, bib: 100, bd: -48, bdb: -100, cabeza: 12 }, 52.9);
tl.to('#torso', { y: -30, duration: .2, ease: 'back.out(3)', repeat: 1, yoyo: true }, 52.95);
tl.to('#ojos', { scaleY: .1, duration: .06, ease: 'power1.in', repeat: 1, yoyo: true }, 53.6);
pose('', { cabeza: -8 }, 53.7);
vivo('', 51.4, 52.85);
rotulo('¿LO <b>SABÍAS?</b>', 51.5, CORTE, 230, '', 120);
// corte limpio: queda igual que el cuadro 0
cam(CORTE, 0, { fx: 540, fy: 820, s: 1.0, r: 0 });
tl.set('#actor', { autoAlpha: 0 }, CORTE);
tl.set('#medio', { filter: 'none' }, CORTE);
tl.set('#duda', { scale: .85, rotation: -5 }, CORTE);
tl.set('#titulo', { autoAlpha: 1, y: 0, scale: 1.05 }, CORTE);

// ───────── cambios de escena, etiquetas ─────────
const CORTES = [['e0', 0], ['e1', 6.72], ['e2', 13.72], ['e3', 16.9], ['e4', 20.78], ['e5', 24.12], ['e6', 26.25], ['e7', 29.68], ['e8', 33.72], ['e9', 39.1], ['e10', 42.95], ['e11', 48.38], ['e0', 51.38]];
for (let i = 1; i <= 11; i++) gsap.set(`#e${i}`, { visibility: 'hidden' });
CORTES.slice(1).forEach(([id, t], i) => {
  tl.set(`#${CORTES[i][0]}`, { visibility: 'hidden' }, t);
  tl.set(`#${id}`, { visibility: 'visible' }, t);
  tl.fromTo('#rojo', { opacity: .5 }, { opacity: 0, duration: .22, ease: 'power2.out', immediateRender: false }, t);
});
const etiqueta = (txt, t) => {
  tl.set('#etiqueta', { textContent: txt }, t);
  tl.fromTo('#etiqueta', { scale: 1.45 }, { scale: 1, duration: .3, ease: 'back.out(2)', immediateRender: false }, t);
};
etiqueta('CONTEXTO', 6.72);
etiqueta('MENSAJE', 42.95);
tl.set('#etiqueta', { autoAlpha: 0 }, 48.38);
tl.set('#etiqueta', { autoAlpha: 1, textContent: 'CONFLICTO' }, CORTE);

// ───────── subtítulos del resto ─────────
const ROJAS = /^(Mokap|2002|secreto|venganza|Chicago|Hollywood|Carlos|Pesina|Raiden|Midway|Daniel|Scorpion|Sub-Zero|Cage|homenaje|bien|resultado|bizarro|monstruo|demás|sigue|sabías|raro|verdad)\W*$/i;
const grupos = [];
let g = [], largo = 0;
PALABRAS.forEach(([w, t]) => {
  if (g.length && (g.length === 3 || largo + w.length > 13)) { grupos.push(g); g = []; largo = 0; }
  g.push([w.toUpperCase().replace(/,$/, ''), t, ROJAS.test(w)]); largo += w.length + 1;
  if (/[.?!:,…]$/.test(w)) { grupos.push(g); g = []; largo = 0; }
});
if (g.length) grupos.push(g);
$('#subs').insertAdjacentHTML('beforeend', grupos.map((gr, i) => `<div class="grupo" id="h${i}">${gr.map(([w, , k], j) => `<span class="${k ? 'clave' : ''}" id="h${i}w${j}">${w}</span>`).join(' ')}</div>`).join(''));
grupos.forEach((gr, i) => {
  gsap.set(`#h${i}`, { autoAlpha: 0 });
  tl.set(`#h${i}`, { autoAlpha: 1 }, gr[0][1]);
  gr.forEach(([, t], j) => {
    gsap.set(`#h${i}w${j}`, { display: 'none' });
    tl.set(`#h${i}w${j}`, { display: 'inline-block' }, t);
    tl.fromTo(`#h${i}w${j}`, { scale: 1.35, y: 14 }, { scale: 1, y: 0, duration: .13, ease: 'back.out(2.4)', immediateRender: false }, t);
  });
  if (i + 1 < grupos.length) tl.set(`#h${i}`, { autoAlpha: 0 }, grupos[i + 1][0][1] - .001);
});

// grano hasta el final
for (let i = 0; 6.7 + i * .05 < TOTAL; i++) tl.set('#grano', { x: Math.round(azar() * 140 - 70), y: Math.round(azar() * 140 - 70) }, 6.7 + i * .05);
tl.set({}, {}, TOTAL);
