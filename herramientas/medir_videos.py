"""Mide tomas, camara, color y voz de videos cortos.

Uso: python -I herramientas/medir_videos.py <carpeta_videos> <salida.json> [carpeta_hojas]
Lee cada .mp4 (y su .info.json / .en.vtt si existen), saca 4 cuadros por segundo
y calcula: cortes, cambios de encuadre, movimiento de camara, brillo, saturacion,
colores dominantes, ritmo de voz y primera/ultima frase.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np

FPS = 4
W, H = 108, 192  # vertical


def frames(path):
    cmd = ["ffmpeg", "-v", "error", "-i", str(path), "-vf",
           f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=decrease,pad={W}:{H}:(ow-iw)/2:(oh-ih)/2",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)


def hsv(f):
    mx, mn = f.max(-1), f.min(-1)
    s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    return mx, s


def shift(a, b):
    """Desplazamiento (px) entre dos cuadros grises por correlacion de fase."""
    A, B = np.fft.fft2(a), np.fft.fft2(b)
    r = A * np.conj(B)
    r /= np.abs(r) + 1e-9
    c = np.abs(np.fft.ifft2(r))
    y, x = np.unravel_index(c.argmax(), c.shape)
    if y > a.shape[0] // 2: y -= a.shape[0]
    if x > a.shape[1] // 2: x -= a.shape[1]
    return float(np.hypot(x, y)), float(c.max())


def vtt_words(p):
    """Palabras con tiempo desde subtitulos automaticos de YouTube."""
    if not p.exists():
        return [], ""
    txt = p.read_text(encoding="utf-8", errors="ignore")
    words = []
    for m in re.finditer(r"(\d\d:\d\d:\d\d\.\d\d\d) --> .*?\n(.*?)\n\n", txt, re.S):
        # YouTube repite la linea anterior arriba; solo cuenta la linea con tiempos
        lines = [l for l in m.group(2).split("\n") if "<c>" in l]
        if not lines:
            continue
        line = lines[-1]
        def ts(s):
            h, mi, se = s.split(":"); return int(h) * 3600 + int(mi) * 60 + float(se)
        t0 = ts(m.group(1))
        parts = re.split(r"<(\d\d:\d\d:\d\d\.\d\d\d)>", line)
        first = re.sub(r"<[^>]+>", "", parts[0]).strip()
        if first:
            words += [(t0, w) for w in first.split()]
        for i in range(1, len(parts), 2):
            w = re.sub(r"<[^>]+>", "", parts[i + 1]).strip()
            if w:
                words += [(ts(parts[i]), x) for x in w.split()]
    words.sort()
    return words, " ".join(w for _, w in words)


def medir(mp4, hojas):
    f = frames(mp4)
    n = len(f)
    dur = n / FPS
    gray = f.mean(-1)
    v, s = hsv(f)
    # histograma de color por cuadro para cortes
    q = (f // 64).astype(int)
    idx = q[..., 0] * 16 + q[..., 1] * 4 + q[..., 2]
    hist = np.stack([np.bincount(i.ravel(), minlength=64) for i in idx]) / (W * H)
    hd = np.abs(np.diff(hist, axis=0)).sum(1)  # 0..2
    pix = np.abs(np.diff(gray, axis=0)).mean((1, 2))
    cortes = np.where(hd > 0.6)[0]
    cambios = np.where((hd > 0.35) | (pix > 28))[0]
    # quitar cambios pegados (< 0.5 s)
    def limpiar(ix):
        out = []
        for i in ix:
            if not out or i - out[-1] >= FPS // 2:
                out.append(int(i))
        return out
    cortes, cambios = limpiar(cortes), limpiar(cambios)
    tomas = np.diff([0] + cambios + [n - 1]) / FPS
    # camara: desplazamiento entre cuadros sin corte
    desp = []
    for i in range(n - 1):
        if i in cambios:
            continue
        d, conf = shift(gray[i] - gray[i].mean(), gray[i + 1] - gray[i + 1].mean())
        desp.append(d * FPS)  # px/seg a 108px de ancho
    desp = np.array(desp) if desp else np.zeros(1)
    quieta = float((pix[[i for i in range(n - 1) if i not in cambios]] < 4).mean() * 100) if n > 1 else 0
    # colores dominantes (cuantizado a 8 niveles)
    qq = (f[::FPS] // 32 * 32 + 16).reshape(-1, 3).astype(int)
    keys, cnt = np.unique(qq, axis=0, return_counts=True)
    top = keys[cnt.argsort()[::-1][:5]]
    colores = ["#%02x%02x%02x" % tuple(c) for c in top]
    # voz
    words, texto = vtt_words(mp4.with_suffix(".en.vtt"))
    wps = len(words) / (words[-1][0] - words[0][0]) if len(words) > 2 else None
    gaps = np.diff([t for t, _ in words]) if len(words) > 2 else np.zeros(1)
    info = {}
    ij = mp4.with_suffix(".info.json")
    if ij.exists():
        j = json.loads(ij.read_text(encoding="utf-8"))
        info = {k: j.get(k) for k in ("title", "channel", "view_count", "like_count", "upload_date", "duration", "width", "height")}
    if hojas:
        hojas.mkdir(parents=True, exist_ok=True)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp4), "-vf",
                        "fps=1,scale=160:-2,tile=10x7:padding=2", "-frames:v", "1",
                        str(hojas / f"{mp4.stem}.jpg")], check=False)
    return {
        "id": mp4.stem, **info, "dur_medida": round(dur, 1),
        "cortes_duros": len(cortes), "cambios_encuadre": len(cambios),
        "cambios_por_min": round(len(cambios) / dur * 60, 1),
        "seg_por_toma_mediana": round(float(np.median(tomas)), 2),
        "seg_por_toma_media": round(float(tomas.mean()), 2),
        "toma_mas_larga": round(float(tomas.max()), 1),
        "camara_quieta_pct": round(quieta, 0),
        "mov_camara_mediana_pxs": round(float(np.median(desp)), 1),
        "mov_camara_p90_pxs": round(float(np.percentile(desp, 90)), 1),
        "brillo": round(float(v.mean()), 1), "saturacion": round(float(s.mean() * 255), 1),
        "colores": colores,
        "tiempos_cambio_s": [round(c / FPS, 2) for c in cambios],
        "palabras": len(words), "palabras_por_seg": round(wps, 2) if wps else None,
        "voz_empieza_s": round(words[0][0], 2) if words else None,
        "voz_termina_s": round(words[-1][0], 2) if words else None,
        "pausa_max_s": round(float(gaps.max()), 2),
        "inicio": " ".join(w for _, w in words[:30]),
        "final": " ".join(w for _, w in words[-30:]),
    }


if __name__ == "__main__":
    carpeta, salida = Path(sys.argv[1]), Path(sys.argv[2])
    hojas = Path(sys.argv[3]) if len(sys.argv) > 3 else None
    res = []
    for mp4 in sorted(carpeta.rglob("*.mp4")):
        print("midiendo", mp4.name, flush=True)
        r = medir(mp4, hojas)
        r["grupo"] = mp4.parent.name
        res.append(r)
    salida.write_text(json.dumps(res, ensure_ascii=False, indent=1), encoding="utf-8")
    print("listo", len(res))
