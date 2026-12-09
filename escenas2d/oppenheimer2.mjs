// Oppenheimer, parte 2 · Short (~57 s). Solo narrador. 1954–2022.
// Voz: assets/oppenheimer_2/voz.wav · tiempos: tiempos.json · guion: historias/oppenheimer_2.md
import { readFileSync } from 'node:fs';
import { desierto, estudio } from '../motor2d/lugares/trinity.mjs';
import { expediente, desfile, junta, calle, audiencia, veredicto, pasillo, oficina } from '../motor2d/lugares/oppenheimer2.mjs';
import { oppenheimer, oppenheimerViejo, militar } from '../motor2d/personajes/trinity.mjs';
import { politico, fiscal, secretaria, espia } from '../motor2d/personajes/oppenheimer2.mjs';
import { clamp, frena, T } from '../motor2d/util.mjs';

const A = 'assets/oppenheimer_2/';
const DURA = 56.8;

// palabras clave en rojo (segundo en que empieza cada una)
const ROJAS = [1.12, 3.58, 4.6, 5.38, 9.98, 11.56, 14.32, 16.3, 19.38, 20.24, 23.96, 26.88, 28.24, 31.96, 33.14, 34.48, 37.2, 39.5, 40.02, 43.82, 48.7, 49.92, 52.28, 55.8];
const palabras = JSON.parse(readFileSync(A + 'tiempos.json', 'utf-8')).palabras.map((p) => ({ t: p.ini, w: p.palabra, clave: ROJAS.some((r) => Math.abs(p.ini - r) < 0.08) }));

// ---------- tomas (segundo en que TERMINA cada una) ----------
const tomas = [];
const toma = (fin, o) => tomas.push({ fin, ...o });
toma(2.9, { lugar: 'inicio', mira: 'nube', dy: 260, alto: 1850, altoDesde: 1500, mov: 'fijo', zooms: [1.12] });           // "le dio la BOMBA"
toma(4.95, { lugar: 'expediente', mira: 'carpeta', dy: 120, alto: 1450, mov: 'acercar', fuerza: 0.08, golpes: [4.2], luz: 'calido' }); // "NO ser de FIAR"
toma(7.15, { lugar: 'parte2', mira: 'op.cara', dy: -80, alto: 1250, mov: 'acercar', fuerza: 0.08 });                       // "Segunda PARTE"
toma(8.95, { lugar: 'prueba', mira: 'nube', dy: 300, alto: 1850, mov: 'acercar', fuerza: 0.06 });                          // "la PRUEBA en el desierto"
toma(12.95, { lugar: 'desfile', mira: 'diario', dy: 150, alto: 1700, altoDesde: 1880, mov: 'fijo', zooms: [11.56] });      // "HÉROE... PADRE de la bomba"
toma(16.15, { lugar: 'junta', mira: 'plano', dy: 380, alto: 1550, mov: 'acercar', fuerza: 0.07, luz: 'calido' });           // "MOLESTÓ a gente poderosa"
toma(20.0, { lugar: 'junta', mira: 'plano', dy: 330, alto: 1750, mov: 'acercar', fuerza: 0.07, zooms: [19.38], luz: 'calido' }); // "bomba de HIDRÓGENO"
toma(22.1, { lugar: 'y1954', mira: 'calendario', dy: 330, alto: 1500, altoDesde: 1200, mov: 'fijo' });                      // "Era 1954"
toma(25.05, { lugar: 'calle', mira: 'cartel', dy: 200, alto: 1550, mov: 'acercar', fuerza: 0.08, zooms: [23.96] });         // "ESPÍAS comunistas"
toma(27.75, { lugar: 'audiencia', mira: 'puerta', dy: 250, alto: 1500, mov: 'acercar', fuerza: 0.07, luz: 'calido' });      // "AUDIENCIA secreta"
toma(30.3, { lugar: 'audiencia', mira: 'puerta', dy: 100, alto: 1850, mov: 'acercar', fuerza: 0.05, luz: 'calido' });       // "Cuatro SEMANAS"
toma(33.9, { lugar: 'veredicto', mira: 'hoja', dy: 300, alto: 1750, mov: 'acercar', fuerza: 0.06, luz: 'calido' });          // "LEAL... SECRETOS"
toma(36.1, { lugar: 'veredicto', mira: 'hoja', dy: 360, alto: 1650, mov: 'acercar', fuerza: 0.07, golpes: [34.5], luz: 'calido' }); // "le QUITARON el permiso"
toma(38.1, { lugar: 'pasillo', mira: 'caja', dx: 180, dy: 340, alto: 1750, mov: 'acercar', fuerza: 0.07 });                 // "Nunca... FILTRAR"
toma(39.95, { lugar: 'pasillo', mira: 'salida', dx: -140, dy: 140, alto: 1600, mov: 'acercar', fuerza: 0.06 });             // "se ACABÓ"
toma(43.0, { lugar: 'estudio', mira: 'ov.cara', dy: 40, altoDesde: 1850, alto: 1100, mov: 'fijo', luz: 'interior' });       // "MURIÓ en 1967"
toma(45.9, { lugar: 'oficina', mira: 'documento', dy: 220, alto: 1750, mov: 'acercar', fuerza: 0.06 });                     // "en 2022, el gobierno admitió"
toma(49.85, { lugar: 'oficina', mira: 'documento', dy: 260, alto: 1700, mov: 'acercar', fuerza: 0.07, zooms: [48.7] });     // "MOTIVOS políticos"
toma(51.4, { lugar: 'vacio', mira: 'sillon', dy: -250, alto: 1700, mov: 'acercar', fuerza: 0.1, luz: 'interior' });         // "55 años tarde"
toma(53.1, { lugar: 'parte3', mira: 'q0.cara', dy: -80, alto: 1250, mov: 'acercar', fuerza: 0.08 });                        // "tercera PARTE"
toma(DURA, { lugar: 'final', mira: 'nube', dy: 210, altoDesde: 1450, alto: 1900, mov: 'fijo' });                            // "le dio la ESPALDA"
let previo = 0;
const plan = tomas.map(({ fin, ...o }) => { const dura = +(fin - previo).toFixed(3); previo = fin; return { dura, ...o }; });

// ---------- personajes ----------
const P = (id, lugar, def, x, escala, extra = {}) => ({ id, lugar, def, x, y: 1760, escala, mira: 1, ...extra });
const C = (...l) => l.map(([desde, cara]) => ({ desde, cara }));
const Po = (...l) => l.map(([desde, pose]) => ({ desde, pose }));
const salta = (desde, alto = 45) => (t) => ({ salto: t >= desde && t < desde + 0.4 ? Math.sin((t - desde) / 0.4 * Math.PI) * alto : 0 });
const entra = (desde, dx, dur = 0.8) => (t) => { const u = clamp((t - desde) / dur, 0, 1); return { dx: dx * (1 - frena(u)), paso: u < 1 ? Math.sin(t * 11) : 0 }; };
const sale = (desde, dx, dur = 1.6) => (t) => { const u = clamp((t - desde) / dur, 0, 1); return { dx: dx * u, paso: u > 0 && u < 1 ? Math.sin(t * 10) : 0 }; };
const personajes = [
  P('in', 'inicio', oppenheimer, 1470, 1.15, { caras: C([0, 'pensando'], [1.1, 'sorpresa']), poses: Po([0, 'normal'], [1.1, 'explica']) }),
  P('op', 'parte2', oppenheimer, 1700, 1.5, { caras: C([0, 'normal'], [6.4, 'pensando']), anim: salta(5.38) }),
  P('p0', 'prueba', oppenheimer, 1580, 1.1, { caras: C([0, 'sorpresa'], [8.3, 'feliz']), poses: Po([0, 'susto'], [8.3, 'arriba']) }),
  P('p1', 'prueba', militar, 1900, 1.0, { mira: -1, caras: C([0, 'feliz']), poses: Po([0, 'arriba']), anim: salta(7.8, 60) }),
  P('d0', 'desfile', oppenheimer, 1700, 1.3, { y: 1810, caras: C([0, 'feliz']), poses: Po([0, 'normal'], [9.98, 'arriba'], [10.9, 'explica']), anim: salta(9.98, 60) }),
  P('d1', 'desfile', militar, 1380, 0.85, { caras: C([0, 'feliz']), poses: Po([0, 'arriba']), anim: salta(10.2) }),
  P('d2', 'desfile', politico, 2020, 0.85, { mira: -1, caras: C([0, 'feliz']), poses: Po([0, 'arriba']), anim: salta(10.35) }),
  P('j0', 'junta', politico, 1420, 1.05, { caras: C([0, 'normal'], [14.3, 'enojo']), poses: Po([0, 'normal'], [14.3, 'golpea'], [15.4, 'brazos']), anim: salta(14.32, 40) }),
  P('j1', 'junta', militar, 2000, 1.05, { mira: -1, caras: C([0, 'normal'], [14.9, 'enojo']), poses: Po([0, 'brazos'], [19.4, 'grita']) }),
  P('j2', 'junta', oppenheimer, 1710, 1.15, { caras: C([0, 'pensando'], [16.2, 'enojo']), poses: Po([0, 'normal'], [16.2, 'explica'], [17.7, 'brazos']), anim: salta(16.3, 35) }),
  P('c0', 'calle', espia, 1430, 0.9, { caras: C([0, 'malvado']), anim: entra(20.0, -420, 2.4) }),
  P('c1', 'calle', espia, 1970, 0.9, { mira: -1, fase: 2, caras: C([0, 'malvado']), anim: entra(22.1, 420, 1.8) }),
  P('a0', 'audiencia', oppenheimer, 1510, 1.15, { caras: C([0, 'normal'], [26.0, 'susto'], [28.8, 'triste']), poses: Po([0, 'normal'], [26.1, 'susto'], [27.5, 'normal']) }),
  P('a1', 'audiencia', fiscal, 1920, 1.15, { mira: -1, caras: C([0, 'enojo']), poses: Po([0, 'senala'], [27.8, 'explica'], [28.8, 'senala'], [29.5, 'golpea']), anim: salta(28.82, 30) }),
  P('v0', 'veredicto', oppenheimer, 1400, 0.9, { y: 1840, caras: C([0, 'normal'], [31.96, 'feliz'], [34.5, 'sorpresa'], [35.2, 'triste']), poses: Po([0, 'normal'], [34.5, 'susto'], [35.3, 'normal']) }),
  P('s0', 'pasillo', oppenheimer, 1760, 1.15, { y: 1850, caras: C([0, 'normal'], [38.1, 'triste']), poses: Po([0, 'encoge'], [38.1, 'normal']), anim: sale(38.4, 240, 1.5) }),
  P('ov', 'estudio', oppenheimerViejo, 1700, 1.5, { caras: C([0, 'pensando'], [40.0, 'triste']) }),
  P('se', 'oficina', secretaria, 1960, 1.1, { mira: -1, caras: C([0, 'normal'], [45.2, 'pensando'], [46.9, 'enojo'], [49.2, 'feliz']), poses: Po([0, 'normal'], [45.2, 'senala'], [46.9, 'explica']), anim: entra(43.0, 420, 1.2) }),
  P('q0', 'parte3', oppenheimer, 1700, 1.5, { caras: C([0, 'feliz']), poses: Po([0, 'senala'], [52.28, 'arriba']), anim: salta(52.28) }),
  P('f0', 'final', oppenheimer, 1700, 1.15, { y: 1850, caras: C([0, 'pensando'], [54.9, 'triste']) }),
  P('f1', 'final', politico, 1390, 0.95, { mira: 1, caras: C([0, 'normal'], [55.0, 'enojo']), poses: Po([0, 'brazos']), anim: sale(55.4, -330, 1.3) }),
  P('f2', 'final', militar, 2010, 0.95, { mira: -1, caras: C([0, 'normal'], [55.0, 'enojo']), poses: Po([0, 'brazos']), anim: sale(55.4, 330, 1.3) }),
];

// ---------- letreros de pantalla ----------
const rotulo = (x, y, s, tam, color = '#fff') => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black, Arial" font-weight="900" font-size="${tam}" fill="${color}" stroke="${T}" stroke-width="${Math.round(tam * 0.16)}" paint-order="stroke">${s}</text>`;
const cartel = (t, a, b, W, H, texto, tam, color = '#fff', alto = 0.14) => {
  if (t < a || t >= b) return '';
  const u = frena(clamp((t - a) / 0.22, 0, 1));
  return `<g transform="translate(${W / 2} ${H * alto}) scale(${(1.6 - 0.6 * u).toFixed(3)}) rotate(-2)" opacity="${u}">${rotulo(0, 0, texto, tam, color)}</g>`;
};
function encima(t, W, H) {
  let s = '';
  s += cartel(t, 0.0, 2.9, W, H, 'DE HÉROE', 110, '#fff', 0.12) + cartel(t, 0.0, 2.9, W, H, 'A SOSPECHOSO', 100, '#ff3b30', 0.18);
  s += cartel(t, 5.38, 7.15, W, H, 'PARTE 2', 170, '#ffcf3a', 0.17);
  s += cartel(t, 40.42, 43.0, W, H, '† 1967', 150, '#fff', 0.16);
  s += cartel(t, 43.82, 45.9, W, H, '2022', 150, '#7ae0a0', 0.09);
  s += cartel(t, 48.7, 49.85, W, H, 'MOTIVOS POLÍTICOS', 82, '#ff3b30', 0.08);
  if (t >= 49.85 && t < 51.4) s += cartel(t, 49.85, 51.4, W, H, `${1967 + Math.round(55 * frena(clamp((t - 49.85) / 0.9, 0, 1)))}`, 190, '#fff', 0.24) + cartel(t, 50.32, 51.4, W, H, '55 AÑOS TARDE', 100, '#ff3b30', 0.34);
  s += cartel(t, 51.5, 53.1, W, H, 'SÍGUENOS', 130, '#fff', 0.13) + cartel(t, 52.14, 53.1, W, H, 'PARTE 3', 160, '#ffcf3a', 0.21);
  return s;
}

export default function config() {
  return {
    lugares: {
      inicio: desierto({ luz: -0.8 }), expediente: expediente({ sello: 4.2 }), parte2: desierto(), prueba: desierto({ luz: 6.0 }), desfile: desfile(),
      junta: junta({ plano: 17.34 }), y1954: calle({ sinCartel: true }), calle: calle(), audiencia: audiencia({ cierra: 26.6, semanas: [27.84, 28.4, 28.95, 29.6] }),
      veredicto: veredicto({ leal: 31.96, secretos: 32.75, sello: 34.5 }), pasillo: pasillo(), estudio: estudio({ luz: 999 }), oficina: oficina({ firma: 45.2 }),
      vacio: estudio({ luz: 999 }), parte3: desierto(), final: desierto({ luz: 54.3 }),
    },
    personajes,
    plan,
    luz: 'dia',
    palabras,
    efectos: [
      { tipo: 'silencio', t: 0, dura: 4.9 }, { tipo: 'tenso', t: 13.0, dura: 17.3 }, { tipo: 'silencio', t: 39.95, dura: 3.0 }, { tipo: 'silencio', t: 53.1, dura: 3.7 },
      ...[5.38, 14.32, 19.38, 23.96, 48.7, 50.32].map((t) => ({ tipo: 'golpe', t, vol: 0.5 })),
      { tipo: 'explosion', t: 1.12, vol: 0.5 }, { tipo: 'portazo', t: 4.2, vol: 0.7 }, { tipo: 'campana', t: 10.0, vol: 0.4 }, { tipo: 'portazo', t: 26.7, vol: 0.7 },
      { tipo: 'portazo', t: 34.5, vol: 0.8 }, { tipo: 'toldo', t: 45.2, vol: 0.5 }, { tipo: 'campana', t: 52.28, vol: 0.4 },
    ],
    encima,
    voz: A + 'voz.wav',
    dura: DURA,
  };
}
