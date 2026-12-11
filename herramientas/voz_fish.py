"""Convierte texto en voz con Fish Audio.
Uso: python -I herramientas/voz_fish.py <id_de_voz> <archivo_texto.txt> <salida.mp3> [modelo] [velocidad]
La clave se lee de la variable de entorno FISH_API_KEY (nunca se escribe en archivos)."""
import json, os, sys, urllib.request, urllib.error, winreg


def clave():
    k = os.environ.get('FISH_API_KEY')
    if k:
        return k
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, 'Environment') as r:
        return winreg.QueryValueEx(r, 'FISH_API_KEY')[0]


def hablar(voz, texto, salida, modelo='s1', velocidad=1.0):
    cuerpo = json.dumps({'text': texto, 'reference_id': voz, 'format': 'mp3', 'mp3_bitrate': 192, 'latency': 'normal', 'prosody': {'speed': velocidad}}).encode()
    req = urllib.request.Request('https://api.fish.audio/v1/tts', data=cuerpo, method='POST', headers={
        'Authorization': 'Bearer ' + clave(), 'Content-Type': 'application/json', 'model': modelo})
    with urllib.request.urlopen(req, timeout=120) as r:
        datos = r.read()
    os.makedirs(os.path.dirname(os.path.abspath(salida)), exist_ok=True)
    with open(salida, 'wb') as f:
        f.write(datos)
    return len(datos)


if __name__ == '__main__':
    voz, archivo, salida = sys.argv[1:4]
    modelo = sys.argv[4] if len(sys.argv) > 4 else 's1'
    velocidad = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
    texto = open(archivo, encoding='utf-8').read().strip()
    try:
        print('ok', hablar(voz, texto, salida, modelo, velocidad), 'bytes')
    except urllib.error.HTTPError as e:
        print('error', e.code, e.read()[:300].decode('utf-8', 'replace'))
        sys.exit(1)
