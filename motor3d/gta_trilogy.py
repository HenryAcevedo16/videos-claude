"""Short «GTA Trilogy: la versión definitiva» en Blender. Todo es de diseño propio (nada oficial del juego).

    blender --background --factory-startup --python motor3d/gta_trilogy.py -- <carpeta> [--fotos 0.5,1.5] [--escala 50]

Una función por toma, atada a los segundos de la voz. Letras y sonido: escenas2d/gta_trilogy.mjs.
"""
import os

# Se reutilizan los personajes y las utilidades de Zelda (cielo, luz, textos, cámara y render), sin lanzar su main().
_z = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'zelda.py')
exec(open(_z, encoding='utf-8').read().rsplit('\nmain()', 1)[0])
DURA = 57.0


# ---------------------------------------------------------------- materiales
def pixelado(color, cuadro=0.085, fuerza=0.75):
    """Textura de cuadritos, como una consola vieja."""
    m = bpy.data.materials.get(f'Z3 px {color} {cuadro}')
    if m:
        return m
    m = mat(color, fuerza, 0.6, 1.0).copy()
    m.name = f'Z3 px {color} {cuadro}'
    t = m.node_tree
    mezcla = next(n for n in t.nodes if n.type == 'MIX')
    tc, snap, ruido = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeVectorMath'), t.nodes.new('ShaderNodeTexWhiteNoise')
    snap.operation = 'SNAP'
    snap.inputs[1].default_value = (cuadro,) * 3
    t.links.new(tc.outputs['Object'], snap.inputs[0])
    t.links.new(snap.outputs[0], ruido.inputs['Vector'])
    t.links.new(ruido.outputs['Value'], mezcla.inputs[7])
    return m


# ---------------------------------------------------------------- personaje: el mismo, antes y después
ROPA = dict(chaqueta='#e8a317', camisa='#f4efe2', pantalon='#34507d', zapato='#f1f1f1', pelo='#3a2416')


def tipo_viejo(loc, s=1.0):
    """El original: pocos polígonos, caras planas, textura de cuadritos."""
    C = colores()
    P = vacio('tipo viejo', loc, escala=s)
    ch, pa, za, pe = (pixelado(ROPA[k]) for k in ('chaqueta', 'pantalon', 'zapato', 'pelo'))
    for x in (-0.16, 0.16):
        caja(0.2, 0.22, 0.52, pa, padre=P, loc=(x, 0, 0.36))
        caja(0.24, 0.38, 0.14, za, padre=P, loc=(x, -0.06, 0.07))
    caja(0.64, 0.36, 0.56, ch, padre=P, loc=(0, 0, 0.9))
    caja(0.2, 0.02, 0.5, pixelado(ROPA['camisa']), padre=P, loc=(0, -0.19, 0.9), linea=0)
    for x in (-1, 1):
        caja(0.17, 0.19, 0.5, ch, padre=P, loc=(x * 0.43, 0, 0.9), rot=(0, -x * 0.14, 0))
        caja(0.16, 0.16, 0.16, pixelado('#efece4'), padre=P, loc=(x * 0.48, 0, 0.57))
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.46)
    malla('cabeza', bm, pixelado('#fffaf0', 0.1, 0.14), padre=P, loc=(0, 0, 1.62), suave=False, linea=0.032)
    for x in (-1, 1):
        caja(0.1, 0.02, 0.13, C['negro'], padre=P, loc=(x * 0.16, -0.455, 1.63), linea=0)
        caja(0.17, 0.02, 0.045, C['negro'], padre=P, loc=(x * 0.17, -0.43, 1.79), linea=0)
    caja(0.24, 0.02, 0.05, C['negro'], padre=P, loc=(0, -0.43, 1.45), linea=0)
    caja(0.66, 0.66, 0.22, pe, padre=P, loc=(0, 0.04, 2.02))
    caja(0.7, 0.2, 0.34, pe, padre=P, loc=(0, 0.34, 1.82))
    return P


def tipo_derretido(loc, s=1.0, senala=False):
    """La versión «definitiva»: brillante, pero la cara se escurre y los dedos son salchichas."""
    C = colores()
    P = vacio('tipo derretido', loc, escala=s)
    ch, pa, za = (mat(ROPA[k], 0.05, 0.6) for k in ('chaqueta', 'pantalon', 'zapato'))
    piel, rosa = C['piel'], mat('#f6c9bd', 0.05, 0.75)
    for x in (-0.16, 0.16):
        cono(0.11, 0.1, 0.55, pa, padre=P, loc=(x, 0, 0.36))
        bola(0.15, za, s=(1, 1.4, 0.75), padre=P, loc=(x * 1.05, -0.06, 0.09))
    cono(0.36, 0.3, 0.62, ch, padre=P, loc=(0, 0, 0.9), linea=0.03)
    caja(0.17, 0.04, 0.55, mat(ROPA['camisa'], 0.05), padre=P, loc=(0, -0.34, 0.9), linea=0.012)
    cab = vacio('cabeza derretida', (0, 0, 1.62), P)
    o = bola(0.5, piel, padre=cab, linea=0.032)
    for v in o.data.vertices:
        x, y, z = v.co
        if z < 0:
            caida = max(0.0, x / 0.5 + 0.25)
            v.co.z = z * (1 + 0.75 * caida)
            v.co.x = x * (1 + 0.14 * caida)
        else:
            v.co.x = x * (1.0 + 0.08 * z)
    for x, z, r in ((0.3, -0.62, 0.09), (0.4, -0.38, 0.07), (0.17, -0.72, 0.06)):
        bola(r, piel, s=(1, 0.9, 1.9), padre=cab, loc=(x, -0.2, z), linea=0.022, nombre='gota')
    # ojos: uno grande y caído, otro pequeño y arriba, cada pupila mira a un lado
    for x, z, r, px, pz in ((-0.18, 0.1, 0.1, 0.045, 0.035), (0.2, -0.07, 0.165, -0.055, -0.065)):
        bola(r, mat('#ffffff', 0.0, 0.92), padre=cab, loc=(x, -0.44, z), linea=0.018)
        bola(r * 0.36, C['negro'], padre=cab, loc=(x + px, -0.44 - r * 0.95, z + pz), linea=0)
    tubo([(-0.32, -0.38, 0.24), (-0.17, -0.45, 0.3), (-0.04, -0.47, 0.2)], 0.02, C['negro'], cab, False)
    tubo([(0.06, -0.47, 0.17), (0.22, -0.45, 0.14), (0.36, -0.36, 0.02)], 0.02, C['negro'], cab, False)
    boca = [(-0.2, -0.45, -0.17), (-0.04, -0.49, -0.25), (0.12, -0.47, -0.3), (0.27, -0.4, -0.45)]
    tubo(boca, 0.055, mat('#6b1520', 0.0), cab, False)
    for x, y, z in boca:
        caja(0.055, 0.04, 0.06, mat('#fff8dc', 0.0), padre=cab, loc=(x + 0.02, y - 0.038, z + 0.02), linea=0.008)
    bola(0.5, mat(ROPA['pelo'], 0.05), s=(1.04, 1.02, 0.55), padre=cab, loc=(0, 0.1, 0.33), linea=0.025)
    bola(0.045, mat('#ffffff', 0.0, 1.0), s=(1.7, 0.4, 0.8), padre=cab, loc=(-0.26, -0.43, -0.07), linea=0)  # brillo de «HD»
    manos = {-1: (-0.62, -0.26, 1.02), 1: (0.62, -0.26, 0.82)}
    if senala:
        manos[1] = (0.85, -0.3, 1.0)
    for x, (mx, my, mz) in manos.items():
        tubo([(x * 0.3, 0, 1.12), (x * 0.52, -0.06, 0.82), (mx, my, mz)], 0.075, ch, P)
        bola(0.11, rosa, padre=P, loc=(mx, my, mz), linea=0.022)
        for i, (a, largo) in enumerate(((-0.9, 0.26), (-0.3, 0.38), (0.25, 0.3), (0.8, 0.42))):
            fin = (mx + math.sin(a) * largo, my - 0.05, mz + math.cos(a) * largo)
            tubo([(mx, my, mz), ((mx + fin[0]) / 2 + 0.02 * i, my - 0.08, (mz + fin[2]) / 2), fin], 0.048, rosa, P)
            bola(0.058, rosa, padre=P, loc=fin, linea=0.018)
    return P


# ---------------------------------------------------------------- objetos
def coche(loc, color='#d8392b', s=1.0, giro=0.0):
    g = vacio('coche', loc, escala=s)
    g.rotation_euler.z = giro
    pintura, vidrio, goma = mat(color, 0.08, 0.6), mat('#9fd8f2', 0.1, 0.7), mat('#1d1d24', 0.1)
    caja(2.2, 1.1, 0.42, pintura, padre=g, loc=(0, 0, 0.5), linea=0.035)
    caja(1.15, 1.0, 0.42, pintura, padre=g, loc=(-0.15, 0, 0.9), linea=0.035)
    for x in (-0.42, 0.14):
        caja(0.46, 1.04, 0.28, vidrio, padre=g, loc=(x, 0, 0.92), linea=0.012)
    for x in (-0.72, 0.72):
        for y in (-0.56, 0.56):
            cono(0.27, 0.27, 0.2, goma, padre=g, loc=(x, y, 0.28), rot=(math.pi / 2, 0, 0))
            cono(0.11, 0.11, 0.23, mat('#d6d9e0', 0.1), padre=g, loc=(x, y, 0.28), rot=(math.pi / 2, 0, 0), linea=0)
    for y in (-0.32, 0.32):
        bola(0.11, mat('#fff2a8', 0.0, 0.9), s=(0.5, 1, 1), padre=g, loc=(1.12, y, 0.52), linea=0.015)
        caja(0.05, 0.18, 0.12, mat('#ff5a3c', 0.0), padre=g, loc=(-1.12, y, 0.55), linea=0.012)
    return g


def disco(loc, color, s=1.0, padre=None):
    g = vacio('disco', loc, padre, s)
    cara_ = (math.pi / 2, 0, 0)
    cono(0.42, 0.42, 0.04, mat('#d9dde8', 0.15, 0.75), padre=g, rot=cara_)
    cono(0.27, 0.27, 0.05, mat(color, 0.3), padre=g, rot=cara_, linea=0.012)
    cono(0.08, 0.08, 0.07, tinta_plana(), padre=g, rot=cara_, linea=0)
    return g


def caja_juego(loc, s=1.0, padre=None):
    """Caja «TRILOGÍA» con tres discos y la etiqueta del precio."""
    g = vacio('caja juego', loc, padre, s)
    caja(1.5, 0.34, 1.95, mat('#26233f', 0.35), padre=g, linea=0.04)
    placa(1.34, 1.78, '#ff7a45', (0, -0.18, 0), g, 0.35, 0.03)
    texto('TRILOGÍA', 0.23, '#ffffff', (0, -0.26, 0.64), g)
    texto('DEFINITIVA', 0.15, '#ffe14d', (0, -0.26, 0.4), g)
    for x, c in ((-0.43, '#2f8a3a'), (0, '#d63a8c'), (0.43, '#2f6fd0')):
        disco((x, -0.27, -0.12), c, 0.5, g)
    placa(0.62, 0.34, '#ffd21e', (0.45, -0.34, -0.68), g, 0.1, 0.03)
    texto('$60', 0.24, '#d8232a', (0.45, -0.4, -0.68), g)
    return g


def robot(loc, s=1.0):
    """Robot pintor (la «inteligencia artificial» de los letreros)."""
    g = vacio('robot', loc, escala=s)
    metal, osc = mat('#9fb3c8', 0.15, 0.6), mat('#4b5a70', 0.15)
    for x in (-0.18, 0.18):
        cono(0.09, 0.09, 0.4, osc, padre=g, loc=(x, 0, 0.2))
    caja(0.72, 0.5, 0.7, metal, padre=g, loc=(0, 0, 0.75), linea=0.035)
    caja(0.84, 0.62, 0.56, metal, padre=g, loc=(0, 0, 1.45), linea=0.035)
    caja(0.66, 0.02, 0.34, mat('#0f1c2c', 0.0), padre=g, loc=(0, -0.32, 1.47), linea=0.015)
    for x, z, r in ((-0.15, 1.5, 0.07), (0.16, 1.46, 0.1)):
        bola(r, mat('#35f0ff', 0.0, 1.0), s=(1, 0.3, 1), padre=g, loc=(x, -0.35, z), linea=0)
    cono(0.02, 0.02, 0.25, osc, padre=g, loc=(0, 0, 1.85), linea=0.012)
    bola(0.08, mat('#ff4a3c', 0.0), padre=g, loc=(0, 0, 2.0), linea=0.018)
    tubo([(0.36, 0, 0.95), (0.7, -0.1, 0.9), (0.85, -0.2, 1.25)], 0.07, osc, g)
    tubo([(-0.36, 0, 0.95), (-0.62, -0.1, 0.7), (-0.55, -0.2, 0.45)], 0.07, osc, g)
    cono(0.035, 0.035, 0.6, mat('#9a6430', 0.3), padre=g, loc=(0.9, -0.22, 1.45), rot=(0, 0.35, 0))
    cono(0.1, 0.02, 0.24, mat('#e8402f', 0.2), padre=g, loc=(1.04, -0.22, 1.84), rot=(0, 0.35, 0))
    return g


def bicho_viejo(loc, s=1.0):
    """Un «bug» jubilado: escarabajo con canas y bastón."""
    C = colores()
    g = vacio('bicho viejo', loc, escala=s)
    verde, osc = mat('#6aa331', 0.35), mat('#2f4a1c', 0.2)
    bola(0.52, verde, s=(1, 0.85, 1.05), padre=g, loc=(0, 0.1, 0.75), linea=0.032)
    tubo([(0, -0.34, 1.2), (0, -0.37, 0.75), (0, -0.28, 0.35)], 0.015, osc, g, False)
    for x, z in ((-0.28, 0.95), (0.3, 0.75), (-0.22, 0.52)):
        bola(0.09, osc, s=(1, 0.4, 1), padre=g, loc=(x, -0.33, z), linea=0)
    cab = vacio('cabeza bicho', (0, -0.15, 1.45), g)
    bola(0.36, C['piel'], padre=cab, linea=0.03)
    for x in (-1, 1):
        bola(0.04, C['negro'], padre=cab, loc=(x * 0.12, -0.34, 0.02), linea=0)
        cono(0.13, 0.13, 0.025, mat('#c9a227', 0.0), padre=cab, loc=(x * 0.13, -0.345, 0.02), rot=(math.pi / 2, 0, 0), linea=0.008)
        bola(0.125, mat('#bfe6ff', 0.0, 1.0), s=(0.85, 0.12, 0.85), padre=cab, loc=(x * 0.13, -0.355, 0.02), linea=0)
        bola(0.04, C['negro'], padre=cab, loc=(x * 0.13, -0.385, 0.02), linea=0)
        bola(0.09, mat('#e9e9ee', 0.3), s=(1.4, 0.7, 0.55), padre=cab, loc=(x * 0.14, -0.32, 0.18), linea=0.012)
        bola(0.11, mat('#e9e9ee', 0.3), s=(1.4, 0.7, 0.6), padre=cab, loc=(x * 0.1, -0.33, -0.16), linea=0.015)
        tubo([(x * 0.15, 0, 0.3), (x * 0.3, 0, 0.58), (x * 0.45, 0, 0.55)], 0.025, osc, cab)
        tubo([(x * 0.25, 0, 0.35), (x * 0.38, -0.1, 0.18), (x * 0.34, -0.15, 0.0)], 0.06, osc, g)
    tubo([(0.42, -0.1, 0.9), (0.66, -0.25, 0.78)], 0.055, osc, g)
    tubo([(0.6, -0.27, 0.86), (0.75, -0.3, 0.88), (0.74, -0.3, 0.7), (0.78, -0.3, 0.0)], 0.035, mat('#8a5528', 0.3), g)
    return g


# ---------------------------------------------------------------- lugares
def edificio(x, y, ancho, alto, color, luces=True, semilla=0):
    r = random.Random(semilla)
    caja(ancho, 1.6, alto, mat(color, 0.35, 0.6, 2), loc=(x, y, alto / 2), linea=0.06)
    caja(ancho + 0.2, 1.8, 0.22, mat('#f3ead8', 0.2), loc=(x, y, alto + 0.1), linea=0.04)
    columnas = max(2, int(ancho / 0.8))
    for i in range(columnas):
        for k in range(int((alto - 1.1) / 0.9)):
            vx = x - ancho / 2 + (i + 0.5) * ancho / columnas
            c = '#ffe08a' if luces and r.random() < 0.45 else '#5b6fa8'
            caja(0.4, 0.05, 0.5, mat(c, 0.1, 0.8), loc=(vx, y - 0.82, 1.4 + k * 0.9), linea=0.02)
    caja(ancho * 0.8, 0.3, 0.14, mat(r.choice(['#e8402f', '#2fb8c4', '#ffd21e']), 0.2), loc=(x, y - 0.9, 0.95), linea=0.025)


def palmera(x, y, s=1.0, giro=0.12):
    tubo([(x, y, 0), (x + giro * s, y, 1.2 * s), (x + giro * 3 * s, y, 2.6 * s)], 0.11 * s, mat('#8a5a2e', 0.45))
    cima = (x + giro * 3 * s, y, 2.6 * s)
    hoja = mat('#2f9148', 0.4)
    for dx, dz in ((-1.1, -0.15), (-0.75, 0.45), (0, 0.65), (0.8, 0.45), (1.15, -0.15)):
        tubo([cima, (cima[0] + dx * 0.55 * s, y, cima[2] + (dz * 0.6 + 0.28) * s), (cima[0] + dx * s, y, cima[2] + dz * s)], 0.08 * s, hoja)
    bola(0.16 * s, mat('#7a4a24', 0.2), loc=cima)


def ciudad():
    """Calle al atardecer: edificios de colores, palmeras, acera, farolas y sol."""
    cielo('#ffd28a', '#ff7f7f', '#4c3b8f')
    sol(2.3, (1, 0.82, 0.66))
    suelo('#4a4652', ondas=0.0)
    caja(60, 3.2, 0.12, mat('#c9bfae', 0.35, 0.65, 3), loc=(0, 5.0, 0.04), linea=0.02)
    for x in range(-14, 15, 2):
        caja(1.0, 0.14, 0.02, mat('#ffd75a', 0.1), loc=(x, 0.9, 0.02), linea=0)
    for i, (x, w, h, c) in enumerate(((-7.2, 3.0, 5.5, '#2fb3a6'), (-3.9, 2.8, 4.0, '#e56b8f'), (-0.7, 3.0, 6.4, '#f0a04b'),
                                      (2.6, 2.7, 4.6, '#7d6bd6'), (5.9, 3.2, 5.8, '#4fa3e0'))):
        edificio(x, 8.4, w, h, c, semilla=i)
    r = random.Random(7)
    for x in range(-24, 25, 3):
        caja(2.2, 0.5, r.uniform(7, 13), mat('#7a4f87', 0.3, 0.75, 1), loc=(x, 26, 4), linea=0.08)
    bola(3.6, mat('#fff0a0', 0.0, 1.0), s=(1, 0.1, 1), loc=(5, 34, 12), linea=0)
    palmera(-2.4, 5.2, 1.2, 0.14)
    palmera(2.7, 5.6, 1.35, -0.13)
    for x in (-4.6, 4.4):
        cono(0.06, 0.06, 2.4, mat('#2b2b38', 0.2), loc=(x, 3.8, 1.2))
        bola(0.2, mat('#fff2a8', 0.0, 1.0), loc=(x, 3.8, 2.45))
    cono(0.17, 0.17, 0.55, mat('#e8402f', 0.3), loc=(1.5, 3.9, 0.36))
    bola(0.19, mat('#e8402f', 0.3), loc=(1.5, 3.9, 0.66))


def rio():
    """Río ancho con dos orillas, montañas y los extremos de un puente que no se ve. Devuelve animar(t)."""
    cielo('#cfe6f2', '#8fb8d8', '#3d5f8e')
    sol(2.0)
    montanas('#7f9fbd', '#5e7fa6', nieve=False, semilla=4)
    suelo('#2f7fc4', ondas=0.05, nombre='agua')
    r = random.Random(11)
    for lado in (-1, 1):
        caja(6, 40, 1.0, mat('#7c9a3c', 0.4, 0.6, 2), loc=(lado * 6.0, 8, 0.3), linea=0.05)
        caja(0.5, 40, 0.85, mat('#a97c4c', 0.45, 0.6, 3), loc=(lado * 2.9, 8, 0.25), linea=0.04)
        # arranque del puente en cada orilla: aquí se corta y queda el vacío
        caja(1.3, 1.7, 0.2, mat('#8b8d96', 0.35), loc=(lado * 2.7, 0, 1.05), linea=0.04)
        for y in (-0.85, 0.85):
            cono(0.07, 0.07, 0.65, mat('#e8402f', 0.2), loc=(lado * 2.15, y, 1.45))
            tubo([(lado * 2.15, y, 1.72), (lado * 3.3, y, 1.72)], 0.05, mat('#e8402f', 0.2))
        for _ in range(14):
            arbol(lado * r.uniform(4.2, 8), r.uniform(3, 24), r.uniform(0.6, 1.1))
    for _ in range(70):
        caja(r.uniform(0.25, 0.8), 0.05, 0.015, mat('#bfe4ff', 0.0, 0.9), loc=(r.uniform(-2.8, 2.8), r.uniform(-6, 16), 0.12), linea=0)
    for x in (-1.75, -0.875, 0.0, 0.875, 1.75):  # donde debería estar el puente: solo rayitas
        caja(0.45, 0.04, 0.04, mat('#ffffff', 0.0, 1.0), loc=(x, -0.85, 1.12), linea=0)
    return nubes('#eef4ff')


def lluvia(n=640, hueco=(-2.6, 2.6), semilla=5):
    """Rayas blancas gruesas. Sobre el agua (hueco) casi no caen: desaparecen."""
    r = random.Random(semilla)
    blanco = mat('#f4f8ff', 0.0, 1.0)
    gotas = []
    while len(gotas) < n:
        x, y, z = r.uniform(-7, 7), r.uniform(-5, 6), r.uniform(0, 8)
        if hueco[0] < x < hueco[1] and z < 3.4:
            continue
        gotas.append((caja(0.028, 0.028, r.uniform(0.35, 0.75), blanco, loc=(x, y, z), rot=(0, 0.2, 0), linea=0), z))

    def animar(t):
        for o, z in gotas:
            nuevo = (z - t * 9) % 8
            o.location.z = nuevo
            o.hide_render = hueco[0] < o.location.x < hueco[1] and nuevo < 3.4
    return animar


def tienda(letrero=True):
    """Tienda de juegos por dentro: pared, estantes con cajas, mostrador y letrero."""
    estudio('#2c2650', '#3b3370', '#251f45')
    caja(14, 0.3, 11, mat('#5a4a8c', 0.4, 0.65, 2), loc=(0, 2.4, 4), linea=0)
    suelo('#8a5a3a', y0=-8, y1=2.4, ancho=16, ondas=0.0)
    for x in range(-7, 8):
        caja(0.03, 10, 0.01, mat('#6b4128', 0.2), loc=(x * 0.7, -3, 0.015), linea=0)
    r = random.Random(2)
    for z in (0.9, 2.5, 4.1):
        caja(7.4, 0.75, 0.14, mat('#c98a4b', 0.4, 0.6, 3), loc=(0, 1.9, z), linea=0.03)
        x = -3.3
        while x < 3.4:
            if not (abs(x) < 1.0 and z == 2.5):
                h = r.uniform(0.8, 1.15)
                caja(0.28, 0.5, h, mat(r.choice(['#e8402f', '#2fb8c4', '#ffd21e', '#5aa13c', '#e56b8f']), 0.35), loc=(x, 1.9, z + 0.07 + h / 2), linea=0.025)
            x += r.uniform(0.34, 0.55)
    if letrero:
        placa(2.6, 0.7, '#2fb8c4', (0, 2.1, 6.0))
        texto('TIENDA PC', 0.38, '#ffffff', (0, 2.0, 6.0))


def consola_vieja(loc):
    g = vacio('consola vieja', loc, escala=0.8)
    gris, osc = pixelado('#8f93a3', 0.07, 0.3), pixelado('#3d4050', 0.07, 0.4)
    caja(0.95, 0.6, 0.24, gris, padre=g, loc=(0, 0, 0.12))
    cono(0.2, 0.2, 0.04, osc, lados=10, padre=g, loc=(-0.12, 0, 0.26))
    bola(0.04, mat('#46e06a', 0.0, 1.0), padre=g, loc=(0.36, -0.31, 0.14), linea=0)
    tubo([(-0.2, -0.3, 0.1), (0.1, -0.7, 0.04), (0.55, -0.75, 0.05)], 0.025, osc, g)
    caja(0.42, 0.2, 0.1, osc, padre=g, loc=(0.75, -0.75, 0.08))


def destellos(puntos):
    amarillo = mat('#fff6a0', 0.0, 1.0)
    for x, z in puntos:
        for rot in (0, math.pi / 2):
            bola(0.14, amarillo, s=(0.16, 0.1, 1), loc=(x, 0.4, z), rot=(0, rot, 0), linea=0.012)


# ---------------------------------------------------------------- gente y piezas de las tomas
def persona(loc, ropa, gesto='feliz', pelo='#3a2416', s=1.0, pant='#34507d', corbata=False):
    """Persona común del canal: cabeza blanca, ropa de color."""
    C = colores()
    P = vacio('persona', loc, escala=s)
    for x in (-0.15, 0.15):
        cono(0.09, 0.09, 0.4, mat(pant, 0.2), padre=P, loc=(x, 0, 0.22))
        bola(0.13, C['cuero'], s=(1, 1.35, 0.75), padre=P, loc=(x, -0.05, 0.07), linea=0.022)
    cuerpo = vacio('cuerpo', (0, 0, 0), P)
    cono(0.4, 0.25, 0.62, mat(ropa, 0.25), padre=cuerpo, loc=(0, 0, 0.68), linea=0.03)
    if corbata:
        caja(0.2, 0.04, 0.4, mat('#ffffff', 0.0, 0.9), padre=cuerpo, loc=(0, -0.34, 0.74), linea=0.012)
        caja(0.08, 0.04, 0.36, mat('#d8232a', 0.1), padre=cuerpo, loc=(0, -0.375, 0.72), linea=0.012)
    cab = vacio('cabeza persona', (0, 0, 1.0), cuerpo)
    bola(0.46, C['piel'], padre=cab, loc=(0, 0, 0.42), linea=0.032)
    cara(cab, C, gesto=gesto)
    pelo_corto(cab, C, mat(pelo, 0.3))
    for lado, nombre in ((-1, 'izq'), (1, 'der')):
        brazo(cuerpo, C, lado, (lado * 0.34, -0.18, -0.22), mat(ropa, 0.25), 'brazo ' + nombre)
    return P


def anillo(loc, r, color, grosor=0.05, padre=None, sz=1.0):
    pts = [(loc[0] + r * math.cos(a * math.pi / 8), loc[1], loc[2] + r * sz * math.sin(a * math.pi / 8)) for a in range(17)]
    g = vacio('anillo', (0, 0, 0), padre)
    tubo(pts, grosor, mat(color, 0, 0.9), g)
    return g


def carpeta_archivo(loc, color='#ffd21e', s=1.0):
    g = vacio('carpeta', loc, escala=s)
    caja(0.8, 0.1, 0.55, mat(color, 0.25), padre=g)
    caja(0.32, 0.1, 0.12, mat(color, 0.25), padre=g, loc=(-0.2, 0, 0.32))
    placa(0.4, 0.22, '#ffffff', (0.05, -0.08, -0.04), g, 0.05, 0.02)
    return g


def tomate(loc, s=1.0):
    g = vacio('tomate', loc, escala=s)
    bola(0.18, mat('#e8321f', 0.15), s=(1.1, 1, 0.9), padre=g)
    tubo([(0, 0, 0.15), (0.03, 0, 0.25)], 0.025, mat('#3c8a2a', 0.1), g)
    return g


def mancha(loc, s=1.0):
    g = vacio('mancha', loc, escala=s)
    rojo = mat('#d92a18', 0.2)
    bola(0.28, rojo, s=(1, 0.2, 0.9), padre=g, linea=0.015)
    for a, d, r in ((0.3, 0.34, 0.08), (2.1, 0.38, 0.06), (3.8, 0.33, 0.09), (5.3, 0.4, 0.05)):
        bola(r, rojo, s=(1, 0.2, 1), padre=g, loc=(d * math.cos(a), 0, d * math.sin(a)), linea=0.012)
    tubo([(0.05, 0, -0.1), (0.07, 0, -0.55)], 0.05, rojo, g, False)
    return g


def regalo(loc, color, cinta='#ffd21e', s=1.0):
    g = vacio('regalo', loc, escala=s)
    caja(0.8, 0.6, 0.7, mat(color, 0.3), padre=g, linea=0.03)
    caja(0.16, 0.64, 0.72, mat(cinta, 0.1), padre=g, linea=0.012)
    for x in (-0.14, 0.14):
        anillo((x, -0.1, 0.47), 0.13, cinta, 0.04, g, 0.8)
    return g


def pato(loc, s=1.0):
    g = vacio('pato', loc, escala=s)
    am, C = mat('#ffd21e', 0.2), colores()
    bola(0.42, am, s=(1.2, 0.9, 0.75), padre=g, loc=(0, 0, 0.25))
    bola(0.27, am, padre=g, loc=(0.3, 0, 0.72))
    bola(0.13, mat('#ff8a1e', 0.1), s=(1.5, 1, 0.55), padre=g, loc=(0.6, 0, 0.68), linea=0.018)
    for x in (0.28, 0.47):
        caja(0.17, 0.03, 0.11, C['negro'], padre=g, loc=(x, -0.27, 0.8), linea=0)
    caja(0.36, 0.03, 0.025, C['negro'], padre=g, loc=(0.37, -0.28, 0.83), linea=0)
    cono(0.0, 0.17, 0.3, am, padre=g, loc=(-0.52, 0, 0.42), rot=(0, -0.9, 0))
    return g


def poof(loc, n=9):
    """Nube de humo para cuando algo desaparece. Devuelve animar(t, inicio)."""
    bolas = [bola(0.32, mat('#f2efff', 0.1, 0.85), loc=loc, linea=0.03) for _ in range(n)]

    def animar(t, a):
        p = (t - a) / 0.7
        for i, b in enumerate(bolas):
            ang = i * 2 * math.pi / n
            d = 0.25 + 1.15 * suave(0, 1, p)
            b.location = (loc[0] + d * math.cos(ang), loc[1] - 0.2, loc[2] + d * math.sin(ang))
            esc(b, 0.001 if p <= 0 or p >= 1 else (1 - p) * 1.4 + 0.2)
    return animar


def cartel3d(txt, tam, fondo, color, loc, ancho, alto):
    g = vacio('cartel3d', loc)
    placa(ancho, alto, fondo, (0, 0, 0), g)
    texto(txt, tam, color, (0, -0.14, 0), g)
    return g


def ver(o, a, t, base=1.0, dura=0.3):
    esc(o, max(0.001, pop(a, t, dura) * base))


def nuevos(fn, *args):
    """Mete en un grupo lo que crea fn(), para moverlo junto."""
    antes = set(bpy.context.scene.collection.objects)
    fn(*args)
    g = vacio('grupo')
    for o in set(bpy.context.scene.collection.objects) - antes:
        if o is not g and o.parent is None:
            o.parent = g
    return g


# ---------------------------------------------------------------- tomas (segundos de la voz)
def t_gancho():
    """Sesenta dólares por tres juegos clásicos…"""
    tienda(letrero=False)
    r = rayos((0, 2.0, 2.9), '#8a72d6', 16, 5.0)
    c = caja_juego((0, 0.2, 2.95), 1.35)
    ds = [disco((0, 0, 1.4), col, 0.85) for col in ('#2f8a3a', '#d63a8c', '#2f6fd0')]

    def animar(t, u):
        r.rotation_euler.y = t * 0.3
        c.rotation_euler.z = 0.13 * math.sin(t * 2.0)
        c.location.z = 2.95 + 0.07 * math.sin(t * 2.6)
        for i, d in enumerate(ds):
            p = suave(1.24 + i * 0.16, 1.7 + i * 0.16, t)
            d.location = ((i - 1) * 1.15 * p, -1.1 * p - 0.05, 2.7 - 2.15 * p + 0.5 * math.sin(math.pi * p))
            d.rotation_euler.y = t * 2.5 + i
            esc(d, 0.001 if p <= 0 else 0.85)
    return camara((0.5, -11.6, 3.0), (0, -10.0, 2.9), (0, 0, 2.45), (0, 0, 2.35)), animar


def t_desaparece():
    """…y al día siguiente desaparecieron de la tienda."""
    tienda()
    c = caja_juego((0, 0.2, 2.55), 1.4)
    d1 = cartel3d('DÍA 1', 0.42, '#ffffff', '#2b2b38', (-1.05, -0.8, 4.75), 1.7, 0.8)
    d2 = cartel3d('DÍA 2', 0.42, '#ffffff', '#d8232a', (-1.05, -0.8, 4.75), 1.7, 0.8)
    humo = poof((0, -0.2, 2.55))
    hueco = [caja(0.35, 0.06, 0.07, mat('#ffffff', 0, 1.0), loc=(x, 0.4, z), linea=0) for x in (-0.75, -0.25, 0.25, 0.75) for z in (1.3, 3.85)]
    duda = texto('?', 1.9, '#ffd21e', (0, -0.4, 2.55))
    yo = persona((1.25, -1.2, 0), '#e8a317', 'susto', s=0.95)

    def animar(t, u):
        esc(d1, 1.0 if t < 2.85 else 0.001)
        ver(d2, 2.85, t)
        se_va = suave(3.14, 3.36, t)
        esc(c, max(0.001, 1.4 * (1 - se_va)))
        c.rotation_euler.z = se_va * 6
        humo(t, 3.2)
        for h in hueco:
            esc(h, 1.0 if t > 3.4 else 0.001)
        ver(duda, 3.85, t)
        duda.rotation_euler.y = 0.15 * math.sin(t * 4)
        vivo(yo, t, 2, -0.35)
        yo.location.z = 0.28 * math.sin(math.pi * suave(3.3, 3.75, t))
        brazo_de(yo, 'der', 0, -1.7 * suave(3.3, 3.6, t))
        brazo_de(yo, 'izq', 0, 1.7 * suave(3.3, 3.6, t))
    return camara((0, -10.6, 3.0), (-0.1, -11.2, 3.0), (0, 0, 2.3)), animar


def t_noviembre():
    """Noviembre de 2021: llega la versión «definitiva»."""
    estudio('#241a4a', '#3d2c78', '#161033', 2.1)
    suelo('#4b3a86', -8, 6, 20, 0, 0)
    r = rayos((0, 2, 2.4), '#6a52b8', 18, 11)
    cal = vacio('calendario', (0, 0.6, 4.3))
    placa(2.7, 1.7, '#ffffff', (0, 0, 0), cal)
    placa(2.7, 0.52, '#d8232a', (0, -0.08, 0.62), cal)
    texto('NOVIEMBRE', 0.3, '#ffffff', (0, -0.24, 0.62), cal)
    anio = texto('2021', 0.78, '#2b2b38', (0, -0.18, -0.22), cal)
    for x in (-0.85, 0.85):
        anillo((x, -0.2, 0.93), 0.14, '#9aa0ad', 0.045, cal)
    c = caja_juego((0, 0, 1.6), 1.15)
    palabra = texto('«DEFINITIVA»', 0.42, '#ffe14d', (0, -0.8, 3.05))
    brillos = nuevos(destellos, ((-1.35, 2.35), (1.35, 2.1), (-1.2, 0.75), (1.4, 0.8), (0.9, 2.9)))
    brillos.location.y = -1.1

    def animar(t, u):
        r.rotation_euler.y = t * 0.22
        ver(cal, 4.78, t)
        ver(anio, 5.44, t)
        cae = suave(6.15, 6.75, t)
        c.location.z = 8 - 6.4 * cae + 0.22 * math.sin(math.pi * suave(6.75, 7.05, t))
        c.rotation_euler.z = (1 - cae) * 3.5 + 0.1 * math.sin(t * 2.4)
        ver(palabra, 7.3, t)
        esc(brillos, 1.0 if t > 7.32 else 0.001)
    return camara((0, -11.0, 2.9), (0, -10.2, 2.8), (0, 0, 2.15)), animar


def t_consolas():
    """…de tres GTA de PlayStation 2."""
    estudio('#10243f', '#1f4772', '#0b172c', 2.2)
    suelo('#5a4632', -8, 6, 20, 0, 0)
    r = rayos((0, 2, 2.6), '#2f6aa8', 16, 11)
    tele = vacio('tele', (0, 1.2, 3.3))
    caja(2.7, 0.9, 2.1, mat('#6b6f7d', 0.3), padre=tele, linea=0.05)
    caja(2.3, 0.05, 1.7, pixelado('#5aa8d8', 0.14, 0.5), padre=tele, loc=(0, -0.47, 0), linea=0.015)
    texto('PS2', 0.55, '#ffffff', (0, -0.55, 0), tele)
    mesa = vacio('mesa', (0, -0.2, 0))
    caja(3.6, 1.4, 0.8, mat('#8a5a30', 0.4), padre=mesa, loc=(0, 0, 0.4))
    cons = nuevos(consola_vieja, (0, 0, 0))
    cons.parent, cons.location, cons.scale = mesa, (-0.25, 0, 0.82), (1.7, 1.7, 1.7)
    ds = [disco((0, -0.6, 0), col, 1.0) for col in ('#2f8a3a', '#d63a8c', '#2f6fd0')]
    nums = [texto(str(i + 1), 0.42, '#ffffff', (0, -0.8, 0)) for i in range(3)]

    def animar(t, u):
        r.rotation_euler.y = t * 0.2
        for i, d in enumerate(ds):
            a = 8.1 + i * 0.2
            cae = suave(9.2 + i * 0.14, 9.6 + i * 0.14, t)
            x = (i - 1) * 1.12
            d.location = (x * (1 - cae) - 0.45 * cae, -0.6, (5.25 - 0.15 * math.sin(t * 4 + i)) * (1 - cae) + 1.3 * cae)
            d.rotation_euler.y = t * 1.8
            d.rotation_euler.x = cae * 1.45
            ver(d, a, t, 1.0 - 0.35 * cae)
            nums[i].location = (x, -0.75, 4.55)
            ver(nums[i], a, t, 1.0 - cae)
        mesa.location.z = -3 + 3 * suave(8.85, 9.15, t)
    return camara((0, -11.4, 3.2), (0, -10.4, 3.0), (0, 0, 2.9)), animar


def t_antes():
    """A la izquierda, el original. A la derecha, la versión «definitiva»."""
    estudio('#3a2f55', '#6c5a9c', '#2a2342')
    caja(6, 0.2, 14, pixelado('#6f7f5a', 0.22, 0.5), loc=(-3.02, 2.0, 3), linea=0)
    caja(6, 0.2, 14, mat('#35b6d8', 0.15, 0.8, 1), loc=(3.02, 2.0, 3), linea=0)
    caja(0.07, 0.3, 14, tinta_plana(), loc=(0, 1.7, 3), linea=0)
    suelo('#3b3450', y0=-8, y1=1.9, ancho=14, ondas=0.0)
    consola_vieja((-1.15, -1.4, 0))
    brillos = nuevos(destellos, ((1.6, 2.5), (0.35, 2.3), (1.55, 0.35), (0.3, 0.5)))
    viejo = tipo_viejo((-0.92, 0, 0), 1.05)
    nuevo = tipo_derretido((0.92, 0, 0), 1.05)
    a = texto('ORIGINAL', 0.3, '#ffffff', (-0.92, 0, 3.0))
    b = texto('DEFINITIVA', 0.28, '#ffe14d', (0.92, 0, 3.0))
    tapa = caja(1.9, 0.1, 9, mat('#1c1830', 0.3), loc=(1.0, -0.9, 3), linea=0.02)

    def animar(t, u):
        ver(viejo, 10.3, t, 1.05)
        viejo.rotation_euler.z = 0.1 * math.sin(t * 2.2)
        ver(a, 11.1, t)
        tapa.location.z = 3 + 9 * suave(12.0, 12.4, t)
        nuevo.location.z = 0.16 * math.sin(math.pi * suave(12.2, 12.7, t))
        for cab in hijos(nuevo, 'cabeza'):
            cab.rotation_euler.y = 0.07 * math.sin(t * 3)
        ver(b, 13.2, t)
        esc(brillos, 1.0 if t > 13.24 else 0.001)
    return camara((0, -10.2, 1.9), (0, -9.4, 1.8), (0, 0, 1.45)), animar


def t_plastilina():
    """Los personajes parecían muñecos de plastilina derretidos."""
    estudio('#35b6d8', '#58cbe6', '#2a7fb0')
    r = rayos((0, 2.5, 1.7), '#7fdcf0', 16, 10)
    yo = tipo_derretido((0, 0, 0))
    base = [(g, g.location.copy()) for g in hijos(yo, 'gota')]
    cols = ('#e8402f', '#ffd21e', '#2fae5a', '#7d4bd6', '#ff8a1e')
    bolitas = [bola(0.11, mat(c, 0.35), s=(1.4, 1, 0.65), loc=(x * 0.6, -0.2, 0.08), linea=0.018) for c, x in zip(cols, (-1.15, -0.65, 0.05, 0.7, 1.2))]

    def animar(t, u):
        r.rotation_euler.y = t * 0.15
        estira = suave(14.6, 17.0, t)
        for g, p in base:
            g.location.z = p.z - 0.32 * estira
            g.scale.z = 1 + 0.9 * estira
        for cab in hijos(yo, 'cabeza'):
            cab.rotation_euler.y = 0.05 * math.sin(t * 2.4) + 0.09 * estira
            cab.scale.z = 1 - 0.07 * suave(16.35, 16.9, t)
        for i, b in enumerate(bolitas):
            ver(b, 15.85 + i * 0.08, t)
    return camara((0, -7.2, 1.7), (0.1, -4.9, 1.65), (0, 0, 1.2), (0.05, 0, 1.55)), animar


def t_lluvia():
    """La lluvia era tan espesa que no se veía nada…"""
    ciudad()
    cono(0.13, 0.13, 3.6, mat('#2b2b38', 0.2), loc=(1.35, 0.4, 1.8))
    bola(0.28, mat('#fff2a8', 0.0, 1.0), loc=(1.35, 0.4, 3.7))
    c = coche((-4, 0.4, 0), '#d8392b', 0.85)
    llueve = lluvia(1100, hueco=(90, 91), semilla=9)
    pum = rayos((0.9, -0.4, 1.0), '#ffd21e', 10, 1.0)
    estrellas = [texto('*', 0.8, '#ffd21e', (0.2 + i * 0.45, -0.5, 1.8)) for i in range(3)]

    def animar(t, u):
        llueve(t)
        p = min(1, max(0, (t - 17.2) / 1.3))
        golpe = max(0.0, 1 - (t - 18.5) * 3) if t >= 18.5 else 0.0
        c.location.x = -4 + 4.2 * p - 0.25 * suave(18.5, 18.9, t)
        c.rotation_euler.y = -0.22 * golpe * math.sin(t * 40)
        esc(pum, 0.9 if 18.5 <= t < 18.85 else 0.001)
        for i, e in enumerate(estrellas):
            ver(e, 18.55 + i * 0.08, t)
            e.location.z = 1.8 + 0.15 * math.sin(t * 8 + i * 2)
    return camara((0, -11.0, 2.5), (0, -10.2, 2.4), (0, 0, 2.9)), animar


def t_agua():
    """…menos sobre el agua, donde desaparecía."""
    rio()
    llueve = lluvia(900)
    p = pato((0, -3.0, 0.1), 1.25)

    def animar(t, u):
        llueve(t)
        p.location.x = -0.5 + 0.35 * (t - 19.45)
        p.location.z = 0.1 + 0.05 * math.sin(t * 3)
        p.rotation_euler.y = 0.05 * math.sin(t * 2.3)
    return camara((0, -17.5, 4.6), (0, -15.0, 3.6), (0, 0, 1.9), (0, -1.0, 1.4)), animar


def t_puente():
    """En San Andreas, un puente era invisible… pero se podía cruzar."""
    nub = rio()
    c = coche((-4.4, 0, 1.12), '#d8392b', 0.95)
    chofer = persona((0, 0, 0), '#e8a317', 'susto', s=0.55)
    chofer.parent, chofer.location = c, (0.05, 0, 0.75)
    rayas = [caja(0.45, 0.04, 0.05, mat('#ffe14d', 0.0, 1.0), loc=(x, y, 1.1), linea=0) for x in (-1.75, -0.875, 0.0, 0.875, 1.75) for y in (-0.9, 0.9)]
    duda = texto('?', 1.5, '#ffd21e', (0, -0.3, 3.7))

    def animar(t, u):
        nub(t)
        c.location.x = -4.4 + 8.4 * suave(22.1, 25.2, t)
        c.location.z = 1.12 + 0.03 * math.sin(t * 17)
        vivo(chofer, t)
        brillo = t > 23.4 and int(t * 5) % 2 == 0
        for x in rayas:
            esc(x, 1.0 if brillo else 0.001)
        ver(duda, 23.44, t, 1.0 - suave(24.2, 24.4, t))
    return camara((0, -18.5, 4.6), (0, -16.5, 4.1), (0, 0, 1.9)), animar


def _letrero():
    ciudad()
    g = vacio('letrero', (0, 1.6, 3.35))
    placa(3.0, 1.35, '#fff3d6', (0, 0, 0), g)
    a = texto('PANDERÍA', 0.44, '#d8232a', (0, -0.12, 0.27), g)
    b = texto('PAN CALIETNE', 0.29, '#2b2b38', (0, -0.12, -0.27), g)
    for x in (-1.15, 1.15):
        cono(0.06, 0.06, 2.8, mat('#2b2b38', 0.2), loc=(x, 1.65, 1.4))
    return g, a, b


def t_robot():
    """Los letreros, mejorados con inteligencia artificial…"""
    g, a, b = _letrero()
    bot = robot((-0.75, -0.2, 0), 1.15)
    ia = cartel3d('IA', 0.55, '#35f0ff', '#0f1c2c', (-0.9, -0.5, 4.75), 1.2, 0.8)
    puntos = [bola(0.07, mat(c, 0.0, 1.0), loc=(0.55, 0.9, 3.2)) for c in ('#d8232a', '#2b2b38', '#d8232a', '#ff8a1e', '#2b2b38', '#d8232a')]

    def animar(t, u):
        ver(g, 25.2, t)
        ver(a, 26.0, t)
        ver(b, 26.9, t)
        bot.rotation_euler.y = 0.07 * math.sin(t * 7)
        bot.location.z = 0.05 * abs(math.sin(t * 5))
        ver(ia, 27.04, t)
        for i, p in enumerate(puntos):
            q = (t * 1.6 + i / 6) % 1
            p.location = (0.35 + q * 1.1 + 0.15 * math.sin(i), 0.7, 2.35 + q * 1.1 + 0.35 * math.sin(math.pi * q))
            esc(p, 0.001 + math.sin(math.pi * q))
    return camara((0, -11.0, 2.7), (-0.2, -10.0, 2.7), (0, 0, 2.15)), animar


def t_faltas():
    """…salieron con faltas de ortografía."""
    g, a, b = _letrero()
    r1 = anillo((-0.62, -0.28, 0.27), 0.42, '#ff2a1e', 0.045, g, 0.75)
    r2 = anillo((0.62, -0.28, -0.27), 0.42, '#ff2a1e', 0.045, g, 0.6)
    yo = persona((0.95, -0.8, 0), '#2fb8c4', 'susto', s=1.0)

    def animar(t, u):
        ver(r1, 28.75, t)
        ver(r2, 29.25, t)
        vivo(yo, t, 0, -0.4)
        brazo_de(yo, 'izq', 0, 2.3 * suave(28.7, 29.0, t))
    return camara((0, -8.6, 2.9), (0, -7.6, 3.0), (0, 0, 2.9), (0, 0, 3.0)), animar


def t_bicho():
    """Y fallos de los juegos originales seguían ahí, casi veinte años después."""
    ciudad()
    b = bicho_viejo((3, -0.6, 0), 1.35)
    chicos = [bicho_viejo((x, 1.2, 0), 0.65) for x in (-1.35, 1.35)]

    def animar(t, u):
        p = suave(30.0, 31.6, t)
        b.location.x = 3.2 * (1 - p)
        b.location.z = 0.11 * abs(math.sin(t * 8)) * (1 - p) + 0.02 * math.sin(t * 3)
        b.rotation_euler.y = 0.09 * math.sin(t * 8) * (1 - p)
        for cab in hijos(b, 'cabeza bicho'):
            cab.rotation_euler.y = 0.08 * math.sin(t * 2.2)
        for i, c in enumerate(chicos):
            ver(c, 31.7 + i * 0.25, t, 0.65)
            c.location.z = 0.06 * abs(math.sin(t * 4 + i * 2))
    return camara((0, -11.2, 2.5), (0, -9.6, 2.4), (0, 0, 2.2)), animar


def _marcador(z=4.35):
    g = vacio('marcador', (0, 0.9, z))
    placa(3.0, 1.7, '#1d1d2b', (0, 0, 0), g)
    texto('NOTA', 0.28, '#ffffff', (0, -0.16, 0.56), g)
    texto('0,5 / 10', 0.6, '#ff3b30', (0, -0.16, -0.12), g)
    return g


def t_nota():
    """Los jugadores le dieron un 0,5 de 10…"""
    estudio('#3a1c32', '#6c2f4a', '#241020', 2.2)
    suelo('#4a3040', -8, 8, 24, 0, 0)
    gente = []
    for x, y, c, pelo in ((-1.3, 1.1, '#2fb8c4', '#222222'), (0.0, 1.5, '#5aa13c', '#c9872f'), (1.3, 1.1, '#7d4bd6', '#3a2416'),
                          (-0.75, -0.5, '#e56b8f', '#8a3a1a'), (0.75, -0.5, '#f0a04b', '#111111')):
        gente.append(persona((x, y, 0), c, 'enojo', pelo))
    m = _marcador(4.55)
    tomates = [tomate((0, 0, 0), 1.15) for _ in range(5)]
    manchas = [mancha((x, 0.6, z), 0.8) for x, z in ((-1.15, 5.0), (1.1, 4.1), (-0.9, 4.0), (1.2, 5.1), (0.05, 3.85))]

    def animar(t, u):
        for i, g in enumerate(gente):
            ver(g, 33.75 + i * 0.1, t)
            g.location.z = 0.12 * abs(math.sin(t * 6 + i * 1.3))
            brazo_de(g, 'der', 0, -2.2 - 0.5 * math.sin(t * 7 + i))
        m.location.z = 9 - 4.45 * suave(34.95, 35.3, t)
        for i, tm in enumerate(tomates):
            a = 35.35 + i * 0.12
            q = min(1, max(0, (t - a) / 0.28))
            o = gente[i].location
            fin = manchas[i].location
            tm.location = (o.x + (fin.x - o.x) * q, o.y + (0.5 - o.y) * q, 1.6 + (fin.z - 1.6) * q + 0.5 * math.sin(math.pi * q))
            tm.rotation_euler.y = t * 9
            esc(tm, 1.15 if 0 < q < 1 else 0.001)
            ver(manchas[i], a + 0.28, t, 0.8, 0.2)
    return camara((0, -11.2, 3.1), (0, -10.2, 2.9), (0, 0, 2.45)), animar


def t_bajas():
    """…una de las notas más bajas de la historia."""
    estudio('#241020', '#4a1c32', '#140a14', 2.2)
    suelo('#33202c', -8, 8, 24, 0, 0)
    _marcador(3.2)
    for x, z in ((-1.15, 3.65), (1.1, 2.75), (-0.9, 2.65)):
        mancha((x, 0.6, z), 0.8)
    barras = []
    for x, h, c in ((-1.2, 1.9, '#5aa13c'), (-0.4, 1.55, '#ffd21e'), (0.4, 1.2, '#ff8a1e'), (1.2, 0.2, '#ff3b30')):
        barras.append((caja(0.6, 0.5, h, mat(c, 0.3), loc=(x, 0, h / 2), linea=0.03), h))
    flecha = vacio('flecha', (1.2, -0.3, 2.2))
    caja(0.24, 0.1, 0.65, mat('#ff3b30', 0.1), padre=flecha, loc=(0, 0, 0.3))
    cono(0.38, 0.0, 0.5, mat('#ff3b30', 0.1), lados=4, padre=flecha, loc=(0, 0, -0.2), rot=(math.pi, 0, 0))

    def animar(t, u):
        for i, (o, h) in enumerate(barras):
            p = max(0.01, suave(36.35 + i * 0.22, 36.75 + i * 0.22, t))
            o.scale.z = p
            o.location.z = h * p / 2
        ver(flecha, 37.15, t)
        flecha.location.z = 2.3 - 1.35 * suave(37.2, 37.75, t) + 0.07 * math.sin(t * 8)
    return camara((0, -11.0, 3.2), (0.25, -9.8, 3.0), (0, 0, 1.8)), animar


def t_retirado():
    """En PC, Rockstar lo retiró…"""
    tienda()
    c = caja_juego((0, 0.2, 2.55), 1.2)
    reja = vacio('reja', (0, -0.7, 9))
    for k in range(13):
        caja(4.4, 0.12, 0.3, mat('#8d93a3', 0.35), padre=reja, loc=(0, 0, k * 0.34 - 2.0), linea=0.025)
    cerrado = cartel3d('CERRADO', 0.5, '#d8232a', '#ffffff', (0, -1.1, 2.7), 2.9, 1.0)
    jefe = persona((-0.95, -1.6, 0), '#2b2b38', 'enojo', '#6b6b70', 0.9, '#2b2b38', corbata=True)

    def animar(t, u):
        c.rotation_euler.z = 0.1 * math.sin(t * 2)
        reja.location.z = 9 - 6.4 * suave(39.65, 40.1, t)
        esc(c, 1.2 if t < 40.15 else 0.001)
        ver(cerrado, 40.1, t)
        cerrado.rotation_euler.y = 0.1 * math.sin((t - 40.1) * 12) * max(0, 1 - (t - 40.1) * 2)
        vivo(jefe, t, 0, 0.3)
        brazo_de(jefe, 'der', 0, -2.4 * suave(39.45, 39.75, t) * (1 - suave(40.1, 40.4, t)))
    return camara((0, -11.4, 3.0), (0, -10.6, 3.0), (0, 0, 3.05)), animar


def t_archivos():
    """…dentro había archivos que no debían estar."""
    estudio('#10131f', '#232a45', '#0a0c14', 2.2)
    suelo('#262a3a', -8, 8, 24, 0, 0)
    r = rayos((0, 2, 2.2), '#ffd86b', 16, 4.5)
    c = caja_juego((0, 0, 1.45), 1.25)
    carpetas = [carpeta_archivo((0, -0.4, 1.8), col, 1.0) for col in ('#ffd21e', '#ff8a1e', '#ffd21e', '#5fd8ff', '#ff6a8a')]
    no = vacio('prohibido', (0, -1.0, 4.1))
    anillo((0, 0, 0), 0.82, '#ff2a1e', 0.13, no)
    tubo([(-0.56, 0, 0.56), (0.56, 0, -0.56)], 0.13, mat('#ff2a1e', 0, 0.9), no)
    destinos = ((-1.35, 3.1), (1.35, 3.3), (-1.0, 4.5), (1.05, 4.7), (0.0, 4.1))

    def animar(t, u):
        r.rotation_euler.y = t * 0.4
        ver(r, 40.85, t)
        c.rotation_euler.y = 0.07 * math.sin(t * 18) * (1 - suave(41.2, 41.5, t))
        for i, (g, (x, z)) in enumerate(zip(carpetas, destinos)):
            p = suave(41.1 + i * 0.1, 41.6 + i * 0.1, t)
            g.location = (x * p, -0.4 - 0.1 * i * p, 1.7 + (z - 1.7) * p + 0.4 * math.sin(math.pi * p))
            g.rotation_euler.y = (1 - p) * 4 + 0.18 * math.sin(t * 3 + i)
            esc(g, 0.001 if p <= 0 else 1.0)
        ver(no, 41.84, t)
    return camara((0, -10.0, 2.7), (0, -11.2, 2.8), (0, 0, 2.35)), animar


def t_perdon():
    """Volvió unos días después, y Rockstar pidió perdón en público."""
    tienda(letrero=False)
    c = caja_juego((-0.9, 0.4, 2.45), 0.9)
    abierto = cartel3d('ABIERTO', 0.42, '#2fae5a', '#ffffff', (0.65, -0.6, 4.35), 2.2, 0.85)
    jefe = persona((3.0, -1.0, 0), '#2b2b38', 'susto', '#6b6b70', 1.15, '#2b2b38', corbata=True)
    carta = cartel3d('LO SENTIMOS', 0.29, '#fffaf0', '#2b2b38', (0.35, -1.4, 2.8), 2.4, 0.85)
    publico = [persona((x, -3.0, -0.85), c_, 'enojo', s=0.85) for x, c_ in ((-0.95, '#5aa13c'), (1.1, '#7d4bd6'))]

    def animar(t, u):
        ver(c, 42.9, t, 0.9 * (1 - suave(44.5, 44.75, t)))
        abierto.rotation_euler.z = (1 - suave(42.9, 43.35, t)) * math.pi
        ver(abierto, 42.85, t)
        vivo(jefe, t, 0, 0)
        jefe.location.x = 3.0 - 2.65 * suave(44.0, 44.5, t)
        for cu in hijos(jefe, 'cuerpo'):
            cu.rotation_euler.x = 0.4 * suave(45.55, 45.95, t)
        ver(carta, 44.75, t)
        for i, p in enumerate(publico):
            vivo(p, t, i * 2, 0)
    return camara((0, -11.0, 2.9), (0.15, -9.8, 2.6), (0, 0, 2.3), (0.1, 0, 2.05)), animar


def t_regalo():
    """Y regaló los juegos antiguos a quienes lo compraron en PC."""
    estudio('#ffb35c', '#ff8a6a', '#7a3f8f', 2.1)
    suelo('#8a5a3a', -8, 8, 24, 0, 0)
    r = rayos((0, 2.2, 2.6), '#ffd08a', 18, 11)
    caja(1.9, 0.9, 0.12, mat('#c98a4b', 0.4), loc=(-1.0, 0.2, 1.0))
    for x in (-1.8, -0.2):
        caja(0.1, 0.7, 1.0, mat('#8a5a30', 0.3), loc=(x, 0.2, 0.5))
    caja(1.15, 0.12, 0.85, mat('#3d414c', 0.2), loc=(-1.1, 0.35, 1.65))
    placa(0.98, 0.68, '#5aa8d8', (-1.1, 0.26, 1.65))
    texto('PC', 0.34, '#ffffff', (-1.1, 0.16, 1.65))
    yo = persona((0.75, -0.4, 0), '#2fb8c4', 'feliz', s=1.2)
    paquetes = [regalo((x, -0.8, 9), c, s=0.8) for x, c in ((-1.15, '#d8232a'), (0.0, '#5aa13c'), (1.15, '#7d4bd6'))]
    ds = [disco((0, -1.0, 0), col, 0.9) for col in ('#2f8a3a', '#d63a8c', '#2f6fd0')]

    def animar(t, u):
        r.rotation_euler.y = t * 0.2
        abre = suave(47.55, 47.8, t)
        for i, p in enumerate(paquetes):
            cae = suave(46.35 + i * 0.28, 46.85 + i * 0.28, t)
            p.location.z = 9 - 5.1 * cae + 0.06 * math.sin(t * 4 + i)
            esc(p, max(0.001, 0.8 * (1 - abre)))
            ds[i].location = ((i - 1) * 1.15, -1.0, 3.9 + 0.1 * math.sin(t * 5 + i))
            ds[i].rotation_euler.y = t * 2
            ver(ds[i], 47.6 + i * 0.07, t, 0.9)
        vivo(yo, t, 0, 0)
        feliz = suave(47.6, 47.9, t)
        yo.location.z = 0.25 * abs(math.sin((t - 47.6) * 6)) * feliz
        brazo_de(yo, 'der', 0, -2.3 * feliz)
        brazo_de(yo, 'izq', 0, 2.3 * feliz)
    return camara((0, -11.4, 3.0), (0, -10.4, 2.8), (0, 0, 2.2)), animar


def t_siguenos():
    """¡Síguenos para más historias de videojuegos!"""
    ciudad()
    yo = tipo_derretido((-0.55, -0.9, 0), 1.15, senala=True)
    coche((1.1, 1.5, 0), '#2fb8c4', 0.75, 0.2)

    def animar(t, u):
        yo.location.z = 0.1 * abs(math.sin(t * 5.5))
        for cab in hijos(yo, 'cabeza'):
            cab.rotation_euler.y = 0.1 * math.sin(t * 4)
    return camara((0, -10.6, 2.4), (0, -10.0, 2.3), (0, 0, 2.1)), animar


def t_sesenta():
    """Sesenta dólares por la versión definitiva…"""
    rio()
    caja(2.2, 1.4, 0.9, mat('#8b8d96', 0.35), loc=(0, 0, 0.45))
    c = caja_juego((0, 0, 2.15), 1.25)
    llueve = lluvia(800, hueco=(90, 91), semilla=3)

    def animar(t, u):
        llueve(t)
        c.rotation_euler.z = 0.09 * math.sin(t * 1.6)
        c.rotation_euler.y = 0.09 * suave(52.9, 53.9, t)
    return camara((0, -11.5, 3.0), (0, -10.0, 2.6), (0, 0, 2.1), (0, 0, 1.95)), animar


def t_vieja():
    """…y la solución fue devolverte la vieja."""
    estudio('#ffb35c', '#ff8a6a', '#5a3f8f', 2.2)
    suelo('#8a5a3a', -8, 8, 24, 0, 0)
    r = rayos((0, 2.2, 3.2), '#ffe08a', 18, 11)
    c = caja_juego((1.15, 0.9, 1.0), 0.65)
    c.rotation_euler.y = 0.35
    viejo = tipo_viejo((-0.55, -0.3, 0), 1.35)
    ds = [disco((0, -0.8, 0), col, 1.0) for col in ('#2f8a3a', '#d63a8c', '#2f6fd0')]
    brillos = nuevos(destellos, ((-1.5, 4.7), (1.5, 4.5), (0.0, 5.1), (1.2, 3.4)))
    brillos.location.y = -1.0

    def animar(t, u):
        r.rotation_euler.y = t * 0.2
        viejo.location.z = 0.12 * abs(math.sin(t * 5)) * suave(55.0, 55.3, t)
        viejo.rotation_euler.z = 0.1 * math.sin(t * 2)
        for i, d in enumerate(ds):
            p = suave(54.3 + i * 0.25, 54.9 + i * 0.25, t)
            d.location = ((i - 1) * 1.1 * p - 0.5 * (1 - p), -0.8, 1.2 + (3.9 + 0.35 * (i == 1) - 1.2) * p + 0.07 * math.sin(t * 4 + i))
            d.rotation_euler.y = (1 - p) * 5 + 0.2 * math.sin(t * 2 + i)
            esc(d, 0.001 if p <= 0 else 1.0)
        esc(brillos, 1.0 if t > 55.7 else 0.001)
    return camara((0, -11.2, 2.9), (0, -10.2, 2.8), (0, 0, 2.65)), animar


TOMAS = [
    (2.5, t_gancho), (4.7, t_desaparece), (7.8, t_noviembre), (10.0, t_consolas), (14.0, t_antes), (17.1, t_plastilina),
    (19.45, t_lluvia), (21.8, t_agua), (25.15, t_puente), (28.2, t_robot), (30.0, t_faltas), (33.7, t_bicho),
    (36.3, t_nota), (38.45, t_bajas), (40.75, t_retirado), (42.8, t_archivos), (46.2, t_perdon), (49.25, t_regalo),
    (51.35, t_siguenos), (53.95, t_sesenta), (DURA, t_vieja),
]

main()
