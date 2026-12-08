// GRABAR: convierte una escena en video (o en fotos para revisar).
//
//   node motor2d/grabar.mjs <escena.mjs> <short|largo> <salida.mp4>
//   node motor2d/grabar.mjs <escena.mjs> <short|largo> <carpeta> --fotos 0.5,2,4.2
//
// La escena es un archivo que exporta  default (formato) => config  para crearEscena.
// Si la config trae `voz` (ruta a mp3/wav) se mezcla; siempre se añade música suave
// y un "swish" en cada corte (herramientas/musica.py).
import sharp from 'sharp';
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { crearEscena } from './escena.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [archivoEscena, formato = 'short', salida, ...resto] = process.argv.slice(2);
const opt = {};
for (let i = 0; i < resto.length; i += 2) opt[resto[i].replace(/^--/, '')] = resto[i + 1];
const FPS = Number(opt.fps ?? 60);

const mod = await import(pathToFileURL(resolve(archivoEscena)).href);
const cfg = mod.default(formato);
const escena = cfg.crear ? cfg.crear(formato) : crearEscena({ ...cfg, formato });   // crear: escena propia (p. ej. 2.5D)
const { W, H } = escena;

// GRANO de papel: una textura fija (fina + manchas grandes) que se mezcla encima de cada cuadro,
// como en las ilustraciones pintadas. cfg.grano = 0 lo apaga; por defecto 1.
async function hacerGrano(fuerza) {
  const rnd = (n, amp) => { const b = Buffer.alloc(n); for (let i = 0; i < n; i++) b[i] = 128 + Math.round((Math.random() * 2 - 1) * amp); return b; };
  const fino = await sharp(rnd(W * H, 26 * fuerza), { raw: { width: W, height: H, channels: 1 } }).blur(0.6).raw().toBuffer();
  const gw = Math.ceil(W / 48), gh = Math.ceil(H / 48);
  const grande = await sharp(rnd(gw * gh, 40 * fuerza), { raw: { width: gw, height: gh, channels: 1 } }).resize(W, H, { kernel: 'cubic' }).blur(18).raw().toBuffer();
  const mezcla = Buffer.alloc(W * H);
  for (let i = 0; i < W * H; i++) mezcla[i] = Math.max(0, Math.min(255, fino[i] + grande[i] - 128));
  return sharp(mezcla, { raw: { width: W, height: H, channels: 1 } }).toColourspace('srgb').png().toBuffer();
}
const fuerzaGrano = cfg.grano ?? 1;
const GRANO = fuerzaGrano > 0 ? await hacerGrano(fuerzaGrano) : null;
const conGrano = async (t) => {
  let img = sharp(Buffer.from(escena.render(t)), { density: 72 });
  if (GRANO) img = img.composite([{ input: GRANO, blend: 'soft-light' }]);
  return img;
};
const cuadro = async (t) => (await conGrano(t)).removeAlpha().raw().toBuffer();

if (opt.fotos) {
  mkdirSync(salida, { recursive: true });
  for (const t of opt.fotos.split(',').map(Number)) {
    const ruta = join(salida, `${formato}_t${t.toFixed(2)}.png`);
    await (await conGrano(t)).png().toFile(ruta);
    console.log('foto', ruta);
  }
  process.exit(0);
}

const desde = Number(opt.desde ?? 0), hasta = Number(opt.hasta ?? escena.dura);
const n = Math.round((hasta - desde) * FPS);
mkdirSync(dirname(resolve(salida)), { recursive: true });
const mudo = resolve(salida).replace(/\.mp4$/, '_mudo.mp4');
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-',
  // desenfoque de movimiento: cada cuadro se mezcla con el anterior (lo quieto no cambia, lo rápido deja estela)
  ...(FPS >= 50 ? ['-vf', 'tmix=frames=2'] : []),
  '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', mudo], { stdio: ['pipe', 'inherit', 'inherit'] });

const inicio = Date.now();
const LOTE = 8; // cuadros en paralelo
for (let i = 0; i < n; i += LOTE) {
  const bufs = await Promise.all(Array.from({ length: Math.min(LOTE, n - i) }, (_, k) => cuadro(desde + (i + k) / FPS)));
  for (const b of bufs) if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r));
  if (i % (FPS * 2) < LOTE) process.stdout.write(`\r${Math.round((i / n) * 100)}%`);
}
ff.stdin.end();
await new Promise((r) => ff.on('close', r));
console.log(`\nvideo mudo listo: ${n} cuadros en ${((Date.now() - inicio) / 1000).toFixed(1)} s`);

// ---- audio: música + swish en cada corte (+ voz si hay) ----
const dura = hasta - desde;
const efectos = escena.cortes.filter((c) => c > desde && c < hasta).map((c) => ({ tipo: 'corte', t: c - desde - 0.12 }));
for (const e of cfg.efectos ?? []) if (e.t >= desde && e.t < hasta) efectos.push({ ...e, t: e.t - desde });
const base = resolve(salida).replace(/\.mp4$/, '');
writeFileSync(`${base}_efectos.json`, JSON.stringify(efectos));
const py = spawnSync('python', ['-I', join(RAIZ, 'herramientas', 'musica.py'), String(dura + 0.5), `${base}.wav`, `${base}_efectos.json`], { encoding: 'utf-8' });
if (py.status !== 0) { console.error(py.stderr); process.exit(1); }

const entradas = ['-i', mudo, '-i', `${base}_musica.wav`, '-i', `${base}_efectos.wav`];
let filtro = `[1:a]volume=${cfg.volMusica ?? 0.22}[m];[2:a]volume=${cfg.volEfectos ?? 0.5}[fx];[m][fx]amix=inputs=2:normalize=0:duration=first[a]`;
if (cfg.voz && existsSync(resolve(cfg.voz))) {
  entradas.push('-ss', String(desde), '-i', resolve(cfg.voz));
  filtro = `[3:a]aresample=44100,asplit=2[v][vs];[1:a]volume=${cfg.volMusica ?? 0.3}[m0];[m0][vs]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=300[m];[2:a]volume=${cfg.volEfectos ?? 0.45}[fx];[v][m][fx]amix=inputs=3:normalize=0:duration=first[a]`;
}
const mez = spawnSync('ffmpeg', ['-v', 'error', '-y', ...entradas, '-filter_complex', filtro + ';[a]alimiter=limit=0.95[ao]',
  '-map', '0:v', '-map', '[ao]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(dura), resolve(salida)], { encoding: 'utf-8' });
if (mez.status !== 0) { console.error(mez.stderr); process.exit(1); }
console.log('listo', resolve(salida));
