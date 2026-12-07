"""Saca el momento exacto de cada palabra de una voz (para las letras palabra por palabra).
Uso: python -I herramientas/tiempos_palabras.py <voz.mp3> <guion.txt> <salida.json>
Whisper escucha el audio; luego se usan las palabras del guion (bien escritas) con los tiempos de Whisper."""
import json, re, sys, unicodedata
from faster_whisper import WhisperModel


def base(p):
    p = unicodedata.normalize('NFD', p.lower())
    return re.sub(r'[^a-z0-9ñ]', '', ''.join(c for c in p if unicodedata.category(c) != 'Mn'))


audio, guion, salida = sys.argv[1:4]
import subprocess
import numpy as np
crudo = subprocess.run(['ffmpeg', '-v', 'error', '-i', audio, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
onda = np.frombuffer(crudo, dtype=np.int16).astype(np.float32) / 32768
modelo = WhisperModel('small', device='cpu', compute_type='int8')
segs, info = modelo.transcribe(onda, language='es', word_timestamps=True, initial_prompt=open(guion, encoding='utf-8').read())
oidas = [(w.start, w.end, w.word.strip()) for s in segs for w in s.words]
escritas = open(guion, encoding='utf-8').read().split()

# Emparejar el guion con lo oído. Whisper escribe los números con cifras ("29") y a veces junta dos palabras ("separó"),
# así que se alinea con difflib (no palabra por palabra) y los tramos que no coinciden se reparten en el tiempo.
import difflib

UNI = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince',
       'dieciseis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidos', 'veintitres', 'veinticuatro', 'veinticinco',
       'veintiseis', 'veintisiete', 'veintiocho', 'veintinueve']
DEC = {30: 'treinta', 40: 'cuarenta', 50: 'cincuenta', 60: 'sesenta', 70: 'setenta', 80: 'ochenta', 90: 'noventa'}


def num(n):  # 0-99 en palabras (sin tildes, como las deja base())
    if n < 30:
        return UNI[n]
    d, u = n // 10 * 10, n % 10
    return DEC[d] + ('' if u == 0 else 'y' + UNI[u])


def norm(p):
    b = base(p)
    return num(int(b)) if b.isdigit() and int(b) < 100 else b


G = [norm(p) for p in escritas]
O = [norm(o[2]) for o in oidas]
ini = [None] * len(escritas); fin = [None] * len(escritas)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, G, O, autojunk=False).get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1):
            ini[i1 + k], fin[i1 + k] = oidas[j1 + k][0], oidas[j1 + k][1]
    elif i2 > i1 and j2 > j1:   # tramo distinto: se reparten las palabras del guion entre el tiempo de lo oído
        a, b = oidas[j1][0], oidas[j2 - 1][1]
        n = i2 - i1
        for k in range(n):
            ini[i1 + k] = a + (b - a) * k / n; fin[i1 + k] = a + (b - a) * (k + 1) / n
# huecos (palabras que Whisper no oyó): se interpolan entre las vecinas
for k in range(len(ini)):
    if ini[k] is None:
        a = next((fin[x] for x in range(k - 1, -1, -1) if fin[x] is not None), 0.0)
        z = next((ini[x] for x in range(k + 1, len(ini)) if ini[x] is not None), info.duration)
        vacios = [x for x in range(k, len(ini)) if ini[x] is None]
        m = 0
        while k + m < len(ini) and ini[k + m] is None:
            m += 1
        for q in range(m):
            ini[k + q] = a + (z - a) * q / m; fin[k + q] = a + (z - a) * (q + 1) / m
res = [{'palabra': p, 'ini': round(ini[k], 3), 'fin': round(fin[k], 3)} for k, p in enumerate(escritas)]

json.dump({'duracion': round(info.duration, 3), 'palabras': res}, open(salida, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('palabras guion', len(escritas), 'oidas', len(oidas), 'duracion', round(info.duration, 2))
