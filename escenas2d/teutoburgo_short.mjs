// Teutoburgo · SHORT COMPLETO (~50 s). Los primeros 15 s son la v2 aprobada; aquí se añade el resto.
// Voz: assets/teutoburgo/voz_completa.wav (grito 0.4 s · narración 1 desde 3.4 s · narración 2 desde 12.6 s)
import { readFileSync } from 'node:fs';
import { configV2 } from './teutoburgo_15s_v2.mjs';
import { mapaGermania } from '../motor2d/lugares/roma.mjs';
import { campamento, bosqueOscuro } from '../motor2d/lugares/teutoburgo.mjs';
import { varo, arminio, germano, suetonio } from '../motor2d/personajes/germanos.mjs';
import { legionario } from '../motor2d/personajes/romanos.mjs';
import { clamp, frena, suave, T, azarFijo } from '../motor2d/util.mjs';

const A = 'assets/teutoburgo/';
const N2 = 12.6; // donde empieza la narración 2
const CLAVES2 = ['Arminio.', 'confianza', 'mal?', 'rebelión', 'bosque.', 'Lluvia.', 'Barro.', 'kilómetros.', 'árboles...', 'líder',
  'emboscadas.', 'diecisiete,', 'dieciocho', 'diecinueve.', 'Suetonio,', 'pelo,', 'puerta', 'gritando...'];
const palabras2 = JSON.parse(readFileSync(A + 'narra2_tiempos.json', 'utf-8')).palabras
  .map((p) => ({ t: p.ini + N2, w: p.palabra, clave: CLAVES2.includes(p.palabra) }));

const GOLPES_FIN = [46.45, 47.05];
const LLUVIA = [24.2, 36.5];
const RAYOS = [27.6, 34.25];
const DURA = 49.6;

// ---------- personajes nuevos ----------
function columnaBosque() {
  const filas = [{ y: 1470, e: 1.1 }, { y: 1640, e: 1.4 }];
  const v = 110, tramo = 4300, lista = [];
  filas.forEach((f, r) => {
    for (let n = 0; n < 9; n++) {
      const x0 = -450 + n * 480 + r * 200;
      lista.push({
        id: `bleg${r}_${n}`, lugar: 'bosque', def: legionario(40 + r * 9 + n, { aguila: r === 1 && n === 3 }), x: x0, y: f.y, escala: f.e, fase: n * 0.41,
        poses: [{ desde: 0, pose: 'marcha' }], caras: [{ desde: 0, cara: n % 3 === 0 ? 'triste' : 'normal' }, { desde: 27.7, cara: 'susto' }],
        anim: (t) => {
          const xr = ((x0 + 450 + v * t) % tramo) - 450, ph = t * Math.PI * 3 + n;
          return { dx: xr - x0, paso: Math.sin(ph), salto: Math.abs(Math.sin(ph)) * 6 };
        },
      });
    }
  });
  return lista;
}

function batalla() {
  const lista = [];
  // legionarios en el centro, asustados
  for (let n = 0; n < 6; n++) {
    lista.push({ id: `bat_l${n}`, lugar: 'batalla', def: legionario(70 + n), x: 1250 + n * 170, y: 1480 + (n % 2) * 150, escala: 1.2 + (n % 2) * 0.2,
      mira: n < 3 ? -1 : 1, caras: [{ desde: 0, cara: 'susto' }], poses: [{ desde: 0, pose: 'susto' }],
      anim: (t) => ({ salto: Math.abs(Math.sin(t * 9 + n)) * 10, inclinar: Math.sin(t * 7 + n) * 4 }) });
  }
  // germanos que llegan corriendo desde los dos lados
  for (let n = 0; n < 10; n++) {
    const izq = n % 2 === 0, k = Math.floor(n / 2);
    const x0 = izq ? -500 - k * 200 : 3900 + k * 200, x1 = izq ? 1300 + k * 45 : 2100 - k * 45;
    const y = 1450 + (k % 3) * 120;
    lista.push({ id: `bat_g${n}`, lugar: 'batalla', def: germano(n), x: x0, y, escala: 1.2 + (k % 3) * 0.12, mira: izq ? 1 : -1,
      caras: [{ desde: 0, cara: 'enojo' }], poses: [{ desde: 0, pose: 'golpea' }], habla: [[31.6, 33.2]],
      anim: (t) => {
        const u = frena(clamp((t - 31.6 - k * 0.06) / 0.9, 0, 1));
        return { dx: (x1 - x0) * u, paso: u < 1 ? Math.sin(t * 22) : 0, salto: Math.abs(Math.sin(t * 14 + n)) * 18 };
      } });
  }
  return lista;
}

function personajesNuevos() {
  const lista = [
    // campamento: Varo y Arminio
    { id: 'varo', def: varo, lugar: 'campamento', x: 1450, y: 1720, escala: 1.55, mira: 1,
      caras: [{ desde: 0, cara: 'feliz' }, { desde: 20.4, cara: 'sorpresa' }],
      poses: [{ desde: 0, pose: 'normal' }, { desde: 17.3, pose: 'explica' }, { desde: 19.0, pose: 'normal' }, { desde: 20.4, pose: 'susto' }],
      anim: (t) => ({ salto: t > 20.4 && t < 20.7 ? 30 * Math.sin((t - 20.4) / 0.3 * Math.PI) : 0 }) },
    { id: 'arminio', def: arminio(), lugar: 'campamento', x: 1900, y: 1720, escala: 1.55, mira: -1,
      caras: [{ desde: 0, cara: 'feliz' }, { desde: 19.6, cara: 'pensando' }],
      poses: [{ desde: 0, pose: 'brazos' }, { desde: 19.7, pose: 'senalaIzq' }],
      habla: [[19.7, 22.0]] },
    // bosque B: Arminio se quita el casco y aparecen los germanos
    { id: 'arminio2', def: arminio({ casco: (t) => suave(clamp((t - 28.9) / 0.6, 0, 1)) }), lugar: 'bosqueB', x: 1700, y: 1700, escala: 1.6, mira: 1,
      caras: [{ desde: 0, cara: 'normal' }, { desde: 29.0, cara: 'malvado' }],
      poses: [{ desde: 0, pose: 'normal' }, { desde: 28.8, pose: { izq: { a: 19, l: 1 }, der: { a: 150, l: 0.9 } } }, { desde: 30.2, pose: 'arriba' }] },
    { id: 'varo2', def: varo, lugar: 'bosqueVaro', x: 2150, y: 1700, escala: 1.7, mira: 1,
      caras: [{ desde: 0, cara: 'triste' }], poses: [{ desde: 0, pose: 'normal' }],
      anim: (t) => ({ inclinar: 6, giroCabeza: 10 }) },
    { id: 'suetonio', def: suetonio, lugar: 'archivo', x: 2150, y: 1790, escala: 1.5, mira: -1,
      caras: [{ desde: 0, cara: 'pensando' }, { desde: 42.6, cara: 'feliz' }], poses: [{ desde: 0, pose: 'explica' }] },
    ...columnaBosque(),
    ...batalla(),
  ];
  // germanos que se levantan detrás de Arminio
  for (let n = 0; n < 7; n++) {
    const x = 900 + n * 260 + (n % 2) * 40, d = 30.1 + Math.abs(n - 3) * 0.08;
    lista.push({ id: `ger${n}`, lugar: 'bosqueB', def: germano(n + 3), x, y: 1420 + (n % 2) * 40, escala: 1.15, mira: n < 3 ? 1 : -1,
      caras: [{ desde: 0, cara: n % 3 === 0 ? 'malvado' : 'enojo' }], poses: [{ desde: 0, pose: n % 2 ? 'arriba' : 'golpea' }],
      anim: (t) => ({ dy: 520 * (1 - frena(clamp((t - d) / 0.35, 0, 1))) }) });
  }
  return lista;
}

// ---------- encima de la pantalla ----------
function lluviaPantalla(t, W, H) {
  const az = azarFijo(3); let s = '';
  for (let i = 0; i < 110; i++) {
    const x0 = az() * (W + 300), y0 = az() * H, v = 2200 + az() * 900, l = 50 + az() * 50;
    const y = (y0 + t * v) % (H + 200) - 100, x = x0 - (y + 100) * 0.18;
    s += `M${x.toFixed(0)} ${y.toFixed(0)} l${(-l * 0.18).toFixed(0)} ${l.toFixed(0)} `;
  }
  return `<path d="${s}" stroke="#c8d8e8" stroke-width="3" opacity=".55" stroke-linecap="round"/>`;
}

function encimaShort(v2) {
  return (t, W, H, info) => {
    let s = t < N2 ? v2(t, W, H, info) : '';
    const lugar = info.toma.lugar ?? '';
    // lluvia y rayos en el bosque
    if (t >= LLUVIA[0] && t < LLUVIA[1] && /bosque|batalla|restos/i.test(lugar)) s += lluviaPantalla(t, W, H);
    for (const r of RAYOS) if (t >= r && t < r + 0.35) s += `<rect width="${W}" height="${H}" fill="#eef4ff" opacity="${0.55 * (1 - (t - r) / 0.35)}"/>`;
    // globo: ¡REBELIÓN!
    if (t >= 20.5 && t < 21.6) {
      const u = frena(clamp((t - 20.5) / 0.2, 0, 1));
      s += `<g transform="translate(${W * 0.62} ${H * 0.2}) scale(${u})">
        <path d="M-230 -90 Q-240 -150 -150 -150 L150 -150 Q240 -150 230 -90 L230 40 Q240 100 150 100 L-40 100 L-110 170 L-90 100 L-150 100 Q-240 100 -230 40 Z" fill="#fff" stroke="${T}" stroke-width="10"/>
        <path d="M-150 20 Q-170 -60 -130 -100 Q-120 -50 -100 -60 Q-110 -110 -80 -130 Q-60 -40 -100 20 Z" fill="#ff8a2a" stroke="${T}" stroke-width="5"/>
        <text x="40" y="-5" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="62" fill="#e0353a">¡REBELIÓN!</text></g>`;
    }
    // contador de días de emboscada
    if (t >= 31.7 && t < 34.2) {
      const dia = t < 32.3 ? 1 : t < 32.85 ? 2 : 3;
      const pop = 1 + 0.3 * Math.max(0, 1 - ((t - [31.7, 32.3, 32.85][dia - 1]) / 0.15));
      s += `<g transform="translate(${W / 2} ${H * 0.13}) scale(${pop})">
        <rect x="-220" y="-80" width="440" height="140" rx="20" fill="#1b1b1f" opacity=".88"/>
        <text x="0" y="28" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="88" fill="#fff">DÍA ${dia}</text></g>`;
    }
    // fundido a negro tras Varo
    if (t >= 35.9 && t < 36.5) s += `<rect width="${W}" height="${H}" fill="#000" opacity="${(t - 35.9) / 0.6}"/>`;
    // ROMA (SPQR) y los tres números tachados
    if (t >= 36.5 && t < 41.5) {
      const ap = frena(clamp((t - 36.55) / 0.3, 0, 1));
      s += `<g transform="translate(${W / 2} ${H * 0.12}) scale(${0.6 + 0.4 * ap})" opacity="${ap}">
        <circle r="120" fill="#c9973a" stroke="${T}" stroke-width="10"/><circle r="92" fill="#a8231f" stroke="${T}" stroke-width="6"/>
        <text y="22" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="64" fill="#f2c14e">SPQR</text></g>`;
      const nums = ['XVII', 'XVIII', 'XIX'], tachar = [39.56, 40.3, 40.9];
      nums.forEach((nm, i) => {
        const a = frena(clamp((t - 37.9 - i * 0.18) / 0.25, 0, 1));
        const y = H * 0.3 + i * 260;
        s += `<g transform="translate(${W / 2} ${y}) scale(${a})">
          <rect x="-200" y="-110" width="400" height="220" rx="24" fill="#b8302c" stroke="${T}" stroke-width="10"/>
          <rect x="-178" y="-88" width="356" height="176" rx="14" fill="none" stroke="#f2c14e" stroke-width="7"/>
          <text y="34" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="110" fill="#fff6e0">${nm}</text></g>`;
        const u = clamp((t - tachar[i]) / 0.15, 0, 1);
        if (u > 0) s += `<line x1="${W / 2 - 240}" y1="${y + 90}" x2="${W / 2 - 240 + 480 * u}" y2="${y + 90 - 180 * u}" stroke="#ff3b30" stroke-width="28" stroke-linecap="round"/>`;
      });
    }
    // rótulo del historiador
    if (t >= 42.2 && t < 43.8) {
      const u = frena(clamp((t - 42.2) / 0.25, 0, 1));
      s += `<g transform="translate(${W / 2} ${H * 0.14}) scale(${1.6 - 0.6 * u}) rotate(-3)" opacity="${u}">
        <rect x="-300" y="-90" width="600" height="170" rx="20" fill="#f1dfb0" stroke="${T}" stroke-width="10"/>
        <text y="0" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="74" fill="#7a2a20">SUETONIO</text>
        <text y="56" text-anchor="middle" font-family="Georgia, serif" font-size="40" fill="#5a3a22">historiador · ~100 años después</text></g>`;
    }
    // meses sin cortarse el pelo: calendario que pasa hojas
    if (t >= 44.3 && t < 46.0) {
      const mes = Math.min(6, 1 + Math.floor((t - 44.3) / 0.26));
      s += `<g transform="translate(${W * 0.78} ${H * 0.16}) rotate(6)">
        <rect x="-120" y="-120" width="240" height="250" rx="16" fill="#fff" stroke="${T}" stroke-width="9"/>
        <rect x="-120" y="-120" width="240" height="70" rx="16" fill="#e0353a" stroke="${T}" stroke-width="9"/>
        <text y="-70" text-anchor="middle" font-family="'Arial Black', Arial" font-size="42" fill="#fff">MES</text>
        <text y="80" text-anchor="middle" font-family="'Arial Black', Arial" font-weight="900" font-size="120" fill="${T}">${mes}</text></g>`;
    }
    // final: negro (y el video vuelve a empezar con el grito)
    if (t >= DURA - 0.3) s += `<rect width="${W}" height="${H}" fill="#000" opacity="${clamp((t - (DURA - 0.3)) / 0.15, 0, 1)}"/>`;
    return s;
  };
}

export default function configShort() {
  const c = configV2();
  c.dura = DURA;
  c.voz = A + 'voz_completa.wav';
  c.palabras = [...c.palabras, ...palabras2];
  c.lugares = {
    ...c.lugares,
    mapa: mapaGermania({ marcha: [8.6, 10.3], desvio: [21.75, 22.8] }),
    campamento,
    bosque: bosqueOscuro({ ojosDesde: 27.55 }),
    bosqueB: bosqueOscuro({ ojosDesde: 0 }),
    batalla: bosqueOscuro({}),
    restos: bosqueOscuro({ restos: true }),
    bosqueVaro: bosqueOscuro({ restos: true }),
  };
  // Augusto: vuelve al final
  const aug = c.personajes.find((p) => p.id === 'augusto');
  const animV2 = aug.anim;
  const gFin = (t) => GOLPES_FIN.reduce((m, h) => Math.max(m, Math.exp(-(((t - h) / 0.12) ** 2))), 0);
  aug.anim = (t) => { const a = animV2(t); const g = gFin(t); return { ...a, inclinar: a.inclinar + 20 * g, dx: a.dx + 40 * g, giroCabeza: t > 47.75 ? Math.sin(t * 11) * 6 : a.giroCabeza }; };
  aug.poses = [...aug.poses, { desde: 43.8, pose: 'normal' }, { desde: 46.1, pose: 'golpea' }, { desde: 47.75, pose: 'grita' }];
  aug.caras = [{ desde: 0, cara: 'enojo' }, { desde: 43.8, cara: 'triste' }, { desde: 46.1, cara: 'enojo' }];
  aug.habla = [...aug.habla, [47.8, 49.3]];
  // Chispa: "¿Qué podría salir mal?"
  const chi = c.personajes.find((p) => p.id === 'chispa');
  chi.caras = [{ desde: 0, cara: 'sorpresa' }, { desde: 18.2, cara: 'pensando' }];
  chi.poses = [{ desde: 0, pose: 'susto' }, { desde: 18.2, pose: 'encoge' }];
  chi.habla = [...chi.habla, [18.46, 19.4]];
  c.personajes.push(...personajesNuevos());

  // la v2 terminaba en 15 s; aquí la columna dura hasta 12.6 s y el bosque pasa a la parte nueva
  c.plan = c.plan.slice(0, 6); c.plan[5] = { ...c.plan[5], dura: 1.8 };
  c.plan.push(
    // Las guía Arminio… el hombre de confianza del general Varo (de Arminio a Varo, despacio)
    { dura: 5.8, lugar: 'campamento', luz: 'calido', mira: 'varo.cara', desde: 'arminio.cara', alto: 1050, mov: 'deslizar' },
    // ¿Qué podría salir mal?
    { dura: 1.2, lugar: 'archivo', luz: 'calido', mira: 'chispa.cara', alto: 640, mov: 'fijo', golpe: true },
    // Arminio le avisa de una rebelión
    { dura: 2.0, lugar: 'campamento', luz: 'calido', entre: ['arminio.cara', 'varo.cara'], alto: 900, mov: 'acercar', fuerza: 0.08, giro: 3 },
    // lo convence de desviarse (mapa)
    { dura: 1.4, lugar: 'mapa', luz: 'pergamino', mira: 'desvio', alto: 1400, mov: 'acercar', fuerza: 0.08 },
    // Directo a un bosque
    { dura: 1.2, lugar: 'bosque', luz: 'nublado', mira: 'todo', alto: 1900, mov: 'acercar', fuerza: 0.06 },
    // Lluvia. Barro. Una fila de kilómetros (de las botas a la fila entera)
    { dura: 2.5, lugar: 'bosque', luz: 'tormenta', mira: 'bleg1_6.pies', dy: 40, altoDesde: 460, alto: 1800, mov: 'fijo' },
    // Y entonces, desde los árboles…
    { dura: 1.9, lugar: 'bosque', luz: 'tormenta', mira: 'arboles', dy: -150, alto: 1150, mov: 'acercar', fuerza: 0.16 },
    // Arminio no era un aliado. Era el líder de los germanos.
    { dura: 3.1, lugar: 'bosqueB', luz: 'tormenta', mira: 'arminio2.cara', dy: 120, altoDesde: 760, alto: 1500, mov: 'fijo', giro: -4 },
    // Tres días de emboscadas
    { dura: 1.4, lugar: 'batalla', luz: 'tormenta', mira: 'todo', dy: 330, alto: 1500, mov: 'fijo', golpes: [31.75, 32.3, 32.85] },
    // Casi nadie volvió
    { dura: 1.1, lugar: 'restos', luz: 'tormenta', mira: 'aguila', alto: 1100, mov: 'acercar', fuerza: 0.1 },
    // Varo se quitó la vida…
    { dura: 2.3, lugar: 'bosqueVaro', luz: 'tormenta', mira: 'varo2.cara', dy: 120, altoDesde: 1400, alto: 900, mov: 'fijo' },
    // Roma nunca volvió a usar los números…
    { dura: 5.0, lugar: 'negro' },
    // según el historiador Suetonio
    { dura: 2.3, lugar: 'archivo', luz: 'calido', mira: 'suetonio.cara', alto: 1000, mov: 'acercar', fuerza: 0.08 },
    // Augusto pasó meses sin cortarse el pelo
    { dura: 2.2, lugar: 'palacio', luz: 'interior', mira: 'augusto.cara', altoDesde: 1250, alto: 820, mov: 'fijo' },
    // golpeando la cabeza contra una puerta
    { dura: 1.7, lugar: 'palacio', luz: 'interior', entre: ['augusto.cara', 'aldaba'], alto: 700, mov: 'fijo', giro: 5, golpes: GOLPES_FIN },
    // y gritando…
    { dura: 1.9, lugar: 'palacio', luz: 'interior', mira: 'augusto.cara', dy: 50, alto: 560, mov: 'acercar', fuerza: 0.35, golpe: true, giro: -4 },
  );

  c.efectos = [
    { tipo: 'silencio', t: 0, dura: 3.2 },
    { tipo: 'tenso', t: 3.2, dura: 21 },
    { tipo: 'silencio', t: 24.1, dura: 7.5 },          // se corta la música con la lluvia
    { tipo: 'tenso', t: 31.6, dura: 10 },
    { tipo: 'silencio', t: 47.7, dura: 3 },            // el grito final, en seco
    ...c.efectos.filter((e) => e.tipo === 'golpe'),
    ...GOLPES_FIN.map((g) => ({ tipo: 'golpe', t: g - 0.03, vol: 0.55 })),
    { tipo: 'lluvia', t: 24.0, dura: 12.5, vol: 0.45 },
    ...RAYOS.map((r) => ({ tipo: 'trueno', t: r, vol: 0.8 })),
    { tipo: 'golpe', t: 28.66, vol: 0.7 },
    { tipo: 'espadas', t: 31.7, dura: 2.2, vol: 0.5 },
    { tipo: 'golpe', t: 30.1, vol: 0.5 },
    ...[39.56, 40.3, 40.9].map((t) => ({ tipo: 'golpe', t, vol: 0.6 })),
  ];
  c.encima = encimaShort(c.encima);
  return c;
}
