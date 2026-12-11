// La prueba Trinity · Short (~51 s). Solo narrador. Personajes y lugares propios; sin ciudades ni víctimas.
// Voz: assets/oppenheimer/voz.wav · tiempos: tiempos.json · guion: historias/oppenheimer.md
import { readFileSync } from 'node:fs';
import { desierto, guerra, pueblo, pizarra, apuestas, reloj, prensa, estudio } from '../motor2d/lugares/trinity.mjs';
import { oppenheimer, oppenheimerGafas, oppenheimerViejo, fermi, fermiGafas, cientifico, cientificoGafas, militar, militarGafas } from '../motor2d/personajes/trinity.mjs';
import { clamp, frena, T } from '../motor2d/util.mjs';

const A = 'assets/oppenheimer/';
const DURA = 50.7;

// palabras clave en rojo (segundo en que empieza cada una)
const ROJAS = [1.10, 4.40, 6.28, 7.58, 10.44, 12.48, 13.80, 16.36, 18.62, 21.34, 22.56, 26.36, 27.42, 30.26, 30.94, 32.84, 34.24, 37.42, 38.64, 41.14, 42.78, 47.96];
const palabras = JSON.parse(readFileSync(A + 'tiempos.json', 'utf-8')).palabras.map((p) => ({ t: p.ini, w: p.palabra, clave: ROJAS.some((r) => Math.abs(p.ini - r) < 0.08) }));

// ---------- tomas (segundo en que TERMINA cada una) ----------
const tomas = [];
const toma = (fin, o) => tomas.push({ fin, ...o });
toma(2.0, { lugar: 'inicio', mira: 'torre', alto: 1250, altoDesde: 1900, mov: 'fijo', zooms: [1.1] });          // "primera BOMBA atómica"
toma(4.95, { lugar: 'genios2', mira: 'cielo', dy: 330, alto: 1850, mov: 'acercar', fuerza: 0.06 });               // "incendiar el CIELO"
toma(6.8, { lugar: 'rojo', mira: 'cielo', dy: 380, altoDesde: 1100, alto: 1900, mov: 'fijo', zooms: [6.28] });   // "Sí. El cielo. ENTERO."
toma(8.5, { lugar: 'guerra', mira: 'mapa', dy: 260, alto: 1550, mov: 'acercar', fuerza: 0.07, sacudida: 0.5, luz: 'calido' }); // "Segunda GUERRA Mundial"
toma(11.25, { lugar: 'jefe', mira: 'op.cara', dy: 60, altoDesde: 1500, alto: 700, mov: 'fijo', zooms: [10.08], luz: 'calido' }); // "se llamaba Robert OPPENHEIMER"
toma(13.05, { lugar: 'pueblo', mira: 'casas', dy: 80, alto: 1750, mov: 'acercar', fuerza: 0.1 });               // "un PUEBLO SECRETO"
toma(15.0, { lugar: 'taller', mira: 'suelo', dy: 150, alto: 1250, mov: 'acercar', fuerza: 0.1 });        // "para fabricar la BOMBA"
toma(17.7, { lugar: 'pizarra', mira: 'pizarra', dy: 200, alto: 1750, mov: 'acercar', fuerza: 0.1, luz: 'calido' }); // "Hicieron CUENTAS: el cielo no debería"
toma(18.45, { lugar: 'pizarra', mira: 'ci.cara', alto: 650, mov: 'acercar', fuerza: 0.08, golpe: true, luz: 'calido' }); // "OJO:"
toma(19.3, { lugar: 'pizarra', mira: 'pizarra', dy: 150, alto: 1600, mov: 'acercar', fuerza: 0.06, zooms: [18.62], luz: 'calido' }); // "no DEBERÍA"
toma(21.0, { lugar: 'inicio', mira: 'torre', dx: -200, dy: -60, alto: 1900, altoDesde: 1450, mov: 'fijo' });    // "la NOCHE de la PRUEBA"
toma(23.3, { lugar: 'apuestas', mira: 'fe.cara', altoDesde: 800, alto: 1350, mov: 'fijo', dy: 60 });            // "Enrico FERMI se puso a aceptar APUESTAS"
toma(24.8, { lugar: 'rojo2', mira: 'cielo', dy: 380, alto: 1850, mov: 'acercar', fuerza: 0.08 });               // "si el CIELO se quemaba"
toma(27.3, { lugar: 'tablero', mira: 'tablero', alto: 1250, mov: 'acercar', fuerza: 0.08, zooms: [25.14, 26.36] }); // "NUEVO MÉXICO, o el PLANETA"
toma(30.65, { lugar: 'reloj', mira: 'reloj', dy: 150, alto: 1750, altoDesde: 1880, mov: 'fijo', golpes: [29.1, 29.66, 30.26], luz: 'calido' }); // "5:29... 3, 2, 1"
toma(33.4, { lugar: 'prueba', mira: 'nube', dy: 200, altoDesde: 1300, alto: 1900, mov: 'fijo', golpes: [30.9, 31.2] }); // "Una LUZ... el cielo AGUANTÓ"
toma(37.9, { lugar: 'papeles', mira: 'fp', dx: 150, dy: 40, altoDesde: 1300, alto: 1000, mov: 'fijo', zooms: [37.42] });         // "se quedó muy CORTO"
toma(39.7, { lugar: 'militar', mira: 'mi.cara', dy: 110, alto: 950, mov: 'acercar', fuerza: 0.1 });             // "el EJÉRCITO a la gente"
toma(41.9, { lugar: 'prensa', mira: 'titular', dy: 90, alto: 1750, mov: 'acercar', fuerza: 0.08, zooms: [41.14], luz: 'calido' }); // "depósito de MUNICIONES"
toma(46.9, { lugar: 'estudio', mira: 'ov.cara', dy: 40, altoDesde: 1900, alto: 850, mov: 'fijo', luz: 'interior' }); // "Años después, OPPENHEIMER contó..."
toma(DURA, { lugar: 'estudio', mira: 'ov.cara', alto: 640, mov: 'acercar', fuerza: 0.1, zooms: [47.96], luz: 'interior' }); // "la MUERTE, destructora de mundos"
let previo = 0;
const plan = tomas.map(({ fin, ...o }) => { const dura = +(fin - previo).toFixed(3); previo = fin; return { dura, ...o }; });

// ---------- personajes ----------
const P = (id, lugar, def, x, escala, extra = {}) => ({ id, lugar, def, x, y: 1760, escala, mira: 1, ...extra });
const C = (...l) => l.map(([desde, cara]) => ({ desde, cara }));
const Po = (...l) => l.map(([desde, pose]) => ({ desde, pose }));
const salta = (desde, alto = 45) => (t) => ({ salto: t >= desde && t < desde + 0.4 ? Math.sin((t - desde) / 0.4 * Math.PI) * alto : 0 });
const entra = (desde, dx, dur = 0.8) => (t) => { const u = clamp((t - desde) / dur, 0, 1); return { dx: dx * (1 - frena(u)), paso: u < 1 ? Math.sin(t * 11) : 0 }; };
const personajes = [
  // los genios en el desierto
  P('h0', 'genios2', fermi(), 1420, 1.1, { caras: C([0, 'pensando']), poses: Po([0, 'pensar'], [3.8, 'arriba']), anim: salta(3.85) }),
  P('h1', 'genios2', oppenheimer, 1700, 1.2, { caras: C([0, 'pensando'], [3.8, 'susto']), poses: Po([0, 'normal'], [3.8, 'susto']), anim: salta(3.9) }),
  P('h2', 'genios2', cientifico, 1980, 1.1, { mira: -1, caras: C([0, 'pensando'], [3.8, 'susto']), poses: Po([0, 'explica'], [3.8, 'arriba']), anim: salta(3.95) }),
  P('r0', 'rojo', cientifico, 1700, 1.2, { caras: C([0, 'sorpresa'], [5.5, 'susto']), poses: Po([0, 'normal'], [5.5, 'susto']), anim: salta(6.28, 60) }),
  // la guerra
  P('s0', 'guerra', militar, 1440, 1.0, { caras: C([0, 'enojo']), poses: Po([0, 'marcha']), anim: entra(6.8, -420, 1.4) }),
  P('s1', 'guerra', militar, 1960, 1.0, { mira: -1, fase: 2, caras: C([0, 'enojo']), poses: Po([0, 'marcha']), anim: entra(6.8, 420, 1.4) }),
  // el jefe
  P('op', 'jefe', oppenheimer, 1700, 1.5, { caras: C([0, 'normal'], [10.4, 'feliz']), poses: Po([0, 'normal'], [9.2, 'explica'], [10.4, 'normal']), anim: entra(8.5, -500) }),
  // el pueblo secreto y el taller
  P('pu', 'pueblo', cientifico, 1330, 0.9, { caras: C([0, 'feliz']), poses: Po([0, 'marcha']), anim: entra(11.25, -380, 1.6) }),
  P('ta', 'taller', cientifico, 1520, 1.15, { y: 1600, caras: C([0, 'pensando']), poses: Po([0, 'explica'], [14.1, 'golpea']), anim: salta(13.8, 30) }),
  // la pizarra
  P('ci', 'pizarra', cientifico, 1920, 1.15, { mira: -1, caras: C([0, 'pensando'], [16.9, 'normal'], [17.7, 'susto']), poses: Po([0, 'senalaIzq'], [17.7, 'susto'], [18.45, 'encoge']) }),
  // las apuestas
  P('fe', 'apuestas', fermi('billetes'), 1700, 1.5, { caras: C([0, 'feliz'], [22.5, 'malvado']), poses: Po([0, 'explica'], [22.3, 'arriba']), anim: salta(22.55) }),
  P('a1', 'apuestas', militar, 1920, 0.95, { y: 1600, mira: -1, caras: C([0, 'enojo']), poses: Po([0, 'brazos']) }),
  P('a2', 'apuestas', cientifico, 1480, 1.0, { y: 1600, caras: C([0, 'susto']), poses: Po([0, 'susto']) }),
  P('t0', 'tablero', fermi('billetes'), 1280, 0.85, { caras: C([0, 'feliz'], [26.3, 'malvado']), poses: Po([0, 'senala']) }),
  // la madrugada: todos con gafas
  ...[[oppenheimerGafas, 1370], [fermiGafas, 1590], [cientificoGafas, 1810], [militarGafas, 2030]].map(([d, x], i) => P('w' + i, 'reloj', d, x, 0.95, { fase: i, caras: C([0, 'normal'], [29.6, 'susto']), poses: Po([0, 'normal'], [30.2, 'susto']) })),
  ...[[oppenheimerGafas, 1500], [militarGafas, 1720], [cientificoGafas, 1940]].map(([d, x], i) => P('b' + i, 'prueba', d, x, 0.85, { fase: i, caras: C([0, 'sorpresa'], [32.8, 'feliz']), poses: Po([0, 'susto'], [32.8, 'normal']), anim: salta(30.9 + i * 0.08, 70) })),
  // los papelitos
  P('fp', 'papeles', fermi('papeles'), 1480, 1.3, { caras: C([0, 'normal'], [34.2, 'feliz'], [35.4, 'pensando'], [37.0, 'sorpresa']), poses: Po([0, 'normal'], [34.1, 'arriba'], [35.2, 'explica'], [37.4, 'encoge']), anim: salta(37.42, 50) }),
  // el comunicado
  P('mi', 'militar', militar, 1700, 1.5, { caras: C([0, 'normal'], [39.1, 'feliz']), poses: Po([0, 'normal'], [38.6, 'explica'], [39.2, 'encoge']) }),
  // años después
  P('ov', 'estudio', oppenheimerViejo, 1700, 1.5, { caras: C([0, 'pensando'], [44.1, 'triste']), poses: Po([0, 'normal']) }),
];

// ---------- letreros de pantalla ----------
const rotulo = (x, y, s, tam, color = '#fff') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${tam}" fill="${color}" stroke="${T}" stroke-width="${Math.round(tam * 0.16)}" paint-order="stroke">${s}</text>`;
const cartel = (t, a, b, W, H, texto, tam, color, alto = 0.14) => {
  if (t < a || t >= b) return '';
  const u = frena(clamp((t - a) / 0.22, 0, 1));
  return `<g transform="translate(${W / 2} ${H * alto}) scale(${(1.6 - 0.6 * u).toFixed(3)}) rotate(-2)" opacity="${u}">${rotulo(0, 0, texto, tam, color)}</g>`;
};
const barra = (t, a, b, W, H, titulo, de, hasta, color, alto = 0.13) => {
  if (t < a || t >= b) return '';
  const v = de + (hasta - de) * frena(clamp((t - a) / 1.2, 0, 1)), an = W * 0.64, x = (W - an) / 2, y = H * alto;
  return `${rotulo(W / 2, y - 24, titulo, 52)}<rect x="${x}" y="${y}" width="${an}" height="52" rx="18" fill="#222" stroke="${T}" stroke-width="9"/><rect x="${x + 8}" y="${y + 8}" width="${Math.max(10, (an - 16) * v)}" height="36" rx="12" fill="${color}"/>`;
};
function encima(t, W, H) {
  let s = '';
  s += cartel(t, 0.0, 2.0, W, H, '¿Y SI SE QUEMA', 88, '#fff', 0.12) + cartel(t, 0.0, 2.0, W, H, 'EL CIELO?', 110, '#ff3b30', 0.18);
  s += cartel(t, 12.5, 13.05, W, H, 'TOP SECRET', 110, '#ff3b30');
  s += barra(t, 16.2, 19.3, W, H, '¿ARDE EL CIELO?', 0.9, 0.04, '#ff7a1f');
  if (t >= 21.9 && t < 23.3) s += cartel(t, 21.9, 23.3, W, H, `BOTE: $${Math.round(frena((t - 21.9) / 1.2) * 20) * 5}`, 110, '#7ae0a0');
  s += cartel(t, 33.1, 33.4, W, H, '¡UF!', 150, '#7ae0a0');
  s += cartel(t, 37.1, 37.9, W, H, 'FUE MÁS DEL DOBLE', 82, '#ff3b30');
  s += barra(t, 40.3, 41.9, W, H, 'NIVEL DE MENTIRA', 0.1, 1, '#ff3b30', 0.1);
  // destello de la prueba en la pantalla
  if (t >= 30.8 && t < 31.4) s += `<rect width="${W}" height="${H}" fill="#fffbe6" opacity="${(0.85 * (1 - (t - 30.8) / 0.6)).toFixed(2)}"/>`;
  return s;
}

export default function config() {
  return {
    lugares: {
      inicio: desierto({ colgada: 1.05 }), genios2: desierto({ cielo: [3.65, 4.95] }), rojo: desierto({ rojo: [5.45, 6.9] }), rojo2: desierto({ rojo: [23.3, 30] }),
      guerra: guerra({ desde: 6.9, batalla: true }), jefe: pizarra(), pueblo, taller: desierto({ bomba: [1840] }), pizarra: pizarra({ casi: 18.55 }),
      apuestas: apuestas({ sinTablero: true }), tablero: apuestas({ planeta: 26.25 }), reloj: reloj({ cuenta: [29.1, 29.66, 30.26] }),
      prueba: desierto({ luz: 30.8 }), papeles: desierto({ luz: 20, papeles: 34.25 }), militar: guerra({ desde: 0 }), prensa: prensa({ entra: 39.7 }), estudio: estudio({ luz: 44.1 }),
    },
    personajes,
    plan,
    luz: 'dia',
    palabras,
    efectos: [
      { tipo: 'silencio', t: 0, dura: 4.9 }, { tipo: 'tenso', t: 15.0, dura: 13.5 }, { tipo: 'silencio', t: 28.9, dura: 4.4 }, { tipo: 'silencio', t: 46.8, dura: 3.9 },
      ...[1.1, 6.28, 10.44, 18.62, 37.42].map((t) => ({ tipo: 'golpe', t, vol: 0.5 })),
      ...[29.1, 29.66, 30.26].map((t) => ({ tipo: 'portazo', t, vol: 0.6 })),
      { tipo: 'vuelo', t: 7.2, dura: 1.2, vol: 0.5 }, { tipo: 'explosion', t: 7.6, vol: 0.4 }, { tipo: 'explosion', t: 30.85, vol: 0.8 }, { tipo: 'toldo', t: 34.2, vol: 0.6 }, { tipo: 'vuelo', t: 39.7, dura: 0.5, vol: 0.5 }, { tipo: 'golpe', t: 40.15, vol: 0.6 },
    ],
    encima,
    voz: A + 'voz.wav',
    dura: DURA,
  };
}
