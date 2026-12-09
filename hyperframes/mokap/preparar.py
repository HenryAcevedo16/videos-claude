"""Crea los audios del proyecto (no se guardan en git). Uso desde la raíz: python -I hyperframes/mokap/preparar.py"""
import os, shutil, subprocess, sys

aqui = os.path.dirname(os.path.abspath(__file__))
raiz = os.path.dirname(os.path.dirname(aqui))
shutil.copy(os.path.join(raiz, 'assets', 'mokap', 'voz.wav'), aqui)
subprocess.run([sys.executable, '-I', os.path.join(raiz, 'herramientas', 'musica.py'), '55.167',
                os.path.join(aqui, 'tmp.wav'), os.path.join(aqui, 'efectos.json')], check=True)
for x in ('musica', 'efectos'):
    os.replace(os.path.join(aqui, f'tmp_{x}.wav'), os.path.join(aqui, f'{x}.wav'))
