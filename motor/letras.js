// LETRAS · una palabra a la vez, sincronizada con la voz (regla 6 de la hoja de reglas).
// palabras: [{ palabra, ini, fin }] en segundos (salen de herramientas/tiempos_palabras.py).
export function crearLetras(canvas, palabras, {
  fuente = "Montserrat, 'Arial Black', 'Segoe UI Black', sans-serif", peso = 900, tam = 0.085, alto = 0.78, color = '#ffffff', borde = '#111111', salto = 0.12,
} = {}) {
  const x = canvas.getContext('2d');
  const limpias = palabras.map((p) => ({ ...p, texto: p.palabra.replace(/\.\.\.|…/g, '') }));

  function palabraEn(t) {
    for (let i = 0; i < limpias.length; i++) {
      const p = limpias[i], sig = limpias[i + 1];
      const hasta = sig ? sig.ini : p.fin + 0.4;
      if (t >= p.ini && t < hasta) return p;
    }
    return null;
  }

  function dibujar(t) {
    const W = canvas.width, H = canvas.height;
    x.clearRect(0, 0, W, H);
    const p = palabraEn(t);
    if (!p || !p.texto) return;
    const k = Math.min(1, (t - p.ini) / 0.09);            // 0→1 en los primeros 90 ms
    const escala = 1 + salto * (1 - k) * (1 - k);         // aparece un poco grande y se asienta
    let px = Math.round(W * tam);
    x.font = `${peso} ${px}px ${fuente}`;
    const ancho = x.measureText(p.texto).width;
    if (ancho > W * 0.86) { px = Math.floor(px * (W * 0.86) / ancho); x.font = `${peso} ${px}px ${fuente}`; }
    x.save();
    x.translate(W / 2, H * alto); x.scale(escala, escala);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    x.lineWidth = px * 0.2; x.strokeStyle = borde; x.strokeText(p.texto, 0, 0);
    x.fillStyle = color; x.fillText(p.texto, 0, 0);
    x.restore();
  }

  return { dibujar, palabraEn };
}
