"""Tomas del short de Zelda en Blender (sin letras: las pone escenas2d/zelda.mjs).

    blender --background --factory-startup --python motor3d/zelda.py -- <carpeta> [--fotos 1.0,5.2] [--escala 50]

Cada toma es una función: construye la escena y devuelve (camara, animar(t, u)).
t = segundos globales (los mismos de la voz), u = 0..1 dentro de la toma.
"""
import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Vector, noise

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
exec(open(os.path.join(RAIZ, 'motor3d', 'personajes.py'), encoding='utf-8').read())

FPS = 30
DURA = 55.5
FUENTE = 'C:/Windows/Fonts/ariblk.ttf'


# ---------------------------------------------------------------- utilidades
def lin(c):
    """Color '#rrggbb' a lineal."""
    return tuple((int(c[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5))


def mat(c, textura=0.2, oscuro=0.55, escala=8.0):
    return toon(f'{c} {textura} {escala}', lin(c), oscuro, textura, escala)


def suave(a, b, t):
    x = min(1, max(0, (t - a) / (b - a)))
    return x * x * (3 - 2 * x)


def pop(a, t, dura=0.3):
    """Escala de entrada con rebote: 0 → 1.15 → 1."""
    x = min(1, max(0, (t - a) / dura))
    return 0.001 if x <= 0 else x * x * (3 - 2 * x) + 0.18 * math.sin(math.pi * x)


def hijos(o, prefijo):
    return [h for h in o.children_recursive if h.name.startswith(prefijo)]


def esc(o, s):
    o.scale = (s, s, s)


def cielo(abajo, medio, arriba):
    sc = bpy.context.scene
    w = bpy.data.worlds.new('cielo')
    w.use_nodes = True
    t = w.node_tree
    fondo = next(n for n in t.nodes if n.type == 'BACKGROUND')
    tc, sep, rampa = t.nodes.new('ShaderNodeTexCoord'), t.nodes.new('ShaderNodeSeparateXYZ'), t.nodes.new('ShaderNodeValToRGB')
    t.links.new(tc.outputs['Generated'], sep.inputs[0])
    t.links.new(sep.outputs['Z'], rampa.inputs[0])
    t.links.new(rampa.outputs[0], fondo.inputs[0])
    e = rampa.color_ramp.elements
    e[0].position, e[0].color = -0.0, (*lin(abajo), 1)
    e[1].position, e[1].color = 0.14, (*lin(medio), 1)
    e.new(0.4).color = (*lin(arriba), 1)
    sc.world = w


def sol(energia=2.2, color=(1, 0.93, 0.82), rx=48, ry=-35):
    luz = bpy.data.lights.new('sol', 'SUN')
    luz.energy, luz.color, luz.angle = energia, color, 0.02
    poner(bpy.data.objects.new('sol', luz), rot=(math.radians(rx), math.radians(ry), 0))


def texto(cuerpo, tam, color, loc, padre=None, linea=0.035, fondo=0.05):
    """Texto 3D de frente a la cámara, con borde negro."""
    raiz = vacio('texto ' + cuerpo, loc, padre)
    fuente = bpy.data.fonts.load(FUENTE, check_existing=True)
    for borde, m, y in ((0.0, mat(color, 0.08, 0.8), 0.0), (linea * tam, tinta_plana(), 0.03)):
        cu = bpy.data.curves.new('txt', 'FONT')
        cu.body, cu.size, cu.font, cu.align_x, cu.align_y = cuerpo, tam, fuente, 'CENTER', 'CENTER'
        cu.offset, cu.extrude = borde, 0.004 if borde else fondo * tam
        cu.materials.append(m)
        o = poner(bpy.data.objects.new('txt', cu), raiz, (0, y + (fondo * tam if borde else 0), 0), (math.radians(90), 0, 0))
    return raiz


def tinta_plana():
    m = bpy.data.materials.get('Z3 tinta plana')
    if not m:
        m = tinta().copy()
        m.name, m.use_backface_culling = 'Z3 tinta plana', False
    return m


def placa(ancho, alto, color, loc, padre=None, textura=0.2, grosor=0.12):
    g = vacio('placa', loc, padre)
    caja(ancho + 0.1, grosor, alto + 0.1, tinta_plana(), padre=g, loc=(0, 0.03, 0), linea=0)
    caja(ancho, grosor, alto, mat(color, textura), padre=g, linea=0)
    return g


def suelo(color='#6fae35', y0=-14, y1=60, ancho=60, alto=0.0, ondas=0.35, nombre='suelo'):
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=90, y_segments=110, size=1)
    for v in bm.verts:
        x, y = v.co.x * ancho / 2, y0 + (v.co.y + 1) / 2 * (y1 - y0)
        lejos = suave(2, 10, math.hypot(x, y))
        v.co = Vector((x, y, alto + noise.noise(Vector((x * 0.11, y * 0.11, 0))) * ondas * lejos * 2))
    return malla(nombre, bm, mat(color, 0.35, 0.55, 3), linea=0)


def hierba(n=420, x=7, y0=-5, y1=10, color=('#57922a', '#a7cf55'), flores=True, semilla=3):
    r = random.Random(semilla)
    mallas = []
    for c in color:
        bm = bmesh.new()
        for dx, tilt, h in ((-0.07, -0.35, 0.2), (0, 0, 0.3), (0.08, 0.4, 0.22)):
            vs = [bm.verts.new(p) for p in ((dx - 0.03, 0, 0), (dx + 0.03, 0, 0), (dx + tilt * h * 0.7, 0, h))]
            bm.faces.new(vs)
        me = bpy.data.meshes.new('mata')
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat(c, 0.2))
        mallas.append(me)
    matas = []
    for _ in range(n):
        o = poner(bpy.data.objects.new('mata', r.choice(mallas)), loc=(r.uniform(-x, x), r.uniform(y0, y1), 0))
        esc(o, r.uniform(0.6, 1.2))
        matas.append(o)
    if flores:
        fm = []
        for c in ('#e8402f', '#ffd21e', '#f6f2ff'):
            bm = bmesh.new()
            bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.05)
            me = bpy.data.meshes.new('flor')
            bm.to_mesh(me)
            bm.free()
            me.materials.append(mat(c, 0))
            fm.append(me)
        for _ in range(n // 5):
            poner(bpy.data.objects.new('flor', r.choice(fm)), loc=(r.uniform(-x, x), r.uniform(y0, y1), 0.1))

    def viento(t):
        for i, o in enumerate(matas):
            o.rotation_euler.y = 0.13 * math.sin(t * 2.1 + i * 0.37)
    return viento


def arbol(x, y, s=1.0, hoja='#2f8a3a', seco=False):
    cono(0.18 * s, 0.12 * s, 1.2 * s, mat('#7a4a24', 0.35), loc=(x, y, 0.55 * s), linea=0.03)
    if seco:
        for a, h in ((-0.8, 1.2), (0.7, 1.35), (0.1, 1.6)):
            tubo([(x, y, h * s * 0.7), (x + a * 0.5 * s, y, h * s), (x + a * 0.7 * s, y, (h + 0.35) * s)], 0.05 * s, mat('#5a3a22', 0.3))
        return
    for dx, dz, r in ((0, 1.55, 0.75), (-0.45, 1.25, 0.5), (0.48, 1.3, 0.52), (0.05, 2.05, 0.48)):
        bola(r * s, mat(hoja, 0.4, 0.55, 5), padre=None, loc=(x + dx * s, y, dz * s), linea=0.035)


def montanas(color='#8fb0d8', color2='#6c87bd', nieve=True, semilla=1):
    for i, (x, y, r, h, c) in enumerate([(-15, 44, 12, 15, color), (12, 50, 14, 19, color), (-6, 38, 8, 9, color2), (16, 40, 9, 11, color2), (1, 62, 18, 17, color)]):
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=14, radius1=r, radius2=0, depth=h)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=6, use_grid_fill=True)
        for v in bm.verts:
            v.co.x += noise.noise(v.co * 0.25 + Vector((i * 7 + semilla, 0, 0))) * 1.8
        malla('monte', bm, mat(c, 0.35, 0.7, 0.9), loc=(x, y, h / 2 - 0.6), linea=0.12, suave=False)
        if nieve:
            cono(r * 0.24, 0, h * 0.23, mat('#eef4ff', 0.1, 0.75), lados=14, loc=(x, y - 0.15, h - 0.6 - h * 0.115 + 0.35), linea=0.1)


def nubes(color='#ffffff', puntos=((-6, 30, 14, 1.4), (6, 28, 17, 1.1), (0, 34, 21, 1.5))):
    grupos = []
    for x, y, z, s in puntos:
        g = vacio('nube', (x, y, z))
        for dx, dz, r in ((0, 0, 1.4), (-1.4, -0.3, 0.9), (1.4, -0.25, 1.0), (0.5, 0.6, 0.9)):
            bola(r * s, mat(color, 0.1, 0.85), s=(1, 0.55, 0.75), padre=g, loc=(dx * s, 0, dz * s), linea=0.05)
        grupos.append((g, x))
    return lambda t: [setattr(g.location, 'x', x + 0.25 * math.sin(t * 0.2 + x)) for g, x in grupos]


def prado(atardecer=False, semilla=3):
    """Exterior principal. Devuelve animar(t)."""
    if atardecer:
        cielo('#ffc46b', '#f08a5d', '#3f3f8f')
        sol(2.2, (1, 0.75, 0.55))
        montanas('#9a78ad', '#6f5590')
    else:
        cielo('#ffe3b0', '#a9d3ee', '#3f7fd0')
        sol(2.2)
        montanas()
    suelo()
    v = hierba(semilla=semilla)
    r = random.Random(semilla)
    for x, y, s in ((-3.6, 5, 1.3), (-5, 10, 1.5), (4.2, 7, 1.2), (-3, 17, 1.0), (6, 14, 1.4), (-7, 20, 1.6), (6, 25, 1.2), (3.2, 22, 0.9)):
        arbol(x, y, s)
    for _ in range(24):
        arbol(r.choice([-1, 1]) * r.uniform(5, 18), r.uniform(14, 34), r.uniform(0.6, 1.1))
    for x, y, s in ((-1.9, 0.6, 0.25), (2.1, 1.4, 0.35), (-2.6, -1.6, 0.18)):
        bola(s, mat('#8f8f98', 0.35), s=(1.2, 1, 0.7), loc=(x, y, s * 0.4))
    n = nubes('#ffd9c2' if atardecer else '#ffffff')

    def animar(t):
        v(t)
        n(t)
    return animar


def vivo(o, t, fase=0.0, gira=0.0):
    """Respirar, parpadear y mover la cabeza."""
    b = math.sin(t * 3.4 + fase)
    base = o.get('escala_base') or o.scale.x
    o['escala_base'] = base
    o.scale = (base * (1 - b * 0.008), base * (1 - b * 0.008), base * (1 + b * 0.016))
    for cab in hijos(o, 'cabeza'):
        cab.rotation_euler = (0, 0.05 * math.sin(t * 1.7 + fase), gira)
    cierra = ((t + fase * 0.7) % 3.1) < 0.1
    for ojo in hijos(o, 'ojo'):
        ojo.scale.z = 0.12 if cierra else 1


def brazo_de(o, lado, rx=0.0, ry=0.0):
    for b in hijos(o, 'brazo ' + lado):
        b.rotation_euler = (rx, ry, 0)


def notas(centro, n=7, color=('#ffd21e', '#ffffff', '#5fd8ff')):
    """Notas musicales que suben."""
    lista = []
    for i in range(n):
        g = vacio('nota', centro)
        m = mat(color[i % len(color)], 0, 0.85)
        bola(0.1, m, s=(1.25, 0.6, 0.9), padre=g, linea=0.025)
        tubo([(0.1, 0, 0), (0.1, 0, 0.36), (0.26, 0, 0.27)], 0.025, m, g)
        lista.append(g)

    def animar(t):
        for i, g in enumerate(lista):
            p = (t * 0.55 + i / n) % 1
            g.location = (centro[0] + math.sin(i * 2.4 + p * 3) * (0.35 + p * 0.8), centro[1] - 0.2, centro[2] + p * 2.2)
            esc(g, 0.001 + math.sin(math.pi * p) * 1.1)
    return animar


def rayos(loc, color, n=14, largo=9.0):
    """Rayos de luz giratorios detrás de algo importante."""
    g = vacio('rayos', loc)
    m = mat(color, 0, 1.0)
    for i in range(n):
        a = i * 2 * math.pi / n
        bm = bmesh.new()
        vs = [bm.verts.new(p) for p in ((0, 0, 0), (math.cos(a - 0.09) * largo, 0, math.sin(a - 0.09) * largo), (math.cos(a + 0.09) * largo, 0, math.sin(a + 0.09) * largo))]
        bm.faces.new(vs)
        malla('rayo', bm, m, padre=g, linea=0, suave=False)
    return g


def camara(p0, p1, m0, m1=None, lente=50, giro=0.0):
    return dict(p0=Vector(p0), p1=Vector(p1), m0=Vector(m0), m1=Vector(m1 or m0), lente=lente, giro=giro)


def estudio(abajo, medio, arriba, energia=2.2):
    cielo(abajo, medio, arriba)
    sol(energia)


def corona(loc, s=1.0):
    g = vacio('corona', loc, escala=s)
    oro = mat('#ffc928', 0.15, 0.65)
    cono(0.55, 0.6, 0.3, oro, padre=g, linea=0.03)
    for i in range(7):
        a = i * 2 * math.pi / 7 - math.pi / 2
        cono(0.14, 0.0, 0.45, oro, lados=8, padre=g, loc=(0.52 * math.cos(a), 0.52 * math.sin(a), 0.36), linea=0.025)
        bola(0.07, mat('#e8402f' if i % 2 else '#35b6ff', 0), padre=g, loc=(0.6 * math.cos(a), 0.6 * math.sin(a), 0), linea=0.015)
    return g


def cartucho(loc, color='#8d8f99', s=1.0, padre=None, etiqueta=True):
    g = vacio('cartucho', loc, padre, s)
    caja(0.9, 0.25, 0.7, mat(color, 0.2), padre=g, linea=0.025)
    caja(0.6, 0.18, 0.12, mat(color, 0.2), padre=g, loc=(0, 0, 0.4), linea=0.02)
    if etiqueta:
        caja(0.66, 0.02, 0.38, mat('#ffd21e', 0.3), padre=g, loc=(0, -0.14, 0.02), linea=0.012)
        espada(g, colores(), (0, -0.18, -0.07), (0, 0.7, 0)).scale = (0.32,) * 3
    return g


def juego_en_pantalla(g, ancho, alto, color_cielo='#79c0ff'):
    """Dibujo plano de un juego de aventuras dentro de una pantalla (diseño propio)."""
    caja(ancho, 0.02, alto, mat(color_cielo, 0.1, 0.9), padre=g, linea=0)
    for x, h, c in ((-0.3, 0.55, '#7d9ad0'), (0.25, 0.75, '#9fb8e2')):
        cono(ancho * 0.28, 0, alto * h, mat(c, 0.1), lados=4, padre=g, loc=(x * ancho, -0.03, -alto * 0.16 + alto * h / 2 - alto * 0.1), linea=0.01).scale = (1, 0.05, 1)
    caja(ancho, 0.02, alto * 0.34, mat('#5da93a', 0.3), padre=g, loc=(0, -0.05, -alto * 0.33), linea=0)
    mini = heroe('nino', (0, 0, 0), con_espada=True)
    mini.parent, mini.location = g, (-ancho * 0.12, -0.12, -alto * 0.33)
    esc(mini, alto * 0.27)
    bicho = enemigo((0, 0, 0))
    bicho.parent, bicho.location = g, (ancho * 0.26, -0.12, -alto * 0.3)
    esc(bicho, alto * 0.18)
    return mini, bicho


# ---------------------------------------------------------------- tomas
def t_tele():
    """¿Por qué... este juego de 1998 / es el mejor de la historia?"""
    estudio('#2a1b4a', '#4a2f7a', '#17102e', 2.0)
    suelo('#7a4a2c', -8, 8, 24, 0, 0)
    caja(18, 0.3, 14, mat('#4b3a86', 0.45, 0.7, 2), loc=(0, 3.2, 5), linea=0)
    for x, z, c in ((-2.4, 6.4, '#e8402f'), (2.5, 6.9, '#35b6ff'), (-2.7, 3.6, '#ffd21e')):
        placa(1.0, 1.35, c, (x, 2.9, z))
        corona((x, 2.7, z), 0.4) if c == '#ffd21e' else cartucho((x, 2.75, z), '#555a66', 0.75)
    caja(4.2, 1.8, 0.9, mat('#8a5a30', 0.4), loc=(0, 0.6, 0.45), linea=0.035)
    tv = vacio('tele', (0, 0.6, 2.35))
    caja(3.2, 1.2, 2.7, mat('#c9503a', 0.25), padre=tv, linea=0.05)
    caja(2.75, 0.1, 2.15, tinta_plana(), padre=tv, loc=(0, -0.62, 0.1), linea=0)
    pant = vacio('pantalla', (0, -0.72, 0.1), tv)
    mini, bicho = juego_en_pantalla(pant, 2.55, 1.95)
    for x in (-0.55, 0.55):
        tubo([(0, 0, 1.35), (x * 1.3, 0, 2.0)], 0.035, mat('#333740', 0), tv)
        bola(0.08, mat('#ffd21e', 0), padre=tv, loc=(x * 1.3, 0, 2.02), linea=0.02)
    cons = vacio('consola', (-0.75, -0.55, 1.05))
    caja(1.5, 0.9, 0.35, mat('#3d414c', 0.2), padre=cons, linea=0.03)
    cartucho((0, 0, 0.42), '#8d8f99', 0.75, cons)
    mando = vacio('mando', (1.05, -1.0, 1.0))
    bola(0.45, mat('#8d8f99', 0.2), s=(1.4, 0.6, 0.55), padre=mando, linea=0.03)
    for x, c in ((0.18, '#e8402f'), (0.36, '#35b6ff')):
        bola(0.07, mat(c, 0), padre=mando, loc=(x, -0.25, 0.08), linea=0.015)
    tubo([(-0.2, 0, 0), (-0.2, -0.05, 0)], 0.08, tinta_plana(), mando)
    nin = heroe('nino', (-1.15, -1.4, 0))
    c = corona((0, 0.5, 8), 0.95)
    brillo = rayos((0, 2.6, 4.6), '#ffd86b', 16, 4.0)

    def animar(t, u):
        mini.location.x = -0.3 + 0.35 * math.sin(t * 2.2)
        bicho.location.z = -0.58 + abs(math.sin(t * 5)) * 0.15
        vivo(nin, t, 1, 0.35)
        c.location.z = 8 - suave(2.9, 3.7, t) * 3.45 + 0.04 * math.sin(t * 5)
        c.rotation_euler.z = t * 0.9
        esc(brillo, pop(3.4, t, 0.5))
        brillo.rotation_euler.y = t * 0.25
    return camara((1.0, -12.5, 3.9), (0, -11.2, 3.7), (0, 0, 2.7), (0, 0, 3.1)), animar


def t_tres():
    """Hay 3 razones."""
    estudio('#0f2a52', '#1d4a86', '#0a1834')
    r = rayos((0, 2, 2.6), '#2a66ad', 18, 12)
    cartas = []
    for i, c in enumerate(('#e8402f', '#ffb21e', '#2fae5a')):
        g = vacio('carta', (0, -i * 0.25, 4.3 - i * 1.55))
        placa(2.5, 1.3, c, (0, 0, 0), g)
        texto(str(i + 1), 0.95, '#ffffff', (-0.65, -0.2, 0), g)
        (espada(g, colores(), (0.55, -0.25, -0.25), (0, 0.6, 0)).__setattr__('scale', (0.65,) * 3) if i == 0 else
         ocarina(g, colores(), (0.55, -0.25, 0)).__setattr__('scale', (2.2,) * 3) if i == 1 else corona((0, 0, 0), 0.5))
        if i == 2:
            co = bpy.context.scene.collection.objects
            ult = [o for o in co if o.name.startswith('corona')][-1]
            ult.parent, ult.location = g, (0.55, -0.3, -0.05)
        cartas.append(g)

    def animar(t, u):
        r.rotation_euler.y = t * 0.2
        for i, g in enumerate(cartas):
            esc(g, pop(4.6 + i * 0.28, t))
            g.rotation_euler.y = 0.04 * math.sin(t * 3 + i)
    return camara((0, -11.5, 2.8), (0, -10.8, 2.8), (0, 0, 2.55)), animar


def t_3d():
    """Primero, enseñó cómo se pelea en 3D."""
    a = prado()
    h = heroe('nino', (-0.3, 0, 0), con_espada=True)
    bicho = enemigo((1.3, 1.2, 0), escala=0.85)
    tres = texto('3D', 2.1, '#ffd21e', (0, 3.2, 3.6), fondo=0.35)

    def animar(t, u):
        a(t)
        vivo(h, t)
        brazo_de(h, 'der', 0, -0.9 * math.sin(suave(7.2, 7.9, t) * math.pi))
        bicho.location.z = abs(math.sin(t * 4)) * 0.25
        esc(tres, pop(7.55, t))
        tres.rotation_euler.z = -0.45 * (1 - suave(7.7, 8.1, t)) + 0.12 * math.sin(t * 2)
    return camara((-3.2, -9.5, 3.4), (0.6, -9.8, 2.9), (0, 0.5, 1.9), (0, 0.5, 2.1)), animar


def t_ocarina():
    """Antes de Ocarina..."""
    a = prado(semilla=9)
    h = heroe('nino', (0, 0, 0), gesto='feliz')
    oc = ocarina(None, colores(), (0, -0.62, 0.76))
    esc(oc, 1.15)
    brazo_de(h, 'izq', -0.1, 0.55)
    brazo_de(h, 'der', -0.1, -0.55)
    n = notas((0, -0.6, 1.5))

    def animar(t, u):
        a(t)
        vivo(h, t)
        for ojo in hijos(h, 'ojo'):
            ojo.scale.z = 0.15
        n(t)
        oc.rotation_euler.y = 0.06 * math.sin(t * 5)
    return camara((0.4, -5.7, 1.8), (0, -4.9, 1.7), (0, 0, 1.22)), animar


def arena():
    estudio('#c98a5a', '#7b5a7a', '#2b2148', 2.1)
    suelo('#c2955c', -10, 40, 50, 0, 0.25)
    r = random.Random(5)
    for i in range(22):
        a = i * 2 * math.pi / 22
        x, y = 7.5 * math.cos(a), 3 + 7.5 * math.sin(a)
        if y > -2:
            h = r.uniform(1.2, 3.6)
            cono(0.55, 0.45, h, mat('#a89a86', 0.4), lados=10, loc=(x, y, h / 2), linea=0.05)
            caja(1.2, 1.2, 0.25, mat('#8d8172', 0.4), loc=(x, y, h + 0.1), linea=0.04)
            if i % 4 == 0:
                bola(0.2, mat('#ffb21e', 0, 1.0), s=(1, 1, 1.6), loc=(x * 0.86, y - 0.5, 1.6), linea=0.03)
    for _ in range(70):
        s = r.uniform(0.05, 0.16)
        bola(s, mat('#8d7358', 0.3), s=(1.3, 1, 0.6), loc=(r.uniform(-6, 6), r.uniform(-5, 8), s * 0.3), linea=0.015)
    montanas('#6d5288', '#4d3a6a', nieve=False, semilla=8)


def t_caos():
    """...pelear en 3D solía ser un caos: no sabías a quién estabas atacando."""
    arena()
    h = heroe('nino', (0, 0, 0), gesto='susto', con_espada=True)
    bichos = [(enemigo((0, 0, 0), escala=e), a) for e, a in ((0.85, 0.35), (0.7, 1.7), (0.8, 2.9), (0.75, 4.4), (0.65, 5.4))]
    dudas = [texto('?', 0.9, c, (x, -0.2, z)) for x, z, c in ((-0.85, 3.0, '#ffd21e'), (0.15, 3.6, '#ffffff'), (1.0, 2.9, '#ff6a3d'))]

    def animar(t, u):
        vivo(h, t)
        h.rotation_euler.z = math.sin(t * 5.5) * 1.1 if t < 11.4 else math.sin(t * 2.4) * 0.8
        brazo_de(h, 'der', 0, math.sin(t * 13) * 0.9)
        for i, (b, a) in enumerate(bichos):
            ang = a + (t - 9.2) * 0.65
            b.location = (2.5 * math.cos(ang), 0.8 + 2.1 * math.sin(ang), abs(math.sin(t * 6 + i * 1.7)) * 0.5)
        for i, d in enumerate(dudas):
            esc(d, pop(11.45 + i * 0.35, t))
            d.rotation_euler.y = 0.2 * math.sin(t * 5 + i)
    return camara((0, -10.5, 5.4), (0.8, -9.3, 4.8), (0, 0.4, 1.3), giro=0.05), animar


def t_boton():
    """Nintendo creó el Z-targeting."""
    estudio('#1b1230', '#2e1f52', '#0e0a1e')
    r = rayos((0, 2.5, 2.5), '#3d2a6e', 20, 12)
    g = vacio('mando grande', (0, 0, 2.3))
    gris = mat('#9a9ca8', 0.2)
    bola(1.5, gris, s=(1.15, 0.45, 0.8), padre=g, linea=0.05)
    for x in (-1.35, 0, 1.35):
        bola(0.55, gris, s=(0.85, 0.6, 1.6 if x == 0 else 1.45), padre=g, loc=(x, 0, -0.85), linea=0.05)
    caja(0.6, 0.12, 0.18, mat('#2b2d36', 0), padre=g, loc=(-1.0, -0.66, 0.15), linea=0.02)
    caja(0.18, 0.12, 0.6, mat('#2b2d36', 0), padre=g, loc=(-1.0, -0.66, 0.15), linea=0.02)
    for x, z, c, s in ((0.8, 0.0, '#35b6ff', 0.2), (1.1, -0.18, '#2fae5a', 0.2), (1.05, 0.35, '#ffd21e', 0.13), (1.35, 0.2, '#ffd21e', 0.13)):
        bola(s, mat(c, 0), s=(1, 0.5, 1), padre=g, loc=(x, -0.66, z), linea=0.02)
    cono(0.22, 0.16, 0.35, mat('#6b6e7a', 0), padre=g, loc=(0, -0.75, -0.15), rot=(math.radians(90), 0, 0), linea=0.025)
    z = vacio('boton z', (0, 0, 4.05))
    bola(0.55, mat('#e8402f', 0.1), s=(1.15, 0.55, 1), padre=z, linea=0.045)
    texto('Z', 0.72, '#ffffff', (0, -0.36, 0), z)
    aro = vacio('aro', (0, -0.1, 4.05))
    tubo([(math.cos(i * math.pi / 8) * 0.85, 0, math.sin(i * math.pi / 8) * 0.85) for i in range(17)], 0.06, mat('#5cff6a', 0, 1.0), aro, False)

    def animar(t, u):
        r.rotation_euler.y = -t * 0.25
        pulsa = suave(14.35, 14.5, t) - suave(14.6, 14.9, t)
        z.location.z = 4.05 - pulsa * 0.28
        esc(z, 1 + 0.25 * suave(14.2, 14.5, t))
        g.rotation_euler = (0.08 * math.sin(t * 2), 0.04 * math.sin(t * 1.3), 0.12 * math.sin(t * 1.1))
        p = max(0, (t - 14.45) % 0.9 / 0.9) if t > 14.45 else 0
        esc(aro, 0.001 if t < 14.45 else 0.8 + p * 1.2)
    return camara((0, -12.6, 3.0), (0, -11.0, 3.1), (0, 0, 2.55)), animar


def t_diana():
    """Fijas a un enemigo, la cámara se fija en él, y puedes girar alrededor sin perderlo."""
    arena()
    centro = Vector((0, 2.2, 0))
    malo = enemigo(centro, escala=1.25)
    otros = [enemigo((x, y, 0), escala=0.6) for x, y in ((-3.3, 4.4), (3.4, 3.8))]
    h = heroe('nino', (0, -0.9, 0), con_espada=True)
    verde = mat('#4dff5e', 0, 1.0)
    diana = vacio('diana', (0, 2.2, 2.35))
    for i in range(4):
        a = i * math.pi / 2
        cono(0.2, 0.0, 0.46, verde, lados=4, padre=diana, loc=(0.52 * math.cos(a), 0, 0.52 * math.sin(a)),
             rot=(0, -a - math.pi / 2, 0), linea=0.03)
    anillo = vacio('anillo', (0, 2.2, 0.06))
    tubo([(math.cos(i * math.pi / 8) * 1.15, math.sin(i * math.pi / 8) * 1.15, 0) for i in range(17)], 0.07, verde, anillo, False)
    # camarita dibujada que apunta al enemigo
    cm = vacio('camarita', (-1.15, 1.0, 3.5))
    caja(0.85, 0.5, 0.55, mat('#35b6ff', 0.1), padre=cm, linea=0.03)
    cono(0.2, 0.28, 0.35, mat('#222630', 0), padre=cm, loc=(0.55, 0, 0), rot=(0, math.radians(90), 0), linea=0.025)
    for x in (-0.25, 0.2):
        bola(0.2, mat('#222630', 0), s=(1, 0.4, 1), padre=cm, loc=(x, 0, 0.45), linea=0.025)
    cm.rotation_euler.y = 0.45
    rastro = [bola(0.07, verde, loc=(0, 0, -1), linea=0.012) for _ in range(30)]
    cam = camara((-1.4, -9.2, 4.4), (0.0, -8.2, 4.2), (0, 1.4, 1.3))

    def animar(t, u):
        vivo(h, t)
        vivo(malo, t, 2)
        for i, o in enumerate(otros):
            o.location.z = abs(math.sin(t * 4 + i * 2)) * 0.25
        esc(diana, pop(15.46, t, 0.35) * (1 + 0.08 * math.sin(t * 7)))
        diana.rotation_euler.y = (1 - suave(15.46, 16.0, t)) * 2.5
        esc(anillo, pop(15.7, t))
        esc(cm, pop(16.6, t) * (1 - suave(18.0, 18.3, t)) + 0.001)
        giro = suave(17.95, 19.9, t) * 4.6
        ang = -math.pi / 2 + giro
        h.location = (centro.x + 3.1 * math.cos(ang), centro.y + 3.1 * math.sin(ang), abs(math.sin(giro * 5)) * 0.12)
        h.rotation_euler.z = giro * 0.55 if giro < 2.3 else (4.6 - giro) * 0.55
        for i, p in enumerate(rastro):
            a = -math.pi / 2 + 4.6 * i / 29
            p.location = (centro.x + 3.1 * math.cos(a), centro.y + 3.1 * math.sin(a), 0.07 if a <= ang and giro > 0.05 else -1)
    return cam, animar


def t_libro():
    """Segundo, su historia no envejece."""
    estudio('#4a2a14', '#6b3d1e', '#241208')
    suelo('#8a5a30', -6, 8, 20, 0, 0)
    caja(18, 0.3, 14, mat('#5b3520', 0.5, 0.7, 2), loc=(0, 4, 5), linea=0)
    libro = vacio('libro', (0, 0, 1.55))
    libro.rotation_euler.x = math.radians(-12)
    tapas = []
    for s in (-1, 1):
        hoja = vacio('hoja', (0, 0, 0), libro)
        placa(1.65, 2.15, '#7a1f1f', (s * 0.85, 0.12, 0), hoja)
        placa(1.5, 1.98, '#f2dfb0', (s * 0.78, -0.02, 0), hoja, 0.4)
        for i in range(6):
            caja(1.1 - (i % 3) * 0.15, 0.02, 0.05, mat('#7a5a34', 0), padre=hoja, loc=(s * 0.78, -0.1, -0.15 - i * 0.12), linea=0)
        tapas.append((hoja, s))
    espada(tapas[0][0], colores(), (-0.8, -0.18, 0.25), (0, -0.35, 0))
    ocarina(tapas[1][0], colores(), (0.75, -0.18, 0.5)).scale = (2.2,) * 3
    reloj = vacio('reloj', (0, -0.3, 4.2))
    madera, arena_m = mat('#c98b2a', 0.2), mat('#ffd86b', 0.2, 0.8)
    for z in (-0.85, 0.85):
        cono(0.62, 0.62, 0.14, madera, padre=reloj, loc=(0, 0, z), linea=0.03)
    for s in (-1, 1):
        tubo([(s * 0.5, 0, -0.8), (s * 0.5, 0, 0.8)], 0.045, madera, reloj)
    arriba = cono(0.05, 0.42, 0.7, arena_m, padre=reloj, loc=(0, 0, 0.4), linea=0.03)
    abajo = cono(0.42, 0.05, 0.7, arena_m, padre=reloj, loc=(0, 0, -0.42), linea=0.03)
    chorro = cono(0.025, 0.025, 0.7, arena_m, padre=reloj, linea=0)
    velas = []
    for x in (-2.0, 2.0):
        cono(0.14, 0.14, 0.8, mat('#f2ead8', 0.1), loc=(x, 0.4, 0.4), linea=0.025)
        velas.append(bola(0.13, mat('#ffb21e', 0, 1.0), s=(1, 1, 1.8), loc=(x, 0.4, 1.02), linea=0.025))

    def animar(t, u):
        abre = suave(20.1, 21.0, t)
        for hoja, s in tapas:
            hoja.rotation_euler.z = s * (1.45 - 1.3 * abre)
        esc(reloj, pop(21.2, t))
        k = suave(21.2, 22.3, t)
        esc(arriba, 1 - 0.5 * k)
        esc(abajo, 0.5 + 0.5 * k)
        reloj.rotation_euler.y = 0.06 * math.sin(t * 3)
        chorro.scale.x = 1 + 0.3 * math.sin(t * 20)
        for i, v in enumerate(velas):
            v.scale = (1, 1, 1 + 0.2 * math.sin(t * 11 + i * 3))
    return camara((0, -12.4, 3.4), (0, -11.0, 3.2), (0, 0, 2.55)), animar


def santuario(ruina):
    """El mismo lugar, antes y 7 años después."""
    if ruina:
        cielo('#ff8a4a', '#8a2f45', '#1f1030')
        sol(1.9, (1, 0.6, 0.45))
        suelo('#6e5a3a', -12, 40, 50, 0, 0.3)
        montanas('#5a3355', '#3f2440', nieve=False)
        piedra, techo = '#8a8078', '#4a3238'
    else:
        cielo('#ffe3b0', '#9fd0f0', '#3f7fd0')
        sol(2.2)
        suelo('#6fae35', -12, 40, 50, 0, 0.3)
        montanas()
        piedra, techo = '#e8dfc8', '#2f7fc4'
    r = random.Random(4)
    for i, x in enumerate((-3.0, -1.7, 1.7, 3.0)):
        h = 3.8 if not ruina else (1.3, 2.9, 1.8, 0.9)[i]
        caja(1.0, 1.0, 0.25, mat(piedra, 0.35), loc=(x, 3.5, 0.12), linea=0.035)
        cono(0.38, 0.32, h, mat(piedra, 0.45, 0.6, 3), loc=(x, 3.5, 0.2 + h / 2), linea=0.04)
        if not ruina:
            caja(0.95, 0.95, 0.25, mat(piedra, 0.35), loc=(x, 3.5, h + 0.3), linea=0.035)
    if not ruina:
        caja(7.4, 1.2, 0.5, mat(piedra, 0.4), loc=(0, 3.5, 4.6), linea=0.05)
        cono(4.3, 0.0, 1.7, mat(techo, 0.3), lados=4, loc=(0, 3.5, 5.7), rot=(0, 0, math.radians(45)), linea=0.06).scale = (1.2, 0.35, 1)
        bola(0.35, mat('#ffc928', 0), loc=(0, 3.0, 5.4), linea=0.03)
        for x, y, s in ((-4.6, 5, 1.3), (4.6, 6, 1.4), (-5, 12, 1.5), (5.5, 14, 1.3)):
            arbol(x, y, s)
        for x in (-2.35, 2.35):
            placa(0.55, 1.6, '#2f7fc4', (x, 3.0, 2.9))
        viento = hierba(semilla=12)
    else:
        for x, y, s in ((-4.4, 5, 1.4), (4.5, 6, 1.5), (-5, 12, 1.3), (5.5, 14, 1.4)):
            arbol(x, y, s, seco=True)
        for _ in range(40):
            s = r.uniform(0.12, 0.45)
            o = caja(s * 1.5, s, s, mat(piedra, 0.45), loc=(r.uniform(-4.5, 4.5), r.uniform(0.8, 5), s * 0.3), linea=0.025)
            o.rotation_euler = (r.uniform(-.4, .4), r.uniform(-.4, .4), r.uniform(0, 3))
        for x, z in ((-1.0, 5.6), (0.4, 6.1), (1.5, 5.3)):
            tubo([(x - 0.35, 6, z + 0.05), (x - 0.17, 6, z + 0.15), (x, 6, z), (x + 0.17, 6, z + 0.15), (x + 0.35, 6, z + 0.05)], 0.04, tinta_plana(), None, False)
        viento = hierba(180, color=('#7c6a38', '#a8904a'), flores=False, semilla=12)
    cono(1.35, 1.2, 0.28, mat(piedra, 0.45), lados=8, loc=(0, 0.6, 0.14), linea=0.035)
    cono(0.8, 0.68, 0.3, mat(piedra, 0.45), lados=8, loc=(0, 0.6, 0.42), linea=0.03)
    n = nubes('#8a4a5a' if ruina else '#ffffff', ((-5, 28, 13, 1.4), (6, 30, 17, 1.2)))

    def animar(t):
        viento(t)
        n(t)
    return animar


def t_infancia():
    """Link pierde su infancia."""
    a = santuario(False)
    h = heroe('nino', (-0.85, 0.35, 0.28))
    e = espada(None, colores(), (0.05, 0.4, 1.35), (math.pi, 0, 0))
    esc(e, 1.25)
    luz = rayos((0, 2.4, 2.1), '#fff2a8', 14, 2.3)

    def animar(t, u):
        a(t)
        vivo(h, t, 0, -0.2)
        sube = suave(22.5, 23.3, t)
        brazo_de(h, 'der', 0, -0.9 * sube)
        e.location.z = 1.35 + sube * 0.85
        esc(luz, pop(22.9, t, 0.5))
        luz.rotation_euler.y = t * 0.8
    return camara((0, -10.0, 3.4), (0, -9.0, 3.1), (0, 0.8, 2.15)), animar


def t_tiempo():
    """...viaja 7 años al futuro."""
    estudio('#150a35', '#1d0f4a', '#0a0420')
    aros = []
    for i in range(11):
        g = vacio('aro tiempo', (0, i * 2.2, 2.4))
        c = ('#5fd8ff', '#8f5cff', '#ffd21e')[i % 3]
        tubo([(math.cos(k * math.pi / 8) * 2.4, 0, math.sin(k * math.pi / 8) * 2.4) for k in range(17)], 0.11, mat(c, 0, 1.0), g, False)
        for k in range(12):
            bola(0.08, mat('#ffffff', 0, 1.0), padre=g, loc=(math.cos(k * math.pi / 6 + i) * 3.0, 0, math.sin(k * math.pi / 6 + i) * 3.0), linea=0)
        aros.append(g)
    nin = heroe('nino', (0, 0, 1.4), gesto='susto')
    ad = heroe('adulto', (0, 0, 1.0), con_espada=True)

    def animar(t, u):
        for i, g in enumerate(aros):
            y = (i * 2.2 - (t - 23.7) * 11) % 24.2 - 3
            g.location.y = y
            g.rotation_euler.y = t * (1.5 if i % 2 else -1.5)
        cambio = t >= 24.5
        esc(nin, 0.001 if cambio else 0.78)
        esc(ad, 0.9 if cambio else 0.001)
        nin.rotation_euler.y = math.sin(t * 6) * 0.35
        ad.location.z = 0.9 + 0.12 * math.sin(t * 5)
    return camara((0, -10.8, 2.8), (0, -9.6, 2.8), (0, 0, 2.6), giro=-0.07), animar


def t_cambio():
    """...y Hyrule cambia contigo."""
    a = santuario(True)
    h = heroe('adulto', (-0.2, -0.5, 0), gesto='enojo', con_espada=True)

    def animar(t, u):
        a(t)
        vivo(h, t, 0, 0.3 * math.sin((t - 25.3) * 2.4))
    return camara((-0.2, -7.6, 2.4), (0.3, -11.2, 3.8), (0, 0.2, 1.8), (0, 2, 2.7)), animar


def t_templo():
    """Los templos..."""
    cielo('#ffd08a', '#e08a6a', '#4a3a80')
    sol(2.2, (1, 0.82, 0.62))
    suelo('#7a9a45', -14, 50, 60, 0, 0.3)
    montanas('#9a78ad', '#6f5590')
    piedra = mat('#d8c8a4', 0.45, 0.6, 3)
    for i in range(5):
        caja(8.4 - i * 0.5, 5 - i * 0.4, 0.3, piedra, loc=(0, 8, 0.15 + i * 0.3), linea=0.04)
    for x in (-2.8, -1.68, -0.56, 0.56, 1.68, 2.8):
        cono(0.3, 0.26, 3.4, piedra, loc=(x, 6.8, 3.2), linea=0.04)
    caja(7.0, 2.6, 0.55, piedra, loc=(0, 7.6, 5.15), linea=0.05)
    cono(4.6, 0.0, 1.8, mat('#2f7f8f', 0.3), lados=4, loc=(0, 7.6, 6.3), rot=(0, 0, math.radians(45)), linea=0.06).scale = (1.15, 0.4, 1)
    caja(1.6, 0.2, 2.6, tinta_plana(), loc=(0, 7.3, 2.8), linea=0)
    brillo = bola(0.45, mat('#ffe97a', 0, 1.0), loc=(0, 6.2, 5.5), linea=0.04)
    llamas = []
    for x in (-3.9, 3.9):
        cono(0.2, 0.45, 1.5, mat('#8a6a50', 0.4), loc=(x, 4.5, 0.75), linea=0.035)
        llamas.append(bola(0.32, mat('#ff9a1e', 0, 1.0), s=(1, 1, 1.7), loc=(x, 4.5, 1.9), linea=0.04))
    v = hierba(250, y1=5, semilla=17)
    h = heroe('adulto', (0, 1.6, 0))
    h.rotation_euler.z = math.pi
    for x, y in ((-6, 9), (6, 11), (-7, 18), (7.5, 20)):
        arbol(x, y, 1.5)

    def animar(t, u):
        v(t)
        h.location.y = 1.6 + u * 1.2
        h.location.z = abs(math.sin(t * 7)) * 0.08
        esc(brillo, 1 + 0.15 * math.sin(t * 5))
        for i, o in enumerate(llamas):
            o.scale = (1, 1, 1 + 0.22 * math.sin(t * 13 + i * 2))
    return camara((0, -13.5, 2.0), (0, -12.0, 2.4), (0, 4, 3.3), (0, 4, 3.5)), animar


def t_musica():
    """...la música..."""
    a = prado(atardecer=True, semilla=21)
    h = heroe('adulto', (0, 0, 0))
    oc = ocarina(None, colores(), (0, -0.62, 1.33))
    esc(oc, 1.15)
    brazo_de(h, 'izq', -0.1, 0.55)
    brazo_de(h, 'der', -0.1, -0.55)
    n = notas((0, -0.6, 1.9), 9)

    def animar(t, u):
        a(t)
        vivo(h, t)
        for ojo in hijos(h, 'ojo'):
            ojo.scale.z = 0.15
        n(t * 1.4)
        h.rotation_euler.y = 0.04 * math.sin(t * 4)
    return camara((0.5, -6.6, 2.3), (0, -5.9, 2.2), (0, 0, 1.72)), animar


def casa(x, y, color, techo):
    caja(2.2, 1.6, 1.8, mat(color, 0.35), loc=(x, y, 0.9), linea=0.045)
    cono(1.8, 0.0, 1.2, mat(techo, 0.35), lados=4, loc=(x, y, 2.4), rot=(0, 0, math.radians(45)), linea=0.045)
    caja(0.5, 0.05, 0.9, mat('#6b3d1e', 0.3), loc=(x - 0.4, y - 0.82, 0.45), linea=0.02)
    caja(0.5, 0.05, 0.5, mat('#ffd86b', 0, 1.0), loc=(x + 0.5, y - 0.82, 1.1), linea=0.025)


def t_gente():
    """...los personajes... 28 años después, todavía se sienten vivos."""
    a = prado(atardecer=True, semilla=31)
    casa(-2.8, 6, '#e8d2a8', '#b5432f')
    casa(2.7, 7, '#d9e0c0', '#2f6f9f')
    gente = [vecino('sabio', (-1.3, 0.5, 0)), vecino('guardiana', (0, -0.1, 0)), vecino('panadero', (1.3, 0.5, 0))]
    corazones = []
    for i in range(6):
        g = vacio('corazon', (0, 0, 0))
        m = mat('#ff4d6a', 0, 0.85)
        for s in (-1, 1):
            bola(0.13, m, padre=g, loc=(s * 0.09, 0, 0.06), linea=0.022)
        cono(0.0, 0.2, 0.24, m, lados=16, padre=g, loc=(0, 0, -0.1), linea=0.022)
        corazones.append(g)

    def animar(t, u):
        a(t)
        for i, p in enumerate(gente):
            vivo(p, t, i * 1.9, 0.18 * math.sin(t * 1.3 + i * 2))
            p.location.z = abs(math.sin((t - 31.1) * 7 + i)) * 0.3 * suave(31.1, 31.4, t)
            brazo_de(p, 'izq', 0, 0.9 * suave(28.9 + i * 0.2, 29.3 + i * 0.2, t) + 0.25 * math.sin(t * 8 + i))
        for i, c in enumerate(corazones):
            k = ((t - 31.3) * 0.7 + i / 6) % 1
            c.location = (-1.8 + i * 0.72, -0.4, 2.1 + k * 1.6)
            esc(c, 0.001 if t < 31.3 else math.sin(math.pi * k))
    return camara((-0.7, -10.8, 2.9), (0.5, -9.8, 2.8), (0, 0.5, 1.9)), animar


def t_podio():
    """Y tercero, los números lo confirman."""
    estudio('#0f2a52', '#1d4a86', '#0a1834')
    r = rayos((0, 3, 3), '#2a66ad', 18, 12)
    suelo('#233a66', -8, 10, 20, 0, 0)
    barras = []
    for x, h, c, n in ((-1.35, 2.0, '#35b6ff', '40'), (0, 3.2, '#ffc928', '99'), (1.35, 1.5, '#2fae5a', '7,6')):
        b = caja(1.15, 1.0, 1.0, mat(c, 0.25), loc=(x, 0, 0), linea=0.04)
        tx = texto(n, 0.62, '#ffffff', (x, -0.55, h))
        barras.append((b, tx, h))
    nin = heroe('nino', (0, 0, 3.2))

    def animar(t, u):
        r.rotation_euler.y = t * 0.2
        for i, (b, tx, h) in enumerate(barras):
            k = suave(32.7 + i * 0.25, 33.6 + i * 0.25, t)
            b.scale.z = 0.05 + h * k
            b.location.z = (0.05 + h * k) / 2
            tx.location.z = h * k - 0.65 if i == 1 else h * k + 0.55
            tx.location.y = -0.55
            esc(tx, pop(33.4 + i * 0.2, t))
        nin.location.z = 3.25 * suave(32.95, 33.85, t) + abs(math.sin(t * 6)) * 0.18 * suave(33.9, 34.1, t)
        vivo(nin, t)
        brazo_de(nin, 'der', 0, -1.2 * suave(33.9, 34.2, t))
    return camara((0, -13.5, 4.4), (0, -12.2, 4.0), (0, 0, 2.7)), animar


def t_revista():
    """Fue el primer juego con 40 de 40 en la revista Famitsu."""
    estudio('#7a1f2f', '#a8323f', '#3f0f1c')
    r = rayos((0, 2.5, 2.6), '#c8484f', 18, 12)
    rev = vacio('revista', (0, 0, 2.6))
    placa(3.0, 4.0, '#fff6e0', (0, 0, 0), rev, 0.25)
    placa(2.8, 0.8, '#e8402f', (0, -0.1, 1.45), rev)
    texto('FAMITSU', 0.44, '#ffffff', (0, -0.22, 1.45), rev)
    foto = vacio('foto', (0, -0.12, 0.35), rev)
    juego_en_pantalla(foto, 2.5, 1.2)
    dieces = []
    for i, (x, z) in enumerate(((-0.68, -0.75), (0.68, -0.75), (-0.68, -1.5), (0.68, -1.5))):
        g = vacio('diez', (x, -0.3, z), rev)
        placa(1.15, 0.64, '#ffc928', (0, 0, 0), g)
        texto('10', 0.46, '#ffffff', (0, -0.12, 0), g)
        dieces.append(g)
    estrellas = []
    for i in range(12):
        a = i * math.pi / 6
        estrellas.append((cono(0.17, 0.0, 0.34, mat('#ffe23a', 0, 1.0), lados=4, loc=(0, -0.3, 2.6), linea=0.025), a))

    def animar(t, u):
        r.rotation_euler.y = -t * 0.2
        llega = suave(34.8, 35.3, t)
        rev.rotation_euler = (0, (1 - llega) * 3.0 + 0.03 * math.sin(t * 2), 0.12 * math.sin(t * 1.4))
        esc(rev, 0.3 + 0.7 * llega)
        for i, g in enumerate(dieces):
            esc(g, pop(35.7 + i * 0.28, t, 0.25))
        for o, a in estrellas:
            k = suave(36.9, 37.5, t)
            d = 1.2 + k * 1.4
            o.location = (d * math.cos(a), -0.4, 2.6 + d * 1.4 * math.sin(a))
            o.rotation_euler.y = a + t * 3
            esc(o, 0.001 + (1 - suave(37.5, 37.8, t)) * (k > 0))
    return camara((0, -12.0, 2.8), (0, -11.0, 2.7), (0, 0, 2.35)), animar


def t_99():
    """...y 99 de 100 en Metacritic."""
    estudio('#0f3a2a', '#176b48', '#08201a')
    r = rayos((0, 2.5, 3), '#238a5c', 18, 12)
    placa(1.5, 4.6, '#10281f', (0, 0.2, 2.6))
    barra = caja(1.2, 0.2, 1.0, mat('#4dff5e', 0.15, 0.85), loc=(0, -0.05, 0.5), linea=0)
    for i in range(11):
        caja(0.28, 0.1, 0.05, mat('#ffffff', 0), loc=(-0.98, -0.1, 0.5 + i * 0.42), linea=0)
    nums = {k: texto(str(k), 1.1, '#ffffff', (0, -0.45, 3.1)) for k in range(0, 100, 3)}
    tope = texto('100', 0.36, '#ffffff', (-1.5, -0.1, 4.7))
    nin = heroe('nino', (1.55, -0.3, 0), gesto='susto')

    def animar(t, u):
        r.rotation_euler.y = t * 0.25
        k = suave(37.9, 38.9, t)
        v = int(99 * k)
        barra.scale.z = max(0.02, 4.16 * k)
        barra.location.z = 0.5 + 2.08 * k
        cerca = min(nums, key=lambda n: abs(n - v))
        for n, o in nums.items():
            esc(o, (1 + 0.3 * math.sin(math.pi * suave(38.9, 39.2, t))) if n == cerca else 0.001)
        vivo(nin, t, 0, -0.4)
        nin.location.z = abs(math.sin(t * 7)) * 0.3 * suave(39.0, 39.2, t)
    return camara((0, -11.5, 2.8), (0, -10.6, 2.9), (0.2, 0, 2.45)), animar


def t_copias():
    """Vendió unos 7,6 millones de copias."""
    estudio('#3a2a60', '#5b3f8f', '#1c1238')
    suelo('#4a3a70', -8, 12, 24, 0, 0)
    r = random.Random(8)
    cartas = []
    colores_c = ('#8d8f99', '#ffc928', '#e8402f', '#35b6ff', '#2fae5a')
    for col, (x, n, y) in enumerate(((-1.15, 6, 0.2), (0, 9, 0.5), (1.15, 7, 0.2), (-2.3, 3, 0.9), (2.3, 4, 0.9), (-0.6, 3, -0.9), (0.65, 2, -0.9))):
        for i in range(n):
            c = cartucho((x + r.uniform(-.05, .05), y, 0.36 + i * 0.72), colores_c[(col + i) % 5], 0.98)
            c.rotation_euler.z = r.uniform(-.18, .18)
            cartas.append((c, 0.36 + i * 0.72, 40.2 + (i * 0.2 + col * 0.04)))

    def animar(t, u):
        for c, z, cuando in cartas:
            k = suave(cuando, cuando + 0.3, t)
            c.location.z = z + (1 - k) * 8
    return camara((1.0, -13.5, 4.2), (0, -14.5, 5.2), (0, 0, 2.2), (0, 0, 3.4)), animar


def tarjeta(x, borde, escena_dibujo):
    g = vacio('tarjeta', (x, 0, 2.3))
    placa(1.85, 2.7, borde, (0, 0, 0), g)
    dentro = vacio('dibujo', (0, -0.1, 0.35), g)
    escena_dibujo(dentro)
    placa(1.2, 0.75, '#10281f', (0, -0.2, -0.95), g)
    texto('99', 0.58, '#4dff5e', (0, -0.32, -0.95), g)
    return g


def neon(g):
    """Ciudad de neón genérica (no es el arte de ningún juego)."""
    caja(1.65, 0.02, 1.75, mat('#ff7fb0', 0.15, 0.9), padre=g, linea=0)
    bola(0.38, mat('#ffd86b', 0, 1.0), s=(1, 0.05, 1), padre=g, loc=(0.2, -0.03, 0.2), linea=0)
    for x, h, w in ((-0.62, 0.9, 0.3), (-0.3, 0.55, 0.26), (0.05, 0.75, 0.28), (0.4, 0.45, 0.3), (0.67, 1.1, 0.24)):
        caja(w, 0.04, h, mat('#3a1f5c', 0.1), padre=g, loc=(x, -0.06, -0.87 + h / 2), linea=0.014)
        for i in range(int(h / 0.18)):
            caja(0.06, 0.02, 0.06, mat('#5fd8ff', 0, 1.0), padre=g, loc=(x, -0.1, -0.78 + i * 0.17), linea=0)
    for s in (-1, 1):
        tubo([(s * 0.62, -0.1, -0.85), (s * 0.66, -0.1, -0.35)], 0.035, mat('#7a3f2a', 0), g)
        for a in (-0.9, -0.2, 0.5, 1.2):
            tubo([(s * 0.66, -0.12, -0.35), (s * 0.66 + math.sin(a) * 0.26, -0.12, -0.35 + math.cos(a) * 0.2)], 0.03, mat('#1f6b4a', 0), g, False)
    texto('GTA VI', 0.33, '#ffffff', (0, -0.18, 0.58), g)


def aventura(g):
    juego_en_pantalla(g, 1.65, 1.75)
    texto('OCARINA', 0.25, '#ffd21e', (0, -0.22, 0.62), g)


def t_versus():
    """Y en 2026, ni GTA VI, que también tiene 99..."""
    estudio('#1a1440', '#2c2266', '#0c0922')
    r = rayos((0, 3, 2.8), '#40338a', 18, 12)
    a = tarjeta(-1.02, '#ffc928', aventura)
    b = tarjeta(1.02, '#ff4d9a', neon)
    vs = texto('VS', 0.6, '#ffffff', (0, -0.8, 2.65))
    c = corona((-1.02, -0.2, 4.15), 0.62)

    def animar(t, u):
        r.rotation_euler.y = t * 0.2
        esc(a, pop(43.1, t))
        entra = suave(44.2, 44.8, t)
        b.location.x = 1.02 + (1 - entra) * 5
        b.rotation_euler.y = (1 - entra) * 1.5
        esc(vs, pop(44.8, t))
        c.location.z = 4.15 + 0.08 * math.sin(t * 5)
        c.rotation_euler.z = 0.4 * math.sin(t * 2)
        esc(c, 0.62 * pop(43.4, t))
    return camara((0, -12.0, 3.0), (0, -11.0, 3.0), (0, 0, 2.65)), animar


def t_trono():
    """...le ha quitado el trono."""
    estudio('#3f0f1c', '#7a1f2f', '#1c070d')
    suelo('#4a2430', -8, 10, 20, 0, 0)
    r = rayos((0, 2.5, 3.2), '#a8323f', 18, 12)
    oro, tela = mat('#ffc928', 0.2, 0.6), mat('#c82c3c', 0.35)
    for i in range(3):
        caja(4.2 - i * 0.7, 2.6 - i * 0.4, 0.3, mat('#8d7358', 0.4), loc=(0, 0.2, 0.15 + i * 0.3), linea=0.035)
    caja(2.4, 0.35, 3.4, oro, loc=(0, 0.8, 2.6), linea=0.045)
    caja(1.9, 0.1, 2.7, tela, loc=(0, 0.55, 2.7), linea=0.025)
    caja(2.2, 1.3, 0.4, tela, loc=(0, 0.1, 1.2), linea=0.035)
    for s in (-1, 1):
        caja(0.35, 1.4, 0.9, oro, loc=(s * 1.25, 0.1, 1.45), linea=0.035)
        bola(0.24, oro, loc=(s * 1.25, -0.55, 2.0), linea=0.03)
        bola(0.28, oro, loc=(s * 1.2, 0.8, 4.4), linea=0.035)
    nin = heroe('nino', (0, -0.4, 1.4))
    c = corona((0, -0.4, 5.6), 0.55)

    def animar(t, u):
        r.rotation_euler.y = -t * 0.2
        vivo(nin, t)
        c.location.z = 5.6 - suave(46.8, 47.45, t) * 2.15
    return camara((0, -11.0, 3.2), (0, -9.6, 3.0), (0, 0, 2.5)), animar


def t_reglas():
    """No es nostalgia. Es que cambió las reglas..."""
    estudio('#4a2a14', '#6b3d1e', '#241208')
    suelo('#8a5a30', -6, 8, 20, 0, 0)
    caja(18, 0.3, 14, mat('#5b3520', 0.5, 0.7, 2), loc=(0, 4, 5), linea=0)
    viejo = vacio('perg', (0, 0.3, 2.6))
    placa(2.9, 3.6, '#e8d2a0', (0, 0, 0), viejo, 0.5)
    texto('REGLAS', 0.52, '#7a1f1f', (0, -0.18, 1.3), viejo)
    for i in range(5):
        caja(2.1 - (i % 2) * 0.35, 0.03, 0.12, mat('#7a5a34', 0), padre=viejo, loc=(0, -0.1, 0.55 - i * 0.45), linea=0)
    tachon = vacio('tachon', (0, -0.25, 0), viejo)
    for s in (-1, 1):
        tubo([(-1.2, 0, s * 1.4), (1.2, 0, -s * 1.4)], 0.12, mat('#e8402f', 0), tachon)
    nuevo = vacio('nuevo', (0, -0.4, 2.6))
    placa(2.9, 3.6, '#fff6e0', (0, 0, 0), nuevo, 0.2)
    texto('NUEVAS\nREGLAS', 0.45, '#2f7fc4', (0, -0.18, 1.15), nuevo)
    texto('Z', 1.1, '#e8402f', (0, -0.2, -0.45), nuevo)
    espada(nuevo, colores(), (1.0, -0.25, -1.2), (0, -0.5, 0))
    ad = heroe('adulto', (-1.15, -1.4, -0.25))
    esc(ad, 0.78)

    def animar(t, u):
        vivo(ad, t, 0, 0.4)
        esc(tachon, pop(49.05, t, 0.25))
        k = suave(49.35, 49.85, t)
        nuevo.location.x = (1 - k) * 6
        nuevo.rotation_euler.y = (1 - k) * 1.2
        esc(nuevo, 0.001 if t < 49.3 else 1)
    return camara((0, -12.0, 2.9), (0, -11.0, 2.8), (0, 0, 2.35)), animar


def t_final():
    """...y nadie las ha vuelto a cambiar igual."""
    a = prado(atardecer=True, semilla=41)
    bola(1.6, mat('#8a7a5a', 0.4), s=(1.2, 1, 0.55), loc=(0, 0.3, -0.1), linea=0.05)
    h = heroe('adulto', (-0.1, 0, 0.72), con_espada=True)
    luz = rayos((0.4, 6, 4.2), '#ffbe72', 16, 4.5)

    def animar(t, u):
        a(t)
        vivo(h, t)
        sube = suave(50.6, 51.5, t)
        brazo_de(h, 'der', 0, -0.28 * sube)
        esc(luz, pop(51.4, t, 0.6))
        luz.rotation_euler.y = t * 0.3
    return camara((0.5, -9.0, 1.6), (0, -11.2, 2.0), (0, 0.5, 2.3), (0, 0.5, 2.6)), animar


def t_siguenos():
    """Síguenos para más historias de videojuegos."""
    a = prado(semilla=51)
    h = heroe('adulto', (0, 0.4, 0))
    nin = heroe('nino', (-1.4, -0.1, 0))
    g = vecino('guardiana', (1.4, 0.1, 0))

    def animar(t, u):
        a(t)
        for i, p in enumerate((h, nin, g)):
            vivo(p, t, i * 2)
            p.location.z = abs(math.sin((t - 52.2) * 6 + i * 1.3)) * 0.25
        brazo_de(h, 'der', 0, -1.1 + 0.2 * math.sin(t * 9))
        brazo_de(nin, 'izq', 0, 1.0 + 0.2 * math.sin(t * 9 + 1))
        brazo_de(g, 'izq', 0, 0.8 + 0.25 * math.sin(t * 8))
    return camara((0, -11.0, 2.8), (0, -10.0, 2.7), (0, 0.3, 1.75)), animar


# (segundo en que TERMINA, función)
TOMAS = [
    (4.55, t_tele), (5.9, t_tres), (8.05, t_3d), (9.2, t_ocarina), (13.35, t_caos), (15.35, t_boton), (19.95, t_diana),
    (22.15, t_libro), (23.65, t_infancia), (25.25, t_tiempo), (26.95, t_cambio), (27.9, t_templo), (28.75, t_musica),
    (32.55, t_gente), (34.7, t_podio), (37.75, t_revista), (40.15, t_99), (42.95, t_copias), (46.7, t_versus),
    (47.95, t_trono), (50.35, t_reglas), (52.15, t_final), (DURA, t_siguenos),
]


def preparar(fn, escala):
    for sc in list(bpy.data.scenes):
        if sc.name != 'toma':
            for o in list(sc.collection.all_objects):
                bpy.data.objects.remove(o)
    sc = nueva_escena('toma', 1080, 1920)
    sc.render.resolution_percentage = escala
    sc.render.image_settings.file_format = 'PNG'
    sc.eevee.taa_render_samples = 16
    bpy.data.orphans_purge(do_recursive=True)
    spec, animar = fn()
    cam = bpy.data.cameras.new('cam')
    cam.lens, cam.sensor_fit, cam.sensor_height = spec['lente'], 'VERTICAL', 36
    co = poner(bpy.data.objects.new('cam', cam))
    sc.camera = co
    return sc, co, spec, animar


def main():
    args = sys.argv[sys.argv.index('--') + 1:]
    carpeta = args[0]
    opt = dict(zip(args[1::2], args[2::2]))
    fotos = [float(x) for x in opt.get('--fotos', '').split(',') if x]
    escala = int(opt.get('--escala', 100))
    os.makedirs(carpeta, exist_ok=True)
    ini = 0.0
    for fin, fn in TOMAS:
        a, b = round(ini * FPS), round(fin * FPS)
        quiero = [(f, os.path.join(carpeta, f't{f / FPS:05.2f}.png')) for f in [round(x * FPS) for x in fotos] if a <= f < b] if fotos \
            else [(f, os.path.join(carpeta, f'f{f:05d}.png')) for f in range(a, b)]
        if not fotos:
            quiero = [q for q in quiero if not os.path.exists(q[1])]
        if quiero:
            sc, co, spec, animar = preparar(fn, escala)
            for f, ruta in quiero:
                t = f / FPS
                u = (t - ini) / (fin - ini)
                animar(t, u)
                k = u * u * (3 - 2 * u) * 0.5 + u * 0.5
                pos = spec['p0'].lerp(spec['p1'], k)
                mira = spec['m0'].lerp(spec['m1'], k)
                co.location = pos
                q = (mira - pos).to_track_quat('-Z', 'Y')
                e = q.to_euler()
                if spec['giro']:
                    from mathutils import Quaternion
                    e = (q @ Quaternion((0, 0, 1), spec['giro'])).to_euler()
                co.rotation_euler = e
                sc.render.filepath = ruta
                bpy.ops.render.render(write_still=True)
            print('TOMA', fn.__name__, len(quiero), flush=True)
        ini = fin


main()
