"""Crea audios y libs.js del proyecto. Uso desde la raíz: python -I hyperframes/brawl_stars_v2/preparar.py [duracion]"""
import os, shutil, subprocess, sys

aqui = os.path.dirname(os.path.abspath(__file__))
raiz = os.path.dirname(os.path.dirname(aqui))
dura = sys.argv[1] if len(sys.argv) > 1 else '60.15'
import json
tiempos = json.load(open(os.path.join(raiz, 'assets', 'brawl_stars', 'tiempos.json'), encoding='utf-8'))
open(os.path.join(aqui, 'palabras.js'), 'w', encoding='utf-8').write('window.TIEMPOS = ' + json.dumps([{'palabra': p['palabra'], 'ini': p['ini']} for p in tiempos['palabras']], ensure_ascii=False) + ';\n')
shutil.copy(os.path.join(raiz, 'assets', 'brawl_stars', 'voz.wav'), aqui)
shutil.copy(os.path.join(raiz, 'hyperframes', 'mokap', 'gsap.min.js'), aqui)
subprocess.run([sys.executable, '-I', os.path.join(raiz, 'herramientas', 'musica.py'), dura,
                os.path.join(aqui, 'tmp.wav'), os.path.join(aqui, 'efectos.json')], check=True)
for x in ('musica', 'efectos'):
    os.replace(os.path.join(aqui, f'tmp_{x}.wav'), os.path.join(aqui, f'{x}.wav'))
subprocess.run(['node', os.path.join(raiz, 'node_modules', 'esbuild', 'bin', 'esbuild'), os.path.join(aqui, 'entrada.mjs'),
                '--bundle', '--format=iife', '--charset=utf8', '--minify',
                '--outfile=' + os.path.join(aqui, 'libs.js')], check=True, cwd=raiz)
