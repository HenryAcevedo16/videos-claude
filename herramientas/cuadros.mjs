// Saca cuadros de una composición en tiempos dados: node herramientas/cuadros.mjs onoda.html salida 0.9,2.2,...
import puppeteer from 'puppeteer-core';
import http from 'http'; import fs from 'fs'; import path from 'path';
const [,, archivo, salida, lista] = process.argv;
const raiz = process.cwd();
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const srv = http.createServer((q, r) => {
  const f = path.join(raiz, decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(d); } });
}).listen(0);
const puerto = srv.address().port;
const rutas = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'];
const exe = rutas.find((r) => fs.existsSync(r));
const nav = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const pag = await nav.newPage();
await pag.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 0.4 });
pag.on('pageerror', (e) => console.log('ERROR', e.message));
pag.on('console', (m) => { if (m.type() === 'error') console.log('consola', m.text()); });
await pag.goto(`http://localhost:${puerto}/${archivo}`);
await pag.waitForFunction('window.pintar', { timeout: 120000 });
fs.mkdirSync(salida, { recursive: true });
for (const t of lista.split(',').map(Number)) {
  await pag.evaluate((x) => window.pintar(x), t);
  await new Promise((r) => setTimeout(r, 150));
  await pag.screenshot({ path: path.join(salida, `t${String(t).padStart(5, '0')}.png`) });
  console.log('ok', t);
}
await nav.close(); srv.close();
