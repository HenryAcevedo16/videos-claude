// Símbolo de la religión de Yevon (diseño propio del canal): anillo abierto con una "Y" de dos puntas y un punto arriba.
import { T } from './util.mjs';

export function simboloYevon(x, y, r, { color = '#e8b84a', fondo = null, grueso = 1 } = {}) {
  const w = Math.max(3, r * 0.11 * grueso);
  const arco = (a0, a1) => {
    const p = (a) => [x + r * Math.cos(a * Math.PI / 180), y + r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1);
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const v = (px, py) => `${(x + px * r).toFixed(1)} ${(y + py * r).toFixed(1)}`;
  return `<g stroke-linecap="round" stroke-linejoin="round" fill="none">
    ${fondo ? `<circle cx="${x}" cy="${y}" r="${r * 1.22}" fill="${fondo}" stroke="${T}" stroke-width="${w * 0.9}"/>` : ''}
    <path d="${arco(-80, 20)} ${arco(40, 140).replace('M', 'M')} ${arco(160, 260)}" stroke="${T}" stroke-width="${w * 1.9}"/>
    <path d="${arco(-80, 20)}  M${v(0, 0)}" stroke="${color}" stroke-width="${w}"/>
    <path d="${arco(40, 140)}" stroke="${color}" stroke-width="${w}"/><path d="${arco(160, 260)}" stroke="${color}" stroke-width="${w}"/>
    <path d="M${v(-0.5, -0.5)} L${v(0, 0.05)} L${v(0.5, -0.5)} M${v(0, 0.05)} L${v(0, 0.55)}" stroke="${T}" stroke-width="${w * 1.9}"/>
    <path d="M${v(-0.5, -0.5)} L${v(0, 0.05)} L${v(0.5, -0.5)} M${v(0, 0.05)} L${v(0, 0.55)}" stroke="${color}" stroke-width="${w}"/>
    <circle cx="${x}" cy="${(y - r * 0.78).toFixed(1)}" r="${(r * 0.1).toFixed(1)}" fill="${color}" stroke="${T}" stroke-width="${w * 0.5}"/></g>`;
}
