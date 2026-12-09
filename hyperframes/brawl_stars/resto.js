// De 4.76 s al final. Usa lo que define gancho.js (tl, svg, capa, rep, estrella, golpe, T, COLORES, azar).
const FIN = 59.8;
const CORTES = [4.76, 19.9, 25.44, 31.52, 37.74, 47.98, 54.56, FIN];
const lim = (v) => Math.min(1, Math.max(0, v));
const entra = (t, t0, d = .3) => { const u = lim((t - t0) / d); return u * u * (3 - 2 * u); };
const rebote = (t, t0, d = .35) => { const u = lim((t - t0) / d); return u === 0 ? 0 : 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; };
const pj = (nombre, x, y, s, estado, op = 1) => `<g opacity="${op}" transform="translate(${x - 150 * s} ${y - 432 * s}) scale(${s})">${PJ[nombre].dibujar(estado)}</g>`;
const pose = (t, linea) => PJ.poseEn(linea.map(([desde, p]) => ({ desde, pose: p })), t);
const sombra = (x, y, rx, op = .3) => `<ellipse cx="${x}" cy="${y + 4}" rx="${rx}" ry="${rx * .18}" fill="#120818" opacity="${op}"/>`;
const letra = (x, y, texto, tam, color = '#fff', extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="${tam}" fill="${color}" stroke="#1b1030" stroke-width="${tam * .16}" paint-order="stroke" stroke-linejoin="round" ${extra}>${texto}</text>`;
const placa = (x, y, texto, tam, fondo, k = 1, giro = 0, color = '#fff') => (k <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${k})">
  <rect x="${-(texto.length * tam * .37 + 34)}" y="${-tam * .82}" width="${texto.length * tam * .74 + 68}" height="${tam * 1.5}" rx="18" fill="${fondo}" stroke="#fff" stroke-width="8"/>
  <text y="${tam * .3}" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="${tam}" fill="${color}">${texto}</text></g>`);
const flecha = (x, y, k, color = '#ffd23f') => (k <= 0 ? '' : `<path transform="translate(${x} ${y}) scale(${k})" d="M-26 -90 H26 V-40 H58 L0 24 L-58 -40 H-26 Z" fill="${color}" stroke="${T}" stroke-width="9" stroke-linejoin="round"/>`);
const manchas = (n, y0, alto, a, b, op = .14) => rep(n, () => `<ellipse cx="${-150 + azar() * 1380}" cy="${y0 + azar() * alto}" rx="${20 + azar() * 80}" ry="${6 + azar() * 22}" fill="${azar() > .5 ? a : b}" opacity="${op * (.5 + azar())}"/>`);
const motas = (n, y0, alto, color) => rep(n, () => `<circle cx="${azar() * 1080}" cy="${y0 + azar() * alto}" r="${3 + azar() * 7}" fill="${color}" opacity="${.2 + azar() * .4}"/>`);
const degradado = (id, ...c) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.map((x, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${x}"/>`).join('')}</linearGradient></defs>`;
const todo = (fill) => `<rect x="-300" y="-300" width="1680" height="2520" fill="${fill}"/>`;

// ───────── Contenedores de las escenas ─────────
const escenas = [];
function escena(i, fondo, medio, frente, pintar) {
  const d = document.createElement('div');
  d.className = 'llena escena'; d.id = 'e' + i;
  d.innerHTML = ['f', 'm', 'p', 'd'].map((c) => `<div class="llena c-${c}" id="e${i}${c}"></div>`).join('');
  $('#temblor').appendChild(d);
  capa(`e${i}f`, fondo); capa(`e${i}m`, medio); capa(`e${i}p`, ''); capa(`e${i}d`, frente);
  escenas[i] = { ini: CORTES[i - 1], fin: CORTES[i], pintar, destino: $(`#e${i}p svg`) };
}
// cámara: el punto (fx, fy) queda en el centro de la pantalla con la escala s
const cam = (fx, fy, s) => ({ x: 540 - s * fx, y: 960 - s * fy, scale: s });
const camara = (i, pasos) => {
  tl.set('#e' + i, cam(...pasos[0][1]), 0);
  for (let k = 1; k < pasos.length; k++) {
    const [t, destino, dura, ease] = pasos[k];
    tl.to('#e' + i, { ...cam(...destino), duration: dura, ease: ease || 'sine.inOut' }, t);
  }
};

// ═════════ 1. La atracción del video para inversores (4.76 – 19.9) ═════════
const poste = (x) => `<rect x="${x}" y="330" width="74" height="800" fill="#f0b73f" stroke="${T}" stroke-width="7"/>`;
const tunel = (x, lado) => `<g stroke="${T}" stroke-width="8"><path d="M${x} 1240 V850 Q${x + lado * 110} 700 ${x + lado * 220} 850 V1240 Z" fill="#7a2340"/>
  <path d="M${x + lado * 30} 1240 V880 Q${x + lado * 110} 770 ${x + lado * 190} 880 V1240 Z" fill="#12060f"/></g>`;
escena(1,
  `${degradado('c1', '#2aa6c9', '#9fe3ee')}${todo('url(#c1)')}
   ${rep(30, (i) => `<line x1="${-200 + i * 52}" y1="${640 + Math.sin(i * .45) * 190}" x2="${-200 + i * 52}" y2="1150" stroke="#c9784a" stroke-width="9"/>`)}
   <path d="M-220 570 Q60 380 260 660 T740 640 T1320 560" fill="none" stroke="#8a3f2a" stroke-width="26"/>
   <path d="M-220 570 Q60 380 260 660 T740 640 T1320 560" fill="none" stroke="#fff1c9" stroke-width="9"/>
   ${manchas(80, 0, 1100, '#fff', '#1b7f9f')}`,
  `<rect x="-300" y="-300" width="1680" height="640" fill="#e8553f"/>
   ${rep(18, (i) => `<path d="M${-300 + i * 96} 330 q48 76 96 0 Z" fill="${i % 2 ? '#fff4dc' : '#e8553f'}" stroke="${T}" stroke-width="6"/>`)}
   ${poste(30)}${poste(976)}
   <rect x="-300" y="1130" width="1680" height="130" fill="#3f9fbf" stroke="${T}" stroke-width="8"/>
   <rect x="-300" y="1150" width="1680" height="22" fill="#c9d6e0"/><rect x="-300" y="1220" width="1680" height="22" fill="#c9d6e0"/>
   <rect x="-300" y="1260" width="1680" height="960" fill="#b8473a"/>
   ${rep(16, (i) => `<line x1="${-300 + i * 120}" y1="1260" x2="${-760 + i * 200}" y2="2200" stroke="#8f2f28" stroke-width="7"/>`)}
   ${manchas(90, 1270, 700, '#f08a5a', '#5a1a18')}
   ${tunel(1000, 1)}${tunel(80, -1)}
   <g stroke="${T}" stroke-width="7"><rect x="800" y="560" width="150" height="180" rx="14" fill="#fff4dc"/></g>
   ${letra(875, 625, 'MIDE', 34, '#ff4d6a')}${letra(875, 675, 'TANTO', 34, '#38c6d9')}${letra(875, 725, '▲', 40, '#ffd23f')}
   ${rep(7, (i) => `<g stroke="${T}" stroke-width="6"><rect x="${150 + i * 130}" y="1020" width="16" height="130" fill="#ffd23f"/><circle cx="${158 + i * 130}" cy="1014" r="17" fill="#ff4d6a"/></g>`)}`,
  `${motas(40, 200, 1300, '#fff4dc')}
   <g stroke="${T}" stroke-width="7"><path d="M-20 -20 L190 -20 Q150 320 -20 470 Z" fill="#a8324a"/><path d="M1100 -20 L890 -20 Q930 320 1100 470 Z" fill="#a8324a"/></g>`,
  (t) => {
    // posición del carrito: espera → entra al túnel → vuelve por la izquierda
    const vuelve = t >= 9.2;
    const cx = !vuelve ? 600 + 1100 * lim((t - 8.58) / .6) ** 2 : 600 - 1100 * (1 - entra(t, 9.26, .75));
    const solos = vuelve, susto = t >= 10.08;
    const sube = (k) => entra(t, 6.86 + k * .13, .3);          // la familia se sube cuando se nombra
    const asiento = (nombre, dx, s, estado, k) => pj(nombre, cx + dx, 1185 - (1 - sube(k)) * 90, s, estado, sube(k));
    const cara = !solos ? 'feliz' : susto ? 'triste' : 'sorpresa';
    const gente = (solos ? '' : asiento('papa', -240, .66, { t, cara: 'feliz', pose: t > 7.9 ? 'arriba' : 'normal' }, 0) + asiento('mama', 240, .66, { t: t + .3, cara: 'feliz', pose: t > 8 ? 'arriba' : 'brazos' }, 3))
      + asiento('nina', -80, .6, { t: t + .6, cara, pose: !solos && t > 7.9 ? 'arriba' : 'normal', mirada: susto && t < 13 ? -1 : 0 }, 1)
      + asiento('nino', 85, .6, { t, cara, pose: !solos && t > 7.9 ? 'arriba' : 'normal', mirada: susto && t < 13 ? 1 : 0 }, 2);
    const carro = `<g transform="translate(${cx} 1130)" stroke="${T}" stroke-width="8" stroke-linejoin="round">
      <path d="M-345 -62 Q-300 -36 -250 -50 H250 Q300 -36 345 -62 L318 70 Q300 100 260 100 H-260 Q-300 100 -318 70 Z" fill="#e23b4e"/>
      <path d="M-300 10 H300" fill="none" stroke="#fff4dc" stroke-width="16"/>
      <circle cx="-210" cy="106" r="30" fill="#33384a"/><circle cx="210" cy="106" r="30" fill="#33384a"/></g>`;
    const hueco = (dx) => (t < 10.08 || t > 13.6 ? '' : `<g opacity="${entra(t, 10.08, .2)}"><ellipse cx="${cx + dx}" cy="960" rx="78" ry="118" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="22 16"/>${letra(cx + dx, 1000, '?', 110)}</g>`);
    const px = 190;
    const empX = 1250 - 375 * entra(t, 13.9, 1);
    return `${gente}${carro}${hueco(-240)}${hueco(240)}
      ${t > 11.76 && t < 13.7 ? flecha(cx - 80, 800 - Math.sin(t * 9) * 12, rebote(t, 11.76), '#38c6d9') : ''}
      ${t > 12.4 && t < 13.7 ? flecha(cx + 85, 850 - Math.sin(t * 9) * 12, rebote(t, 12.4), '#8ad65a') : ''}
      ${t > 13.85 ? sombra(empX, 1420, 70) + pj('empleada', empX, 1420, .82, { t, cara: 'feliz', pose: t > 14.9 ? 'senalaIzq' : 'normal', paso: t < 14.9 ? Math.sin(t * 13) : 0 }) : ''}
      ${sombra(px, 1410, 90)}${pj('presentador', px, 1410, .95, { t, cara: t > 15.4 ? 'feliz' : 'normal', hablando: t > 16.7 && t < 19.7, pose: pose(t, [[0, 'explica'], [8.4, 'normal'], [10.4, 'explica'], [15.4, 'brazos'], [16.9, 'explica'], [18.1, 'arriba']]) })}
      ${t > 16.9 ? `<g transform="translate(540 620) scale(${rebote(t, 16.94)})">
        <path d="M-190 60 A190 190 0 0 1 190 60 Z" fill="#fff4dc" stroke="${T}" stroke-width="10"/>
        <path d="M95 -104.5 A190 190 0 0 1 190 60 L0 60 Z" fill="#ff4d6a" stroke="${T}" stroke-width="7"/>
        <line x1="0" y1="55" x2="0" y2="-95" stroke="${T}" stroke-width="16" stroke-linecap="round" transform="rotate(${-75 + 150 * entra(t, 17.6, 1.3) + (t > 18.9 ? Math.sin(t * 40) * 4 : 0)} 0 55)"/>
        <circle cx="0" cy="55" r="24" fill="${T}"/></g>` : ''}`;
  });
camara(1, [[0, [540, 960, 1.04]], [4.76, [540, 960, 1.1], 3.6], [9.9, [560, 980, 1.14], 1.6], [13.7, [590, 1000, 1.08], 1.2], [15.35, [330, 1010, 1.4], 1.1], [17.0, [500, 940, 1.12], .9]]);

// ═════════ 2. Los fans y el video oculto (19.9 – 25.44) ═════════
const foto = (x, y, giro, quien, k, t) => (k <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${k})">
  <rect x="-190" y="-250" width="380" height="500" fill="#f6f1e6" stroke="${T}" stroke-width="8"/>
  <rect x="-160" y="-220" width="320" height="380" fill="#5a3f7a"/>
  <svg x="-160" y="-220" width="320" height="380" viewBox="20 -80 260 310">${PJ[quien].dibujar({ t, cara: 'normal' })}</svg>
  <circle cx="0" cy="-252" r="22" fill="#ff4d6a" stroke="${T}" stroke-width="6"/></g>`);
escena(2,
  `${degradado('c2', '#241447', '#3d2263', '#1a0f30')}${todo('url(#c2)')}${manchas(140, 0, 1900, '#7a4fc0', '#0d0720', .16)}`,
  `<rect x="60" y="380" width="960" height="1100" rx="30" fill="#8a5a34" stroke="${T}" stroke-width="14"/>
   <rect x="90" y="410" width="900" height="1040" rx="16" fill="#b9814e"/>
   ${manchas(160, 440, 980, '#d9a56c', '#6b4126', .2)}
   ${rep(6, (i) => `<g transform="translate(${150 + (i % 3) * 390} ${470 + Math.floor(i / 3) * 900}) rotate(${(i % 2 ? 1 : -1) * 7})"><rect x="-60" y="-45" width="120" height="90" fill="${['#ffd23f', '#38c6d9', '#ff8fa3'][i % 3]}" stroke="${T}" stroke-width="5"/>${letra(0, 22, '?', 60)}</g>`)}`,
  `${motas(30, 300, 1300, '#ffd23f')}`,
  (t) => {
    const oculto = t >= 21.85;
    if (!oculto) {
      return `<path d="M310 760 L770 760" stroke="#ff4d6a" stroke-width="9" opacity="${entra(t, 21.3)}"/>
        ${foto(310, 900, -5, 'nina', rebote(t, 20.0), t)}${foto(770, 930, 5, 'nino', rebote(t, 20.2), t + .4)}
        ${placa(310, 1210, 'NITA ¿?', 52, '#ff4d6a', rebote(t, 21.0), -4)}${placa(770, 1250, 'LEON ¿?', 52, '#3f9d58', rebote(t, 21.34), 4)}
        ${placa(540, 530, 'TEORÍA DE FANS', 48, '#1b1030', rebote(t, 20.4))}`;
    }
    const pantalla = (x, y, w, k, candado) => (k <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${k})">
      <rect x="${-w / 2}" y="${-w * .34}" width="${w}" height="${w * .68}" rx="${w * .05}" fill="#0f0a1c" stroke="#fff" stroke-width="${w * .016}"/>
      ${candado ? `<g stroke="#ffd23f" stroke-width="22" fill="none"><path d="M-55 -20 V-70 Q-55 -130 0 -130 Q55 -130 55 -70 V-20"/></g>
        <rect x="-90" y="-35" width="180" height="140" rx="20" fill="#ffd23f" stroke="${T}" stroke-width="8"/><circle cx="0" cy="22" r="22" fill="${T}"/><rect x="-9" y="26" width="18" height="44" fill="${T}"/>`
        : `<path d="M${-w * .08} ${-w * .12} L${w * .14} 0 L${-w * .08} ${w * .12} Z" fill="#38c6d9" stroke="${T}" stroke-width="6"/>`}</g>`);
    const copias = [[250, 1190, 22.0], [540, 1260, 24.04], [830, 1190, 24.36], [250, 1385, 24.7], [830, 1385, 24.9]].slice(1);
    return `${pantalla(540, 780, 760, rebote(t, 21.85), true)}
      ${placa(540, 1090, 'VIDEO OCULTO', 58, '#ff4d6a', rebote(t, 22.9), -3)}
      ${copias.map(([x, y, t0]) => pantalla(x, y, 250, rebote(t, t0))).join('')}`;
  });
camara(2, [[0, [540, 960, 1]], [19.9, [540, 940, 1.06], 1.9], [21.85, [540, 960, 1], .01], [21.9, [540, 970, 1.07], 3.5]]);

// ═════════ 3. Bo, el arquero (25.44 – 31.52) ═════════
const pino = (x, y, e, c) => `<g transform="translate(${x} ${y}) scale(${e})" stroke="${T}" stroke-width="7" stroke-linejoin="round"><rect x="-26" y="-60" width="52" height="90" fill="#5a3a24"/>
  <path d="M0 -520 L130 -300 H60 L180 -160 H90 L220 -30 H-220 L-90 -160 H-180 L-60 -300 H-130 Z" fill="${c}"/></g>`;
escena(3,
  `${degradado('c3', '#1d2b63', '#c65a6a', '#ffb56b')}${todo('url(#c3)')}
   ${manchas(70, 0, 1000, '#ffd9a0', '#3a2a63')}
   <g fill="none" stroke="#2a1b45" stroke-width="22" opacity=".85"><circle cx="760" cy="760" r="230"/>${rep(8, (i) => `<line x1="760" y1="760" x2="${760 + Math.cos(i * .785) * 230}" y2="${760 + Math.sin(i * .785) * 230}"/>`)}<path d="M-60 900 Q120 560 300 900 T660 900"/></g>
   ${rep(7, (i) => pino(i * 190 - 40, 1230, .75 + azar() * .3, '#23404a'))}`,
  `<rect x="-300" y="1220" width="1680" height="1000" fill="#3f6b3f"/>
   ${manchas(130, 1230, 700, '#7fae52', '#1f3a28', .25)}
   ${rep(90, () => { const x = azar() * 1080, y = 1250 + azar() * 600; return `<path d="M${x} ${y} l-9 -26 m9 26 l2 -32 m-2 32 l13 -24" stroke="#2c5232" stroke-width="5" fill="none"/>`; })}
   ${pino(60, 1330, 1.5, '#2f5a45')}${pino(1030, 1330, 1.4, '#2f5a45')}
   <g stroke="${T}" stroke-width="7"><rect x="150" y="1340" width="180" height="56" rx="28" fill="#7a4a28" transform="rotate(-8 240 1368)"/><rect x="760" y="1350" width="180" height="56" rx="28" fill="#7a4a28" transform="rotate(9 850 1378)"/>
   <ellipse cx="540" cy="1486" rx="120" ry="30" fill="#4a4a55"/></g>`,
  `${motas(36, 700, 900, '#ffd23f')}`,
  (t) => {
    const llama = (dx, e, c, k) => `<path transform="translate(${540 + dx} 1484) scale(${e * (1 + Math.sin(t * 13 + k) * .08)} ${e * (1 + Math.sin(t * 17 + k * 2) * .14)})" d="M0 0 Q-60 -10 -48 -60 Q-34 -50 -30 -78 Q-6 -66 0 -128 Q40 -84 34 -50 Q50 -62 52 -78 Q72 -10 0 0 Z" fill="${c}" stroke="${T}" stroke-width="5"/>`;
    const teoria = t >= 28.7;
    return `${sombra(540, 1390, 130)}${sombra(300, 1400, 80)}${sombra(790, 1400, 80)}
      ${pj('arquero', 540, 1390, 1.12, { t, cara: teoria ? 'pensando' : 'feliz', pose: pose(t, [[0, 'brazos'], [27.1, 'explica'], [28.8, 'normal']]) })}
      ${pj('nina', 300, 1400, .84, { t: t + .5, cara: teoria ? 'triste' : 'feliz', pose: pose(t, [[0, 'normal'], [27.4, 'arriba'], [28.6, 'normal']]), mirada: 1 })}
      ${pj('nino', 790, 1400, .84, { t: t + 1, cara: teoria ? 'triste' : 'feliz', mirada: -1 })}
      <circle cx="540" cy="1440" r="${190 + Math.sin(t * 11) * 10}" fill="#ffb03a" opacity=".16"/>
      ${llama(0, 1.25, '#ff6a2a', 0)}${llama(-8, .85, '#ffb03a', 2)}${llama(8, .5, '#fff0a0', 4)}
      ${placa(540, 560, 'HIJOS ADOPTIVOS', 54, '#3f9d58', rebote(t, 27.02), -4)}
      ${placa(540, 740, 'MURIERON: TEORÍA', 54, '#c9364c', rebote(t, 30.84), 4)}`;
  });
camara(3, [[0, [540, 990, 1.12]], [25.44, [540, 960, 1.02], 3], [28.5, [540, 940, 1.08], 3]]);

// ═════════ 4. El show de acrobacias (31.52 – 37.74) ═════════
escena(4,
  `${degradado('c4', '#3a1d6e', '#b8336a', '#ff9a4d')}${todo('url(#c4)')}${manchas(90, 0, 1200, '#ffd23f', '#2a1050')}
   ${rep(260, () => `<circle cx="${azar() * 1180 - 50}" cy="${760 + azar() * 300}" r="${12 + azar() * 10}" fill="${COLORES[Math.floor(azar() * 5)]}" opacity=".55"/>`)}`,
  `<g stroke="${T}" stroke-width="8">
     <rect x="-300" y="1060" width="1680" height="90" fill="#ffd23f"/>${rep(22, (i) => `<rect x="${-300 + i * 80}" y="1060" width="40" height="90" fill="#33384a"/>`)}
     <rect x="-300" y="1150" width="1680" height="1070" fill="#c98a52"/>
     <path d="M-60 1330 L250 1180 V1330 Z" fill="#38c6d9"/><path d="M1140 1330 L830 1180 V1330 Z" fill="#38c6d9"/>
     <circle cx="540" cy="760" r="250" fill="none" stroke="#ffd23f" stroke-width="34"/></g>
   ${manchas(130, 1170, 700, '#f0b87a', '#7a4a28', .25)}
   ${rep(14, (i) => `<circle cx="${540 + Math.cos(i * .449) * 250}" cy="${760 + Math.sin(i * .449) * 250}" r="14" fill="#fff3b0" stroke="${T}" stroke-width="4"/>`)}
   ${estrella(540, 480, 70, '#ffd23f')}${placa(540, 345, 'SHOW DE ACROBACIAS', 44, '#1b1030')}`,
  `<g opacity=".16" fill="#fff"><path d="M80 -40 L420 1500 L130 1500 Z"/><path d="M1000 -40 L660 1500 L950 1500 Z"/></g>${motas(40, 300, 1200, '#fff')}`,
  (t) => {
    const salto = (t0) => (t < t0 ? 0 : Math.max(0, Math.sin((t - t0) / .6 * Math.PI)) * (t - t0 < .6 ? 150 : 0));
    const hermana = (nombre, x, t0, texto, color) => (t < t0 - .2 ? '' : sombra(x, 1420, 80) + pj(nombre, x, 1420, .92, { t: t + x, cara: 'feliz', salto: salto(t0) + (1 - entra(t, t0 - .2, .2)) * 300, pose: pose(t, [[0, 'arriba'], [t0 + .8, 'brazos'], [37.1, 'normal']]), mirada: t > 36.3 ? (x < 540 ? 1 : -1) : 0 }) + placa(x, 1470, texto, 40, color, rebote(t, t0)));
    const llegada = entra(t, 35.9, .5);
    const corazon = t < 37.06 ? '' : `<path transform="translate(540 ${820 - Math.sin(t * 5) * 10}) scale(${rebote(t, 37.06)})" d="M0 70 C-130 -10 -90 -120 0 -50 C90 -120 130 -10 0 70 Z" fill="#ff4d6a" stroke="${T}" stroke-width="10"/>`;
    return `${hermana('acrobata', 250, 32.87, 'JANET', '#c9364c')}${hermana('peque', 830, 33.25, 'BONNIE', '#e0781c')}
      ${llegada > 0 ? sombra(540, 1390, 110, .3 * llegada) + pj('robot', 540, 1390 - (1 - llegada) * 700, 1.08, { t, cara: 'feliz', pose: pose(t, [[0, 'arriba'], [36.4, 'brazos']]) }) : ''}
      ${placa(540, 1560 - 600, 'STU', 44, '#2f5d9a', t < 36.9 ? rebote(t, 35.66) * (1 - llegada) : 0)}
      ${corazon}`;
  });
camara(4, [[0, [540, 960, 1.1]], [31.52, [540, 960, 1.02], 2.4], [35.5, [540, 990, 1.1], 2.2]]);

// ═════════ 5. Gus en la estación abandonada (37.74 – 47.98) ═════════
escena(5,
  `${degradado('c5', '#0c1230', '#243a66', '#3f6a78')}${todo('url(#c5)')}
   <circle cx="800" cy="520" r="130" fill="#eafff0" opacity=".9"/><circle cx="800" cy="520" r="200" fill="#bff5d8" opacity=".18"/>
   ${manchas(90, 0, 1100, '#6fb0b8', '#05081c')}${rep(70, () => `<circle cx="${azar() * 1080}" cy="${azar() * 700}" r="${1.5 + azar() * 3}" fill="#fff" opacity="${.3 + azar() * .6}"/>`)}`,
  `<g stroke="${T}" stroke-width="8">
     <rect x="60" y="760" width="40" height="500" fill="#4a3a52"/><rect x="620" y="760" width="40" height="500" fill="#4a3a52"/>
     <path d="M20 780 L360 620 L700 780 Z" fill="#6b3f5a"/><rect x="150" y="800" width="420" height="110" rx="14" fill="#2a2438"/>
     <rect x="-300" y="1220" width="1680" height="1000" fill="#39384a"/>
     <rect x="-300" y="1500" width="1680" height="26" fill="#7a7a8c"/><rect x="-300" y="1640" width="1680" height="26" fill="#7a7a8c"/></g>
   ${letra(360, 875, 'ESTACIÓN', 56, '#9fb8c4')}
   ${rep(14, (i) => `<rect x="${-150 + i * 100}" y="1480" width="46" height="230" fill="#4a2f24" stroke="${T}" stroke-width="5"/>`)}
   <g stroke="#e8f4ff" stroke-width="3" fill="none" opacity=".5"><path d="M100 780 q80 20 90 100 M100 780 q40 50 20 120 M100 810 q30 10 40 40"/></g>
   ${manchas(110, 1230, 600, '#6d6c86', '#12111e', .25)}
   <g stroke="${T}" stroke-width="7"><rect x="840" y="880" width="18" height="360" fill="#4a3a52"/><circle cx="849" cy="860" r="42" fill="#9fe8b0"/><rect x="140" y="1160" width="230" height="30" fill="#6b4126"/><rect x="160" y="1190" width="20" height="60" fill="#6b4126"/><rect x="330" y="1190" width="20" height="60" fill="#6b4126"/></g>`,
  `<g id="niebla" fill="#cfe8ef" opacity=".16">${rep(16, (i) => `<ellipse cx="${-200 + i * 100}" cy="${1330 + (i % 3) * 90}" rx="190" ry="60"/>`)}</g>`,
  (t) => {
    const anda = entra(t, 40.1, 1.9);
    const x = 360 + 340 * anda;
    const fantasma = entra(t, 45.6, .5);
    const tarjeta = t < 42.3 ? '' : `<g transform="translate(540 500) scale(${rebote(t, 42.38)})">
      <rect x="-420" y="-170" width="840" height="340" rx="28" fill="#f6f1e6" stroke="${T}" stroke-width="10"/>
      ${letra(0, -85, 'DESCRIPCIÓN', 44, '#5a3f7a')}
      <text x="0" y="5" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="46" fill="#1b1b1f">Se perdió tras un globo</text>
      <path d="M-330 -12 H${-330 + 660 * entra(t, 43.12, .4)}" stroke="#c9364c" stroke-width="14" stroke-linecap="round"/>
      ${t > 43.8 ? `<text x="0" y="105" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="46" fill="#2f7a5a" opacity="${entra(t, 43.86)}">Parece un niño fantasma</text>` : ''}</g>`;
    return `${placa(540, 600, 'GUS', 60, '#6a649f', t < 42.3 ? rebote(t, 37.84) : 0)}
      ${sombra(x, 1420, 90, .4 * (1 - fantasma * .8))}
      ${fantasma > 0 ? `<circle cx="${x}" cy="1180" r="${240 + Math.sin(t * 4) * 12}" fill="#bff5ff" opacity="${.18 * fantasma}"/>` : ''}
      ${pj('ninoGlobo', x, 1420 - fantasma * (50 + Math.sin(t * 3) * 14), 1, { t, cara: t < 40.3 ? 'normal' : t < 45.6 ? 'triste' : 'sorpresa', pose: pose(t, [[0, 'senala'], [41.1, 'explica'], [43.9, 'senala']]), paso: anda > 0 && anda < 1 ? Math.sin(t * 9) : 0 }, 1 - fantasma * .45)}
      ${tarjeta}`;
  });
camara(5, [[0, [520, 1000, 1.1]], [37.74, [540, 980, 1.16], 2.3], [40.1, [570, 960, 1.04], 2.1], [45.5, [640, 1040, 1.16], 2.4]]);

// ═════════ 6. Colores alegres, pero faltan los papás (47.98 – 54.56) ═════════
escena(6,
  `${degradado('c6', '#3fa9f5', '#b9ecff', '#ffe3b0')}${todo('url(#c6)')}${manchas(90, 0, 1100, '#fff', '#2f8fd0')}
   <g fill="none" stroke="#fff" stroke-width="14"><circle cx="540" cy="760" r="300"/>${rep(10, (i) => `<line x1="540" y1="760" x2="${540 + Math.cos(i * .628) * 300}" y2="${760 + Math.sin(i * .628) * 300}"/>`)}</g>
   ${rep(10, (i) => `<rect x="${506 + Math.cos(i * .628) * 300}" y="${738 + Math.sin(i * .628) * 300}" width="68" height="52" rx="18" fill="${COLORES[i % 5]}" stroke="${T}" stroke-width="5"/>`)}`,
  `${carpa(130, '#ff4d6a')}${carpa(950, '#38c6d9')}
   <rect x="-300" y="1260" width="1680" height="960" fill="#8ad65a"/>${manchas(140, 1270, 650, '#c9f08a', '#3f8f3a', .3)}
   <ellipse cx="540" cy="1420" rx="560" ry="150" fill="#f4c98e" stroke="${T}" stroke-width="8"/>
   ${rep(15, (i) => `<path d="M${i * 78 - 20} ${430 + Math.sin(i / 14 * Math.PI) * 70} l62 6 l-32 62 Z" fill="${COLORES[i % 5]}" stroke="${T}" stroke-width="5"/>`)}`,
  `${rep(5, (i) => `<g><path d="M${90 + i * 225} ${420 + (i % 2) * 90} q-20 70 8 140" fill="none" stroke="#fff" stroke-width="4"/><ellipse cx="${90 + i * 225}" cy="${360 + (i % 2) * 90}" rx="46" ry="58" fill="${COLORES[i % 5]}" stroke="${T}" stroke-width="6"/></g>`)}`,
  (t) => {
    const pelea = t >= 52.55, falta = t >= 51.1 && !pelea;
    const fila = [['acrobata', 190, 1270, .66], ['ninoGlobo', 540, 1250, .64], ['peque', 890, 1270, .66], ['nina', 360, 1450, .82], ['nino', 720, 1450, .82]];
    const adulto = (x, y, s) => (!falta ? '' : `<g opacity="${entra(t, 51.15, .35)}" fill="rgba(27,16,48,.28)" stroke="#fff" stroke-width="7" stroke-dasharray="18 14">
      <circle cx="${x + 62 * s}" cy="${y - 420 * s}" r="${78 * s}"/><path d="M${x + 10 * s} ${y - 330 * s} H${x + 114 * s} L${x + 140 * s} ${y - 130 * s} H${x - 16 * s} Z"/></g>`);
    const choque = (x, y, t0) => (t < t0 ? '' : `<g transform="translate(${x} ${y}) scale(${rebote(t, t0, .25) * (1 + Math.sin(t * 14 + x) * .08)})">${estrella(0, 0, 74, '#fff')}${estrella(0, 0, 42, '#ffd23f')}</g>`);
    return fila.map(([n, x, y, s]) => adulto(x, y, s)).join('')
      + fila.map(([n, x, y, s], i) => sombra(x, y, 80 * s) + pj(n, x, y, s, {
        t: t + i * .5, cara: falta ? 'triste' : 'feliz',
        salto: pelea ? Math.abs(Math.sin(t * 6 + i * 1.3)) * 55 : 0,
        pose: pelea ? (Math.floor(t * 2.6 + i) % 2 ? 'golpea' : 'arriba') : falta ? 'normal' : 'brazos',
      })).join('')
      + choque(450, 1010, 53.28) + choque(660, 940, 53.55) + choque(250, 900, 53.82) + choque(850, 930, 54.0);
  });
camara(6, [[0, [540, 990, 1.1]], [47.98, [540, 960, 1.02], 3], [51.1, [540, 1010, 1.08], 3.4]]);

// ═════════ 7. Síguenos y el final: nadie viene a recogerlos (54.56 – fin) ═════════
const farolN = (x) => `<g stroke="${T}" stroke-width="7"><rect x="${x - 11}" y="920" width="22" height="500" fill="#2a2048"/><circle class="farolN" cx="${x}" cy="895" r="40" fill="#fff3b0"/></g>`;
escena(7,
  `${degradado('c7', '#0a0820', '#241a52', '#4a2f6a')}${todo('url(#c7)')}
   ${rep(110, () => `<circle cx="${azar() * 1080}" cy="${azar() * 900}" r="${1.5 + azar() * 3.5}" fill="#fff" opacity="${.3 + azar() * .6}"/>`)}
   <g fill="none" stroke="#4a3a86" stroke-width="18"><circle cx="860" cy="860" r="250"/>${rep(8, (i) => `<line x1="860" y1="860" x2="${860 + Math.cos(i * .785) * 250}" y2="${860 + Math.sin(i * .785) * 250}"/>`)}<path d="M-80 1000 Q130 560 340 1000 T760 1000"/></g>`,
  `<rect x="-300" y="1300" width="1680" height="920" fill="#2f2448"/>${manchas(130, 1310, 620, '#5a4a7a', '#120c22', .3)}
   <g stroke="${T}" stroke-width="8"><path d="M130 1320 V700 Q540 360 950 700 V1320 H870 V730 Q540 470 210 730 V1320 Z" fill="#3d2a6a"/>
     <path d="M250 560 Q540 440 830 560 L810 700 Q540 590 270 700 Z" fill="#7a2f52"/>
     ${rep(9, (i) => `<rect x="${245 + i * 72}" y="${810}" width="16" height="500" fill="#1b1030"/>`)}
     <rect x="220" y="880" width="640" height="26" fill="#1b1030"/><rect x="220" y="1200" width="640" height="26" fill="#1b1030"/></g>
   ${letra(540, 620, 'STARR PARK', 64, '#b79ad9')}
   ${farolN(75)}${farolN(1005)}`,
  `${motas(30, 600, 1000, '#bfa8ff')}`,
  (t) => {
    const solos = t >= 56.1;
    return `${sombra(400, 1420, 85, .45)}${sombra(690, 1420, 85, .45)}
      ${pj('nina', 400, 1420, .94, { t, cara: solos ? 'triste' : 'feliz', pose: pose(t, [[0, 'senala'], [55.8, 'normal']]), mirada: t > 58.4 && t < 59 ? -1 : t >= 59 ? 1 : 0 })}
      ${pj('nino', 690, 1420, .94, { t: t + .7, cara: solos ? 'triste' : 'feliz', pose: pose(t, [[0, 'senalaIzq'], [55.8, 'normal']]), mirada: t > 58.4 && t < 59 ? 1 : 0 })}
      ${!solos ? `${placa(540, 420, 'SÍGUENOS', 96, '#19c6e0', rebote(t, 54.56) * (1 + Math.sin(t * 8) * .03), -3, '#08101c')}${flecha(540, 800 - Math.abs(Math.sin(t * 5)) * 30, rebote(t, 55.0))}` : ''}
      ${placa(540, 420, 'PARTIDA TERMINADA', 54, '#1b1030', solos ? rebote(t, 57.14) : 0)}`;
  });
tl.set('#e7 .farolN', { attr: { fill: '#3a2f5a' } }, 58.44);
tl.set('#e7 .farolN', { attr: { fill: '#fff3b0' } }, 58.56);
tl.set('#e7 .farolN', { attr: { fill: '#3a2f5a' } }, 58.68);
camara(7, [[0, [540, 960, 1.12]], [54.56, [540, 960, 1.04], 1.6], [56.1, [545, 1030, 1.24], 3.6]]);

// ───────── Cortes entre escenas y redibujado ─────────
tl.set('#e1, #e2, #e3, #e4, #e5, #e6, #e7', { autoAlpha: 0 }, 0);
tl.set(['#mundo', '#titulo'], { autoAlpha: 0 }, CORTES[0]);
for (let i = 1; i < escenas.length; i++) {
  tl.set('#e' + i, { autoAlpha: 1 }, escenas[i].ini);
  if (i < escenas.length - 1) tl.set('#e' + i, { autoAlpha: 0 }, escenas[i].fin);
  const c = escenas[i].ini - .13;
  tl.set('#barrido', { visibility: 'visible' }, c);
  tl.fromTo('#barrido', { xPercent: -130 }, { xPercent: 130, duration: .26, ease: 'power2.inOut', immediateRender: false }, c);
  tl.set('#barrido', { visibility: 'hidden' }, c + .26);
}
const reloj2 = { t: 0 };
function pintar2() {
  const t = reloj2.t;
  for (const e of escenas) if (e && t >= e.ini - .001 && t <= e.fin) e.destino.innerHTML = e.pintar(t);
  $('#niebla').setAttribute('transform', `translate(${Math.sin(t * .5) * 60} 0)`);
}
tl.to(reloj2, { t: FIN, duration: FIN, ease: 'none', onUpdate: pintar2 }, 0);
golpe(10.08, .8); golpe(22.9, .5); golpe(30.84, .6); golpe(43.12, .35);
// cartel del video para inversores
tl.fromTo('#cartela', { autoAlpha: 0, y: -50 }, { autoAlpha: 1, y: 0, duration: .3, ease: 'back.out(2)', immediateRender: true }, 5.02);
tl.set('#cartela', { autoAlpha: 0 }, 16.8);

// ───────── Subtítulos del resto, desde los tiempos de la voz ─────────
const PALABRAS = 'En@4.76 el@4.9 video@5.02 para@5.26 inversores@5.46 de@5.88 Starr@6.08 Park,@6.32 una@6.74 familia@6.86* se@7.26 sube@7.46 a@7.68 una@7.76 atracción.@7.88 Arranca.@8.58* Y@9.2 cuando@9.26 vuelve,@9.46 los@9.98 padres@10.08* ya@10.34 no@10.52 están:@10.64 solo@11.1 quedan@11.26 una@11.6 niña@11.76* y@12.1 un@12.26 niño@12.4 de@12.62 sudadera@12.78 verde.@13.2* Una@13.76 empleada@13.92 se@14.3 acerca@14.46 a@14.76 ellos,@14.9 y@15.26 el@15.34 presentador@15.46 sigue@15.96 sonriendo@16.22* mientras@16.74 dice@16.94 que@17.3 sus@17.52 atracciones@17.66 llegan@18.18 al@18.54 límite@18.7* de@18.94 la@19.08 seguridad.@19.18* Muchos@19.9 fans@20.18 creen@20.42 que@20.72 son@20.82 Nita@21* y@21.28 Leon.@21.34* Y@21.78 ese@21.9 video@22.08 hoy@22.36 está@22.7 oculto:@22.9* solo@23.54 quedan@23.72 copias@24.04 subidas@24.36 por@24.7 fans.@24.9 Lo@25.44 que@25.54 se@25.66 sabe@25.76 es@25.98 que@26.12 Nita@26.2 y@26.44 Leon@26.54 son@26.74 hijos@27.02 adoptivos@27.28* de@27.78 Bo.@27.94* Pero@28.26 que@28.44 sus@28.58 padres@28.76 murieron@28.98 en@29.46 el@29.62 parque@29.76 sigue@30.04 siendo@30.34 una@30.64 teoría.@30.84* Y@31.52 no@31.62 son@31.74 los@31.9 únicos.@32.04* A@32.68 Janet@32.87* y@33.06 Bonnie,@33.25* las@33.66 hermanas@33.74 del@34.08 show@34.3 de@34.48 acrobacias,@34.6 las@35.28 cuida@35.4 Stu,@35.66* un@36.22 robot@36.34* que@36.56 es@36.76 como@36.9 su@37.06 papá.@37.2* Y@37.74 Gus,@37.84* según@38.26 su@38.42 primera@38.6 descripción,@38.84 es@39.64 un@39.74 niño@39.86 que@40.04 se@40.22 perdió@40.36* siguiendo@40.7 un@41.04 perrito@41.16 de@41.48 globo.@41.62* Después@42.14 cambiaron@42.38 esa@42.92 descripción:@43.12 ahora@43.86 solo@44.1 dice@44.32 que@44.58 parece@44.76 tanto@45 un@45.32 niño@45.5 fantasma@45.66* que@46.2 muchos@46.4 lo@46.64 confunden@46.84 con@47.24 uno.@47.44 Brawl@47.98 Stars@48.26 parece@48.44 un@48.8 juego@48.98 alegre@49.12 de@49.48 colores,@49.62* pero@50.16 varios@50.3 de@50.58 sus@50.72 niños@50.86 no@51.12 tienen@51.48 a@51.7 sus@51.88 papás.@52* Y@52.58 aun@52.66 así@52.74 los@52.96 ves@53.1 peleando@53.28* y@53.72 sonriendo.@53.82* Síguenos@54.56* para@54.86 más@55.06 historias@55.26 así.@55.68 Porque@56.1 en@56.3 Starr@56.46 Park,@56.66 cuando@57.14 termina@57.28 la@57.72 partida…@57.8* nadie@58.44* viene@58.64 a@58.88 recogerlos.@59*'
  .split(' ').map((p) => { const [texto, resto] = p.split('@'); return [texto, parseFloat(resto), resto.endsWith('*') ? 1 : 0]; });
const grupos = [[]];
PALABRAS.forEach((p) => {
  const g = grupos[grupos.length - 1];
  g.push(p);
  const letras = g.reduce((n, w) => n + w[0].length, 0);
  if (g.length === 3 || /[.,:…?]$/.test(p[0]) || letras > 14) grupos.push([]);
});
if (!grupos[grupos.length - 1].length) grupos.pop();
$('#subs').insertAdjacentHTML('beforeend', grupos.map((g, i) => `<div class="grupo" id="r${i}">${g.map(([p, , c], j) => `<span id="r${i}w${j}"${c ? ' class="clave"' : ''}>${p}</span>`).join(' ')}</div>`).join(''));
tl.set('#g6', { autoAlpha: 0 }, CORTES[0] - .001);
tl.set('[id^=r].grupo', { autoAlpha: 0 }, 0);
tl.set('[id^=r].grupo span', { display: 'none' }, 0);
grupos.forEach((g, i) => {
  tl.set(`#r${i}`, { autoAlpha: 1 }, g[0][1]);
  g.forEach(([, t], j) => {
    tl.set(`#r${i}w${j}`, { display: 'inline-block' }, t);
    tl.fromTo(`#r${i}w${j}`, { scale: 1.3, y: 14 }, { scale: 1, y: 0, duration: .14, ease: 'back.out(2.4)', immediateRender: false }, t);
  });
  if (i + 1 < grupos.length) tl.set(`#r${i}`, { autoAlpha: 0 }, grupos[i + 1][0][1] - .001);
});
for (let i = Math.ceil(DURA / .05); i * .05 < FIN; i++) tl.set('#grano', { x: Math.round(azar() * 140 - 70), y: Math.round(azar() * 140 - 70) }, i * .05);
tl.set({}, {}, FIN);
