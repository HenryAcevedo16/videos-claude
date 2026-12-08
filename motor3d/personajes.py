"""Personajes 3D con aspecto de dibujo para Blender (cabeza blanca, contorno negro, diseño propio).

Uso dentro de Blender:
    exec(open(r'E:/proyectos/hsitoria-shorts/motor3d/personajes.py', encoding='utf-8').read())
    nueva_escena('Zelda personajes'); heroe('nino', (0, 0, 0))
"""
import math

import bmesh
import bpy
from mathutils import Vector

TINTA = (0.0106, 0.0106, 0.0137)


def nueva_escena(nombre, ancho=1920, alto=1080):
    vieja = bpy.data.scenes.get(nombre)
    if vieja:
        for o in list(vieja.collection.all_objects):
            bpy.data.objects.remove(o)
        bpy.data.scenes.remove(vieja)
    sc = bpy.data.scenes.new(nombre)
    bpy.context.window.scene = sc
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y, sc.render.fps = ancho, alto, 30
    sc.view_settings.view_transform = 'Standard'
    return sc


def toon(nombre, color, oscuro=0.55, textura=0.2, escala=8.0):
    """Material plano de 3 tonos con textura pintada."""
    m = bpy.data.materials.get('Z3 ' + nombre)
    if m:
        return m
    m = bpy.data.materials.new('Z3 ' + nombre)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    n = t.nodes.new
    salida, dif, s2r, rampa = n('ShaderNodeOutputMaterial'), n('ShaderNodeBsdfDiffuse'), n('ShaderNodeShaderToRGB'), n('ShaderNodeValToRGB')
    ruido, mezcla, emi = n('ShaderNodeTexNoise'), n('ShaderNodeMix'), n('ShaderNodeEmission')
    rampa.color_ramp.interpolation = 'CONSTANT'
    e = rampa.color_ramp.elements
    e[0].position, e[0].color = 0.0, (color[0] * oscuro, color[1] * oscuro * 0.95, color[2] * oscuro * 1.1, 1)
    e[1].position, e[1].color = 0.18, (*color, 1)
    luz = e.new(0.75)
    luz.color = (*[min(1, c * 1.15) for c in color], 1)
    ruido.inputs['Scale'].default_value, ruido.inputs['Detail'].default_value = escala, 6
    mezcla.data_type, mezcla.blend_type = 'RGBA', 'OVERLAY'
    mezcla.inputs['Factor'].default_value = textura
    for a, b in ((dif.outputs[0], s2r.inputs[0]), (s2r.outputs[0], rampa.inputs[0]), (rampa.outputs[0], mezcla.inputs[6]),
                 (ruido.outputs['Color'], mezcla.inputs[7]), (mezcla.outputs[2], emi.inputs[0]), (emi.outputs[0], salida.inputs[0])):
        t.links.new(a, b)
    return m


def tinta():
    m = bpy.data.materials.get('Z3 tinta')
    if m:
        return m
    m = bpy.data.materials.new('Z3 tinta')
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    salida, emi = t.nodes.new('ShaderNodeOutputMaterial'), t.nodes.new('ShaderNodeEmission')
    emi.inputs[0].default_value = (*TINTA, 1)
    t.links.new(emi.outputs[0], salida.inputs[0])
    m.use_backface_culling = True
    return m


def colores():
    return dict(
        piel=toon('piel', (0.96, 0.95, 0.92), 0.86, 0.05), negro=toon('negro', (0.012, 0.012, 0.016), 1.0, 0),
        azul=toon('azul', (0.08, 0.2, 0.55), textura=0.3), naranja=toon('naranja', (0.9, 0.36, 0.05)),
        pelo=toon('pelo', (0.2, 0.08, 0.04), textura=0.3), cuero=toon('cuero', (0.45, 0.25, 0.1), textura=0.35),
        oscuro=toon('pantalon', (0.12, 0.09, 0.08)), papel=toon('papel', (0.85, 0.72, 0.45), textura=0.3),
        acero=toon('acero', (0.62, 0.72, 0.84), 0.55, 0.1), oro=toon('oro', (1.0, 0.68, 0.06), 0.7, 0.05),
        cian=toon('cian', (0.03, 0.7, 0.82)), morado=toon('morado', (0.35, 0.08, 0.7)),
        rojo=toon('rojo', (0.7, 0.07, 0.05)), verde=toon('verde', (0.12, 0.42, 0.18), textura=0.3),
        gris=toon('gris', (0.55, 0.55, 0.6), textura=0.3), arcilla=toon('arcilla', (0.5, 0.17, 0.07), textura=0.35),
        sombra=toon('monstruo', (0.12, 0.05, 0.2), textura=0.4), ojo_malo=toon('ojo malo', (1.0, 0.75, 0.0), 1.0, 0),
    )


def poner(o, padre=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    bpy.context.scene.collection.objects.link(o)
    o.location, o.rotation_euler = loc, rot
    if padre:
        o.parent = padre
    return o


def vacio(nombre, loc=(0, 0, 0), padre=None, escala=1.0):
    o = poner(bpy.data.objects.new(nombre, None), padre, loc)
    o.scale = (escala,) * 3
    return o


def contorno(o, grosor):
    o.data.materials.append(tinta())
    md = o.modifiers.new('contorno', 'SOLIDIFY')
    md.thickness, md.offset, md.use_flip_normals, md.use_rim = -grosor, 1, True, False
    md.material_offset = len(o.data.materials) - 1


def malla(nombre, bm, mat, padre=None, loc=(0, 0, 0), rot=(0, 0, 0), linea=0.025, suave=True):
    me = bpy.data.meshes.new(nombre)
    bm.to_mesh(me)
    bm.free()
    for f in me.polygons:
        f.use_smooth = suave
    me.materials.append(mat)
    o = poner(bpy.data.objects.new(nombre, me), padre, loc, rot)
    if linea:
        contorno(o, linea)
    return o


def bola(r, mat, s=(1, 1, 1), **kw):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=16, radius=r)
    bmesh.ops.scale(bm, vec=s, verts=bm.verts)
    return malla(kw.pop('nombre', 'bola'), bm, mat, **kw)


def cono(r1, r2, h, mat, lados=28, **kw):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=lados, radius1=r1, radius2=r2, depth=h)
    kw.setdefault('suave', lados > 12)
    return malla(kw.pop('nombre', 'cono'), bm, mat, **kw)


def caja(sx, sy, sz, mat, **kw):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=(sx, sy, sz), verts=bm.verts)
    kw.setdefault('suave', False)
    return malla(kw.pop('nombre', 'caja'), bm, mat, **kw)


def tubo(puntos, r, mat, padre=None, linea=True, nombre='tubo'):
    """Curva gruesa (brazos, cejas, boca). Con contorno se pasa a malla para que se vea bien desde cualquier lado."""
    cu = bpy.data.curves.new(nombre, 'CURVE')
    cu.dimensions, cu.bevel_depth, cu.use_fill_caps = '3D', r, True
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(puntos) - 1)
    for p, co in zip(sp.bezier_points, puntos):
        p.co = co
        p.handle_left_type = p.handle_right_type = 'AUTO'
    cu.materials.append(mat)
    if not linea:
        return poner(bpy.data.objects.new(nombre, cu), padre)
    tmp = bpy.data.objects.new('tmp', cu)
    me = bpy.data.meshes.new_from_object(tmp)
    bpy.data.objects.remove(tmp)
    for f in me.polygons:
        f.use_smooth = True
    if not me.materials:
        me.materials.append(mat)
    o = poner(bpy.data.objects.new(nombre, me), padre)
    contorno(o, 0.02)
    return o


def cara(cab, C, z=0.42, r=0.46, gesto='feliz', pelo_color=None):
    """Ojos, cejas y boca sobre una cabeza de radio r centrada en (0, 0, z). Mira hacia -Y."""
    y = -(r - 0.015)
    for s in (-1, 1):
        bola(0.052, C['negro'], s=(1, 0.5, 1.35), padre=cab, loc=(s * 0.16, y, z + 0.01), linea=0, nombre='ojo')
        alza = {'enojo': (-0.05, 0.03), 'susto': (0.06, 0.04)}.get(gesto, (0.0, 0.0))
        tubo([(s * 0.08, y + 0.005, z + 0.14 + alza[0]), (s * 0.17, y + 0.015, z + 0.17), (s * 0.25, y + 0.06, z + 0.15 + alza[1])],
             0.015, C['negro'], cab, False, 'ceja')
    if gesto == 'susto':
        bola(0.07, C['negro'], s=(1, 0.4, 1.15), padre=cab, loc=(0, y + 0.012, z - 0.18), linea=0, nombre='boca')
    else:
        c = -0.04 if gesto == 'feliz' else 0.04
        tubo([(-0.09, y + 0.012, z - 0.15), (0, y - 0.002, z - 0.15 + c), (0.09, y + 0.012, z - 0.15)], 0.017, C['negro'], cab, False, 'boca')


def pelo_corto(cab, C, mat, z=0.42):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=0.49)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < (0.26 if v.co.y < -0.1 else -0.12)], context='VERTS')
    o = malla('pelo', bm, mat, cab, (0, 0.012, z), linea=0)
    o.modifiers.new('grosor', 'SOLIDIFY').thickness = 0.02
    for x, y, zz, r, s in ((-0.27, -0.27, 0.34, 0.15, (1.2, 1, 0.8)), (-0.06, -0.32, 0.38, 0.17, (1.3, 1, 0.75)), (0.18, -0.3, 0.37, 0.15, (1.2, 1, 0.8)),
                           (0.34, -0.18, 0.28, 0.12, (1, 1, 1)), (-0.4, -0.1, 0.23, 0.13, (1, 1, 1.1)), (0.05, 0.0, 0.5, 0.16, (1.3, 1, 0.7))):
        bola(r, mat, s=s, padre=cab, loc=(x, y, z + zz), linea=0.018, nombre='mechon')


def brazo(padre, C, lado, mano, ropa, nombre):
    """Brazo con codo; devuelve el hombro (se gira para animar)."""
    hombro = vacio(nombre, (lado * 0.27, -0.02, 0.82), padre)
    codo = (lado * 0.18 + mano[0] * 0.2, mano[1] * 0.5, mano[2] * 0.5 - 0.05)
    tubo([(0, 0, 0), codo, mano], 0.055, ropa, hombro)
    bola(0.085, C['piel'], padre=hombro, loc=mano, linea=0.022, nombre='mano')
    return hombro


def espada(padre, C, loc, rot=(0, 0, 0)):
    """Espada propia: hoja ancha, guarda redondeada y gema naranja."""
    e = vacio('espada', loc, padre)
    e.rotation_euler = rot
    cono(0.03, 0.03, 0.2, C['cuero'], padre=e, loc=(0, 0, 0), linea=0.016)
    bola(0.055, C['oro'], padre=e, loc=(0, 0, -0.12), linea=0.016)
    tubo([(-0.17, 0, 0.16), (0, 0, 0.11), (0.17, 0, 0.16)], 0.035, C['oro'], e)
    caja(0.13, 0.035, 0.62, C['acero'], padre=e, loc=(0, 0, 0.45), linea=0.018)
    cono(0.092, 0.0, 0.16, C['acero'], lados=4, padre=e, loc=(0, 0, 0.84), rot=(0, 0, math.radians(45)), linea=0.018)
    bola(0.045, C['naranja'], padre=e, loc=(0, -0.045, 0.13), linea=0.012)
    return e


def ocarina(padre, C, loc):
    o = vacio('ocarina', loc, padre)
    bola(0.14, C['arcilla'], s=(1.5, 0.8, 0.85), padre=o, linea=0.018)
    cono(0.045, 0.035, 0.12, C['arcilla'], padre=o, loc=(-0.07, 0, 0.12), rot=(0, -0.4, 0), linea=0.016)
    for x, z in ((-0.1, -0.01), (-0.02, 0.03), (0.06, -0.02), (0.13, 0.01)):
        bola(0.018, C['negro'], padre=o, loc=(x, -0.11, z), linea=0)
    return o


def heroe(edad, loc, gesto='feliz', con_espada=False):
    """edad: 'nino' o 'adulto'. Se reconoce por la bufanda naranja y el pelo alborotado."""
    C = colores()
    adulto = edad == 'adulto'
    H = vacio('heroe ' + edad, loc, escala=1.0 if adulto else 0.78)
    alto = 0.3 if adulto else 0.0
    for s in (-1, 1):
        cono(0.085, 0.085, 0.34 + alto, C['oscuro'], padre=H, loc=(s * 0.15, 0, 0.19 + alto / 2), linea=0.022)
        bola(0.14, C['cuero'], s=(1, 1.35, 0.75), padre=H, loc=(s * 0.16, -0.05, 0.07), linea=0.022)
    cuerpo = vacio('cuerpo ' + edad, (0, 0, alto), H)
    cono(0.46, 0.2, 0.62, C['azul'], padre=cuerpo, loc=(0, 0, 0.62), linea=0.03)
    cono(0.47, 0.452, 0.06, C['papel'], padre=cuerpo, loc=(0, 0, 0.34), linea=0.012)
    if adulto:
        cono(0.35, 0.33, 0.1, C['cuero'], padre=cuerpo, loc=(0, 0, 0.55), linea=0.016)
        bola(0.07, C['oro'], s=(1, 0.4, 1), padre=cuerpo, loc=(0, -0.35, 0.55), linea=0.016)
        capa = cono(0.72, 0.22, 1.05, C['rojo'], padre=cuerpo, loc=(0, 0.3, 0.4), linea=0.025)
        capa.scale = (1, 0.35, 1)
    bola(0.22, C['naranja'], s=(1.15, 1.0, 0.45), padre=cuerpo, loc=(0, 0, 0.93))
    tubo([(0.18, -0.05, 0.94), (0.48, 0, 0.91), (0.73, 0.05, 1.01), (0.98, 0.05, 0.92)], 0.07, C['naranja'], cuerpo, nombre='bufanda')
    cab = vacio('cabeza ' + edad, (0, 0, 1.0), cuerpo)
    bola(0.46, C['piel'], padre=cab, loc=(0, 0, 0.42), linea=0.032)
    cara(cab, C, gesto=gesto)
    pelo_corto(cab, C, C['pelo'])
    brazo(cuerpo, C, -1, (-0.34, -0.18, -0.26), C['azul'], 'brazo izq ' + edad)
    d = (0.42, -0.2, 0.28) if con_espada else (0.36, -0.18, -0.24)
    hd = brazo(cuerpo, C, 1, d, C['azul'], 'brazo der ' + edad)
    if con_espada:
        espada(hd, C, (d[0] + 0.02, d[1] - 0.09, d[2] + 0.04), (0, 0.18, 0))
    return H


def enemigo(loc, gesto='enojo', escala=1.0):
    """Bicho de sombra: bola morada con cuernos, ojos amarillos y dientes."""
    C = colores()
    E = vacio('enemigo', loc, escala=escala)
    bola(0.5, C['sombra'], s=(1.05, 0.95, 0.95), padre=E, loc=(0, 0, 0.62), linea=0.032)
    for s in (-1, 1):
        cono(0.13, 0.0, 0.42, C['gris'], lados=10, padre=E, loc=(s * 0.32, 0, 1.12), rot=(0, s * 0.55, 0), linea=0.022)
        bola(0.11, C['ojo_malo'], s=(1, 0.4, 0.85), padre=E, loc=(s * 0.18, -0.46, 0.74), linea=0.018)
        bola(0.04, C['negro'], s=(0.7, 0.4, 1.3), padre=E, loc=(s * 0.17, -0.51, 0.73), linea=0)
        tubo([(s * 0.05, -0.49, 0.85), (s * 0.18, -0.48, 0.91), (s * 0.32, -0.41, 0.96)], 0.028, C['negro'], E, False)
        bola(0.14, C['sombra'], s=(1, 1.3, 0.7), padre=E, loc=(s * 0.25, -0.06, 0.12), linea=0.022)
        tubo([(s * 0.45, 0, 0.62), (s * 0.68, -0.08, 0.5), (s * 0.7, -0.15, 0.32)], 0.05, C['sombra'], E)
    tubo([(-0.2, -0.45, 0.47), (0, -0.485, 0.42), (0.2, -0.45, 0.47)], 0.025, C['negro'], E, False)
    for x in (-0.11, 0.11):
        cono(0.0, 0.045, 0.09, C['piel'], lados=6, padre=E, loc=(x, -0.485, 0.40), linea=0.008)
    return E


def vecino(tipo, loc):
    """Habitantes del mundo: 'sabio' (barba y gorro), 'guardiana' (lanza) y 'panadero'."""
    C = colores()
    V = vacio('vecino ' + tipo, loc, escala=0.92)
    ropa = {'sabio': C['morado'], 'guardiana': C['verde'], 'panadero': C['rojo']}[tipo]
    for s in (-1, 1):
        bola(0.13, C['cuero'], s=(1, 1.3, 0.75), padre=V, loc=(s * 0.16, -0.05, 0.07), linea=0.022)
    cono(0.46, 0.2, 0.85, ropa, padre=V, loc=(0, 0, 0.52), linea=0.03)
    cab = vacio('cabeza ' + tipo, (0, 0, 1.0), V)
    bola(0.46, C['piel'], padre=cab, loc=(0, 0, 0.42), linea=0.032)
    cara(cab, C)
    brazo(V, C, -1, (-0.35, -0.18, -0.2), ropa, 'brazo izq ' + tipo)
    d = brazo(V, C, 1, (0.4, -0.2, -0.1), ropa, 'brazo der ' + tipo)
    if tipo == 'sabio':
        cono(0.5, 0.0, 0.7, ropa, padre=cab, loc=(0, 0.03, 1.1), rot=(0, 0.12, 0), linea=0.028)
        cono(0.62, 0.62, 0.05, C['oro'], padre=cab, loc=(0, 0.02, 0.77), linea=0.022)
        for x, z, r in ((-0.27, 0.2, 0.11), (0.27, 0.2, 0.11), (-0.16, 0.06, 0.13), (0.16, 0.06, 0.13), (0, 0.0, 0.15), (0, -0.18, 0.11)):
            bola(r, C['gris'], padre=cab, loc=(x, -0.37, z), linea=0.016)
    elif tipo == 'guardiana':
        bola(0.5, C['acero'], s=(1, 1, 0.65), padre=cab, loc=(0, 0.05, 0.76), linea=0.028)
        tubo([(0, 0.05, 1.05), (0.1, 0.1, 1.28), (0.34, 0.14, 1.26)], 0.07, C['rojo'], cab)
        for s in (-1, 1):
            tubo([(s * 0.43, -0.05, 0.62), (s * 0.5, -0.1, 0.32), (s * 0.42, -0.16, 0.04)], 0.09, C['pelo'], cab)
        tubo([(0.43, -0.28, -0.8), (0.43, -0.28, 0.75)], 0.032, C['cuero'], d)
        cono(0.09, 0.0, 0.24, C['acero'], lados=4, padre=d, loc=(0.43, -0.28, 0.86), linea=0.018)
    else:
        for x, z, r in ((-0.2, 0.98, 0.2), (0.2, 0.98, 0.2), (0, 1.08, 0.24)):
            bola(r, C['piel'], padre=cab, loc=(x, 0, z), linea=0.022)
        tubo([(-0.2, -0.43, 0.31), (0, -0.475, 0.335), (0.2, -0.43, 0.31)], 0.028, C['pelo'], cab, False)
        bola(0.17, C['papel'], s=(1.5, 0.8, 0.75), padre=d, loc=(0.46, -0.26, -0.04), linea=0.018)
    return V


def pixel(loc):
    """El personaje de la casa en videojuegos: cabeza blanca, cuerpo de píxeles, flota."""
    C = colores()
    P = vacio('pixel', loc)
    u = 0.14
    for f, xs in enumerate(([-1, 0, 1], [-1, 0, 1], [-0.5, 0.5])):
        for k, x in enumerate(xs):
            caja(u, u * 1.4, u, C['cian'] if (f + k) % 2 == 0 else C['morado'], padre=P, loc=(x * u, 0, 0.38 - f * u), linea=0.014)
    cab = vacio('cabeza pixel', (0, 0, 0.74), P)
    bola(0.34, C['piel'], padre=cab, linea=0.03)
    for s in (-1, 1):
        caja(0.085, 0.04, 0.12, C['negro'], padre=cab, loc=(s * 0.12, -0.325, 0.02), linea=0, nombre='ojo')
        caja(0.032, 0.02, 0.032, C['piel'], padre=cab, loc=(s * 0.12 - 0.018, -0.35, 0.052), linea=0)
    tubo([(-0.06, -0.322, -0.11), (0, -0.332, -0.14), (0.06, -0.322, -0.11)], 0.013, C['negro'], cab, False, 'boca')
    tubo([(0, 0, 0.32), (0.02, 0, 0.46), (0.07, 0, 0.53)], 0.016, C['negro'], cab, False)
    bola(0.055, C['morado'], padre=cab, loc=(0.08, 0, 0.55), linea=0.018)
    for s in (-1, 1):
        br = vacio('brazo pixel', (s * 0.2, -0.04, 0.34), P)
        fin = (s * 0.22, -0.05, -0.06 if s < 0 else 0.26)
        tubo([(0, 0, 0), (s * 0.14, -0.03, 0.02 if s < 0 else 0.1), fin], 0.022, C['negro'], br, False)
        bola(0.05, C['cian'], padre=br, loc=fin, linea=0.016)
    return P


def hoja():
    """Escena con todos los personajes en fila, para el visto bueno del dueño."""
    sc = nueva_escena('Zelda personajes', 1920, 1080)
    C = colores()
    w = bpy.data.worlds.new('Z3 fondo')
    w.use_nodes = True
    fondo = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND')
    fondo.inputs[0].default_value = (0.55, 0.45, 0.3, 1)
    sc.world = w
    # arriba: héroes, enemigo, Pixel · abajo: vecinos y objetos
    heroe('nino', (-3.4, 0, 2.5))
    heroe('adulto', (-1.4, 0, 2.5), con_espada=True)
    enemigo((1.2, 0, 2.5))
    pixel((3.4, 0, 2.7))
    vecino('sabio', (-3.4, 0, 0))
    vecino('guardiana', (-1.4, 0, 0))
    vecino('panadero', (0.6, 0, 0))
    espada(None, C, (2.4, 0, 0.45)).scale = (1.4,) * 3
    ocarina(None, C, (3.6, 0, 0.9)).scale = (2.2,) * 3
    sol = bpy.data.lights.new('sol', 'SUN')
    sol.energy, sol.angle = 2.4, 0.02
    poner(bpy.data.objects.new('sol', sol), rot=(math.radians(48), math.radians(-35), 0))
    cam = bpy.data.cameras.new('cam')
    cam.type, cam.ortho_scale = 'ORTHO', 9.4
    sc.camera = poner(bpy.data.objects.new('cam', cam), loc=(0, -12, 2.3), rot=(math.radians(90), 0, 0))
    return sc
