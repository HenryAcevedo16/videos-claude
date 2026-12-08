"""MÚSICA Y EFECTOS hechos con código (son nuestros: sin derechos de autor de nadie).

uso: python herramientas/musica.py <duracion_s> <salida.wav> [efectos.json]

- Música: misterio juguetón en Re menor, 112 pulsos por minuto:
  bajo pizzicato, marimba con la melodía, tic-tac de reloj y un colchón suave.
- efectos.json (opcional): lista [{"tipo": "vuelo"|"campana"|"portazo"|"toldo"|"golpe"|"pasos", "t": segundos, "dura": s}]
  y dos tipos que cambian la música: "tenso" (quita la marimba: suspenso) y "silencio" (la música se calla).
"""
import sys, json, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(7)


def nota(n):  # número MIDI → Hz
    return 440.0 * 2 ** ((n - 69) / 12)


def env(n, ataque=0.005, caida=4.0):
    t = np.arange(n) / SR
    e = np.exp(-t * caida)
    a = int(ataque * SR)
    if a: e[:a] *= np.linspace(0, 1, a)
    return e


def pizz(f, dura):  # cuerda pulsada (Karplus-Strong)
    n = int(dura * SR); p = max(2, int(SR / f))
    buf = rng.uniform(-1, 1, p); out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * env(n, 0.002, 3.0)


def marimba(f, dura):
    n = int(dura * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 18)
    return s * env(n, 0.003, 5.5)


def tic(agudo=True):
    n = int(0.05 * SR); t = np.arange(n) / SR
    f = 2600 if agudo else 1900
    return (np.sin(2 * np.pi * f * t) * 0.6 + rng.uniform(-1, 1, n) * 0.4) * np.exp(-t * 140)


def pad(fs, dura):
    n = int(dura * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        for d in (-0.15, 0.15):
            s += np.sin(2 * np.pi * (f + d) * t + rng.uniform(0, 6))
    s /= len(fs) * 2
    a = int(0.4 * SR); s[:a] *= np.linspace(0, 1, a); s[-a:] *= np.linspace(1, 0, a)
    return s


def poner(pista, x, t, vol=1.0):
    i = int(t * SR)
    if i >= len(pista): return
    x = x[: len(pista) - i]; pista[i:i + len(x)] += x * vol


def musica(dura):
    capas = {k: np.zeros(int(dura * SR) + SR) for k in ('base', 'melodia', 'pad')}
    pulso = 60 / 112
    # acordes de 2 compases: Rem, Sib, Sol m, La (MIDI de la raíz del bajo)
    acordes = [(38, [62, 65, 69]), (34, [62, 65, 70]), (31, [62, 67, 70]), (33, [61, 64, 69])]
    melodia = [74, None, 77, 76, 74, None, 72, 74, 70, None, 74, 72, 69, None, 73, 76]  # una nota por pulso
    total = int(dura / pulso) + 1
    for b in range(total):
        t = b * pulso
        raiz, triada = acordes[(b // 8) % 4]
        # bajo pizzicato en los pulsos 1 y 3, con una nota de paso
        if b % 4 in (0, 2): poner(capas['base'], pizz(nota(raiz if b % 4 == 0 else raiz + 7), pulso * 1.6), t, 0.55)
        if b % 8 == 7: poner(capas['base'], pizz(nota(raiz + 5), pulso * 0.8), t + pulso / 2, 0.35)
        # tic-tac de reloj en cada medio pulso
        poner(capas['base'], tic(b % 2 == 0), t, 0.10); poner(capas['base'], tic(False), t + pulso / 2, 0.05)
        # melodía de marimba (entra al segundo compás)
        if b >= 4:
            m = melodia[b % 16]
            if m: poner(capas['melodia'], marimba(nota(m), pulso * 1.5), t, 0.28)
            if b % 2 == 1: poner(capas['melodia'], marimba(nota(triada[(b // 2) % 3] + 12), pulso), t + pulso / 2, 0.10)
        # colchón de acorde cada 2 compases
        if b % 8 == 0: poner(capas['pad'], pad([nota(x) for x in triada], pulso * 8), t, 0.10)
    return {k: v[: int(dura * SR)] for k, v in capas.items()}


# --- efectos ---
def ruido_filtrado(n, corte):
    x = rng.uniform(-1, 1, n); y = np.empty(n); a = 0.0
    for i in range(n):
        k = corte[i] if hasattr(corte, '__len__') else corte
        a += k * (x[i] - a); y[i] = a
    return y


def vuelo(dura=1.2):  # "fiuuu": ruido que sube y baja
    n = int(dura * SR); u = np.linspace(0, 1, n)
    forma = np.sin(np.pi * u) ** 2
    return ruido_filtrado(n, 0.02 + 0.25 * forma) * forma * 2.2


def campana(dura=3.0):  # "dong" con parciales de campana de iglesia
    n = int(dura * SR); t = np.arange(n) / SR; f = 196
    s = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in [(0.5, .5, .8), (1, 1, 1.2), (1.19, .5, 1.6), (1.5, .4, 2), (2, .35, 2.5), (2.52, .2, 3.5), (3, .15, 4)])
    return s / 2.2 * env(n, 0.002, 0)


def portazo(dura=0.5):
    n = int(dura * SR); t = np.arange(n) / SR
    golpe = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 18) + ruido_filtrado(n, 0.3) * np.exp(-t * 40) * 0.8
    return golpe


def toldo(dura=0.6):  # tela que se despliega
    n = int(dura * SR); u = np.linspace(0, 1, n)
    return ruido_filtrado(n, 0.12) * np.sin(np.pi * u) * (0.6 + 0.4 * np.sin(u * 60)) * 1.5


def golpe(dura=0.8):  # golpe grave de sorpresa
    n = int(dura * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (55 + 40 * np.exp(-t * 20)) * t) * np.exp(-t * 5)


def pasos(dura=1.6):  # pasos rápidos subiendo una escalera de madera
    n = int(dura * SR); out = np.zeros(n)
    for k in range(int(dura / 0.2)):
        poner(out, portazo(0.12) * 0.5, k * 0.2 + rng.uniform(0, 0.03))
    return out


def corte(dura=0.35):  # "swish" corto de cambio de toma, como en los shorts
    n = int(dura * SR); u = np.linspace(0, 1, n)
    forma = np.sin(np.pi * u ** 0.6) ** 3
    return ruido_filtrado(n, 0.05 + 0.5 * u) * forma * 1.6


def explosion(dura=1.2):  # "bum" grave con estruendo
    n = int(dura * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * (40 + 60 * np.exp(-t * 12)) * t) * np.exp(-t * 3) + ruido_filtrado(n, 0.08) * np.exp(-t * 4) * 1.4) * 0.9


def lluvia(dura=6.0):  # lluvia constante (ruido suave) con gotas sueltas
    n = int(dura * SR); u = np.linspace(0, 1, n)
    base = (rng.uniform(-1, 1, n) - np.roll(rng.uniform(-1, 1, n), 1)) * 0.18
    gotas = np.zeros(n)
    for _ in range(int(dura * 25)):
        i = rng.integers(0, n - 2000); k = np.arange(2000)
        gotas[i:i + 2000] += np.sin(2 * np.pi * rng.uniform(2500, 5000) * k / SR) * np.exp(-k / 120) * rng.uniform(.05, .2)
    borde = np.minimum(1, np.minimum(u * dura / 0.6, (1 - u) * dura / 0.6))
    return (base + gotas) * borde


def trueno(dura=2.5):  # retumbo grave
    n = int(dura * SR); t = np.arange(n) / SR
    ruido = np.cumsum(rng.uniform(-1, 1, n)); ruido -= np.convolve(ruido, np.ones(400) / 400, 'same')
    return ruido / (np.abs(ruido).max() + 1e-9) * np.exp(-t * 1.6) * np.minimum(1, t / 0.08) * 1.2


def espadas(dura=1.6):  # choques de metal
    n = int(dura * SR); out = np.zeros(n)
    for k in range(int(dura / 0.27)):
        m = int(0.5 * SR); t = np.arange(m) / SR; f = rng.uniform(1800, 2600)
        c = sum(a * np.sin(2 * np.pi * f * r * t) for r, a in [(1, 1), (1.48, .6), (2.3, .4)]) * np.exp(-t * 14)
        poner(out, c * 0.5, k * 0.27 + rng.uniform(0, 0.08))
    return out


def bit8(dura=0.5):  # Pixel entra o sale: escala rápida de ondas cuadradas (sonido de consola antigua)
    n = int(dura * SR); out = np.zeros(n); paso = 0.05
    for k, m in enumerate([72, 76, 79, 84, 88, 91, 96, 100][:max(2, int(dura / paso))]):
        j = int(k * paso * SR); L = int(0.07 * SR); t = np.arange(L) / SR
        onda = np.sign(np.sin(2 * np.pi * nota(m) * t)) * np.exp(-t * 18)
        out[j:j + L] += onda[:max(0, min(L, n - j))] * 0.35 if j + L <= n else 0
    return out


def ocarina(dura=1.0):  # flauta de barro: cuatro notas propias (no es ninguna melodía conocida)
    n = int(dura * SR); out = np.zeros(n); L = n // 4
    for k, m in enumerate([76, 81, 79, 84]):
        t = np.arange(L) / SR
        f = nota(m) * (1 + 0.006 * np.sin(2 * np.pi * 5.5 * t))
        fase = 2 * np.pi * np.cumsum(f) / SR
        env_n = np.minimum(1, t / 0.04) * np.minimum(1, (t[-1] - t) / 0.05)
        out[k * L:(k + 1) * L] = (np.sin(fase) + 0.12 * np.sin(2 * fase)) * env_n * 0.5
    return out


EFECTOS = {'ocarina': ocarina, 'bit8': bit8, 'lluvia': lluvia, 'trueno': trueno, 'espadas': espadas, 'corte': corte, 'explosion': explosion, 'vuelo': vuelo, 'campana': campana, 'portazo': portazo, 'toldo': toldo, 'golpe': golpe, 'pasos': pasos}


def mascara(n, tramos):  # 1 normal, 0 en los tramos, con bordes suaves de 0.15 s
    m = np.ones(n); r = int(0.15 * SR)
    for a, b in tramos:
        i, j = int(a * SR), int(b * SR); m[i:j] = 0
        if i - r > 0: m[i - r:i] = np.minimum(m[i - r:i], np.linspace(1, 0, r))
        if j + r < n: m[j:j + r] = np.minimum(m[j:j + r], np.linspace(0, 1, r))
    return m

if __name__ == '__main__':
    dura, salida = float(sys.argv[1]), sys.argv[2]
    capas = musica(dura); n = len(capas['base'])
    fx = np.zeros(n); tenso, silencio = [], []
    lista = json.load(open(sys.argv[3], encoding='utf-8')) if len(sys.argv) > 3 else []
    for e in lista:
        if e['tipo'] == 'tenso': tenso.append((e['t'], e['t'] + e['dura'])); continue
        if e['tipo'] == 'silencio': silencio.append((e['t'], e['t'] + e['dura'])); continue
        f = EFECTOS[e['tipo']]
        poner(fx, f(e['dura']) if 'dura' in e else f(), e['t'], e.get('vol', 1.0))
    m = capas['base'] + capas['melodia'] * mascara(n, tenso) + capas['pad'] * (1 + 1.5 * (1 - mascara(n, tenso)))
    m *= mascara(n, silencio)
    # se guardan por separado (música y efectos) para mezclarlos con la voz a distinto volumen
    for nombre, x in (('musica', m), ('efectos', fx)):
        x = x / (np.abs(x).max() + 1e-9) * 0.9
        ruta = salida.replace('.wav', f'_{nombre}.wav')
        with wave.open(ruta, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((x * 32767).astype(np.int16).tobytes())
        print('escrito', ruta)
