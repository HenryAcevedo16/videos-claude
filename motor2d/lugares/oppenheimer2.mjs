// LUGARES de la parte 2 de Oppenheimer (1954–2022). Todo lo importante va en ~900 de ancho alrededor de x = 1700.
//   expediente(op) → escritorio con su expediente; op.sello = segundo en que cae NO FIABLE
//   desfile        → calle en fiesta: banderines, edificios, confeti y el periódico de héroe nacional
//   junta(op)      → sala de reuniones; op.plano = segundo en que aparece la bomba de hidrógeno
//   calle          → noche de 1954: miedo a los espías, carteles, faroles y calendario
//   audiencia(op)  → cuarto pequeño; op.cierra = segundo en que se cierra la puerta, op.semanas = [t1..t4]
//   veredicto(op)  → la hoja: op.leal, op.secretos, op.sello
//   pasillo        → pasillo del gobierno: caja fuerte con los secretos intactos y la puerta de salida
//   oficina(op)    → 2022: ventanal de día y el documento; op.firma = segundo en que se firma y se tacha el sello
import { T, azarFijo, clamp, suave } from '../util.mjs';
import { texturizar, manchas, trazos, vetas, resplandor, rayos, polvo, niebla } from '../textura.mjs';

const lugar = (nombre, fondo, medio, frente, marcas, brillos = []) => texturizar({
  nombre, ancho: 3400, alto: 1920, suelo: 1600,
  capas: [{ nombre: 'fondo', p: 0.65, dibujar: fondo }, { nombre: 'medio', p: 1, dibujar: medio }, { nombre: 'personajes', p: 1 }, { nombre: 'frente', p: 1.3, dibujar: frente }],
  marcas: { todo: { x: 1700, y: 1000, capa: 'medio' }, ...marcas }, brillos,
});
const m = (x, y) => ({ x, y, capa: 'medio' });
const R = Math.round;
const en = (t, d, dur = 0.3) => (d == null ? 0 : suave(clamp((t - d) / dur, 0, 1)));
const rect = (x, y, w, h, c, rx = 0, g = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${c}" stroke="${T}" stroke-width="${g}"/>`;
const txt = (x, y, s, tam, color = '#fff', borde = 10) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${tam}" fill="${color}" stroke="${T}" stroke-width="${borde}" paint-order="stroke">${s}</text>`;
const pared = (c, zocalo) => `<rect x="-200" y="-100" width="3800" height="2100" fill="${c}"/>${manchas({ x: -200, y: 0, w: 3800, h: 1500 }, { n: 36, op: 0.13, tam: 300 })}${trazos({ x: -200, y: 0, w: 3800, h: 1500 }, { n: 200, ang: -88, op: 0.08, largo: 90 })}${zocalo ? rect(-200, 1180, 3800, 320, zocalo) : ''}`;
const tablas = (y, color) => { let s = rect(-200, y, 3800, 2020 - y, color); for (let x = -200; x < 3600; x += 190) s += `<path d="M${x} ${y} L${x - 60} 1960" stroke="${T}" stroke-width="5" opacity=".6"/>`; return s + vetas({ x: -200, y, w: 3800, h: 1920 - y }, { n: 30, op: 0.25 }); };
const lampara = (x, y, t) => `<path d="M${x} -100 V${y - 60}" stroke="${T}" stroke-width="9"/><path d="M${x - 90} ${y} Q${x} ${y - 120} ${x + 90} ${y} Z" fill="#2f6a52" stroke="${T}" stroke-width="8"/><ellipse cx="${x}" cy="${y + 6}" rx="44" ry="20" fill="#fff2b0"/>${resplandor(x, y + 40, 340, { color: '#ffd070', op: 0.34, t })}`;
const reloj = (x, y, t) => `<circle cx="${x}" cy="${y}" r="86" fill="#f4eedc" stroke="${T}" stroke-width="12"/><path d="M${x} ${y} L${x} ${y - 56}" stroke="${T}" stroke-width="10" transform="rotate(${R(t * 90)} ${x} ${y})"/><path d="M${x} ${y} L${x + 40} ${y}" stroke="${T}" stroke-width="10" transform="rotate(${R(t * 12)} ${x} ${y})"/>`;
const archivador = (x, y) => rect(x, y - 420, 220, 420, '#6f7d6a') + [0, 1, 2].map((i) => rect(x + 18, y - 400 + i * 134, 184, 116, '#84947e', 4, 6) + rect(x + 78, y - 358 + i * 134, 64, 18, '#d8d2c0', 6, 4)).join('');
const planta = (x, y, t) => `${rect(x - 55, y - 90, 110, 90, '#a5532f', 10)}${[-60, -28, 0, 30, 62].map((g, i) => `<path d="M0 0 Q-40 -110 0 -220 Q40 -110 0 0 Z" transform="translate(${x} ${y - 86}) rotate(${R(g + Math.sin(t * 1.6 + i) * 3)})" fill="${i % 2 ? '#3f8a4a' : '#2f6a3c'}" stroke="${T}" stroke-width="7"/>`).join('')}`;
const bandera = (x, y, t) => { const o = R(Math.sin(t * 3) * 18); let s = rect(x - 8, y, 16, 620, '#c9a24a'); for (let i = 0; i < 7; i++) s += `<path d="M${x + 8} ${y + 10 + i * 34} q80 ${o} 190 0 v34 q-110 ${o} -190 0 Z" fill="${i % 2 ? '#f4f1ea' : '#c4372e'}" stroke="${T}" stroke-width="4"/>`; return s + rect(x + 8, y + 10, 86, 102, '#2f4a7a', 0, 5) + `<circle cx="${x}" cy="${y - 14}" r="18" fill="#ffcf3a" stroke="${T}" stroke-width="6"/>`; };
const sello = (x, y, s, u, giro = -12) => (u <= 0 ? '' : `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${(2.4 - 1.4 * u).toFixed(3)})" opacity="${u.toFixed(2)}"><rect x="-${s.length * 30 + 30}" y="-70" width="${s.length * 60 + 60}" height="140" rx="18" fill="none" stroke="#c4271e" stroke-width="18"/>${txt(0, 34, s, 90, '#c4271e', 0)}</g>`);
const renglones = (x, y, w, n, paso = 52) => Array.from({ length: n }, (_, i) => `<path d="M${x} ${y + i * paso} h${w - (i % 3) * 70}" stroke="#7a705c" stroke-width="12" stroke-linecap="round" opacity=".55"/>`).join('');

export function expediente(op = {}) {
  const medio = (luz, t) => `${tablas(1500, '#5a3a22')}${rect(900, 1180, 1600, 90, '#7a4e2c', 14)}${rect(940, 1270, 70, 330, '#5a3a22')}${rect(2390, 1270, 70, 330, '#5a3a22')}
    <g transform="rotate(-3 1700 780)">${rect(1340, 430, 720, 720, '#d9a94e', 18, 12)}${rect(1380, 500, 640, 620, '#f4eedc')}
    ${txt(1700, 610, 'EXPEDIENTE', 76, '#2b2f3d', 0)}${txt(1700, 700, 'OPPENHEIMER', 70, '#2b2f3d', 0)}
    ${rect(1430, 750, 190, 230, '#b9b2a2')}<circle cx="1525" cy="850" r="52" fill="#fdfcf8" stroke="${T}" stroke-width="7"/><ellipse cx="1525" cy="808" rx="82" ry="14" fill="#6b5a48" stroke="${T}" stroke-width="6"/><path d="M1488 806 L1496 762 H1554 L1562 806 Z" fill="#6b5a48" stroke="${T}" stroke-width="6"/>
    ${renglones(1660, 780, 320, 4)}${renglones(1430, 1030, 540, 2, 46)}</g>
    ${sello(1700, 900, 'NO FIABLE', en(t, op.sello, 0.18))}
    ${rect(2080, 1090, 90, 90, '#2a2420', 14)}${rect(1180, 1110, 130, 70, '#2f4a7a', 10)}<path d="M1330 1170 l120 -22" stroke="${T}" stroke-width="16" stroke-linecap="round"/>
    ${lampara(2160, 480, t)}${reloj(1220, 270, t)}${archivador(700, 1500)}`;
  return lugar('expediente', () => pared('#3d4a52', '#4a3a30'), medio, (l, t) => polvo({ x: 1100, y: 300, w: 1200, h: 900 }, t, { n: 20 }), { carpeta: m(1700, 800) }, [{ x: 2160, y: 520, r: 380 }]);
}

export function desfile() {
  const medio = (luz, t) => {
    let s = '';
    [['#c4573f', 820, 520], ['#d9b98e', 1180, 400], ['#8fb0cc', 1900, 470], ['#e8845c', 2260, 560]].forEach(([c, x, y]) => { s += rect(x, y, 340, 1500 - y, c); for (let f = y + 60; f < 1300; f += 170) for (const dx of [50, 200]) s += rect(x + dx, f, 90, 110, '#22344f', 6, 7); });
    s += rect(-200, 1480, 3800, 540, '#8d8f94') + manchas({ x: -200, y: 1480, w: 3800, h: 440 }, { n: 20, op: 0.2, tam: 160 });
    // banderines
    for (const y of [230, 350]) { s += `<path d="M900 ${y} Q1700 ${y + 130} 2500 ${y}" stroke="${T}" stroke-width="7" fill="none"/>`; for (let i = 1; i < 16; i++) { const u = i / 16, x = 900 + 1600 * u, yy = y + 260 * u * (1 - u); s += `<path d="M${x - 34} ${R(yy)} h68 l-34 ${R(72 + Math.sin(t * 5 + i) * 8)} Z" fill="${['#c4271e', '#f4f1ea', '#2f4a7a'][i % 3]}" stroke="${T}" stroke-width="5"/>`; } }
    // el periódico
    s += `<g transform="translate(1700 800) rotate(${(Math.sin(t * 1.5) * 1.5).toFixed(2)})">${rect(-350, -260, 700, 520, '#f2ead6', 8, 11)}${txt(0, -180, 'EL DIARIO · 1945', 44, '#2b2f3d', 0)}<path d="M-310 -150 H310" stroke="${T}" stroke-width="7"/>
      ${txt(0, -60, 'HÉROE NACIONAL', 66, '#c4271e', 0)}${txt(0, 20, 'EL PADRE DE LA', 54, '#2b2f3d', 0)}${txt(0, 88, 'BOMBA ATÓMICA', 62, '#2b2f3d', 0)}${renglones(-300, 140, 600, 3, 40)}</g>`;
    return s;
  };
  const confeti = (luz, t) => { const r = azarFijo(31); let s = ''; for (let i = 0; i < 90; i++) { const x = 900 + r() * 1600 + Math.sin(t * 2 + i) * 30, y = (r() * 1800 + t * (130 + r() * 150)) % 1800; s += `<rect x="${R(x)}" y="${R(y)}" width="20" height="11" transform="rotate(${R(t * 200 + i * 37)} ${R(x)} ${R(y)})" fill="${['#ffcf3a', '#c4271e', '#35b9e6', '#6fc22f', '#fff'][i % 5]}"/>`; } return s; };
  return lugar('desfile', () => `<rect x="-200" y="-100" width="3800" height="2100" fill="#8fd0f2"/>${manchas({ x: -200, y: 0, w: 3800, h: 900 }, { n: 22, op: 0.12, tam: 330 })}${rayos({ x: 900, y: 0, w: 1600, h: 1300 }, { t: 0 })}`, medio, confeti, { diario: m(1700, 800) });
}

export function junta(op = {}) {
  const medio = (luz, t) => {
    const u = en(t, op.plano, 0.35);
    let s = tablas(1500, '#4a3020') + rect(1240, 260, 920, 640, '#20344f', 10, 14);
    if (u > 0) {
      s += `<g transform="translate(1700 580) scale(${(0.6 + 0.4 * u).toFixed(3)})" opacity="${u.toFixed(2)}" stroke="#dceaff" stroke-width="10" fill="none" stroke-linejoin="round">
        <path d="M0 -240 C70 -210 110 -120 110 0 C110 90 80 150 48 180 H-48 C-80 150 -110 90 -110 0 C-110 -120 -70 -210 0 -240 Z"/><path d="M-48 180 L-120 262 H-52 L-30 200 M48 180 L120 262 H52 L30 200 M0 185 V262"/><path d="M-100 -90 H100 M-100 110 H100" stroke-dasharray="22 16"/></g>${txt(1700, 630, 'H', 210, '#ff5a4a', 14)}${txt(1700, 340, 'BOMBA DE HIDRÓGENO', 54, '#ffe9b0', 8)}`;
    } else {
      s += `<g stroke="#dceaff" stroke-width="8" fill="none" opacity=".8"><circle cx="1700" cy="580" r="190"/><ellipse cx="1700" cy="580" rx="190" ry="70"/><ellipse cx="1700" cy="580" rx="70" ry="190"/></g>${txt(1700, 340, 'ALTO SECRETO', 56, '#ffe9b0', 8)}`;
    }
    return s + bandera(1010, 560, t) + planta(2330, 1500, t) + lampara(1700, 150, t) + reloj(2330, 400, t) + archivador(760, 1500);
  };
  const mesa = () => `${rect(1000, 1690, 1400, 90, '#7a4e2c', 20)}${rect(1060, 1780, 1280, 220, '#5a3a22')}${[1180, 1500, 1900, 2180].map((x, i) => rect(x, 1665, 120, 30, i % 2 ? '#c4271e' : '#f4eedc', 4, 5)).join('')}`;
  return lugar('junta', () => pared('#5d4a3a', '#45321f'), medio, mesa, { plano: m(1700, 600) }, [{ x: 1700, y: 190, r: 380 }]);
}

export function calle(op = {}) {
  const medio = (luz, t) => {
    let s = '';
    [[760, 620], [1120, 480], [1960, 540], [2320, 660]].forEach(([x, y], i) => { s += rect(x, y, 340, 1500 - y, i % 2 ? '#3a3552' : '#46405e'); for (let f = y + 70; f < 1320; f += 180) for (const dx of [48, 200]) s += rect(x + dx, f, 92, 116, (i + f + dx) % 3 ? '#1d1a2c' : '#ffd36a', 6, 7); });
    s += rect(-200, 1480, 3800, 540, '#3d3b46') + manchas({ x: -200, y: 1480, w: 3800, h: 440 }, { n: 18, op: 0.2, tam: 150 });
    // cartel de advertencia y calendario
    if (!op.sinCartel) s += `${rect(1460, 700, 480, 560, '#e6cf9a', 10, 12)}${txt(1700, 820, '¡CUIDADO!', 76, '#c4271e', 0)}<g transform="translate(1700 980)"><ellipse rx="150" ry="80" fill="#fff" stroke="${T}" stroke-width="12"/><circle cx="${R(Math.sin(t * 2) * 50)}" r="46" fill="#2b2f3d"/></g>${txt(1700, 1140, 'ESPÍAS', 90, '#2b2f3d', 0)}${txt(1700, 1215, 'COMUNISTAS', 56, '#2b2f3d', 0)}`;
    s += `${rect(1540, 250, 320, 330, '#f4eedc', 14, 11)}${rect(1540, 250, 320, 90, '#c4271e', 14, 9)}${txt(1700, 500, '1954', 120, '#2b2f3d', 0)}`;
    for (const x of [1260, 2140]) s += `${rect(x - 12, 800, 24, 720, '#22222c')}<path d="M${x - 52} 800 L${x - 34} 720 H${x + 34} L${x + 52} 800 Z" fill="#ffe7a0" stroke="${T}" stroke-width="8"/>${resplandor(x, 780, 260, { color: '#ffd070', op: 0.4, t })}`;
    return s;
  };
  return lugar('calle', () => `<rect x="-200" y="-100" width="3800" height="2100" fill="#1e2040"/>${manchas({ x: -200, y: 0, w: 3800, h: 1100 }, { n: 26, op: 0.16, tam: 340 })}<circle cx="2150" cy="260" r="80" fill="#f4eecf" stroke="${T}" stroke-width="7"/>`,
    medio, (l, t) => niebla({ x: 700, y: 1450, w: 2000, h: 350 }, t, { vel: 40 }), { cartel: m(1700, 960), calendario: m(1700, 420) });
}

export function audiencia(op = {}) {
  const medio = (luz, t) => {
    const c = en(t, op.cierra, 0.5), ancho = 80 + 300 * c;
    let s = tablas(1500, '#46301f') + rect(1500, 430, 400, 1070, '#14101a', 0, 14) + rect(1500, 430, R(ancho), 1070, '#7a4e2c', 0, 12)
      + `<circle cx="${R(1500 + ancho - 44)}" cy="1000" r="22" fill="#ffcf3a" stroke="${T}" stroke-width="7"/>`;
    if (c > 0.9) s += rect(1540, 620, 320, 150, '#f4eedc', 8) + txt(1700, 690, 'AUDIENCIA', 46, '#c4271e', 0) + txt(1700, 750, 'SECRETA', 52, '#c4271e', 0);
    // calendario de cuatro semanas
    if (op.semanas) {
      s += rect(1330, 170, 740, 210, '#f4eedc', 14, 11);
      op.semanas.forEach((w, i) => { const x = 1350 + i * 180; s += rect(x, 190, 160, 170, '#fff', 8, 6) + txt(x + 80, 240, 'SEM', 34, '#2b2f3d', 0) + txt(x + 80, 330, String(i + 1), 80, '#2b2f3d', 0); const u = en(t, w, 0.2); if (u > 0) s += `<path d="M${x + 20} 205 L${x + 140} 345 M${x + 140} 205 L${x + 20} 345" stroke="#c4271e" stroke-width="18" stroke-linecap="round" opacity="${u.toFixed(2)}"/>`; });
    } else s += reloj(1700, 270, t);
    return s + archivador(900, 1500) + archivador(2290, 1500) + lampara(1260, 560, t) + lampara(2150, 560, t) + rect(950, 640, 130, 170, '#2f4a7a', 6) + rect(2330, 660, 160, 130, '#8a6a2a', 6);
  };
  return lugar('audiencia', () => pared('#4a3d4a', '#3a2c30'), medio, (l, t) => `${polvo({ x: 1000, y: 300, w: 1400, h: 1100 }, t, { n: 24 })}`, { puerta: m(1700, 800), semanas: m(1700, 280) }, [{ x: 1260, y: 600, r: 340 }, { x: 2150, y: 600, r: 340 }]);
}

export function veredicto(op = {}) {
  const linea = (y, s, u) => `${rect(1380, y - 60, 90, 90, '#fff', 10, 9)}<text x="1510" y="${y + 12}" font-family="Arial Black, Arial" font-weight="900" font-size="68" fill="#2b2f3d">${s}</text>${u > 0 ? `<path d="M1394 ${y - 20} l30 34 l${R(70 * u)} -${R(90 * u)}" fill="none" stroke="#2f9a4a" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`;
  const medio = (luz, t) => `${tablas(1500, '#5a3a22')}${rect(1290, 280, 820, 1060, '#f4eedc', 12, 13)}${txt(1700, 410, 'VEREDICTO', 100, '#2b2f3d', 0)}<path d="M1340 450 H2060" stroke="${T}" stroke-width="8"/>
    ${linea(580, 'LEAL', en(t, op.leal))}${linea(730, 'GUARDA', en(t, op.secretos))}<text x="1510" y="820" font-family="Arial Black, Arial" font-weight="900" font-size="68" fill="#2b2f3d">SECRETOS</text>
    ${renglones(1380, 900, 640, 3)}${txt(1700, 1130, 'PERMISO DE SEGURIDAD', 46, '#2b2f3d', 0)}${renglones(1380, 1190, 640, 2, 46)}
    ${sello(1700, 1250, 'RETIRADO', en(t, op.sello, 0.18))}${lampara(2190, 420, t)}${reloj(1160, 300, t)}${archivador(860, 1500)}${planta(2330, 1500, t)}
    ${rect(1130, 1390, 150, 60, '#2a2420', 14)}${rect(2060, 1380, 90, 70, '#2f4a7a', 10)}`;
  return lugar('veredicto', () => pared('#42525a', '#38302a'), medio, (l, t) => polvo({ x: 1100, y: 300, w: 1200, h: 1000 }, t, { n: 18 }), { hoja: m(1700, 780) }, [{ x: 2190, y: 460, r: 360 }]);
}

export function pasillo() {
  const medio = (luz, t) => {
    let s = tablas(1500, '#6a5a48');
    for (const x of [820, 1180, 2220, 2580]) s += rect(x - 40, 200, 80, 1300, '#cfc6b4') + rect(x - 70, 160, 140, 60, '#e4dccb') + rect(x - 70, 1450, 140, 60, '#e4dccb');
    s += `${rect(1330, 560, 300, 360, '#5a616a', 22, 12)}<circle cx="1480" cy="740" r="86" fill="#8d949c" stroke="${T}" stroke-width="10"/><path d="M1480 740 v-60 M1480 740 l50 34 M1480 740 l-50 34" stroke="${T}" stroke-width="12" stroke-linecap="round"/>${txt(1480, 530, 'SECRETOS', 52, '#ffe9b0', 9)}${rect(1390, 950, 180, 60, '#2f9a4a', 12)}${txt(1480, 996, 'INTACTOS', 34, '#fff', 0)}`;
    s += rect(1830, 540, 340, 960, '#8a6238', 0, 14) + `<circle cx="1870" cy="1060" r="20" fill="#ffcf3a" stroke="${T}" stroke-width="7"/>` + rect(1890, 590, 220, 90, '#2f6a52', 8) + txt(2000, 655, 'SALIDA', 50, '#fff', 0);
    return s + bandera(920, 640, t) + planta(2380, 1500, t) + lampara(1700, 200, t) + reloj(1700, 380, t);
  };
  return lugar('pasillo', () => pared('#7a7266', '#5a5044'), medio, (l, t) => rayos({ x: 1100, y: 0, w: 1200, h: 1500 }, { t }), { caja: m(1480, 740), salida: m(2000, 1000) }, [{ x: 1700, y: 240, r: 360 }]);
}

export function oficina(op = {}) {
  const medio = (luz, t) => {
    const u = en(t, op.firma, 1.0), v = en(t, op.firma == null ? null : op.firma + 0.9, 0.3);
    let s = tablas(1500, '#b08a60') + rect(1000, 180, 1400, 760, '#a9dcf5', 0, 16);
    for (let i = 0; i < 9; i++) s += rect(1030 + i * 152, 640 - (i * 73 % 200), 120, 300 + (i * 73 % 200), ['#7fa3c0', '#9bb9d0', '#6f93b4'][i % 3], 0, 6);
    s += `<path d="M1466 180 V940 M1932 180 V940" stroke="${T}" stroke-width="14"/>`;
    s += `${rect(1390, 330, 620, 700, '#fff', 10, 12)}${txt(1700, 430, 'ORDEN · 2022', 70, '#2b2f3d', 0)}${renglones(1450, 500, 500, 3)}${txt(1700, 720, '1954: ANULADO', 58, '#2f6a52', 0)}${renglones(1450, 790, 500, 2)}<path d="M1480 960 h440" stroke="${T}" stroke-width="6"/>`;
    if (u > 0) { const n = Math.max(2, R(40 * u)); let d = ''; for (let i = 0; i <= n; i++) { const k = u * i / n; d += (i ? ' L' : 'M') + R(1500 + 360 * k) + ' ' + R(935 - Math.sin(k * 26) * 34 * (1 - k * 0.5)); } s += `<path d="${d}" fill="none" stroke="#1f3f9a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`; }
    if (v > 0) s += `<g opacity="${v.toFixed(2)}">${sello(1700, 600, 'NO FIABLE', 1)}<path d="M1380 700 L2020 500" stroke="#2f9a4a" stroke-width="34" stroke-linecap="round"/></g>`;
    return s + bandera(880, 540, t) + planta(2350, 1500, t) + archivador(2480, 1500) + rect(900, 1330, 220, 40, '#6a4628', 8) + rect(940, 1250, 130, 80, '#2a2e38', 8);
  };
  return lugar('oficina', () => pared('#e4ded0', '#c9bfa8'), medio, (l, t) => rayos({ x: 900, y: 0, w: 1600, h: 1500 }, { t }), { documento: m(1700, 680) });
}
