// Hoja de prueba de lugares del motor 2D (cada lugar entero, con textura, en una foto pequeña).
// Uso: node herramientas/ver_lugares2d.mjs <salida.png> <modulo.mjs:exportacion[:json_opciones]>... [--t 1.5] [--cols 3]
import sharp from 'sharp';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { AMBIENTES } from '../motor2d/luz.mjs';

const args = process.argv.slice(2);
const salida = args.shift();
const opt = (n, d) => { const i = args.indexOf(n); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const t = Number(opt('--t', 1.5)), cols = Number(opt('--cols', 3));
const L = { ...AMBIENTES.noche };
const CW = 900, CH = Math.round(900 * 1920 / 3400), LAB = 44;
const lugares = [];
for (const a of args) {
  const [mod, exp, ...resto] = a.split(':');
  const m = await import(pathToFileURL(resolve(mod)).href);
  const op = resto.length ? JSON.parse(resto.join(':')) : undefined;
  lugares.push({ nombre: exp + (op ? ' ' + resto.join(':') : ''), l: typeof m[exp] === 'function' && !m[exp].dibujar ? m[exp](op) : m[exp] });
}
const filas = Math.ceil(lugares.length / cols);
let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${CW * cols}" height="${(CH + LAB) * filas}"><rect width="100%" height="100%" fill="#efe6d2"/>`;
lugares.forEach(({ nombre, l }, i) => {
  const x = (i % cols) * CW, y = Math.floor(i / cols) * (CH + LAB);
  const capas = l.capas.filter((c) => c.dibujar).map((c) => `<g>${c.dibujar(L, t)}</g>`).join('');
  s += `<svg x="${x}" y="${y}" width="${CW}" height="${CH}" viewBox="0 0 ${l.ancho} ${l.alto}"><rect width="${l.ancho}" height="${l.alto}" fill="#222"/>${capas}</svg>
    <text x="${x + CW / 2}" y="${y + CH + 30}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="24">${nombre}</text>`;
});
await sharp(Buffer.from(s + '</svg>')).png().toFile(salida);
console.log('listo', salida);
