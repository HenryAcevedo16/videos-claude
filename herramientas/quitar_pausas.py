"""Acorta todas las pausas de una voz. Uso: python -I herramientas/quitar_pausas.py <entrada> <salida.wav> [max_pausa_s]"""
import subprocess, sys, wave
import numpy as np

SR, PASO = 44100, 441   # trozos de 10 ms


def acortar(x, maxima=0.14, umbral_db=-32):
    rms = np.array([np.sqrt(np.mean((x[i:i + PASO] / 32768.0) ** 2)) for i in range(0, len(x), PASO)])
    callado = rms < 10 ** (umbral_db / 20)
    dejar = np.ones(len(x), bool)
    lado = int(maxima * SR / 2)
    i = 0
    while i < len(callado):
        j = i
        while j < len(callado) and callado[j] == callado[i]:
            j += 1
        a, b = i * PASO, min(j * PASO, len(x))
        if callado[i] and b - a > 2 * lado:
            dejar[(a + lado if a else a):(b - lado)] = False
        i = j
    return x[dejar]


if __name__ == '__main__':
    # self-check: 1 s de tono, 1 s de silencio y 1 s de tono -> el silencio queda en 0,14 s
    tono = (np.sin(np.arange(SR) * 0.1) * 12000).astype(np.int16)
    prueba = acortar(np.concatenate([tono, np.zeros(SR, np.int16), tono]))
    assert abs(len(prueba) / SR - 2.14) < 0.03, len(prueba) / SR
    entrada, salida = sys.argv[1:3]
    maxima = float(sys.argv[3]) if len(sys.argv) > 3 else 0.14
    crudo = subprocess.run(['ffmpeg', '-v', 'error', '-i', entrada, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(crudo, np.int16)
    y = acortar(x, maxima)
    with wave.open(salida, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes())
    print(f'{len(x) / SR:.1f} s -> {len(y) / SR:.1f} s')
