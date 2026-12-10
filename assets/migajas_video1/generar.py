"""Audio del Video 1 segun REGLAS.md seccion 3: una sola toma, pausas de 0,14 s y volumen -17.
python -I assets/migajas_video1/generar.py <id_o_enlace_de_voz> [modelo] [velocidad]"""
import json, pathlib, subprocess, sys

aqui = pathlib.Path(__file__).resolve().parent
herr = aqui.parents[1] / 'herramientas'
sys.path.append(str(herr))
from voz_fish import hablar

if len(sys.argv) < 2:
    sys.exit(__doc__)
voz = sys.argv[1].strip().rstrip('/').split('/')[-1]
modelo = sys.argv[2] if len(sys.argv) > 2 else 's1'
velocidad = float(sys.argv[3]) if len(sys.argv) > 3 else 0.95  # largo: objetivo ~145 palabras por minuto

n = 1
while (aqui / f'audio_{voz[:8]}_v{n}').exists():  # nunca se pisa la version anterior
    n += 1
salida = aqui / f'audio_{voz[:8]}_v{n}'

textos = {t.stem: t.read_text(encoding='utf-8').strip() for t in sorted(aqui.glob('0*.txt'))}
guion = salida / 'guion.txt'
hablar(voz, '\n\n'.join(textos.values()), str(salida / 'toma.mp3'), modelo, velocidad)
guion.write_text('\n\n'.join(textos.values()), encoding='utf-8')

def correr(*args):
    subprocess.run([str(a) for a in args], check=True)

correr(sys.executable, '-I', herr / 'quitar_pausas.py', salida / 'toma.mp3', salida / 'voz.wav')
final = salida / 'guion_completo.mp3'
correr('ffmpeg', '-v', 'error', '-y', '-i', salida / 'voz.wav', '-af', 'loudnorm=I=-17:TP=-0.5', '-ar', '44100', '-b:a', '192k', final)
seg = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(final)]))
print(f'ESCUCHA: {final} - {sum(len(t.split()) for t in textos.values()) * 60 / seg:.0f} palabras por minuto (velocidad {velocidad})', flush=True)

# Momento en que empieza cada seccion, para el montaje
correr(sys.executable, '-I', herr / 'tiempos_palabras.py', final, guion, salida / 'tiempos.json')
palabras = json.loads((salida / 'tiempos.json').read_text(encoding='utf-8'))['palabras']
i, secciones = 0, {}
for nombre, texto in textos.items():
    secciones[nombre] = palabras[i]['ini']
    i += len(texto.split())
(salida / 'secciones.json').write_text(json.dumps(secciones, indent=1), encoding='utf-8')
print('Listo:', secciones)
