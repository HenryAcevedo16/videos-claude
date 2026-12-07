// Hoja de contacto con las fotos de las tomas.
// Uso: node herramientas/hoja_fotos.mjs <carpeta_fotos> <desde> <hasta> <salida.png>   (desde/hasta = posiciones ordenadas por segundo)
import sharp from 'sharp';
import { readdirSync } from 'node:fs';
const [carpeta, a, b, salida] = process.argv.slice(2);
const d = carpeta.replace(/\/?$/, '/');
const fs = readdirSync(d).filter((f) => f.endsWith('.png')).sort((x, y) => parseFloat(x.split('_t')[1]) - parseFloat(y.split('_t')[1])).slice(Number(a), Number(b));
const w = 360, h = 640, cols = 7;
const comp = [];
for (let i = 0; i < fs.length; i++) comp.push({ input: await sharp(d + fs[i]).resize(w, h).toBuffer(), left: (i % cols) * w, top: Math.floor(i / cols) * h });
await sharp({ create: { width: w * cols, height: h * Math.ceil(fs.length / cols), channels: 3, background: '#222' } }).composite(comp).png().toFile(salida);
console.log(fs.map((f) => f.split('_t')[1].replace('.png', '')).join(' '));
