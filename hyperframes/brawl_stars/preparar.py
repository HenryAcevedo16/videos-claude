"""Crea los audios y personajes.js del proyecto. Uso desde la raíz: python -I hyperframes/brawl_stars/preparar.py"""
import os, shutil, subprocess, sys

aqui = os.path.dirname(os.path.abspath(__file__))
raiz = os.path.dirname(os.path.dirname(aqui))
shutil.copy(os.path.join(raiz, 'assets', 'brawl_stars', 'voz.wav'), aqui)
shutil.copy(os.path.join(raiz, 'hyperframes', 'mokap', 'gsap.min.js'), aqui)
subprocess.run([sys.executable, '-I', os.path.join(raiz, 'herramientas', 'musica.py'), '59.8',
                os.path.join(aqui, 'tmp.wav'), os.path.join(aqui, 'efectos.json')], check=True)
for x in ('musica', 'efectos'):
    os.replace(os.path.join(aqui, f'tmp_{x}.wav'), os.path.join(aqui, f'{x}.wav'))
subprocess.run(['node', os.path.join(raiz, 'node_modules', 'esbuild', 'bin', 'esbuild'), os.path.join(aqui, 'entrada.mjs'),
                '--bundle', '--format=iife', '--global-name=PJ', '--charset=utf8',
                '--outfile=' + os.path.join(aqui, 'personajes.js')], check=True)
