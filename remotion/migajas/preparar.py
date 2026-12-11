"""Prepara un Short vertical de MigajasGaming a partir del audio aprobado del Video 1.
python -I remotion/migajas/preparar.py short1
Escribe en remotion/migajas/public/: <short>.wav (voz + musica + efectos), <short>.json y las fotos."""
import json, pathlib, re, shutil, subprocess, sys, wave
import numpy as np

AQUI = pathlib.Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
V1 = RAIZ / 'assets/migajas_video1'
AUDIO = V1 / 'audio_9deec9a0_v5'
PUB = AQUI / 'public'
SR, PAUSA = 44100, 0.3

HF = 'From the Collections of The Henry Ford. Gift of the City of Alamogordo, NM'
TAYLOR = 'Foto: Taylorhatmaker, CC BY 2.0, vía Wikimedia Commons'
FOTOS = {  # nombre corto: (archivo en el paquete, credito, rotulo)
    'atari': ('V1-06-atari', 'Foto: "Atari 2600, vintage games" (CC0), Wikimedia Commons', None),
    'proto': ('V1-28-prototipo', 'Heritage Auctions (vía Antiques and The Arts Weekly, 2020)', None),
    'ces_ia': ('V1-26-ces', 'Ilustración generada con IA, no es una foto del evento', 'Imagen generada con IA'),
    'proto_mando': ('V1-24-nintendo', 'Foto: Dan Diebold, 2015 (vía CBC)', None),
    'ces_tarjeta': ('V1-25-ces', 'Gráfico propio · fondo generado con IA · fuentes: UPI y The New York Times', 'Imagen generada con IA'),
    'ps1': ('V1-30-playstation', 'Foto: Evan-Amos (Wikimedia Commons), dominio público', None),
    'diebold_captura': ('V1-23-nintendo', 'Dan Diebold (YouTube, 2015), vía CBC', None),
    'heritage': ('V1-27-heritage', 'Antiques and The Arts Weekly, 10 de marzo de 2020', None),
    'rolling': ('V1-09-titular', 'Rolling Stone, 30 de agosto de 2015', None),
    'tres': ('V1-31-tres', 'Montaje propio con imágenes de las fuentes citadas', None),
    'gabinete': ('V1-14-polybius', 'Fuente: CoinOp.org', 'Sin verificar'),
    'titulo': ('V1-15-polybius', 'Fuente: CoinOp.org', 'Sin verificar'),
    'usenet1': ('V1-16-polybius', 'Google Groups / Usenet, hilo «Polybius», 27 de febrero de 2000', None),
    'usenet2': ('V1-17-polybius', 'Google Groups / Usenet, hilo «Polybius», 28 de febrero de 2000', None),
    'sala_video': ('116fe12f', 'Video de Pexels (autor por confirmar)', 'Imagen ilustrativa'),
    'pelea_video': ('2197505a', 'Video de Pexels (autor por confirmar)', 'Imagen ilustrativa'),
    'panel_video': ('V1-13c', 'Video: RDNE Stock project (Pexels)', 'Imagen ilustrativa'),
    'warshaw': ('V1-07-howard', 'Foto: Official GDC, CC BY 2.0, vía Wikimedia Commons (recortada)', None),
    'atari2': ('V1-06-atari', 'Foto: "Atari 2600, vintage games" (CC0), Wikimedia Commons', None),
    'perdidas': ('G-perdidas', 'Gráfico propio · Fuente: Wikipedia, «Video game crash of 1983»', None),
    'crash': ('G-crash-1983', 'Gráfico propio · Fuente: Wikipedia, «Video game crash of 1983»', None),
    'post2022': ('G-V1-18', 'Google Groups, 2022', None),
    'post2016': ('G-V1-19', 'Google Groups, 2016', None),
    'llamasoft': ('V1-20-polybius', 'Llamasoft Ltd.', 'Juego real, no el arcade de 1981'),
    'caja_ps4': ('V1-21-polybius', 'Llamasoft Ltd. / Limited Run Games', 'Juego real, no el arcade de 1981'),
    'ahoy': ('V1-22-polybius', 'Ahoy (Stuart Brown)', None),
    'desierto': ('V1-01-desierto', 'Foto: Josh Hild (Unsplash)', None),
    'excav_w': ('V1-05-excavacion-2014-wikimedia', TAYLOR, None),
    'centipede': ('V1-12-centipede', TAYLOR, None),
    'recorte': ('V1-02-recorte', 'Alamogordo Daily News, sept. 1983 · The Henry Ford', None),
    'mapa': ('V1-04-fondo', 'Fondo generado con IA; posiciones ubicadas a mano', 'Imagen generada con IA · mapa ilustrativo'),
    'vertedero': ('V1-02b-vertedero', HF, None),
    'cartucho': ('V1-03-et-cartucho', '', None),
    'excav_hf': ('V1-05-excavacion-2014-henry', HF, None),
    'excavado': ('V1-10-cartucho', HF, None),
    'smithsonian': ('V1-11-cartucho', 'Smithsonian National Museum of American History (2014.0190.01)', None),
}

MARCO = {'excav_hf': 1.6, 'vertedero': 1.15, 'atari2': 1.7}  # fotos impresas con borde blanco: se acercan un poco mas
ENTERAS = {'post2022', 'post2016', 'llamasoft', 'caja_ps4', 'ahoy', 'warshaw', 'recorte', 'mapa', 'cartucho', 'tres', 'gabinete', 'titulo', 'usenet1', 'usenet2', 'rolling', 'heritage', 'ces_tarjeta'}  # con texto o verticales: no se recortan

# Cada tramo: (inicio, fin) en el audio aprobado; fotos: (palabra donde entra, foto); sellos: (palabra, texto)
SHORTS = {
    'short1': {
        'titulo': 'Misterios que se resolvieron años después',
        'tramos': [
            {'p': (0, 32), 'fotos': [('Durante', 'atari'), ('equipo', 'excav_w'), ('encontró', 'excav_hf')],  # edicion del v3, la aprobada
             'sellos': [('leyenda.', '¿LEYENDA?')]},
            {'p': (66, 114), 'fotos': [('En', 'recorte'), ('Alamogordo,', 'mapa'), ('La', 'vertedero'), ('Entre', 'cartucho')],
             'sellos': [('setecientos', '700.000')]},
            {'p': (387, 411), 'fotos': [('El', 'centipede'), ('Sacaron', 'excavado')],
             'sellos': [('mil', '≈ 1.300')]},
            {'p': (426, 444), 'fotos': [('La', 'smithsonian')]},
            # el video largo aun no esta publicado: cierre con pregunta, no con 'esta en el canal'
            {'extra': 'donde', 'fotos': [('¿Y', 'vertedero')], 'sellos': [('¿Y', '¿Y DÓNDE ESTÁN LOS 700.000 QUE FALTAN?', 6)]},
        ],
    },
    'precio': {  # primera idea del Short 2 (el precio); se cambio por Polybius. No se renderiza.
        'titulo': 'Misterios que se resolvieron años después',
        'tramos': [
            {'p': (479, 494), 'fotos': [('Una', 'cartucho')], 'sellos': [('mil', '$1.500')]},
            {'p': (66, 84), 'fotos': [('En', 'vertedero'), ('Alamogordo,', 'mapa')]},
            {'p': (100, 114), 'fotos': [('Entre', 'centipede')]},
            {'p': (368, 386), 'fotos': [('Hasta', 'excav_w')]},
            {'p': (445, 472), 'fotos': [('Y', 'rolling')],
             'sellos': [('ochocientos', '881 juegos'), ('ciento', '$107.930')]},
            {'p': (473, 478), 'fotos': [('Unos', 'excavado')], 'sellos': [('ciento', '$120 c/u')]},
            {'p': (495, 517), 'fotos': [('Algunos', 'smithsonian')]},
            {'extra': 'cierre', 'fotos': [('La', 'tres')]},
        ],
    },
    'gancho': {  # video largo, horizontal 1920x1080: solo la seccion 01 para aprobarla
        'horizontal': True,
        'titulo': '',
        # gancho nuevo grabado aparte (extra/gancho2); la seccion 02 se monta sin su primer parrafo
        'tramos': [{'extra': 'gancho2', 'fotos': [('En', 'atari'), ('desierto', 'desierto'), ('fueron', 'excav_w'),
                                                  ('Entre', 'cartucho'), ('Te', 'tres')],
                    'sellos': [('setecientos', '≈ 700.000'), ('Treinta', 'CUENTA 1983 2014 1.6', 4.2), ('Solo', 'SOLO ≈ 1.300')]}],
    },
    'parte1': {  # video largo, parte de Atari: gancho nuevo + secciones 02 (sin su 1er parrafo), 03 y 04
        'horizontal': True,
        'titulo': '',
        'tramos': [
            {'extra': 'gancho2', 'fotos': [('En', 'atari'), ('desierto', 'desierto'), ('fueron', 'excav_w'), ('Entre', 'cartucho'), ('Te', 'tres')],
             'sellos': [('setecientos', '≈ 700.000'), ('Treinta', 'CUENTA 1983 2014 1.6', 4.2), ('Solo', 'SOLO ≈ 1.300')]},
            {'p': (115, 517),
             'fotos': [('@115', 'smithsonian'), ('@133', 'cartucho'), ('@169', 'atari'), ('@212', 'atari2'), ('@241', 'perdidas'), ('@260', 'crash'), ('@297', 'atari'), ('@309', 'vertedero'),
                       ('@327', 'recorte'), ('@337', 'mapa'), ('@356', 'warshaw'), ('@368', 'excav_w'), ('@387', 'excav_hf'),
                       ('@401', 'centipede'), ('@412', 'excavado'), ('@426', 'excav_w'), ('@445', 'rolling'), ('@479', 'cartucho'),
                       ('@495', 'smithsonian'), ('@504', 'excavado')],
             'sellos': [('@121', '$20–25 MILLONES'), ('@142', '≈ 5 SEMANAS'), ('@165', 'DICIEMBRE 1982'),
                        ('@204', 'CUENTA 100 400 1.6 MÁS DE 400 JUEGOS', 4),
                        ('@341', '14–19 CAMIONES'), ('@369', 'ABRIL 2014'), ('@397', '9 METROS'), ('@403', '≈ 1.300'),
                        ('@420', '1 DE CADA 10 ERA E.T.'), ('@457', '881 JUEGOS'), ('@467', '$107.930'), ('@474', '$120 POR JUEGO'),
                        ('@492', '+$1.500')]},
        ],
    },
    'parte2': {  # video largo: Polybius (05), Nintendo PlayStation (06) y cierre (07)
        'horizontal': True,
        'titulo': '',
        'tramos': [
            {'p': (518, 1050),
             'fotos': [('@518', 'sala_video'), ('@543', 'gabinete'), ('@548', 'titulo'), ('@575', 'panel_video'), ('@586', 'usenet1'),
                       ('@611', 'sala_video'), ('@620', 'pelea_video'), ('@640', 'panel_video'), ('@658', 'sala_video'),
                       ('@686', 'titulo'), ('@692', 'gabinete'), ('@696', 'usenet2'), ('@716', 'post2022'), ('@721', 'post2016'),
                       ('@732', 'llamasoft'), ('@739', 'caja_ps4'), ('@745', 'ahoy'), ('@751', 'titulo'),
                       ('@763', 'proto'), ('@787', 'proto_mando'), ('@805', 'ces_tarjeta'), ('@818', 'ces_ia'), ('@833', 'ps1'),
                       ('@844', 'proto'), ('@854', 'diebold_captura'), ('@879', 'proto_mando'), ('@907', 'diebold_captura'),
                       ('@920', 'proto'), ('@961', 'heritage'), ('@977', 'proto'),
                       ('@1012', 'tres'), ('@1017', 'excav_w'), ('@1021', 'gabinete'), ('@1026', 'proto'), ('@1033', 'tres')],
             'sellos': [('@542', 'PORTLAND, 1981'), ('@602', 'COINOP.ORG'), ('@645', 'ASTEROIDS · 28 HORAS'), ('@657', 'TEMPEST'),
                        ('@664', 'FBI'), ('@750', 'AHOY'),
                        ('@809', 'CES CHICAGO · 1991'), ('@828', 'PHILIPS'), ('@865', 'REDDIT · JULIO 2015'), ('@888', '$75'),
                        ('@906', 'ADVANTA'), ('@924', 'BEN HECK'), ('@945', '$1.200.000'), ('@970', 'HERITAGE AUCTIONS'),
                        ('@974', '$360.000'), ('@1004', '≈ 200 PROTOTIPOS')]},
        ],
    },
    'polybius80': {  # primera version de 80 s con el guion largo; reemplazada por la de 48 s
        'titulo': 'Misterios que se resolvieron años después',
        'tramos': [
            {'p': (520, 526), 'fotos': [('el', 'gabinete')], 'sellos': [('O', '¿EXISTIÓ?')]},
            {'p': (527, 547), 'fotos': [('En', 'sala_video')]},
            {'p': (548, 574), 'fotos': [('Decían', 'panel_video'), ('acababan', 'titulo')]},
            {'p': (575, 610), 'fotos': [('Pero', 'pelea_video'), ('La', 'usenet1'), ('CoinOp', 'gabinete')],
             'sellos': [('dos', 'USENET · AÑO 2000')]},
            {'p': (611, 657), 'fotos': [('Lo', 'sala_video'), ('Uno', 'panel_video'), ('El', 'pelea_video')]},
            {'p': (658, 685), 'fotos': [('Y', 'sala_video')], 'sellos': [('FBI', 'REDADAS DEL FBI · 1981')]},
            {'p': (686, 715), 'fotos': [('¿Se', 'gabinete'), ('engaño', 'usenet2')],
             'sellos': [('nunca', 'SIN PRUEBAS'), ('engaño', '«SUENA A ENGAÑO»')]},
            {'extra': 'polybius', 'fotos': [('¿Tú', 'titulo')], 'sellos': [('¿Tú', '¿TÚ QUÉ CREES?', 6)]},
        ],
    },
    'short2': {  # Polybius, guion de 48 s grabado aparte (datos revisados)
        'titulo': 'Misterios que se resolvieron años después',
        'tramos': [{'extra': 'polybius48', 'fotos': [
            ('Polybius', 'gabinete'), ('En', 'sala_video'), ('Decían', 'titulo'), ('Pero', 'pelea_video'),
            ('Lo', 'panel_video'), ('Días', 'titulo'), ('¿Se', 'gabinete')],
            'sellos': [('O', '¿EXISTIÓ?'), ('Ninguno.', 'NINGUNO'), ('veintiocho', '28 HORAS · ASTEROIDS'),
                       ('migraña', 'MIGRAÑA · TEMPEST'), ('FBI', 'REDADAS DEL FBI · 1981'),
                       ('apuestas', 'APUESTAS ILEGALES'), ('¿Se', '¿SE LA LLEVARON O NUNCA EXISTIÓ?', 6)]}],
    },
    'short3': {  # Nintendo PlayStation, guion de 48 s; abre y cierra en el prototipo
        'titulo': 'Misterios que se resolvieron años después',
        'tramos': [{'extra': 'nintendo48', 'fotos': [
            ('Es', 'proto'), ('A', 'ces_ia'), ('haría', 'proto_mando'), ('presentó', 'ces_tarjeta'), ('siguió', 'ps1'),
            ('Del', 'diebold_captura'), ('Rechazó', 'proto_mando'), ('subastó', 'heritage'), ('¿Error', 'proto')],
            'sellos': [('setenta', '$75'), ('Rechazó', 'RECHAZÓ $1.200.000'), ('trescientos', '$360.000'),
                       ('¿Error', '¿ERROR O JUGADA MAESTRA?', 6)]}],
    },
    'nintendo80': {  # el millon (version de 80 s, reemplazada) rechazado por la Nintendo PlayStation
        'titulo': 'Misterios que se resolvieron años después',
        'tramos': [
            {'p': (770, 776), 'fotos': [('Es', 'proto')]},
            {'p': (777, 843), 'fotos': [('A', 'ces_ia'), ('iba', 'proto_mando'), ('Lo', 'ces_tarjeta'), ('terminó', 'ps1')]},
            {'p': (844, 906), 'fotos': [('Se', 'proto'), ('Hasta', 'diebold_captura'), ('Terry', 'proto_mando')],
             'sellos': [('setenta', '$75')]},
            {'p': (936, 997), 'fotos': [('Antes', 'diebold_captura'), ('En', 'heritage'), ('Menos', 'proto')],
             'sellos': [('rechazó', 'RECHAZÓ $1.200.000'), ('trescientos', '$360.000')]},
            {'extra': 'millon', 'fotos': [('¿Tú', 'diebold_captura')], 'sellos': [('¿Tú', '¿TÚ HABRÍAS ACEPTADO $1.200.000?', 6)]},
        ],
    },
}

NUMEROS = [('mil novecientos ochenta y uno', '1981'), ('mil novecientos noventa y cuatro', '1994'), ('veintiocho', '28'), ('ciento siete mil novecientos treinta', '107.930'), ('mil novecientos noventa y uno', '1991'),
           ('un millón doscientos mil', '1.200.000'), ('millón doscientos mil', '1.200.000'), ('trescientos sesenta mil', '360.000'),
           ('ochocientos ochenta y un', '881'), ('mil quinientos', '1.500'), ('ciento veinte', '120'),
           ('dos mil veinte', '2020'), ('dos mil quince', '2015'), ('dos mil nueve', '2009'), ('setenta y cinco', '75'),('mil novecientos ochenta y tres', '1983'), ('dos mil catorce', '2014'), ('treinta y un', '31'),
           ('setecientos mil', '700.000'), ('mil trescientos', '1.300'), ('veintiséis', '26'), ('nueve', '9'), ('sesenta', '60')]


RECORTES = {'recorte': (0.0, 0.0, 1.0, 1110 / 1180),  # quita la franja de credito pegada abajo
            'usenet1': (0.02, 0.2, 0.35, 0.72), 'usenet2': (0.025, 0.0, 0.28, 0.66), 'tres': (0.0, 0.07, 1.0, 0.9)}  # periodico y mapa van enteros, como en el v3 aprobado
CON_FRANJA = {'gabinete', 'titulo', 'proto', 'proto_mando', 'diebold_captura'}  # traen un credito pegado abajo; ya lo ponemos nosotros


def quitar_franja(ruta):
    from PIL import Image
    im = Image.open(ruta)
    g = np.asarray(im.convert('L'), float)
    y = len(g)
    while y > len(g) * 0.7 and (g[y - 1] < 35).mean() > 0.6:  # filas de fondo negro (con letras sueltas) desde abajo
        y -= 1
    assert y < len(g), f'{ruta.name}: no encontre la franja'
    im.crop((0, 0, im.width, y)).save(ruta)


def limpio(w):
    return re.sub(r'[^\wáéíóúñü.]', '', w.lower()).strip('.')


def subtitulos(palabras):
    """Una palabra por letrero; las cifras dichas en letras se juntan en una sola con digitos."""
    out, i = [], 0
    while i < len(palabras):
        for frase, cifra in NUMEROS:
            n = frase.split()
            if [limpio(p['palabra']) for p in palabras[i:i + len(n)]] == n:
                out.append({'texto': cifra, 'ini': palabras[i]['ini'], 'fin': palabras[i + len(n) - 1]['fin']})
                i += len(n)
                break
        else:
            out.append({'texto': palabras[i]['palabra'].strip(',;:'), 'ini': palabras[i]['ini'], 'fin': palabras[i]['fin']})
            i += 1
    for a, b in zip(out, out[1:]):
        a['fin'] = min(b['ini'], a['fin'] + 0.35)
    return out


def leer_voz(mp3=AUDIO / 'guion_completo.mp3'):
    raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(mp3), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'])
    return np.frombuffer(raw, np.float32)


def escribir_wav(ruta, x):
    with wave.open(str(ruta), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def main(nombre):
    cfg = SHORTS[nombre]
    PUB.mkdir(exist_ok=True)
    todas = json.loads((AUDIO / 'tiempos.json').read_text(encoding='utf-8'))['palabras']
    voz = leer_voz()
    trozos, palabras, escenas, sellos, efectos = [], [], [], [], []
    t = 0.0
    for k, tramo in enumerate(cfg['tramos']):
        if 'extra' in tramo:  # frase grabada aparte (el cierre que lleva al video largo)
            fuente = leer_voz(AUDIO / 'extra' / f"{tramo['extra']}.mp3")
            dentro = json.loads((AUDIO / 'extra' / f"{tramo['extra']}.json").read_text(encoding='utf-8'))['palabras']
        else:
            i, j = tramo['p']  # indices de palabra en el guion: no cambian aunque se regrabe un parrafo
            fuente, dentro = voz, todas[i:j + 1]
            antes, despues = todas[i - 1]['fin'] if i else 0, todas[j + 1]['ini'] if j + 1 < len(todas) else 1e9
        if 'extra' in tramo:
            antes, despues = 0, len(fuente) / SR
        a, b = dentro[0]['ini'], dentro[-1]['fin']
        # el alineado marca el fin de palabra antes de tiempo: se deja sonar hasta la siguiente (max 0,6 s)
        ini, fin = max(antes + 0.02, a - 0.12, 0), min(despues - 0.03, b + 0.6)
        mover = lambda s: s - ini + t
        nuevas = [{**p, 'ini': mover(p['ini']), 'fin': mover(p['fin'])} for p in dentro]
        base = tramo['p'][0] if 'p' in tramo else 0
        busca = lambda w: nuevas[int(w[1:]) - base]['ini'] if w.startswith('@') else next(p for p in nuevas if p['palabra'] == w)['ini']
        for w, foto in tramo['fotos']:
            escenas.append({'foto': foto, 'ini': t if not escenas else busca(w) - 0.1})
        for w, texto, *dura in tramo.get('sellos', []):
            sellos.append({'texto': texto, 'ini': busca(w), 'fin': busca(w) + (dura[0] if dura else 2.6)})
            efectos.append({'tipo': 'golpe', 't': busca(w), 'vol': 0.6})
            if texto.startswith('CUENTA'):  # otro golpe cuando el contador llega al año final
                efectos.append({'tipo': 'golpe', 't': busca(w) + float(texto.split()[3]), 'vol': 0.8})
        palabras += nuevas
        trozo = fuente[int(ini * SR):int(fin * SR)].copy()
        n = int(0.015 * SR)  # fundido corto para que no chasquee
        trozo[:n] *= np.linspace(0, 1, n); trozo[-n:] *= np.linspace(1, 0, n)
        trozos.append(trozo)
        t += fin - ini
        if k < len(cfg['tramos']) - 1:
            trozos.append(np.zeros(int(PAUSA * SR), np.float32))
            t += PAUSA
    dura = t + 0.35  # corte seco al final
    trozos.append(np.zeros(int(0.35 * SR), np.float32))
    escribir_wav(PUB / f'{nombre}_voz.wav', np.concatenate(trozos))
    for e in escenas[1:]:
        efectos.append({'tipo': 'corte', 't': e['ini'] - 0.12})
    efectos.append({'tipo': 'silencio', 't': 0, 'dura': palabras[0]['fin'] + 3.4})  # el gancho va sin musica
    efectos.append({'tipo': 'silencio', 't': palabras[-9]['ini'], 'dura': 9})  # ultima frase sin musica
    (PUB / f'{nombre}_efectos.json').write_text(json.dumps(efectos), encoding='utf-8')

    base = PUB / nombre  # musica.py escribe <base>_musica.wav y <base>_efectos.wav
    subprocess.run([sys.executable, '-I', RAIZ / 'herramientas/musica.py', str(dura + 0.5), f'{base}.wav', PUB / f'{nombre}_efectos.json'], check=True)
    filtro = ('[0:a]aresample=44100,asplit=2[v][vs];[1:a]volume=0.3[m0];[m0][vs]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=300[m];'
              '[2:a]volume=0.45[fx];[v][m][fx]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.95[a]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', PUB / f'{nombre}_voz.wav', '-i', f'{base}_musica.wav', '-i', f'{base}_efectos.wav',
                    '-filter_complex', filtro, '-map', '[a]', '-ar', '44100', PUB / f'{nombre}.wav'], check=True)

    usadas = {e['foto'] for e in escenas}
    for corto in usadas:
        prefijo, credito, rotulo = FOTOS[corto]
        src = next(x for d in ('paquete', 'graficos') for x in (V1 / d).rglob(prefijo + '*'))
        destino = PUB / f'{corto}{src.suffix.lower()}'
        shutil.copy(src, destino)
        if corto in CON_FRANJA:
            quitar_franja(destino)
        if corto in RECORTES:
            from PIL import Image
            im, (x0, y0, x1, y1) = Image.open(destino), RECORTES[corto]
            im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
            if im.width < 1000:  # que el recorte llene el ancho de la pantalla
                im = im.resize((1000, round(im.height * 1000 / im.width)), Image.LANCZOS)
            im.save(destino)
    for e in escenas:
        prefijo, credito, rotulo = FOTOS[e['foto']]
        e.update(archivo=next(PUB.glob(e['foto'] + '.*')).name, video=e['foto'].endswith('_video'), credito=credito, rotulo=rotulo, entera=e['foto'] in ENTERAS, marco=MARCO.get(e['foto'], 1))
    for e in escenas:
        if e['video']:  # largo del clip, para repetirlo si la escena dura mas
            e['clip'] = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(PUB / e['archivo'])]))
    sellos.sort(key=lambda x: x['ini'])
    for a, b in zip(sellos, sellos[1:]):  # un sello se va cuando llega el siguiente
        a['fin'] = min(a['fin'], b['ini'] - 0.05)
    for a, b in zip(escenas, escenas[1:]):
        a['fin'] = b['ini']
    escenas[-1]['fin'] = dura
    datos = {'titulo': cfg['titulo'], 'audio': f'{nombre}.wav', 'dura': dura, 'escenas': escenas,
             'sellos': sellos, 'subtitulos': subtitulos(palabras)}
    (PUB / f'{nombre}.json').write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding='utf-8')
    assert all(a['ini'] < a['fin'] for a in escenas), 'una foto dura cero segundos'
    print(f'{nombre}: {dura:.1f} s, {len(escenas)} fotos, {len(datos["subtitulos"])} letreros')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'short1')
