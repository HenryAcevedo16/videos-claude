// Hoja de prueba de personajes del motor 2D.
// Uso: node herramientas/ver_personajes2d.mjs <salida.png> <modulo.mjs:exportacion[:arg]> ... [--combos cara/pose,cara/pose]
import sharp from 'sharp';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const salida = args.shift();
let combos = [['normal', 'normal'], ['enojo', 'grita'], ['sorpresa', 'arriba'], ['susto', 'susto'], ['feliz', 'marcha']];
const ci = args.indexOf('--combos');
if (ci >= 0) { combos = args[ci + 1].split(',').map((c) => c.split('/')); args.splice(ci, 2); }

const pjs = [];
for (const a of args) {
  const [mod, exp, arg] = a.split(':');
  const m = await import(pathToFileURL(resolve(mod)).href);
  pjs.push(typeof m[exp] === 'function' ? m[exp](Number(arg ?? 0)) : m[exp]);
}
const CW = 300, CH = 520;
const W = CW * combos.length, H = CH * pjs.length;
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#efe6d2"/>`;
pjs.forEach((p, f) => combos.forEach(([cara, pose], c) => {
  s += `<svg x="${c * CW}" y="${f * CH}" width="${CW}" height="${CH - 40}" viewBox="-40 -120 380 560">${p.dibujar({ t: 0.3, cara, pose, hablando: false })}</svg>
  <text x="${c * CW + CW / 2}" y="${f * CH + CH - 14}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="22">${p.nombre} · ${cara}/${pose}</text>`;
}));
await sharp(Buffer.from(s + '</svg>')).png().toFile(salida);
console.log('listo', salida);
