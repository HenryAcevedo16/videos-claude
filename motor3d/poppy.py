"""Short «El amigo hecho de tres niños» (serie de terror de videojuegos) en Blender 5.3, Eevee, 1080x1920, 60 fps.
Todo es de diseño propio: la mascota de masa, los niños y la fábrica NO copian nada del juego.

    blender --background --factory-startup --python motor3d/poppy.py -- <salida> [--hasta 3.55] [--fotos 0,15,45] [--blend ruta.blend]

- Sin --fotos: renderiza un MP4 (H.264 + audio de la voz) desde 0 hasta --hasta segundos.
- Con --fotos: solo esos cuadros (números de cuadro a 60 fps) como PNG en la carpeta <salida>.
Una colección por escena (E01_Gancho, ...). Letras: escena aparte «Letras» con cámara ortográfica, sumada en el compositor
para que no les afecte el desenfoque, la niebla ni el motion blur.
"""
import bpy, bmesh, json, math, os, random, sys
from mathutils import Vector

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOZ = os.path.join(RAIZ, 'assets', 'poppy', 'voz.wav')
TIEMPOS = os.path.join(RAIZ, 'assets', 'poppy', 'tiempos.json')
FPS = 60
SALUDO = 1.0  # signo del giro lateral del brazo derecho (hacia fuera)
FUENTE = 'C:/Windows/Fonts/ariblk.ttf'
ROJO = (1.0, 0.045, 0.025)
random.seed(7)


def F(seg):
    return round(seg * FPS)


# ================================================================ animación (Blender 5: acciones con capas)
def fcurves_de(idb):
    ad = idb.animation_data
    if not ad or not ad.action:
        return []
    act = ad.action
    if hasattr(act, 'fcurves') and not hasattr(act, 'layers'):
        return act.fcurves
    from bpy_extras import anim_utils
    cb = anim_utils.action_get_channelbag_for_slot(act, ad.action_slot)
    return cb.fcurves if cb else []


def key(dueno, attr, f, val=None, interp=None, idx=-1, easing='AUTO'):
    """Clave con easing (Bezier automático). interp='CONSTANT' para saltos (parpadeos, apariciones)."""
    if val is not None:
        if idx >= 0:
            getattr(dueno, attr)[idx] = val
        else:
            setattr(dueno, attr, val)
    dueno.keyframe_insert(attr, frame=f, index=idx)
    camino = dueno.path_from_id(attr)
    for fc in fcurves_de(dueno.id_data):
        if fc.data_path == camino and (idx < 0 or fc.array_index == idx):
            for kp in fc.keyframe_points:
                if abs(kp.co.x - f) < 0.01:
                    kp.interpolation = interp or 'BEZIER'
                    kp.easing = easing
                    kp.handle_left_type = kp.handle_right_type = 'AUTO_CLAMPED'


# ================================================================ materiales
def bsdf(m):
    return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')


def entrada(nodo, *nombres):
    for n in nombres:
        if n in nodo.inputs:
            return nodo.inputs[n]
    raise KeyError(nombres)


def hexc(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (a,)


def material(nombre, color, rough=0.5, metal=0.0, emis=None, fuerza=0.0, alpha=1.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = bsdf(m)
    b.inputs['Base Color'].default_value = hexc(color) if isinstance(color, str) else color
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emis:
        entrada(b, 'Emission Color', 'Emission').default_value = hexc(emis)
        b.inputs['Emission Strength'].default_value = fuerza
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha
        try:
            m.surface_render_method = 'BLENDED'
        except Exception:
            pass
    return m


def textura(nombre, c1, c2, escala=3.0, rough=(0.6, 0.9), metal=(0.0, 0.0), relieve=0.25, manchas=None, charcos=False, sss=0.0):
    """Material procedural: ruido de dos colores, rugosidad que varía y relieve. manchas=(color, escala) añade una 3.ª capa."""
    m = material(nombre, c1)
    nt, b = m.node_tree, bsdf(m)
    N, L = nt.nodes, nt.links
    co = N.new('ShaderNodeTexCoord')
    ru = N.new('ShaderNodeTexNoise')
    ru.inputs['Scale'].default_value = escala
    ru.inputs['Detail'].default_value = 9
    ru.inputs['Roughness'].default_value = 0.62
    L.new(co.outputs['Object'], ru.inputs['Vector'])
    rampa = N.new('ShaderNodeValToRGB')
    rampa.color_ramp.elements[0].position, rampa.color_ramp.elements[1].position = 0.35, 0.68
    rampa.color_ramp.elements[0].color, rampa.color_ramp.elements[1].color = hexc(c1), hexc(c2)
    L.new(ru.outputs['Factor' if 'Factor' in ru.outputs else 'Fac'], rampa.inputs[0])
    color = rampa.outputs['Color']
    fac = ru.outputs['Factor' if 'Factor' in ru.outputs else 'Fac']
    if manchas:
        mn = N.new('ShaderNodeTexNoise')
        mn.inputs['Scale'].default_value = manchas[1]
        mn.inputs['Detail'].default_value = 4
        L.new(co.outputs['Object'], mn.inputs['Vector'])
        r2 = N.new('ShaderNodeValToRGB')
        r2.color_ramp.elements[0].position, r2.color_ramp.elements[1].position = 0.56, 0.62
        L.new(mn.outputs[0], r2.inputs[0])
        mx = N.new('ShaderNodeMix')
        mx.data_type = 'RGBA'
        L.new(r2.outputs['Color'], mx.inputs[0])
        L.new(color, mx.inputs[6])
        mx.inputs[7].default_value = hexc(manchas[0])
        color = mx.outputs[2]
    L.new(color, b.inputs['Base Color'])
    mr = N.new('ShaderNodeMapRange')
    mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = rough
    L.new(fac, mr.inputs['Value'])
    rough_out = mr.outputs['Result']
    if charcos:  # charcos brillantes en el suelo
        cn = N.new('ShaderNodeTexNoise')
        cn.inputs['Scale'].default_value = 0.35
        cn.inputs['Detail'].default_value = 3
        L.new(co.outputs['Object'], cn.inputs['Vector'])
        r3 = N.new('ShaderNodeMapRange')
        r3.inputs['From Min'].default_value, r3.inputs['From Max'].default_value = 0.52, 0.56
        r3.inputs['To Min'].default_value, r3.inputs['To Max'].default_value = 1.0, 0.0
        L.new(cn.outputs[0], r3.inputs['Value'])
        mm = N.new('ShaderNodeMath')
        mm.operation = 'MULTIPLY'
        L.new(rough_out, mm.inputs[0])
        L.new(r3.outputs['Result'], mm.inputs[1])
        mm2 = N.new('ShaderNodeMath')
        mm2.operation = 'MAXIMUM'
        mm2.inputs[1].default_value = 0.04
        L.new(mm.outputs[0], mm2.inputs[0])
        rough_out = mm2.outputs[0]
    L.new(rough_out, b.inputs['Roughness'])
    if metal != (0.0, 0.0):
        mm = N.new('ShaderNodeMapRange')
        mm.inputs['To Min'].default_value, mm.inputs['To Max'].default_value = metal
        L.new(fac, mm.inputs['Value'])
        L.new(mm.outputs['Result'], b.inputs['Metallic'])
    bu = N.new('ShaderNodeBump')
    bu.inputs['Strength'].default_value = relieve
    rel = N.new('ShaderNodeTexNoise')
    rel.inputs['Scale'].default_value = escala * 6
    rel.inputs['Detail'].default_value = 10
    L.new(co.outputs['Object'], rel.inputs['Vector'])
    L.new(rel.outputs[0], bu.inputs['Height'])
    L.new(bu.outputs['Normal'], b.inputs['Normal'])
    if sss:
        entrada(b, 'Subsurface Weight', 'Subsurface').default_value = sss
        b.inputs['Subsurface Radius'].default_value = (1.0, 0.35, 0.3)
        try:
            b.inputs['Subsurface Scale'].default_value = 0.08
        except KeyError:
            pass
    return m


def materiales():
    M = {}
    M['concreto'] = textura('concreto', '#2a3135', '#4a5559', 2.2, (0.55, 0.95), relieve=0.35, manchas=('#14191a', 0.9), charcos=True)
    M['pared'] = textura('pared', '#1f2a2c', '#38494b', 1.4, (0.7, 0.95), relieve=0.4, manchas=('#3d2a22', 1.3))
    M['oxido'] = textura('oxido', '#3a3f44', '#6b3a22', 2.6, (0.35, 0.95), (0.85, 0.15), 0.5, manchas=('#8a4a24', 2.0))
    M['oxido_osc'] = textura('oxido_osc', '#1c2124', '#4b2a1b', 3.0, (0.4, 0.95), (0.8, 0.2), 0.5)
    M['masa'] = textura('masa', '#e6cdb0', '#d4b896', 1.8, (0.5, 0.7), relieve=0.18, manchas=('#cdb08f', 3.2), sss=0.35)
    M['papel'] = textura('papel', '#d8d4c8', '#a9a597', 4.0, (0.7, 0.9), relieve=0.5, manchas=('#7d7462', 2.5))
    M['boca'] = material('boca', '#120306', 0.4)
    M['diente'] = material('diente', '#e8e2cc', 0.3)
    M['boton_m'] = material('boton_m', '#b0156e', 0.22)
    M['boton_c'] = material('boton_c', '#0f8c8c', 0.22)
    M['negro'] = material('negro', '#050607', 0.5)
    M['plast_m'] = textura('plast_m', '#8c1a5c', '#5e1240', 3.0, (0.3, 0.55), relieve=0.08, manchas=('#3a2c2a', 1.5))
    M['plast_c'] = textura('plast_c', '#11706f', '#0b4a4c', 3.0, (0.3, 0.55), relieve=0.08, manchas=('#2f2c26', 1.5))
    M['plast_a'] = textura('plast_a', '#a88a1c', '#6e5a14', 3.0, (0.3, 0.55), relieve=0.08, manchas=('#3a2c2a', 1.5))
    M['cortina'] = material('cortina', '#9fc7c2', 0.25, alpha=0.35)
    M['neon_c'] = material('neon_c', '#0a0a0a', emis='#17f2e0', fuerza=18)
    M['neon_m'] = material('neon_m', '#0a0a0a', emis='#ff2bb5', fuerza=22)
    M['peluche'] = textura('peluche', '#5a4a6e', '#3e3350', 6.0, (0.85, 1.0), relieve=0.6)
    return M


# ================================================================ piezas básicas
def clave_nueva(o, nombre):
    """Shape key nueva que empieza en 0 (en Blender 5.3 empiezan en 1)."""
    kb = o.shape_key_add(name=nombre, from_mix=False)
    kb.value = 0.0
    return kb



def col_nueva(nombre, padre=None):
    c = bpy.data.collections.new(nombre)
    (padre or bpy.context.scene.collection).children.link(c)
    return c


COL = [None]


def poner(ob, mat=None, bisel=0.0):
    for c in ob.users_collection:
        c.objects.unlink(ob)
    COL[0].objects.link(ob)
    if mat:
        ob.data.materials.clear()
        ob.data.materials.append(mat)
    if bisel:
        md = ob.modifiers.new('bisel', 'BEVEL')
        md.width, md.segments = bisel, 2
    return ob


def caja(loc, tam, mat, bisel=0.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = (tam[0] / 2, tam[1] / 2, tam[2] / 2)
    bpy.ops.object.transform_apply(scale=True)
    return poner(o, mat, bisel)


def cilindro(loc, r, h, mat, rot=(0, 0, 0), v=24, bisel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc, rotation=rot)
    o = poner(bpy.context.object, mat, bisel)
    bpy.ops.object.shade_smooth()
    return o


def esfera(loc, r, mat, esc=(1, 1, 1), seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    o = bpy.context.object
    o.scale = esc
    poner(o, mat)
    bpy.ops.object.shade_smooth()
    return o


def luz(tipo, loc, color, potencia, rot=(0, 0, 0), tam=1.0, angulo=None, nombre='luz'):
    d = bpy.data.lights.new(nombre, tipo)
    d.color = hexc(color)[:3]
    d.energy = potencia
    if tipo == 'AREA':
        d.size = tam
    if tipo == 'SPOT':
        d.spot_size = angulo or math.radians(40)
        d.spot_blend = 0.6
    if tipo in ('POINT', 'SPOT'):
        d.shadow_soft_size = tam
    try:
        d.volume_factor = 1.0
    except AttributeError:
        pass
    o = bpy.data.objects.new(nombre, d)
    o.location, o.rotation_euler = loc, rot
    COL[0].objects.link(o)
    return o


def apuntar(o, a):
    d = Vector(a) - o.location
    o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


def parpadeo(mat, luces, ini, fin, base, semilla, ritmo=0.5):
    """Neón que falla: apagones cortos al azar (saltos secos, como un tubo de verdad)."""
    rnd = random.Random(semilla)
    s = entrada(bsdf(mat), 'Emission Strength')
    t = ini
    while t < fin:
        on = rnd.random() > 0.22
        f = F(t)
        val = base * (1 if on else rnd.uniform(0.02, 0.25))
        key(s, 'default_value', f, val, 'CONSTANT')
        for l, e in luces:
            key(l.data, 'energy', f, e * (val / base), 'CONSTANT')
        t += rnd.uniform(0.04, 0.12) if not on else rnd.uniform(0.15, ritmo * 2.2)


# ================================================================ la mascota de masa (diseño propio)
def mascota(loc=(0, 0, 0), mats=None):
    """Criatura de masa con forma de pera, ojos de botón distintos, gorro de panadero de papel y brazos largos.
    Armature: raiz > cuerpo > (brazo.L > antebrazo.L), (brazo.R > antebrazo.R). Shape keys: aplastar (masa blanda) y en la boca sonrisa, enojo, triste."""
    M = dict(MAT, **(mats or {}))
    arm_d = bpy.data.armatures.new('rig_mascota')
    rig = bpy.data.objects.new('rig_mascota', arm_d)
    COL[0].objects.link(rig)
    rig.location = loc
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_d.edit_bones

    def hueso(n, a, b, padre=None):
        h = eb.new(n)
        h.head, h.tail = a, b
        if padre:
            h.parent = eb[padre]
        return h
    hueso('raiz', (0, 0, 0), (0, 0, 0.4))
    hueso('cuerpo', (0, 0, 0.4), (0, 0, 2.1), 'raiz')
    for s, x in (('L', 1), ('R', -1)):
        hueso(f'brazo.{s}', (0.82 * x, -0.1, 1.45), (1.05 * x, -0.2, 0.85), 'cuerpo')
        hueso(f'antebrazo.{s}', (1.05 * x, -0.2, 0.85), (1.12 * x, -0.32, 0.25), f'brazo.{s}')
    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in rig.pose.bones:
        pb.rotation_mode = 'XYZ'

    def pegar_hueso(o, hueso_n):
        mw = o.matrix_world.copy()
        o.parent = rig
        o.parent_type = 'BONE'
        o.parent_bone = hueso_n
        bpy.context.view_layer.update()
        o.matrix_world = mw

    # cuerpo: pera de masa que se aplasta en la base
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=1.0, location=(0, 0, 0))
    cu = bpy.context.object
    cu.name = 'masa_cuerpo'
    for v in cu.data.vertices:
        x, y, z = v.co
        ancho = 1.0 + 0.28 * max(0.0, -z)  # más ancho abajo
        v.co = Vector((x * 0.95 * ancho, y * 0.85 * ancho, max(z, -0.72) * 1.15))
    poner(cu, M['masa'])
    cu.location = Vector(loc) + Vector((0, 0, 1.25))
    bpy.ops.object.shade_smooth()
    sub = cu.modifiers.new('sub', 'SUBSURF')
    sub.levels = sub.render_levels = 1
    tx = bpy.data.textures.new('bultos', 'CLOUDS')
    tx.noise_scale = 0.45
    dsp = cu.modifiers.new('bultos', 'DISPLACE')
    dsp.texture, dsp.strength, dsp.mid_level = tx, 0.07, 0.5
    cu.shape_key_add(name='Basis')
    k = clave_nueva(cu, 'aplastar')
    for i, v in enumerate(cu.data.vertices):
        x, y, z = v.co
        k.data[i].co = Vector((x * 1.08, y * 1.08, (z + 0.83) * 0.86 - 0.83))
    vg = cu.vertex_groups.new(name='cuerpo')
    vg.add(range(len(cu.data.vertices)), 1.0, 'REPLACE')
    cu.parent = rig
    am = cu.modifiers.new('rig', 'ARMATURE')
    am.object = rig
    cu.modifiers.move(len(cu.modifiers) - 1, 0)

    # superficie frontal del cuerpo (para pegar cara): elipsoide aproximado
    def frente(x, z):
        zz = (z - 1.25) / 1.15
        a = 0.95 * (1.0 + 0.28 * max(0.0, -zz))
        b = 0.85 * (1.0 + 0.28 * max(0.0, -zz))
        r = max(0.0, 1 - (x / a) ** 2 - zz ** 2)
        return -b * math.sqrt(r)

    # boca: media luna sobre la superficie, con shape key «sonrisa» (más ancha y abierta)
    me = bpy.data.meshes.new('boca')
    bm = bmesh.new()
    n = 28

    def pts(ancho, curva, abre):
        arriba, abajo = [], []
        for i in range(n + 1):
            s = -1 + 2 * i / n
            x = s * ancho
            zc = 1.36 + curva * (s * s) - curva
            arriba.append((x, zc + 0.012))
            abajo.append((x, zc - abre * (1 - s * s) - 0.012))
        return arriba + abajo[::-1]
    base = pts(0.30, 0.10, 0.05)
    vs = [bm.verts.new((x, frente(x, z) - 0.035, z)) for x, z in base]
    bm.faces.new(vs)
    bm.to_mesh(me)
    bm.free()
    bo = bpy.data.objects.new('boca', me)
    poner(bo, M['boca'])
    bo.location = loc
    bo.shape_key_add(name='Basis')
    for nombre_k, forma in (('sonrisa', (0.52, 0.22, 0.24)), ('enojo', (0.42, -0.13, 0.2)), ('triste', (0.26, -0.11, 0.035))):
        ks = clave_nueva(bo, nombre_k)
        for i, (x, z) in enumerate(pts(*forma)):
            ks.data[i].co = Vector((x, frente(x, z) - 0.03, z))
    sol = bo.modifiers.new('grosor', 'SOLIDIFY')
    sol.thickness = 0.03
    pegar_hueso(bo, 'cuerpo')
    # dientes cuadrados (aparecen con la sonrisa: van dentro de la boca)
    dientes = []
    for i in range(7):
        s = -0.75 + i * 0.25
        x = s * 0.52
        z = 1.36 + 0.22 * s * s - 0.22 - 0.045
        d = caja((x + loc[0], frente(x, z) - 0.055 + loc[1], z + loc[2]), (0.1, 0.04, 0.085), M['diente'], 0.015)
        d.scale = (1, 1, 0.001)
        pegar_hueso(d, 'cuerpo')
        dientes.append(d)

    # ojos de botón, distintos (uno magenta y uno verde azulado), cosidos
    ojos = []
    for x, mt in ((-0.34, M['boton_m']), (0.31, M['boton_c'])):
        z = 1.82 if x < 0 else 1.86
        y = frente(x, z) - 0.02 + loc[1]
        b = cilindro((x + loc[0], y, z + loc[2]), 0.16 if x < 0 else 0.13, 0.06, mt, rot=(math.pi / 2, 0, 0), v=32, bisel=0.02)
        b.rotation_euler.z = -x * 0.6
        for hx, hz in ((-0.04, 0.04), (0.04, 0.04), (-0.04, -0.04), (0.04, -0.04)):
            h = cilindro((x + hx + loc[0], y - 0.03, z + hz + loc[2]), 0.017, 0.03, M['negro'], rot=(math.pi / 2, 0, 0), v=12)
            pegar_hueso(h, 'cuerpo')
        hilo = caja((x + loc[0], y - 0.035, z + loc[2]), (0.13, 0.012, 0.012), M['papel'], 0, rot=(0, 0.785, 0))
        pegar_hueso(hilo, 'cuerpo')
        pegar_hueso(b, 'cuerpo')
        ojos.append(b)

    # gorro de panadero de papel, arrugado y ladeado
    g1 = cilindro((0.12 + loc[0], 0.05 + loc[1], 2.42 + loc[2]), 0.36, 0.34, M['papel'], v=32)
    g2 = esfera((0.16 + loc[0], 0.05 + loc[1], 2.74 + loc[2]), 0.5, M['papel'], (1, 0.95, 0.62))
    for g in (g1, g2):
        tx2 = bpy.data.textures.new('arrugas', 'CLOUDS')
        tx2.noise_scale = 0.12
        d2 = g.modifiers.new('arrugas', 'DISPLACE')
        d2.texture, d2.strength = tx2, 0.05
        g.rotation_euler = (0.08, -0.2, 0)
        pegar_hueso(g, 'cuerpo')

    # brazos largos de masa, deformados por dos huesos cada uno (pesos según la altura)
    for s, x in (('L', 1), ('R', -1)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.15, depth=1.25, location=(1.03 * x, -0.2, 0.9))
        br = bpy.context.object
        br.name = f'brazo_{s}'
        bm = bmesh.new()
        bm.from_mesh(br.data)
        bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) > 0.5], cuts=10)
        for v in bm.verts:  # más grueso en el hombro, fino en la muñeca
            k = 1.25 - 0.55 * (0.625 - v.co.z) / 1.25
            v.co.x *= k
            v.co.y *= k
        bm.to_mesh(br.data)
        bm.free()
        br.rotation_euler = (0.12, 0.2 * x, 0)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
        poner(br, M['masa'])
        bpy.ops.object.shade_smooth()
        sb = br.modifiers.new('sub', 'SUBSURF')
        sb.levels = sb.render_levels = 1
        mano = esfera((1.12 * x, -0.33, 0.25), 0.22, M['masa'], (1.0, 0.8, 1.15))
        for obj in (br, mano):
            obj.location = Vector(obj.location) + Vector(loc)
            g_a, g_b = obj.vertex_groups.new(name=f'brazo.{s}'), obj.vertex_groups.new(name=f'antebrazo.{s}')
            mw = obj.matrix_world
            for v in obj.data.vertices:
                z = (mw @ v.co).z - loc[2]
                w = min(1, max(0, (0.95 - z) / 0.25 + 0.5))  # 0 arriba (brazo), 1 abajo (antebrazo)
                g_a.add([v.index], 1 - w, 'REPLACE')
                g_b.add([v.index], w, 'REPLACE')
            obj.parent = rig
            obj.matrix_parent_inverse = rig.matrix_world.inverted()
            md = obj.modifiers.new('rig', 'ARMATURE')
            md.object = rig
            obj.modifiers.move(len(obj.modifiers) - 1, 0)
    return dict(rig=rig, cuerpo=cu, boca=bo, dientes=dientes, ojos=ojos, frente=frente, gorro=(g1, g2))


def respirar(m, ini, fin, fase=0.0):
    """Masa viva: respira y se balancea (ondas suaves con easing, nunca lineal)."""
    kb = m['cuerpo'].data.shape_keys.key_blocks['aplastar']
    pb = m['rig'].pose.bones['cuerpo']
    t, i = ini, 0
    while t <= fin + 0.01:
        key(kb, 'value', F(t), 0.12 + 0.12 * math.sin(i * math.pi + fase))
        key(pb, 'rotation_euler', F(t), 0.04 * math.sin(i * 1.7 + fase), idx=1)
        t += 0.55
        i += 1


def sonreir(m, f0, f1, valor=1.0):
    ks = m['boca'].data.shape_keys.key_blocks['sonrisa']
    key(ks, 'value', f0, 0.0)
    key(ks, 'value', f1, valor)
    for i, d in enumerate(m['dientes']):
        key(d, 'scale', f0 + int((f1 - f0) * 0.35), 0.001, idx=2)
        key(d, 'scale', f1, 1.0, idx=2)


# ================================================================ E01 · fábrica de juguetes en ruinas (kitbash propio)
def fabrica():
    M = MAT
    caja((0, -9, -0.05), (12, 34, 0.1), M['concreto'], 0)
    for x in (-5.6, 5.6):  # paredes: zócalo de concreto + paneles de chapa oxidada con huecos
        caja((x, -9, 1.2), (0.3, 34, 2.4), M['pared'], 0.02)
        y = -25.5
        while y < 8:
            if random.random() > 0.12:
                p = caja((x * 0.99, y, 4.6), (0.12, 1.45, 4.4), M['oxido'], 0.02)
                p.rotation_euler.x = random.uniform(-0.03, 0.03)
            y += 1.55
    caja((0, 8, 3.5), (12, 0.3, 7), M['pared'], 0.02)
    # techo con cerchas y claraboyas rotas (por ahí entra la luna)
    for y in range(-24, 8, 4):
        caja((0, y, 6.8), (11.6, 0.25, 0.35), M['oxido_osc'], 0.02)
        for x in (-4, -1.4, 1.4, 4):
            caja((x, y + 2, 6.8), (0.2, 4, 0.2), M['oxido_osc'], 0.01)
    # pilares en I
    for y in range(-22, 6, 5):
        for x in (-3.9, 3.9):
            caja((x, y, 3.4), (0.42, 0.1, 6.8), M['oxido'], 0.01)
            caja((x - 0.2 * (x < 0) + 0.2 * (x > 0) - 0.0, y, 3.4), (0.06, 0.42, 6.8), M['oxido'], 0.01)
    # cinta transportadora con rodillos y juguetes encima
    caja((-3.0, -4, 0.95), (1.3, 13, 0.18), M['oxido_osc'], 0.03)
    caja((-3.0, -4, 1.06), (1.15, 12.8, 0.04), M['negro'], 0.01)
    for y in range(-10, 3, 2):
        for x in (-3.55, -2.45):
            caja((x, y, 0.45), (0.12, 0.12, 0.9), M['oxido'], 0.01)
    for i in range(7):
        y = -9.5 + i * 1.8
        caja((-3.0 + random.uniform(-0.3, 0.3), y, 1.28), (0.4, 0.4, 0.4), random.choice([M['plast_m'], M['plast_c'], M['plast_a']]), 0.05,
             rot=(0, 0, random.uniform(0, 1)))
    # cajas rotas, bloques y pelotas en el suelo
    for _ in range(26):
        x = random.choice([-1, 1]) * random.uniform(1.8, 5.0)
        y = random.uniform(-23, 5)
        s = random.uniform(0.25, 0.6)
        mt = random.choice([M['plast_m'], M['plast_c'], M['plast_a'], M['oxido']])
        if random.random() < 0.65:
            caja((x, y, s / 2), (s, s, s), mt, 0.04, rot=(0, random.uniform(-0.3, 0.3), random.uniform(0, 3)))
        else:
            esfera((x, y, s / 2), s / 2, mt)
    for x, y in ((3.6, -6.5), (3.2, -15), (-4.6, -18), (4.4, 1.5)):  # pilas de cajones grandes
        for k in range(random.randint(1, 3)):
            caja((x + random.uniform(-0.2, 0.2), y, 0.6 + k * 1.15), (1.2, 1.2, 1.1), M['oxido_osc'], 0.05, rot=(0, 0, random.uniform(-0.2, 0.2)))
    # peluche genérico tirado (cabeza, orejas, cuerpo)
    esfera((2.2, -1.2, 0.35), 0.38, M['peluche'], (1, 1, 0.85))
    for dx in (-0.25, 0.25):
        esfera((2.2 + dx, -1.2, 0.72), 0.13, M['peluche'])
    esfera((2.6, -0.8, 0.22), 0.3, M['peluche'], (1.2, 1, 0.7))
    # cadenas colgando
    for x, y, l in ((-1.8, -8, 3.2), (1.6, -11, 2.4), (-0.8, -15, 3.6), (2.4, -3.5, 2.0)):
        for k in range(int(l / 0.18)):
            cilindro((x, y, 6.7 - k * 0.18), 0.035, 0.16, M['oxido_osc'], rot=(0, 0, 0), v=8)
        cilindro((x, y, 6.7 - l - 0.1), 0.06, 0.18, M['oxido'], v=12)
    # marco de puerta roto con cortina de tiras de plástico (la cámara la atraviesa)
    for x in (-1.9, 1.9):
        caja((x, -12, 1.8), (0.35, 0.35, 3.6), M['oxido'], 0.03)
    caja((0, -12, 3.7), (4.2, 0.4, 0.35), M['oxido'], 0.03, rot=(0, 0.05, 0))
    tiras = []
    for i in range(12):
        x = -1.55 + i * 0.28
        if i in (5, 6):  # hueco por donde pasa la cámara
            continue
        largo = 3.4 if i not in (2, 9) else random.uniform(1.4, 2.2)
        me = bpy.data.meshes.new('tira')
        me.from_pydata([(-0.13, 0, 0), (0.13, 0, 0), (0.13, 0, -largo), (-0.13, 0, -largo)], [], [(0, 1, 2, 3)])
        t = bpy.data.objects.new('tira', me)  # el origen queda arriba: se balancea desde el marco
        t.location = (x, -12, 3.52)
        t.rotation_euler.z = random.uniform(-0.15, 0.15)
        COL[0].objects.link(t)
        poner(t, M['cortina'])
        tiras.append(t)
    # neón de techo (tubos) y anillo magenta detrás de la mascota
    tubos = []
    for y in (-19, -13.5, -8, -2.5, 3):
        tubos.append(cilindro((0, y, 6.2), 0.05, 2.6, MAT['neon_c'], rot=(0, math.pi / 2, 0), v=12))
    bpy.ops.mesh.primitive_torus_add(major_radius=1.9, minor_radius=0.05, location=(0, 4.5, 3.1), rotation=(math.pi / 2, 0, 0))
    poner(bpy.context.object, MAT['neon_m'])
    return tiras


def luces_fabrica():
    L = {}
    L['luna1'] = luz('SPOT', (1.0, -9, 7.5), '#5fe3d6', 6000, tam=0.3, angulo=math.radians(22), nombre='luna1')
    apuntar(L['luna1'], (0.3, -7.5, 0))
    L['luna2'] = luz('SPOT', (-1.4, -2, 7.5), '#5fe3d6', 4500, tam=0.3, angulo=math.radians(20), nombre='luna2')
    apuntar(L['luna2'], (-0.8, -0.8, 0))
    L['clave'] = luz('AREA', (-2.8, -4.2, 3.6), '#c9efe9', 380, tam=2.0, nombre='clave')
    apuntar(L['clave'], (0, 0, 1.6))
    L['contorno'] = luz('SPOT', (1.6, 2.8, 3.4), '#ff2bb5', 4200, tam=0.4, angulo=math.radians(50), nombre='contorno')
    apuntar(L['contorno'], (0, 0, 1.7))
    L['contorno2'] = luz('SPOT', (-1.8, 2.6, 2.2), '#ff2bb5', 2600, tam=0.4, angulo=math.radians(50), nombre='contorno2')
    apuntar(L['contorno2'], (0, 0, 1.2))
    L['relleno'] = luz('AREA', (0.5, -9, 1.2), '#2a6f8c', 60, tam=4, nombre='relleno')
    apuntar(L['relleno'], (0, 0, 1.0))
    L['anillo'] = luz('POINT', (0, 4.3, 3.1), '#ff2bb5', 900, tam=1.2, nombre='anillo')
    tubos = []
    for y in (-19, -13.5, -8, -2.5, 3):
        tubos.append(luz('AREA', (0, y, 6.05), '#17f2e0', 140, rot=(0, 0, 0), tam=2.4, nombre='tubo'))
    L['tubos'] = tubos
    return L


# ================================================================ mundo, render y compositor
def mundo(sc):
    w = bpy.data.worlds.new('noche_fabrica')
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = next(n for n in nt.nodes if n.type == 'BACKGROUND')
    bg.inputs['Color'].default_value = hexc('#010304')
    bg.inputs['Strength'].default_value = 1.0
    vol = nt.nodes.new('ShaderNodeVolumePrincipled')
    vol.inputs['Color'].default_value = hexc('#9fd8d2')
    vol.inputs['Density'].default_value = 0.013
    vol.inputs['Anisotropy'].default_value = 0.45
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_WORLD')
    nt.links.new(vol.outputs[0], out.inputs['Volume'])


def ajustes(sc, muestras=64):
    r = sc.render
    try:
        r.engine = 'BLENDER_EEVEE_NEXT'
    except TypeError:
        r.engine = 'BLENDER_EEVEE'
    r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, 100
    r.fps, r.fps_base = FPS, 1.0
    sc.eevee.taa_render_samples = muestras
    for p, v in (('use_raytracing', True), ('volumetric_tile_size', '4'), ('volumetric_samples', 96), ('volumetric_end', 60.0),
                 ('use_volumetric_shadows', True), ('volumetric_light_clamp', 0.0), ('motion_blur_steps', 1), ('shadow_pool_size', '1024')):
        try:
            setattr(sc.eevee, p, v)
        except Exception:
            pass
    r.use_motion_blur = True
    r.motion_blur_shutter = 0.35
    vs = sc.view_settings
    try:
        vs.view_transform = 'Khronos PBR Neutral'
    except TypeError:
        vs.view_transform = 'AgX'
    vs.look = 'None'
    vs.exposure = 0.0


def compositor(sc, letras, golpes, sustos, sepia=None):
    """Bloom suave, aberración cromática en los sustos, frame de impacto en B/N, viñeta, grano, y letras encima (limpias)."""
    ng = bpy.data.node_groups.new('post', 'CompositorNodeTree')
    sc.compositing_node_group = ng
    sc.render.use_compositing = True
    N, Lk = ng.nodes, ng.links
    ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    out = N.new('NodeGroupOutput')
    rl = N.new('CompositorNodeRLayers')
    rl.scene = sc
    gl = N.new('CompositorNodeGlare')
    for v in ('Bloom', 'BLOOM'):
        try:
            gl.inputs['Type'].default_value = v
            break
        except Exception:
            pass
    gl.inputs['Threshold'].default_value = 0.9
    gl.inputs['Strength'].default_value = 0.45
    gl.inputs['Size'].default_value = 0.6
    Lk.new(rl.outputs['Image'], gl.inputs['Image'])
    ld = N.new('CompositorNodeLensdist')
    ld.inputs['Dispersion'].default_value = 0.0
    Lk.new(gl.outputs['Image'], ld.inputs['Image'])
    disp = ld.inputs['Dispersion']
    key(disp, 'default_value', 0, 0.0)
    for f in sustos:
        key(disp, 'default_value', f - 1, 0.0)
        key(disp, 'default_value', f, 0.09, 'BEZIER')
        key(disp, 'default_value', f + 24, 0.0)
    hs = N.new('CompositorNodeHueSat')
    Lk.new(ld.outputs['Image'], hs.inputs['Image'])
    bc = N.new('CompositorNodeBrightContrast')
    Lk.new(hs.outputs['Image'], bc.inputs['Image'])
    sat, con = hs.inputs['Saturation'], entrada(bc, 'Contrast', 'Contraste')
    # tinte sepia del flashback (multiplica por un color cálido)
    sp = N.new('ShaderNodeMix')
    sp.data_type, sp.blend_type = 'RGBA', 'MULTIPLY'
    sp.inputs[7].default_value = (1.0, 0.72, 0.42, 1.0)
    Lk.new(bc.outputs['Image'], sp.inputs[6])
    a0, a1 = (F(sepia[0]), F(sepia[1])) if sepia else (-10, -10)
    en_sepia = lambda f: a0 <= f < a1
    marcas = sorted({0, a0, a1} | {g for g in golpes} | {g + 2 for g in golpes})
    for f in marcas:
        if f < 0:
            continue
        golpe = any(g <= f < g + 2 for g in golpes)
        key(sat, 'default_value', f, 0.0 if golpe else (0.12 if en_sepia(f) else 1.0), 'CONSTANT')
        key(con, 'default_value', f, 45.0 if golpe else (12.0 if en_sepia(f) else 0.0), 'CONSTANT')
        key(sp.inputs[0], 'default_value', f, 0.0 if golpe else (0.9 if en_sepia(f) else 0.0), 'CONSTANT')
    bc_out = sp.outputs[2]
    # viñeta: elipse desenfocada → multiplica
    el = N.new('CompositorNodeEllipseMask')
    el.inputs['Size'].default_value = (0.95, 0.78)
    bl = N.new('CompositorNodeBlur')
    try:
        bl.inputs['Size'].default_value = (260, 260)
    except Exception:
        pass
    Lk.new(el.outputs[0], bl.inputs['Image'])
    m1 = N.new('ShaderNodeMath')
    m1.operation = 'MULTIPLY_ADD'
    m1.inputs[1].default_value, m1.inputs[2].default_value = 0.62, 0.38
    Lk.new(bl.outputs[0], m1.inputs[0])
    mv = N.new('ShaderNodeMix')
    mv.data_type, mv.blend_type = 'RGBA', 'MULTIPLY'
    mv.inputs[0].default_value = 1.0
    Lk.new(bc_out, mv.inputs[6])
    Lk.new(m1.outputs[0], mv.inputs[7])
    # grano ligero que cambia cada cuadro
    ic = N.new('CompositorNodeImageCoordinates')
    Lk.new(rl.outputs['Image'], ic.inputs['Image'])
    st = N.new('CompositorNodeSceneTime')
    wn = N.new('ShaderNodeTexWhiteNoise')
    wn.noise_dimensions = '4D'
    Lk.new(ic.outputs['Pixel'], wn.inputs['Vector'])
    Lk.new(st.outputs['Frame'], wn.inputs['W'])
    g1 = N.new('ShaderNodeMath')
    g1.operation = 'MULTIPLY_ADD'
    g1.inputs[1].default_value, g1.inputs[2].default_value = 0.045, -0.0225
    Lk.new(wn.outputs['Value'], g1.inputs[0])
    mg = N.new('ShaderNodeMix')
    mg.data_type, mg.blend_type = 'RGBA', 'ADD'
    mg.inputs[0].default_value = 1.0
    Lk.new(mv.outputs[2], mg.inputs[6])
    Lk.new(g1.outputs[0], mg.inputs[7])
    # letras encima
    rl2 = N.new('CompositorNodeRLayers')
    rl2.scene = letras
    ao = N.new('CompositorNodeAlphaOver')
    Lk.new(mg.outputs[2], ao.inputs['Background'])
    Lk.new(rl2.outputs['Image'], ao.inputs['Foreground'])
    Lk.new(ao.outputs['Image'], out.inputs[0])


# ================================================================ letras: planos de texto delante de una cámara ortográfica
# Cortes de las letras (| separa grupos de 1–3 palabras). Debe tener las mismas palabras que assets/poppy/guion.txt.
LETRAS = ("¿Y si el|amigo que te|salva en|Poppy Playtime|estuviera hecho de|tres niños?|En el|Capítulo 4|conoces a|Doey the Doughman.|"
          "Es amable,|te guía por|Safe Haven|y te ayuda|a sobrevivir.|Pero Doey|no es uno.|Es el|Experimento 1322.|Playtime Co.|"
          "fusionó a|tres niños|en un solo|cuerpo.|Matthew,|el líder|tranquilo.|Jack,|el más alegre.|Y Kevin,|el más|temperamental.|"
          "Jack cayó|en una|máquina de masa|durante una|visita a la|fábrica.|Sus padres|fueron a verlo|creyendo que|su hijo|"
          "había vuelto.|Tres mentes|en una|sola cabeza.|Y una|de ellas|nunca dejó|de estar|furiosa.|Cuando el|Prototype|destruye|"
          "Safe Haven,|Doey|se rompe.|Kevin intenta|matarte.|Y Matthew|y Jack|te piden|perdón|por lo que hace.|El verdadero|villano|"
          "nunca fue|Doey.|Fue lo que|le hicieron.|Si quieres|otro monstruo|con un pasado|triste,|sigue|la cuenta.|Y entonces…|"
          "¿te fiarías|de un amigo|hecho de|tres niños?")
# Letreros de arriba: ([(texto, color b/r/c, tamaño)], ini, fin, giro en grados)
TARJETAS = [
    ([('CAPÍTULO 4', 'r', 1.7)], 3.72, 6.1, -4),
    ([('EXPERIMENTO', 'b', 1.15), ('1322', 'r', 2.3)], 10.54, 12.52, 5),
    ([('EL', 'b', 1.1), ('VILLANO', 'r', 2.1), ('NO ERA ÉL', 'b', 1.5)], 36.55, 39.56, -3),
    ([('SIGUE', 'c', 1.9), ('LA CUENTA', 'c', 1.6)], 41.6, 42.64, 0),
]
CLAVES = ({'3', 'niños'}, {'capítulo', '4'}, {'experimento', '1322'}, {'villano'})


def grupos_letras(hasta):
    """Grupos según LETRAS, atados a los tiempos reales de la voz. Números en cifras. Palabra clave → grupo en rojo."""
    ws = json.load(open(TIEMPOS, encoding='utf-8'))['palabras']
    grupos = [g.split() for g in LETRAS.split('|')]
    assert sum(len(g) for g in grupos) == len(ws), (sum(len(g) for g in grupos), len(ws))
    out, k = [], 0
    for g in grupos:
        ini = ws[k]['ini']
        k += len(g)
        fin = ws[k]['ini'] if k < len(ws) else ws[-1]['fin'] + 0.6
        g = ['3' if w.lower() == 'tres' else w for w in g]
        lim = {w.lower().strip('¿?.,…') for w in g}
        rojo = any(c <= lim for c in CLAVES)
        if ini < hasta:
            out.append((' '.join(g).upper(), ini, min(fin, hasta), rojo))
    return out


def escena_letras(hasta):
    lt = bpy.data.scenes.new('Letras')
    ajustes(lt, muestras=8)
    lt.render.use_motion_blur = False
    lt.render.film_transparent = True
    lt.view_settings.view_transform = 'Standard'
    lt.view_settings.exposure = 0
    lt.world = None
    cd = bpy.data.cameras.new('cam_letras')
    cd.type, cd.ortho_scale = 'ORTHO', 19.2
    cam = bpy.data.objects.new('cam_letras', cd)
    cam.location = (0, 0, 10)
    lt.collection.objects.link(cam)
    lt.camera = cam
    fuente = bpy.data.fonts.load(FUENTE)
    blanco = material('letra_blanca', '#000000', emis='#ffffff', fuerza=1.0)
    rojo = material('letra_roja', '#000000', emis='#ff3b30', fuerza=1.0)
    borde = material('letra_borde', '#000000', emis='#000000', fuerza=0.0)
    for m in (blanco, rojo, borde):
        bsdf(m).inputs['Base Color'].default_value = (0, 0, 0, 1)
    y0 = 19.2 * (0.5 - 0.66)  # 66 % de la altura
    for i, (txt, ini, fin, es_rojo) in enumerate(grupos_letras(hasta)):
        tam = 1.35 if es_rojo else 1.15
        largo = len(txt) * tam * 0.70  # Arial Black: ~0.78 del tamaño por letra
        if largo > 9.6:
            tam *= 9.6 / largo
        piv = bpy.data.objects.new(f'grupo_{i:03d}', None)
        piv.location = (0, y0, 0)
        lt.collection.objects.link(piv)
        for capa, mat, off, z in (('borde', borde, 0.085 * tam / 1.15, -0.1), ('cara', rojo if es_rojo else blanco, 0.0, 0.0)):
            cu = bpy.data.curves.new(f'txt_{i}_{capa}', 'FONT')
            cu.body, cu.font, cu.size = txt, fuente, tam
            cu.align_x, cu.align_y = 'CENTER', 'CENTER'
            cu.offset = off
            o = bpy.data.objects.new(f'txt_{i}_{capa}', cu)
            o.data.materials.append(mat)
            o.location = (0.05 * (capa == 'borde'), -0.07 * (capa == 'borde'), z)
            o.parent = piv
            lt.collection.objects.link(o)
        a, b = F(ini), F(fin)
        if a <= 0:
            key(piv, 'scale', 0, (1, 1, 1), 'CONSTANT')
        else:
            key(piv, 'scale', a - 1, (0, 0, 0), 'CONSTANT')
            key(piv, 'scale', a, (1.28, 1.28, 1.28), 'BEZIER')
            key(piv, 'scale', a + 9, (1, 1, 1))
        key(piv, 'scale', max(a + 10, b - 1), (1, 1, 1), 'CONSTANT')
        key(piv, 'scale', max(a + 11, b), (0, 0, 0), 'CONSTANT')
    # letreros de arriba (10–20 % de la altura): entran con pop, como un sello
    cian = material('letra_cian', '#000000', emis='#2fd6ea', fuerza=1.0)
    bsdf(cian).inputs['Base Color'].default_value = (0, 0, 0, 1)
    colores = {'b': blanco, 'r': rojo, 'c': cian}
    for j, (lineas, ini, fin, giro) in enumerate(TARJETAS):
        if ini >= hasta:
            continue
        piv = bpy.data.objects.new(f'tarjeta_{j}', None)
        piv.location = (0, 19.2 * (0.5 - 0.15), 0)
        piv.rotation_euler.z = math.radians(giro)
        lt.collection.objects.link(piv)
        alto_total = sum(t for _, _, t in lineas) * 1.08
        yy = alto_total / 2
        for k, (txt, c, tam) in enumerate(lineas):
            largo = len(txt) * tam * 0.70
            if largo > 9.8:
                tam *= 9.8 / largo
            yy -= tam * 1.08 / 2
            for capa, mat, off, z in (('borde', borde, 0.1 * tam / 1.15, -0.1), ('cara', colores[c], 0.0, 0.0)):
                cu = bpy.data.curves.new(f'tar_{j}_{k}_{capa}', 'FONT')
                cu.body, cu.font, cu.size = txt, fuente, tam
                cu.align_x, cu.align_y = 'CENTER', 'CENTER'
                cu.offset = off
                o = bpy.data.objects.new(cu.name, cu)
                o.data.materials.append(mat)
                o.location = (0.06 * (capa == 'borde'), yy - 0.08 * (capa == 'borde'), z)
                o.parent = piv
                lt.collection.objects.link(o)
            yy -= tam * 1.08 / 2
        a, b = F(ini), F(min(fin, hasta))
        key(piv, 'scale', 0, (0, 0, 0), 'CONSTANT')
        key(piv, 'scale', a - 1, (0, 0, 0), 'CONSTANT')
        key(piv, 'scale', a, (1.6, 1.6, 1.6), 'BEZIER')
        key(piv, 'scale', a + 14, (1, 1, 1))
        key(piv, 'scale', b - 1, (1, 1, 1), 'CONSTANT')
        key(piv, 'scale', b, (0, 0, 0), 'CONSTANT')
    return lt


# ================================================================ E01 · gancho (0 – 3.55 s)
def e01_gancho(sc):
    COL[0] = col_nueva('E01_Gancho')
    VIS.append((COL[0], [(0, 3.6), (39.56, 99)]))
    tiras = fabrica()
    L = luces_fabrica()
    COL[0] = col_nueva('PJ_Mascota', bpy.data.collections['E01_Gancho'])
    m = mascota((0, 0, 0))
    COL[0] = bpy.data.collections['E01_Gancho']
    fin = F(3.55)
    # neón que falla
    parpadeo(MAT['neon_c'], [(l, 140) for l in L['tubos'][::2]], 0, 4.0, 18, 3, 0.6)
    parpadeo(MAT['neon_m'], [(L['anillo'], 900)], 0, 4.0, 22, 11, 1.2)
    # la mascota respira, saluda con un brazo y después sonríe de más
    respirar(m, 0, 3.6)
    pb = m['rig'].pose.bones
    for f, a, b in ((0, 0.0, 0.0), (F(0.7), SALUDO * 2.0, SALUDO * 0.5), (F(1.15), SALUDO * 2.2, SALUDO * 1.0), (F(1.6), SALUDO * 2.0, SALUDO * 0.3),
                    (F(2.05), SALUDO * 2.2, SALUDO * 1.0), (F(2.6), SALUDO * 0.15, 0.0)):
        key(pb['brazo.R'], 'rotation_euler', f, a, idx=2)
        key(pb['antebrazo.R'], 'rotation_euler', f, b, idx=2)
    key(pb['brazo.L'], 'rotation_euler', 0, 0.05, idx=2)
    key(pb['brazo.L'], 'rotation_euler', F(3.5), -0.08, idx=2)
    sonreir(m, F(2.15), F(2.85), 1.0)
    key(pb['cuerpo'], 'rotation_euler', F(2.4), 0.0, idx=0)
    key(pb['cuerpo'], 'rotation_euler', F(2.9), -0.07, idx=0)  # se inclina hacia la cámara
    # tiras de la cortina que se mueven cuando la cámara pasa
    for t in tiras:  # la cámara pasa por la puerta hacia F(1.0): las tiras cercanas se apartan y oscilan
        empuje = max(0.0, 1.2 - abs(t.location.x)) * 0.55
        key(t, 'rotation_euler', 0, 0.02, idx=0)
        key(t, 'rotation_euler', F(0.9), 0.0, idx=0)
        for k, f in enumerate((1.05, 1.35, 1.7, 2.1, 2.6)):
            key(t, 'rotation_euler', F(f), -empuje * (0.55 ** k) * (1 if k % 2 == 0 else -1), idx=0)
    # cámaras: 1) entra por la fábrica hasta la mascota; 2) primer plano de la sonrisa tras el golpe
    foco = bpy.data.objects.new('foco', None)
    COL[0].objects.link(foco)
    cams = []
    for n in ('cam_E01a', 'cam_E01b'):
        cd = bpy.data.cameras.new(n)
        cd.lens = 30
        cd.sensor_fit = 'VERTICAL'
        cd.sensor_height = 36
        cd.dof.use_dof = True
        cd.dof.focus_object = foco
        cd.clip_end = 80
        c = bpy.data.objects.new(n, cd)
        COL[0].objects.link(c)
        tr = c.constraints.new('TRACK_TO')
        tr.target, tr.track_axis, tr.up_axis = foco, 'TRACK_NEGATIVE_Z', 'UP_Y'
        cams.append(c)
    a, b = cams
    a.data.dof.aperture_fstop = 2.2
    for f, p in ((0, (0.9, -17.5, 2.05)), (F(1.0), (0.55, -12.4, 1.95)), (F(2.0), (0.25, -7.2, 1.85)), (F(2.85), (0.1, -4.0, 1.8))):
        key(a, 'location', f, p)
    b.data.lens = 38
    b.data.dof.aperture_fstop = 1.6
    key(b, 'location', F(2.86), (0.45, -3.9, 1.2))
    key(b, 'location', F(3.6), (0.12, -3.35, 1.3))
    key(foco, 'location', 0, (0, -0.7, 1.7))
    key(foco, 'location', F(2.85), (0, -0.75, 1.65))
    key(foco, 'location', F(2.86), (0, -0.85, 1.22), 'CONSTANT')
    key(foco, 'location', F(3.6), (0, -0.85, 1.28))
    corte(0, a)
    corte(2.86, b)
    sc.camera = a
    return dict(m=m, tiras=tiras, L=L, foco=foco, cam_a=a)


# ================================================================ escenas: colecciones, visibilidad y cortes
VIS = []      # (colección, [(ini, fin) en segundos]) → se anima hide_render
MARCAS = []   # (cuadro, cámara) → marcadores de cámara
FIN = 45.6    # la voz termina en 45.41 s


def escena(nombre, rangos, padre=None):
    c = col_nueva(nombre, padre)
    COL[0] = c
    VIS.append((c, rangos))
    return c


def anclar(col, offset):
    """Cada escena se construye en su origen y se lleva lejos con un vacío raíz (las claves quedan relativas a él)."""
    raiz = bpy.data.objects.new('raiz_' + col.name, None)
    col.objects.link(raiz)
    for o in list(col.objects):
        if o.parent is None and o is not raiz:
            o.parent = raiz
    raiz.location = offset


def aplicar_visibilidad():
    for col, rangos in VIS:
        cambios = {0: True}
        for a, b in rangos:
            cambios[F(a)] = False
            cambios.setdefault(F(b), True)
        for a, b in rangos:
            cambios[F(a)] = False
        for o in list(col.all_objects):
            if o is None:
                continue
            for f, oculto in sorted(cambios.items()):
                key(o, 'hide_render', f, oculto, 'CONSTANT')


def corte(seg, cam):
    MARCAS.append((F(seg), cam))


def camara(nombre, foco, lens=30, fstop=2.2, clip=0.05):
    cd = bpy.data.cameras.new(nombre)
    cd.lens, cd.sensor_fit, cd.sensor_height = lens, 'VERTICAL', 36
    cd.dof.use_dof, cd.dof.focus_object, cd.dof.aperture_fstop = True, foco, fstop
    cd.clip_start, cd.clip_end = clip, 90
    c = bpy.data.objects.new(nombre, cd)
    COL[0].objects.link(c)
    tr = c.constraints.new('TRACK_TO')
    tr.target, tr.track_axis, tr.up_axis = foco, 'TRACK_NEGATIVE_Z', 'UP_Y'
    return c


def vacio(nombre, loc=(0, 0, 0)):
    o = bpy.data.objects.new(nombre, None)
    o.location = loc
    COL[0].objects.link(o)
    return o


def recorrido(obj, puntos, idx=-1, interp=None):
    """puntos = [(seg, valor), ...] con easing Bezier."""
    for t, v in puntos:
        key(obj, 'location' if idx < 0 else 'location', F(t), v, interp)


def temblor(obj, ini, fin, fuerza=0.06, escala=3.0, fase=0.0):
    """Cámara temblorosa: modificador de ruido en las curvas de posición, solo en ese tramo."""
    for fc in fcurves_de(obj):
        if fc.data_path == 'location':
            md = fc.modifiers.new('NOISE')
            md.scale, md.strength, md.phase = escala, fuerza, fase + fc.array_index * 13
            md.use_restricted_range = True
            md.frame_start, md.frame_end = F(ini), F(fin)
            md.blend_in = md.blend_out = 4


def copia(mat, nombre):
    m = mat.copy()
    m.name = nombre
    return m


def casquete(r, corte_z, loc, mat, esc=(1, 1, 1), giro=(0, 0, 0), grosor=0.02):
    """Media esfera (pelo, gorra): se borran los vértices por debajo de corte_z·r y se le da grosor."""
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=20, radius=r, location=(0, 0, 0))
    o = bpy.context.object
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < corte_z * r], context='VERTS')
    bm.to_mesh(o.data)
    bm.free()
    o.location, o.scale, o.rotation_euler = loc, esc, giro
    poner(o, mat)
    bpy.ops.object.shade_smooth()
    so = o.modifiers.new('grosor', 'SOLIDIFY')
    so.thickness = grosor
    return o


def tela(nombre, color, escala=9.0):
    return textura(nombre, color, '#%02x%02x%02x' % tuple(max(0, int(int(color[i:i + 2], 16) * 0.7)) for i in (1, 3, 5)),
                   escala, (0.75, 0.95), relieve=0.35)


def rayas(nombre, c1, c2, n=9.0):
    m = material(nombre, c1, 0.8)
    nt, b = m.node_tree, bsdf(m)
    co = nt.nodes.new('ShaderNodeTexCoord')
    w = nt.nodes.new('ShaderNodeTexWave')
    w.bands_direction = 'Z'
    w.inputs['Scale'].default_value = n
    w.inputs['Distortion'].default_value = 1.2
    nt.links.new(co.outputs['Object'], w.inputs['Vector'])
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.interpolation = 'CONSTANT'
    r.color_ramp.elements[1].position = 0.5
    r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = hexc(c1), hexc(c2)
    nt.links.new(w.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], b.inputs['Base Color'])
    return m


# ================================================================ niños, jugador y padres (diseño propio, estilizados)
def nuevo_rig(nombre, huesos):
    ad = bpy.data.armatures.new('rig_' + nombre)
    rig = bpy.data.objects.new('rig_' + nombre, ad)
    COL[0].objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for n, a, b, p in huesos:
        h = ad.edit_bones.new(n)
        h.head, h.tail = a, b
        if p:
            h.parent = ad.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in rig.pose.bones:
        pb.rotation_mode = 'XYZ'
    return rig


def pegar(rig, o, hueso):
    mw = o.matrix_world.copy()
    o.parent, o.parent_type, o.parent_bone = rig, 'BONE', hueso
    bpy.context.view_layer.update()
    o.matrix_world = mw


def boca_formas(nombre, frente, cz, formas, mat, eps=0.01, grosor=0.012):
    """Boca de media luna pegada a la cara, con una shape key por forma (la primera es la base)."""
    n = 24

    def pts(ancho, curva, abre):
        arriba, abajo = [], []
        for i in range(n + 1):
            s = -1 + 2 * i / n
            zc = cz + curva * s * s - curva
            arriba.append((s * ancho, zc + grosor / 2))
            abajo.append((s * ancho, zc - abre * (1 - s * s) - grosor / 2))
        return arriba + abajo[::-1]
    me = bpy.data.meshes.new(nombre)
    bm = bmesh.new()
    bm.faces.new([bm.verts.new((x, frente(x, z) - eps, z)) for x, z in pts(*formas[0][1])])
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(nombre, me)
    COL[0].objects.link(o)
    o.data.materials.append(mat)
    o.shape_key_add(name='Basis')
    for k, forma in formas[1:]:
        kb = clave_nueva(o, k)
        for i, (x, z) in enumerate(pts(*forma)):
            kb.data[i].co = Vector((x, frente(x, z) - eps, z))
    so = o.modifiers.new('grosor', 'SOLIDIFY')
    so.thickness = eps * 0.8
    return o


def nino(nombre, s=1.0, ropa='#13696c', pantalon='#23262c', piel='#e0ab86', pelo='#3a2416', peinado='corto', gorra=None,
         capucha=False, rayas_c=None, chaqueta=False, cab=1.0, fantasma=False):
    """Personaje estilizado de cabeza grande. Armature: raiz > torso > cabeza / brazos; raiz > piernas.
    Controles de cara: shape keys en la boca (sonrisa, enojo, triste) y en las cejas (enojo, triste); parpadeo con la escala de los ojos."""
    rh = 0.3 * s * cab
    hc = 0.95 * s + 0.95 * rh
    rig = nuevo_rig(nombre, [
        ('raiz', (0, 0, 0), (0, 0, 0.2 * s), None),
        ('torso', (0, 0, 0.45 * s), (0, 0, 0.95 * s), 'raiz'),
        ('cabeza', (0, 0, 0.95 * s), (0, 0, hc + rh), 'torso'),
        ('brazo.L', (0.25 * s, 0, 0.9 * s), (0.3 * s, 0, 0.5 * s), 'torso'),
        ('brazo.R', (-0.25 * s, 0, 0.9 * s), (-0.3 * s, 0, 0.5 * s), 'torso'),
        ('pierna.L', (0.1 * s, 0, 0.47 * s), (0.1 * s, 0, 0.02), 'raiz'),
        ('pierna.R', (-0.1 * s, 0, 0.47 * s), (-0.1 * s, 0, 0.02), 'raiz'),
    ])
    mp = textura('piel_' + nombre, piel, piel, 2.0, (0.45, 0.6), relieve=0.08, sss=0.25)
    mr = rayas('ropa_' + nombre, ropa, rayas_c) if rayas_c else tela('ropa_' + nombre, ropa)
    mpa, mpe = tela('pant_' + nombre, pantalon), textura('pelo_' + nombre, pelo, pelo, 14, (0.5, 0.8), relieve=0.9)
    negro = MAT['negro']
    objs = []

    def P(o, h):
        objs.append(o)
        pegar(rig, o, h)
        return o
    for lado, x in (('L', 1), ('R', -1)):
        P(cilindro((0.1 * s * x, 0, 0.245 * s), 0.075 * s, 0.45 * s, mpa), f'pierna.{lado}')
        P(caja((0.1 * s * x, -0.04 * s, 0.045 * s), (0.14 * s, 0.24 * s, 0.09 * s), negro, 0.03 * s), f'pierna.{lado}')
        br = P(cilindro((0.285 * s * x, 0, 0.7 * s), 0.062 * s, 0.42 * s, mr, rot=(0, 0.1 * x, 0)), f'brazo.{lado}')
        P(esfera((0.305 * s * x, 0, 0.47 * s), 0.068 * s, mp), f'brazo.{lado}')
    P(caja((0, 0, 0.71 * s), (0.46 * s, 0.3 * s, 0.54 * s), mr, 0.1 * s), 'torso')
    if chaqueta:  # chaqueta abierta: camiseta clara por delante y cuello levantado
        P(caja((0, -0.15 * s, 0.7 * s), (0.13 * s, 0.02 * s, 0.46 * s), tela('camiseta_' + nombre, '#d9d2c3'), 0.005), 'torso')
        for x in (-1, 1):
            P(caja((0.11 * s * x, -0.08 * s, 0.98 * s), (0.12 * s, 0.05 * s, 0.12 * s), mr, 0.02, rot=(0.3, 0, 0.5 * x)), 'torso')
    if capucha:
        bpy.ops.mesh.primitive_torus_add(major_radius=0.16 * s, minor_radius=0.065 * s, location=(0, 0.06 * s, 0.98 * s), rotation=(0.35, 0, 0))
        P(poner(bpy.context.object, mr), 'torso')
    P(cilindro((0, 0, 0.98 * s), 0.07 * s, 0.12 * s, mp), 'torso')
    cabeza = P(esfera((0, 0, hc), rh, mp), 'cabeza')
    for x in (-1, 1):
        P(esfera((rh * 0.97 * x, 0.02, hc - 0.05 * rh), 0.2 * rh, mp, (0.6, 1, 1)), 'cabeza')

    def frente(x, z):
        return -math.sqrt(max(0.0, rh * rh - x * x - (z - hc) ** 2))
    ojos = []
    brillo = material('brillo', '#000000', emis='#ffffff', fuerza=3)
    for x in (-0.34 * rh, 0.34 * rh):
        z = hc + 0.05 * rh
        o = P(esfera((x, frente(x, z) + 0.06 * rh, z), 0.15 * rh, negro, (1, 0.6, 1.15)), 'cabeza')
        P(esfera((x + 0.04 * rh, frente(x, z) - 0.02 * rh, z + 0.06 * rh), 0.035 * rh, brillo), 'cabeza')
        ojos.append(o)
    P(esfera((0, frente(0, hc - 0.15 * rh) + 0.02 * rh, hc - 0.15 * rh), 0.08 * rh, mp), 'cabeza')
    boca = P(boca_formas('boca_' + nombre, frente, hc - 0.45 * rh,
                         [('base', (0.2 * rh, 0.03 * rh, 0.025 * rh)), ('sonrisa', (0.34 * rh, 0.13 * rh, 0.16 * rh)),
                          ('enojo', (0.24 * rh, -0.09 * rh, 0.05 * rh)), ('triste', (0.2 * rh, -0.1 * rh, 0.015 * rh))],
                         MAT['boca'], eps=0.01 * s, grosor=0.03 * rh), 'cabeza')
    # cejas: un solo mesh con shape keys
    me = bpy.data.meshes.new('cejas_' + nombre)
    vs, fs = [], []
    zc = hc + 0.36 * rh
    for x in (-1, 1):
        base = len(vs)
        for xi in (0.12, 0.5):
            for dz in (0.035, -0.035):
                xx = x * xi * rh
                vs.append((xx, frente(xx, zc + dz * rh) - 0.012 * s, zc + dz * rh))
        fs.append((base, base + 2, base + 3, base + 1))
    me.from_pydata(vs, [], fs)
    ce = bpy.data.objects.new('cejas_' + nombre, me)
    COL[0].objects.link(ce)
    ce.data.materials.append(mpe)
    ce.modifiers.new('grosor', 'SOLIDIFY').thickness = 0.02 * s
    ce.shape_key_add(name='Basis')
    for k, din, dout in (('enojo', -0.16, 0.05), ('triste', 0.14, -0.06)):
        kb = clave_nueva(ce, k)
        for i, v in enumerate(vs):
            interior = abs(v[0]) < 0.3 * rh
            kb.data[i].co = Vector((v[0], v[1], v[2] + (din if interior else dout) * rh))
    P(ce, 'cabeza')
    # pelo
    giro_pelo = (-0.45, 0, 0)
    pel = [P(casquete(rh * 1.07, -0.05, (0, 0.02 * rh, hc + 0.02 * rh), mpe, giro=giro_pelo, grosor=0.03 * s), 'cabeza')]
    rnd = random.Random(len(nombre))
    if peinado == 'rizado':
        for i in range(18):
            a, b = rnd.uniform(0, 2 * math.pi), rnd.uniform(0.25, 1.2)
            d = Vector((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b) * 0.9 + 0.15, math.sin(b))) * rh * 1.02
            if d.y < -0.6 * rh and d.z < 0.6 * rh:
                continue
            pel.append(P(esfera((d.x, d.y, hc + d.z + 0.05 * rh), 0.2 * rh, mpe), 'cabeza'))
    if peinado == 'pinchos':
        for i in range(11):
            a, b = rnd.uniform(0, 2 * math.pi), rnd.uniform(0.55, 1.3)
            d = Vector((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b) * 0.8 + 0.2, math.sin(b)))
            bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.13 * rh, depth=0.5 * rh, location=(0, 0, 0))
            cn = bpy.context.object
            cn.location = Vector((0, 0, hc)) + d * rh * 1.1
            cn.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
            pel.append(P(poner(cn, mpe), 'cabeza'))
    if peinado == 'largo':
        pel.append(P(esfera((0, 0.35 * rh, hc - 0.35 * rh), rh * 1.02, mpe, (1.0, 0.62, 1.35)), 'cabeza'))
    gorra_o = []
    if gorra:
        mg = tela('gorra_' + nombre, gorra)
        g = P(casquete(rh * 1.1, 0.12, (0, 0, hc + 0.03 * rh), mg, giro=(-0.3, 0, 0), grosor=0.025 * s), 'cabeza')
        v = P(cilindro((0, -0.95 * rh, hc + 0.52 * rh), 0.55 * rh, 0.025 * s, mg, rot=(-0.25, 0, 0), v=32), 'cabeza')
        v.scale = (1, 0.75, 1)
        gorra_o = [g, v]
    if fantasma:
        fm = material('fantasma_' + nombre, '#000000', emis='#4ff0e0', fuerza=1.6, alpha=0.5)
        for o in objs:
            if o.type == 'MESH':
                o.data.materials.clear()
                o.data.materials.append(fm)
        fantasma = fm
    return dict(rig=rig, boca=boca, cejas=ce, ojos=ojos, gorra=gorra_o, hc=hc, rh=rh, s=s, objs=objs, fantasma=fantasma, nombre=nombre)


def matthew(**kw):
    return nino('Matthew', s=1.15, ropa='#13696c', chaqueta=True, pelo='#2a1a10', peinado='corto', pantalon='#2b2f3a', **kw)


def jack(**kw):
    return nino('Jack', s=0.86, ropa='#a11d63', rayas_c='#e8d9c0', pelo='#b5521f', peinado='rizado', gorra='#d9a21a', **kw)


def kevin(**kw):
    return nino('Kevin', s=1.0, ropa='#6e1420', capucha=True, pelo='#121212', peinado='pinchos', pantalon='#1c1c22', **kw)


def colocar(k, loc, giro=0.0):
    k['rig'].location, k['rig'].rotation_euler.z = loc, giro


def cara(k, t, **v):
    """Controles de cara en el segundo t: sonrisa, enojo, triste (0–1)."""
    bk = k['boca'].data.shape_keys.key_blocks
    ck = k['cejas'].data.shape_keys.key_blocks
    for n, val in v.items():
        key(bk[n], 'value', F(t), val)
        if n in ck:
            key(ck[n], 'value', F(t), val)


def vivir(k, ini, fin, semilla=0, mira=0.0):
    """Respira, mueve la cabeza y parpadea (claves con easing, nunca lineales)."""
    rnd = random.Random(semilla)
    pb = k['rig'].pose.bones
    t = ini
    while t <= fin + 0.01:
        key(pb['torso'], 'rotation_euler', F(t), rnd.uniform(-0.03, 0.03), idx=1)
        key(pb['cabeza'], 'rotation_euler', F(t), mira + rnd.uniform(-0.08, 0.08), idx=2)
        key(pb['cabeza'], 'rotation_euler', F(t), rnd.uniform(-0.05, 0.05), idx=0)
        t += rnd.uniform(0.6, 0.9)
    t = ini + rnd.uniform(0.3, 1.0)
    while t < fin:
        for o in k['ojos']:
            key(o, 'scale', F(t) - 4, o.scale[2], idx=2)
            key(o, 'scale', F(t), 0.1, idx=2)
            key(o, 'scale', F(t) + 5, 1.15, idx=2)
        t += rnd.uniform(1.8, 3.0)


def caminar(k, ini, fin, desde, hasta, paso=0.42):
    pb = k['rig'].pose.bones
    n = max(1, round((fin - ini) / paso))
    for i in range(n + 1):
        t = ini + (fin - ini) * i / n
        u = i / n
        p = Vector(desde).lerp(Vector(hasta), u)
        key(k['rig'], 'location', F(t), (p.x, p.y, p.z + (0.03 * k['s'] if i % 2 else 0)))
        sg = 1 if i % 2 else -1
        if i in (0, n):
            sg = 0
        key(pb['pierna.L'], 'rotation_euler', F(t), 0.45 * sg, idx=0)
        key(pb['pierna.R'], 'rotation_euler', F(t), -0.45 * sg, idx=0)
        key(pb['brazo.L'], 'rotation_euler', F(t), -0.35 * sg, idx=0)
        key(pb['brazo.R'], 'rotation_euler', F(t), 0.35 * sg, idx=0)


# ================================================================ mascota: ayudas de animación por escena
def masa_saltando(m, ini, fin, desde, hasta, giro, paso=0.5):
    """La masa avanza a saltitos: sube, cae y se aplasta al tocar el suelo."""
    kb = m['cuerpo'].data.shape_keys.key_blocks['aplastar']
    n = max(1, round((fin - ini) / paso))
    for i in range(n + 1):
        t = ini + (fin - ini) * i / n
        p = Vector(desde).lerp(Vector(hasta), i / n)
        key(m['rig'], 'location', F(t), (p.x, p.y, p.z))
        key(kb, 'value', F(t), 0.45 if 0 < i < n else 0.15)
        if i < n:
            tm = t + (fin - ini) / n / 2
            pm = Vector(desde).lerp(Vector(hasta), (i + 0.5) / n)
            key(m['rig'], 'location', F(tm), (pm.x, pm.y, pm.z + 0.16))
            key(kb, 'value', F(tm), -0.12)
    for t, g in giro:
        key(m['rig'], 'rotation_euler', F(t), g, idx=2)


def brazo(m, lado, t, alza, codo=0.0, adelante=0.0):
    pb = m['rig'].pose.bones
    sg = SALUDO if lado == 'R' else -SALUDO
    key(pb[f'brazo.{lado}'], 'rotation_euler', F(t), sg * alza, idx=2)
    key(pb[f'antebrazo.{lado}'], 'rotation_euler', F(t), sg * codo, idx=2)
    key(pb[f'brazo.{lado}'], 'rotation_euler', F(t), adelante, idx=0)


def boca_m(m, t, **v):
    kb = m['boca'].data.shape_keys.key_blocks
    for n, val in v.items():
        key(kb[n], 'value', F(t), val)
        if n == 'sonrisa':
            for d in m['dientes']:
                key(d, 'scale', F(t), max(0.001, val), idx=2)


def grieta(puntos, radio, mat, nombre='grieta'):
    cd = bpy.data.curves.new(nombre, 'CURVE')
    cd.dimensions = '3D'
    sp = cd.splines.new('POLY')
    sp.points.add(len(puntos) - 1)
    for i, p in enumerate(puntos):
        sp.points[i].co = (p[0], p[1], p[2], 1)
    cd.bevel_depth, cd.bevel_resolution = radio, 2
    try:
        cd.bevel_factor_mapping_end = 'SPLINE'
    except Exception:
        pass
    o = bpy.data.objects.new(nombre, cd)
    COL[0].objects.link(o)
    o.data.materials.append(mat)
    return o


def grietas_cara(m, semilla=1, n=3):
    """Grietas en zigzag sobre la cara de la masa (crecen con bevel_factor_end)."""
    rnd = random.Random(semilla)
    fr = m['frente']
    mat = material('grieta', '#120204', emis='#ff1f4a', fuerza=9)
    out = []
    salidas = [(-0.05, 2.25), (0.45, 2.05), (-0.55, 1.55)][:n]
    for j, (x0, z0) in enumerate(salidas):
        pts, x, z = [], x0, z0
        for i in range(9):
            pts.append((x, fr(x, z) - 0.02, z))
            x += rnd.uniform(-0.1, 0.1) + (0.03 if x0 < 0 else -0.03)
            z -= rnd.uniform(0.07, 0.12)
        g = grieta(pts, 0.026, mat, f'grieta_{j}')
        g.data.bevel_factor_end = 0.0
        out.append(g)
    return out, mat


def crecer(grietas, ini, fin):
    for j, g in enumerate(grietas):
        a = ini + j * (fin - ini) * 0.25
        key(g.data, 'bevel_factor_end', F(a), 0.0)
        key(g.data, 'bevel_factor_end', F(min(fin, a + (fin - ini) * 0.6)), 1.0)


# ================================================================ E02 · refugio (y E07, el mismo sitio destruido)
def refugio():
    M = MAT
    R = {}
    caja((0, 0.5, -0.05), (22, 10, 0.1), M['concreto'], 0)
    caja((0, 3.7, 2.2), (22, 0.3, 4.4), M['pared'], 0.02)
    for x in (-11, 11):
        caja((x, 0.5, 2.2), (0.3, 10, 4.4), M['pared'], 0.02)
    caja((0, 0.5, 4.45), (22, 10, 0.2), M['oxido_osc'], 0)
    for z, r in ((4.05, 0.13), (3.78, 0.08)):
        cilindro((0, 3.25, z), r, 22, M['oxido'], rot=(0, math.pi / 2, 0), v=16)
    for x in (-8.5, -2.2, 4.6):
        cilindro((x, 3.4, 2.0), 0.07, 4.2, M['oxido'], v=12)
    colchon = textura('colchon', '#6f7a86', '#525b66', 4.0, (0.8, 1.0), relieve=0.4, manchas=('#4a4036', 2.0))
    manta_m, manta_c = rayas('manta_m', '#7a1650', '#3c0c28', 6), rayas('manta_c', '#0f5a5a', '#082e30', 7)
    for x, y, mm in ((-6.8, 2.3, manta_m), (6.2, 2.4, manta_c), (-3.4, 2.6, manta_c)):
        caja((x, y, 0.16), (2.0, 1.1, 0.32), colchon, 0.08)
        caja((x + 0.2, y - 0.05, 0.34), (1.5, 1.15, 0.06), mm, 0.04, rot=(0, 0, random.uniform(-0.1, 0.1)))
        esfera((x - 0.7, y + 0.2, 0.42), 0.22, M['papel'], (1.3, 0.8, 0.45))
    carton = textura('carton', '#7a5a38', '#5a3f24', 3.0, (0.8, 0.95), relieve=0.3, manchas=('#3e2a18', 2.0))
    for x, y, s in ((-9.5, 2.8, 0.7), (-9.4, 2.8, 0.5), (9.3, 2.9, 0.8), (9.0, 2.0, 0.55), (-1.2, 3.0, 0.6), (2.0, 3.1, 0.45), (8.4, 3.0, 0.5)):
        caja((x, y, s / 2 + (0.7 if s == 0.5 and x < 0 else 0)), (s, s, s), carton, 0.03, rot=(0, 0, random.uniform(-0.3, 0.3)))
    # mesa con latas
    caja((0.8, 2.6, 0.75), (1.5, 0.8, 0.06), M['oxido_osc'], 0.02)
    for x in (0.15, 1.45):
        for y in (2.3, 2.9):
            caja((x, y, 0.37), (0.06, 0.06, 0.74), M['oxido'], 0.01)
    lata = material('lata', '#9aa3a8', 0.3, 0.9)
    for i in range(6):
        cilindro((0.3 + i * 0.2, 2.55 + 0.12 * (i % 2), 0.86), 0.05, 0.16, lata, v=16)
    # dibujos de niños en la pared
    dib_cols = [material('crayon_%d' % i, c, 0.9) for i, c in enumerate(('#c21a6e', '#14a6a0', '#d8a81c', '#3a62c9'))]
    for i, (x, z) in enumerate(((-7.6, 2.2), (-5.0, 2.5), (-1.6, 2.1), (3.2, 2.4), (5.8, 2.0), (7.4, 2.6))):
        caja((x, 3.53, z), (0.6, 0.02, 0.45), M['papel'], 0.0, rot=(0, random.uniform(-0.1, 0.1), 0))
        rnd = random.Random(i)
        for k in range(3):
            caja((x + rnd.uniform(-0.18, 0.18), 3.51, z + rnd.uniform(-0.12, 0.12)), (rnd.uniform(0.12, 0.3), 0.01, 0.025),
                 rnd.choice(dib_cols), 0, rot=(0, rnd.uniform(-1.2, 1.2), 0))
        cilindro((x + 0.18, 3.51, z + 0.13), 0.05, 0.01, dib_cols[2], rot=(math.pi / 2, 0, 0), v=16)
    # alfombra y lámpara de pie
    caja((-0.5, 0.6, 0.005), (3.6, 2.4, 0.01), rayas('alfombra', '#5a1840', '#1f4a4a', 4), 0)
    cilindro((9.2, 1.4, 0.8), 0.03, 1.6, M['oxido'], v=8)
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.35, radius2=0.18, depth=0.35, location=(9.2, 1.4, 1.7))
    R['pantalla'] = poner(bpy.context.object, material('pantalla', '#3a2a1a', emis='#ffb35c', fuerza=4))
    R['lampara'] = luz('POINT', (9.2, 1.4, 1.55), '#ffb35c', 120, tam=0.2, nombre='lampara')
    # guirnalda de bombillas
    focos = []
    bombillas = [material('bombilla_%d' % i, '#000000', emis=c, fuerza=12) for i, c in enumerate(('#ff2bb5', '#ffb35c', '#17f2e0'))]
    pts = []
    for i in range(45):
        x = -10.5 + i * 0.475
        z = 3.75 - 0.55 * (1 - ((x / 10.5) ** 2)) - 0.25 * abs(math.sin(x * 0.6))
        pts.append((x, 3.35, z))
        if i % 1 == 0:
            focos.append(esfera((x, 3.33, z - 0.07), 0.05, bombillas[i % 3], seg=12))
    grieta(pts, 0.008, MAT['negro'], 'cable')
    luces_g = []
    for i, x in enumerate((-8, -4, 0, 4, 8)):
        luces_g.append(luz('POINT', (x, 3.0, 3.2), ('#ff2bb5', '#ffb35c', '#17f2e0')[i % 3], 45, tam=0.3, nombre='guirnalda'))
    R['bombillas'], R['luces_g'] = bombillas, luces_g
    R['clave'] = luz('AREA', (-3.5, -4.5, 3.2), '#bfe6e2', 520, tam=3.0, nombre='clave_ref')
    apuntar(R['clave'], (0, 0.5, 1.2))
    R['calida'] = luz('AREA', (6, -2.5, 2.5), '#ffb35c', 260, tam=2.5, nombre='calida_ref')
    apuntar(R['calida'], (0, 0.5, 1.0))
    R['contorno'] = luz('SPOT', (0, 3.2, 3.8), '#ff2bb5', 2200, tam=0.5, angulo=math.radians(80), nombre='contorno_ref')
    apuntar(R['contorno'], (0, -0.5, 0.8))
    return R


def e02_refugio():
    col_set = escena('E02_Refugio', [(3.6, 9.16), (29.64, 36.48)])
    R = refugio()
    anclar(col_set, (100, 0, 0))
    col = escena('E02_Guia', [(3.6, 9.16)])
    m = mascota()
    ju = nino('Jugador', s=0.95, ropa='#4a4f55', capucha=True, pelo='#3a2a1a', peinado='corto')
    linterna = cilindro((0.3, -0.1, 0.5), 0.035, 0.22, MAT['oxido_osc'], rot=(math.pi / 2, 0, 0), v=12)
    pegar(ju['rig'], linterna, 'brazo.L')
    haz = luz('SPOT', (0.3, -0.25, 0.5), '#fff1cf', 260, tam=0.05, angulo=math.radians(28), nombre='linterna')
    haz.rotation_euler = (math.radians(-95), 0, 0)
    pegar(ju['rig'], haz, 'brazo.L')
    pila = cilindro((0, 0, 0), 0.06, 0.2, material('pila', '#d8a81c', 0.3, 0.6), v=16)
    pila.location = (1.2, -0.4, 0.3)
    pegar(m['rig'], pila, 'antebrazo.L')
    key(pila, 'scale', F(3.6), (0.001, 0.001, 0.001), 'CONSTANT')
    key(pila, 'scale', F(7.9), (1, 1, 1), 'CONSTANT')
    # la masa guía (a saltitos) y el jugador la sigue
    masa_saltando(m, 3.6, 7.65, (-4.5, 0.3, 0), (3.2, 0.3, 0), [(3.6, 0.65), (5.9, 0.7), (6.25, 0.2), (7.4, 0.6), (7.9, -1.3)])
    respirar(m, 7.65, 9.2)
    boca_m(m, 3.6, sonrisa=0.25)
    boca_m(m, 6.1, sonrisa=0.25)
    boca_m(m, 6.45, sonrisa=0.7)
    brazo(m, 'L', 3.6, 0.1)
    brazo(m, 'L', 6.9, 0.1)
    brazo(m, 'L', 7.3, 1.6, 0.2)      # señala el camino: «te guía por Safe Haven»
    brazo(m, 'L', 7.9, 1.1, 0.6)      # te da una pila: «te ayuda a sobrevivir»
    brazo(m, 'L', 9.16, 1.15, 0.65)
    brazo(m, 'R', 3.6, 0.1)
    brazo(m, 'R', 9.16, 0.2)
    colocar(ju, (-6.2, 0.1, 0), math.pi / 2 - 0.3)
    caminar(ju, 3.6, 7.75, (-6.2, 0.1, 0), (1.5, 0.1, 0))
    key(ju['rig'], 'rotation_euler', F(7.6), math.pi / 2 - 0.3, idx=2)
    key(ju['rig'], 'rotation_euler', F(8.1), math.pi / 2, idx=2)
    vivir(ju, 3.6, 9.2, 4)
    cara(ju, 3.6, sonrisa=0.0, triste=0.3)
    cara(ju, 8.2, sonrisa=0.45, triste=0.0)
    foco = vacio('foco_E02')
    A = camara('cam_E02a', foco, 28, 2.8)
    B = camara('cam_E02b', foco, 26, 2.4)
    C = camara('cam_E02c', foco, 30, 2.2)
    for i in range(10):  # seguimiento lateral
        t = 3.6 + i * 0.3
        x = -4.5 + (3.2 + 4.5) * (t - 3.6) / 4.05
        key(A, 'location', F(t), (x - 1.0, -7.8, 1.8))
    key(foco, 'location', F(3.6), (-5.3, 0.3, 1.4))
    key(foco, 'location', F(6.1), (-0.6, 0.3, 1.4))
    key(B, 'location', F(6.12), (4.6, -5.2, 0.8))
    key(B, 'location', F(7.7), (5.2, -4.7, 0.85))
    key(foco, 'location', F(6.12), (0.0, 0.2, 1.6), 'CONSTANT')
    key(foco, 'location', F(7.69), (2.4, 0.2, 1.6))
    key(C, 'location', F(7.7), (-0.8, -2.3, 1.55))
    key(C, 'location', F(9.16), (-0.5, -2.1, 1.5))
    key(foco, 'location', F(7.7), (2.9, 0.1, 1.5), 'CONSTANT')
    key(foco, 'location', F(9.16), (2.9, 0.1, 1.45))
    for t, c in ((3.6, A), (6.12, B), (7.7, C)):
        corte(t, c)
    anclar(col, (100, 0, 0))
    return R


# ================================================================ E03 · experimento 1322: la sonrisa se agrieta
def laboratorio():
    M = MAT
    caja((0, 2, -0.05), (14, 14, 0.1), M['concreto'], 0)
    caja((0, 5, 3), (14, 0.3, 6), M['pared'], 0.02)
    vidrio = material('vidrio', '#9fe8e2', 0.05, alpha=0.18)
    liquido = material('liquido', '#000000', emis='#17f2e0', fuerza=2.2, alpha=0.6)
    for x in (-3.2, 3.2):
        cilindro((x, 3.4, 1.6), 0.7, 3.2, vidrio, v=32)
        cilindro((x, 3.4, 1.3), 0.66, 2.6, liquido, v=32)
        cilindro((x, 3.4, 3.3), 0.78, 0.25, M['oxido'], v=32)
        cilindro((x, 3.4, 0.1), 0.78, 0.2, M['oxido'], v=32)
        for i in range(8):
            esfera((x + random.uniform(-0.4, 0.4), 3.4 + random.uniform(-0.3, 0.3), random.uniform(0.4, 2.4)), random.uniform(0.03, 0.07),
                   material('burbuja', '#000000', emis='#9ffff6', fuerza=4), seg=12)
    for z in (4.2, 4.6, 5.0):
        cilindro((0, 4.7, z), 0.1, 14, M['oxido'], rot=(0, math.pi / 2, 0), v=12)
    luz('POINT', (0, 0.0, 1.3), '#ff1f4a', 0.0, tam=0.2, nombre='interior_rojo')
    L = {'interior': bpy.data.objects[-1] if False else None}
    l1 = luz('SPOT', (0, -3.0, 4.2), '#bfe6e2', 900, tam=0.4, angulo=math.radians(35), nombre='cenital_E03')
    apuntar(l1, (0, 0, 1.5))
    l2 = luz('SPOT', (1.8, 2.6, 3.0), '#ff2bb5', 2600, tam=0.4, angulo=math.radians(55), nombre='contorno_E03')
    apuntar(l2, (0, 0, 1.6))
    for x in (-3.2, 3.2):
        luz('POINT', (x, 3.4, 1.4), '#17f2e0', 150, tam=0.6, nombre='tanque')
    return L


def e03_experimento():
    col = escena('E03_Experimento', [(9.16, 12.52)])
    laboratorio()
    masa_t = copia(MAT['masa'], 'masa_E03')
    m = mascota(mats={'masa': masa_t})
    roja = next(o for o in COL[0].objects if o.name.startswith('interior_rojo'))
    # siluetas de los tres niños dentro de la masa
    sil = material('silueta', '#020203', 0.9)
    for x, z, s in ((-0.36, 1.05, 0.95), (0.0, 1.2, 0.8), (0.36, 1.05, 1.0)):
        o1 = esfera((x, 0.12, z + 0.42 * s), 0.14 * s, sil)
        o2 = cilindro((x, 0.12, z), 0.12 * s, 0.5 * s, sil, v=16)
        pegar(m['rig'], o1, 'cuerpo')
        pegar(m['rig'], o2, 'cuerpo')
    gr, gmat = grietas_cara(m, 3)
    for g in gr:
        pegar(m['rig'], g, 'cuerpo')
    respirar(m, 9.16, 12.6)
    boca_m(m, 9.16, sonrisa=1.0)
    boca_m(m, 9.7, sonrisa=1.0)
    boca_m(m, 10.3, sonrisa=0.55, triste=0.0)
    crecer(gr, 9.4, 10.5)
    a = bsdf(masa_t).inputs['Alpha']
    key(a, 'default_value', F(9.16), 1.0)
    key(a, 'default_value', F(10.55), 1.0)
    key(a, 'default_value', F(11.4), 0.42)
    key(roja.data, 'energy', F(9.16), 0.0)
    key(roja.data, 'energy', F(10.5), 0.0)
    key(roja.data, 'energy', F(11.2), 160.0)
    for i, t in enumerate((11.5, 11.8, 12.1, 12.4)):
        key(roja.data, 'energy', F(t), 160 if i % 2 else 95)
    foco = vacio('foco_E03', (0, -0.8, 1.7))
    A = camara('cam_E03a', foco, 40, 2.0)
    B = camara('cam_E03b', foco, 30, 2.4)
    key(A, 'location', F(9.16), (0.25, -4.6, 1.75))
    key(A, 'location', F(10.44), (0.1, -3.6, 1.7))
    key(foco, 'location', F(9.16), (0, -0.8, 1.72))
    key(foco, 'location', F(10.43), (0, -0.8, 1.68))
    key(foco, 'location', F(10.44), (0, -0.3, 1.4), 'CONSTANT')
    key(foco, 'location', F(12.52), (0, -0.3, 1.45))
    key(B, 'location', F(10.44), (-1.6, -3.4, 0.55))
    key(B, 'location', F(12.52), (-0.9, -3.0, 0.65))
    corte(9.16, A)
    corte(10.44, B)
    anclar(col, (200, 0, 0))


# ================================================================ E04 · los tres niños (y E08, sus caras)
def escenario_ninos():
    M = MAT
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=4.5, depth=0.2, location=(0, 0.5, -0.1))
    poner(bpy.context.object, M['concreto'])
    caja((0, 6.5, 3.5), (16, 0.3, 7), M['pared'], 0.02)
    for x, y, r in ((-3.8, 6.0, 1.6), (3.5, 6.1, 2.1), (0.6, 6.2, 1.0)):  # engranajes
        g = cilindro((x, y, 3.4 + r * 0.3), r, 0.22, M['oxido'], rot=(math.pi / 2, 0, 0), v=48, bisel=0.02)
        for i in range(16):
            a = i / 16 * 2 * math.pi
            caja((x + math.cos(a) * (r + 0.12), y, 3.4 + r * 0.3 + math.sin(a) * (r + 0.12)), (0.22, 0.2, 0.22), M['oxido'], 0.02, rot=(0, -a, 0))
        cilindro((x, y - 0.15, 3.4 + r * 0.3), r * 0.25, 0.3, M['oxido_osc'], rot=(math.pi / 2, 0, 0), v=24)
    for z in (5.8, 6.3):
        cilindro((0, 5.9, z), 0.14, 16, M['oxido'], rot=(0, math.pi / 2, 0), v=12)
    for x in (-6, 6):
        cilindro((x, 5.0, 3.5), 0.2, 7, M['oxido'], v=12)
    for _ in range(10):
        x, y = random.uniform(-4, 4), random.uniform(1.2, 4.5)
        caja((x, y, 0.15), (0.3, 0.3, 0.3), random.choice([M['plast_m'], M['plast_c'], M['plast_a']]), 0.04, rot=(0, 0, random.uniform(0, 3)))


def e04_ninos():
    col = escena('E04_Ninos', [(12.52, 20.0), (36.48, 39.56)])
    escenario_ninos()
    masa_sombra = copia(MAT['masa'], 'masa_sombra')
    sombra = mascota(mats={'masa': masa_sombra})
    sombra['rig'].location = (0, 3.6, 0)
    sombra['rig'].scale = (1.7, 1.7, 1.7)
    boca_m(sombra, 12.52, sonrisa=0.6)
    respirar(sombra, 12.52, 20.0)
    respirar(sombra, 36.48, 39.6, 1.0)
    M_, J_, K_ = matthew(), jack(), kevin()
    colocar(M_, (-1.0, 0, 0), 0.15)
    colocar(J_, (0.0, -0.15, 0), 0.0)
    colocar(K_, (1.0, 0, 0), -0.15)
    ninos = (M_, J_, K_)
    for i, k in enumerate(ninos):
        vivir(k, 12.52, 20.0, 10 + i)
        vivir(k, 36.48, 39.6, 20 + i)
    cara(M_, 12.52, sonrisa=0.25, enojo=0.0, triste=0.0)
    cara(J_, 12.52, sonrisa=0.9, enojo=0.0, triste=0.0)
    cara(K_, 12.52, sonrisa=0.0, enojo=0.85, triste=0.0)
    pbk = K_['rig'].pose.bones  # Kevin cruza los brazos, molesto
    for lado, sg in (('L', 1), ('R', -1)):
        key(pbk[f'brazo.{lado}'], 'rotation_euler', F(12.52), -1.1, idx=0)
        key(pbk[f'brazo.{lado}'], 'rotation_euler', F(12.52), -0.7 * sg, idx=1)
    pbj = J_['rig'].pose.bones  # Jack saluda
    for t, a in ((16.8, 0.2), (17.1, 2.4), (17.4, 2.1), (17.7, 2.5), (18.1, 0.2)):
        key(pbj['brazo.L'], 'rotation_euler', F(t), -a, idx=2)
    # E08: las tres caras tristes
    for k in ninos:
        cara(k, 36.3, sonrisa=0.0, enojo=0.0, triste=0.0)
        cara(k, 36.8, sonrisa=0.0, enojo=0.0, triste=1.0)
    for lado in ('L', 'R'):
        key(pbk[f'brazo.{lado}'], 'rotation_euler', F(36.3), 0.0, idx=0)
        key(pbk[f'brazo.{lado}'], 'rotation_euler', F(36.3), 0.0, idx=1)
    # luces: un foco por niño; se enciende fuerte cuando lo nombran
    focos = []
    for k in ninos:
        x = k['rig'].location.x
        l = luz('SPOT', (x, -0.6, 4.6), '#d8fbf6', 900, tam=0.2, angulo=math.radians(26), nombre='foco_' + k['nombre'])
        apuntar(l, (x, 0, 0.6))
        focos.append(l)
    for t, nivel in ((12.52, (1, 1, 1)), (15.1, (1, 1, 1)), (15.3, (1.6, 0.35, 0.35)), (16.8, (1.6, 0.35, 0.35)), (16.95, (0.35, 1.6, 0.35)),
                     (18.15, (0.35, 1.6, 0.35)), (18.3, (0.35, 0.35, 1.6)), (20.0, (0.35, 0.35, 1.6)), (36.48, (0.9, 0.9, 0.9))):
        for l, n in zip(focos, nivel):
            key(l.data, 'energy', F(t), 900 * n)
    clave = luz('AREA', (-2.5, -4.0, 2.6), '#f2e6da', 320, tam=3, nombre='clave_E04')
    apuntar(clave, (0, 0, 1.1))
    contorno = luz('SPOT', (0, 5.2, 4.0), '#ff2bb5', 0, tam=0.6, angulo=math.radians(60), nombre='contorno_sombra')
    apuntar(contorno, (0, 3.6, 2.5))
    for t, e in ((12.52, 600), (14.3, 600), (14.5, 9000), (15.1, 3500), (36.48, 2500), (38.4, 2500), (38.9, 7000)):
        key(contorno.data, 'energy', F(t), e)
    foco = vacio('foco_E04', (0, 0, 1.1))
    A = camara('cam_E04a', foco, 30, 2.8)
    for i in range(7):  # órbita lenta
        t = 12.52 + i * (15.15 - 12.52) / 6
        ph = math.radians(-40 + 50 * i / 6)
        key(A, 'location', F(t), (3.8 * math.sin(ph), -3.8 * math.cos(ph), 1.45))
    key(foco, 'location', F(12.52), (0, 0, 1.15))
    key(foco, 'location', F(15.14), (0, 0.5, 1.4))
    cams = []
    for j, (k, t0, t1, r, f0, f1, alt) in enumerate(((M_, 15.15, 16.8, 1.7, -25, -8, 0.0), (J_, 16.8, 18.15, 1.4, 12, -3, -0.12),
                                                     (K_, 18.15, 20.0, 1.55, 28, 12, -0.25))):
        c = camara(f'cam_E04_{k["nombre"]}', foco, 45, 2.0)
        x = k['rig'].location.x
        cy = k['rig'].location.y
        hc = k['hc']
        for i in range(4):
            t = t0 + (t1 - t0) * i / 3
            ph = math.radians(f0 + (f1 - f0) * i / 3)
            key(c, 'location', F(t), (x + r * math.sin(ph), cy - r * math.cos(ph), hc + alt))
        key(foco, 'location', F(t0), (x, cy, hc - 0.05), 'CONSTANT')
        key(foco, 'location', F(t1 - 0.02), (x, cy, hc - 0.02))
        corte(t0, c)
        cams.append(c)
    corte(12.52, A)
    # E08: travelling por las tres caras y luego se aleja para mostrar la masa detrás
    E = camara('cam_E08a', foco, 40, 2.0)
    Fc = camara('cam_E08b', foco, 32, 2.8)
    key(E, 'location', F(36.48), (-1.4, -1.9, 1.25))
    key(E, 'location', F(38.4), (1.2, -1.9, 1.2))
    key(foco, 'location', F(36.48), (-1.0, 0, 1.3), 'CONSTANT')
    key(foco, 'location', F(38.39), (0.9, 0, 1.2))
    key(Fc, 'location', F(38.4), (0.0, -2.2, 1.3))
    key(Fc, 'location', F(39.56), (0.0, -5.6, 2.0))
    key(foco, 'location', F(38.4), (0, 0, 1.2), 'CONSTANT')
    key(foco, 'location', F(39.56), (0, 1.5, 2.1))
    corte(36.48, E)
    corte(38.4, Fc)
    anclar(col, (300, 0, 0))


# ================================================================ E05 · flashback en sepia
def e05_flashback():
    col = escena('E05_Flashback', [(20.0, 26.06)])
    M = MAT
    # ---- la cuba de masa con su batidor (en el origen local)
    caja((0, 0, -0.05), (14, 14, 0.1), M['concreto'], 0)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=2.2, depth=2.0, location=(0, 0, 1.0))
    cuba = bpy.context.object
    bm = bmesh.new()
    bm.from_mesh(cuba.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.normal.z > 0.9], context='FACES')
    bm.to_mesh(cuba.data)
    bm.free()
    poner(cuba, M['oxido'])
    cuba.modifiers.new('grosor', 'SOLIDIFY').thickness = 0.1
    bpy.ops.object.shade_smooth()
    for z in (0.3, 1.0, 1.9):
        bpy.ops.mesh.primitive_torus_add(major_radius=2.24, minor_radius=0.05, location=(0, 0, z))
        poner(bpy.context.object, M['oxido_osc'])
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=2.12, depth=0.2, location=(0, 0, 1.68))
    masa = poner(bpy.context.object, M['masa'])
    sm = masa.modifiers.new('sub', 'SUBSURF')
    sm.levels = sm.render_levels = 3
    sm.subdivision_type = 'SIMPLE'
    tx = bpy.data.textures.new('remolino', 'CLOUDS')
    tx.noise_scale = 0.6
    dm = masa.modifiers.new('olas', 'DISPLACE')
    dm.texture, dm.strength = tx, 0.12
    tw = masa.modifiers.new('remolino', 'SIMPLE_DEFORM')
    tw.deform_method, tw.angle = 'TWIST', math.radians(160)
    for t, a in ((20.0, 0.0), (21.5, -1.2), (23.12, -2.6)):
        key(masa, 'rotation_euler', F(t), a, idx=2)
    eje = vacio('batidor', (0, 0, 0))
    cilindro((0, 0, 3.2), 0.12, 4.0, M['oxido'], v=16).parent = eje
    for i in range(4):
        pala = caja((0, 0, 1.3 + i * 0.22), (1.6, 0.12, 0.08), M['oxido_osc'], 0.02, rot=(0, 0.25, i * 0.8))
        pala.parent = eje
    for t, a in ((20.0, 0.0), (21.5, -2.4), (23.12, -5.0)):
        key(eje, 'rotation_euler', F(t), a, idx=2)
    # pasarela con barandilla
    rejilla = textura('rejilla', '#3a3f44', '#23272a', 12, (0.4, 0.8), (0.8, 0.5), 0.6)
    caja((0, -2.8, 2.6), (8, 1.0, 0.08), rejilla, 0.01)
    for x in range(-4, 5):
        caja((x, -2.32, 3.05), (0.05, 0.05, 0.9), M['oxido'], 0.01)
    caja((0, -2.32, 3.5), (8, 0.06, 0.06), M['oxido'], 0.01)
    caja((0, -2.32, 3.0), (8, 0.04, 0.04), M['oxido'], 0.01)
    for x in (-3.8, 3.8):
        caja((x, -2.8, 1.3), (0.15, 0.15, 2.6), M['oxido'], 0.01)
    lamp = luz('SPOT', (0.5, -1.5, 5.5), '#ffd39a', 3500, tam=0.4, angulo=math.radians(60), nombre='lampara_cuba')
    apuntar(lamp, (0, -0.8, 1.6))
    cilindro((0.5, -1.5, 5.6), 0.35, 0.2, M['oxido_osc'], v=24)
    luz('AREA', (-4, -6, 3), '#ffcf8f', 380, tam=4, nombre='relleno_cuba').rotation_euler = (math.radians(65), 0, math.radians(-30))
    pas = luz('AREA', (2.6, -4.6, 4.2), '#ffd39a', 650, tam=2.0, nombre='luz_pasarela')
    apuntar(pas, (0.3, -2.75, 3.2))
    # Jack en la pasarela, se asoma
    J = jack()
    colocar(J, (0.3, -2.75, 2.64), math.pi)
    cara(J, 20.0, sonrisa=0.9)
    vivir(J, 20.0, 20.5, 31)
    pb = J['rig'].pose.bones
    key(pb['torso'], 'rotation_euler', F(20.0), 0.05, idx=0)
    key(pb['torso'], 'rotation_euler', F(20.42), 0.55, idx=0)
    gorra = J['gorra']
    for o in gorra:
        key(o, 'scale', F(20.0), o.scale[:], 'CONSTANT')
        key(o, 'scale', F(20.46), (0.001, 0.001, 0.001), 'CONSTANT')
    # la gorra cae a la masa y se hunde dando vueltas (se ve la consecuencia, no la caída)
    mg = bpy.data.materials['gorra_Jack']
    g1 = casquete(0.24, 0.12, (0, 0, 0), mg, grosor=0.02)
    g2 = cilindro((0, -0.2, 0.08), 0.13, 0.02, mg, rot=(-0.25, 0, 0), v=32)
    g2.parent = g1
    g2.location = (0, -0.21, 0.07)
    for t, ang, r, z in ((20.46, 0.0, 0.9, 3.7), (20.85, 0.3, 0.9, 1.82), (21.5, -0.6, 0.85, 1.8), (22.3, -1.5, 0.75, 1.72), (23.12, -2.5, 0.65, 1.52)):
        key(g1, 'location', F(t), (r * math.cos(ang - 1.6), r * math.sin(ang - 1.6), z), 'QUAD' if t == 20.46 else None, easing='EASE_IN')
        key(g1, 'rotation_euler', F(t), (0.4 * math.sin(t * 3), 0.3, ang * 1.3))
    # ---- la sala de visitas (a 30 m): los padres miran a la mascota con esperanza
    ox = 30
    madera = textura('madera', '#5a3a22', '#3e2616', 2.5, (0.5, 0.8), relieve=0.3, manchas=('#2a1a10', 6.0))
    caja((ox, 0, -0.05), (10, 10, 0.1), madera, 0)
    pared_v = textura('pared_v', '#4a4038', '#3a322c', 1.5, (0.8, 0.95), relieve=0.3, manchas=('#2a241f', 1.2))
    caja((ox, 3.0, 2.5), (10, 0.25, 5), pared_v, 0.02)
    caja((ox - 4.0, 0, 2.5), (0.25, 10, 5), pared_v, 0.02)
    ventana = material('ventana', '#000000', emis='#ffe2b0', fuerza=6)
    caja((ox + 0.5, 2.86, 2.6), (2.4, 0.02, 1.7), ventana, 0)
    for dx in (-1.25, 0, 1.25):
        caja((ox + 0.5 + dx, 2.82, 2.6), (0.08, 0.08, 1.8), M['oxido_osc'], 0.01)
    caja((ox + 0.5, 2.82, 2.6), (2.6, 0.08, 0.08), M['oxido_osc'], 0.01)
    sol = luz('SPOT', (ox + 0.5, 5.0, 3.6), '#ffd39a', 9000, tam=0.6, angulo=math.radians(35), nombre='sol_ventana')
    apuntar(sol, (ox + 0.5, 0, 0.6))
    dentro = luz('AREA', (ox + 0.5, 2.4, 2.6), '#ffd39a', 700, tam=2.4, nombre='luz_ventana')
    apuntar(dentro, (ox - 0.5, -0.5, 1.2))
    rel = luz('AREA', (ox - 0.5, -4.5, 2.6), '#c9b8a8', 220, tam=3, nombre='relleno_sala')
    apuntar(rel, (ox, 0, 1.4))
    caja((ox - 2.5, 1.8, 0.45), (1.8, 0.5, 0.08), madera, 0.02)
    for x in (-3.2, -1.8):
        caja((ox + x, 1.8, 0.22), (0.08, 0.4, 0.44), madera, 0.01)
    mama = nino('Mama', s=1.5, cab=0.72, ropa='#6a3a5a', pelo='#4a2a18', peinado='largo', pantalon='#2a2228', piel='#d9a07c')
    papa = nino('Papa', s=1.6, cab=0.7, ropa='#3a4a5a', pelo='#1a1a1a', peinado='corto', pantalon='#26262c', piel='#c98f6a')
    colocar(mama, (ox - 1.6, -0.1, 0), math.pi / 2 - 0.2)
    colocar(papa, (ox - 2.4, 0.35, 0), math.pi / 2 - 0.25)
    regalo = caja((0, 0, 0), (0.3, 0.3, 0.25), rayas('regalo', '#a11d63', '#d9a21a', 5), 0.02)
    bpy.context.view_layer.update()
    mano = papa['rig'].matrix_world @ papa['rig'].pose.bones['brazo.L'].tail
    regalo.location = mano + Vector((0, 0, -0.12))
    pegar(papa['rig'], regalo, 'brazo.L')
    for k, sd in ((mama, 40), (papa, 41)):
        vivir(k, 23.0, 26.1, sd, mira=0.0)
        cara(k, 23.12, sonrisa=0.15, triste=0.5)
        cara(k, 24.6, sonrisa=0.55, triste=0.55)
    pbm = mama['rig'].pose.bones
    key(pbm['brazo.R'], 'rotation_euler', F(24.4), 0.0, idx=0)
    key(pbm['brazo.R'], 'rotation_euler', F(25.0), -1.3, idx=0)   # mano al pecho
    m = mascota()
    colocar_m = (ox + 2.2, 0.2, 0)
    m['rig'].location = colocar_m
    m['rig'].rotation_euler.z = -math.pi / 2
    respirar(m, 23.0, 26.1)
    boca_m(m, 23.12, sonrisa=0.0)
    boca_m(m, 25.2, sonrisa=0.4)
    foco = vacio('foco_E05')
    A = camara('cam_E05a', foco, 32, 2.8)
    B = camara('cam_E05b', foco, 35, 2.2)
    D = camara('cam_E05d', foco, 32, 2.4)
    E = camara('cam_E05e', foco, 45, 2.0)
    key(A, 'location', F(20.0), (3.2, -5.2, 3.3))
    key(A, 'location', F(20.46), (2.9, -4.9, 3.3))
    key(foco, 'location', F(20.0), (0.3, -2.6, 3.3), 'CONSTANT')
    key(B, 'location', F(20.46), (1.9, -2.6, 3.5))
    key(B, 'location', F(23.12), (1.3, -1.8, 3.0))
    key(foco, 'location', F(20.46), (0.2, -0.7, 2.2), 'CONSTANT')
    key(foco, 'location', F(21.0), (0.05, -0.85, 1.85))
    key(foco, 'location', F(23.1), (-0.3, -0.5, 1.65))
    key(D, 'location', F(23.12), (ox - 3.6, -0.35, 2.5))
    key(D, 'location', F(24.7), (ox - 3.3, -0.3, 2.45))
    key(foco, 'location', F(23.12), (ox + 2.2, -0.4, 1.8), 'CONSTANT')
    key(foco, 'location', F(24.69), (ox + 2.2, -0.4, 1.75))
    key(E, 'location', F(24.7), (ox + 0.6, -1.6, 2.0))
    key(E, 'location', F(26.06), (ox + 0.3, -1.3, 2.0))
    key(foco, 'location', F(24.7), (ox - 2.0, 0.1, 2.0), 'CONSTANT')
    key(foco, 'location', F(26.06), (ox - 1.9, 0.1, 2.0))
    for t, c in ((20.0, A), (20.46, B), (23.12, D), (24.7, E)):
        corte(t, c)
    anclar(col, (400, 0, 0))


# ================================================================ E06 · tres mentes en una cabeza
def e06_mentes():
    col = escena('E06_Mentes', [(26.06, 29.64)])
    caja((0, 0, -0.05), (12, 12, 0.1), MAT['concreto'], 0)
    masa_b = copia(MAT['masa'], 'masa_E06')
    masa_b.use_backface_culling = True
    m = mascota(mats={'masa': masa_b})
    respirar(m, 26.0, 29.7)
    boca_m(m, 26.06, sonrisa=0.35)
    # interior de la cabeza: esfera con las normales hacia dentro
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=0.68, location=(0, 0, 1.4))
    hueco = bpy.context.object
    bm = bmesh.new()
    bm.from_mesh(hueco.data)
    bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(hueco.data)
    bm.free()
    carne = textura('interior', '#a04a68', '#5a2238', 6.0, (0.3, 0.6), relieve=0.9, manchas=('#c0607a', 3.0), sss=0.3)
    carne.use_backface_culling = True
    poner(hueco, carne)
    bpy.ops.object.shade_smooth()
    tx = bpy.data.textures.new('pliegues', 'CLOUDS')
    tx.noise_scale = 0.12
    d = hueco.modifiers.new('pliegues', 'DISPLACE')
    d.texture, d.strength = tx, 0.04
    luces = []
    for x, y, z, c in ((-0.06, 0.15, 1.68, '#17f2e0'), (0.05, 0.2, 1.51, '#fff1cf'), (-0.03, 0.15, 1.34, '#ff1f3a')):  # en vertical
        mt = material('mente', '#000000', emis=c, fuerza=7)
        o = esfera((x, y, z), 0.035, mt, seg=16)
        l = luz('POINT', (x, y, z), c, 14, tam=0.03, nombre='mente')
        luces.append((o, l, mt))
        for k in range(3):  # hilos que conectan la mente con las paredes
            a = random.uniform(0, 2 * math.pi)
            p2 = (x + 0.5 * math.cos(a), y + 0.4, z + 0.5 * math.sin(a))
            grieta([(x, y, z), ((x + p2[0]) / 2, (y + p2[1]) / 2 + 0.05, (z + p2[2]) / 2 + 0.06), p2], 0.004, carne, 'hilo')
    ro, rl, rm = luces[2]
    s = entrada(bsdf(rm), 'Emission Strength')
    for i, t in enumerate((26.06, 27.7, 28.0, 28.3, 28.6, 28.9, 29.18, 29.25, 29.64)):
        v = (7, 7, 12, 7, 14, 8, 16, 30, 22)[i]
        key(s, 'default_value', F(t), v)
        key(rl.data, 'energy', F(t), v * 6)
        key(ro, 'scale', F(t), (1 + v / 40,) * 3)
    fuera = luz('SPOT', (1.6, 2.6, 3.2), '#ff2bb5', 2600, tam=0.4, angulo=math.radians(50), nombre='contorno_E06')
    apuntar(fuera, (0, 0, 1.7))
    clave = luz('AREA', (-2.5, -3.5, 3.0), '#bfe6e2', 300, tam=2, nombre='clave_E06')
    apuntar(clave, (0, 0, 1.6))
    foco = vacio('foco_E06')
    A = camara('cam_E06a', foco, 30, 2.6, clip=0.01)
    B = camara('cam_E06b', foco, 22, 11.0, clip=0.005)
    for t, p in ((26.06, (0.1, -3.2, 1.75)), (27.0, (0.04, -1.7, 1.64)), (27.3, (0.0, -0.75, 1.6)), (27.55, (0.0, -0.4, 1.58))):
        key(A, 'location', F(t), p)
    key(foco, 'location', F(26.06), (0, -0.8, 1.65))
    key(foco, 'location', F(27.1), (0, -0.8, 1.62))
    key(foco, 'location', F(27.54), (0, 0.18, 1.5))
    for i in range(6):
        t = 27.55 + (29.64 - 27.55) * i / 5
        ph = math.radians(-25 + 55 * i / 5)
        r = 0.34 - 0.08 * (t > 29.1)
        key(B, 'location', F(t), (r * math.sin(ph), 0.17 - r * math.cos(ph), 1.51))
    key(foco, 'location', F(27.55), (0, 0.17, 1.51), 'CONSTANT')
    key(foco, 'location', F(29.0), (0, 0.17, 1.49))
    key(foco, 'location', F(29.3), (-0.03, 0.15, 1.38))
    corte(26.06, A)
    corte(27.55, B)
    anclar(col, (500, 0, 0))


# ================================================================ E07 · el refugio destruido
def garra():
    """El monstruo de chatarra (diseño propio): brazo de tubos oxidados con piezas de juguete y tres dedos largos."""
    g = vacio('garra')
    M = MAT
    partes = []
    z = 0.0
    for i in range(5):
        partes.append(esfera((0, 0, z), 0.2 if i else 0.36, M['oxido_osc']))
        partes.append(cilindro((0.05 * i, 0, z + 0.75), 0.13, 1.4, M['oxido'], v=16))
        if i % 2:
            partes.append(caja((0.15, -0.1, z + 0.5), (0.25, 0.25, 0.25), random.choice([M['plast_m'], M['plast_c']]), 0.04, rot=(0.3, 0.2, 0)))
        z += 1.45
    ojo = esfera((0, -0.3, 0.05), 0.09, material('ojo_garra', '#000000', emis='#ff1f3a', fuerza=30))
    partes.append(ojo)
    dedos = []
    for k in range(3):
        a = k / 3 * 2 * math.pi + 0.5
        piv = vacio('dedo', (0.25 * math.cos(a), 0.25 * math.sin(a), -0.1))
        piv.rotation_euler = (0, 0, a)
        for j in range(2):
            c = cilindro((0.18 + j * 0.42, 0, -0.18 - j * 0.32), 0.05, 0.5, M['oxido'], rot=(0, 0.8 + j * 0.4, 0), v=12)
            c.parent = piv
        bpy.ops.mesh.primitive_cone_add(vertices=10, radius1=0.05, depth=0.3, location=(0.75, 0, -0.75), rotation=(0, 2.6, 0))
        poner(bpy.context.object, M['oxido_osc']).parent = piv
        piv.parent = g
        dedos.append(piv)
    for p in partes:
        p.parent = g
    return g, dedos


def e07_destruccion(R):
    col = escena('E07_Destruccion', [(29.64, 36.48)])
    M = MAT
    boton_m = copia(MAT['boton_m'], 'boton_m_E07')
    boton_c = copia(MAT['boton_c'], 'boton_c_E07')
    m = mascota(mats={'boton_m': boton_m, 'boton_c': boton_c})
    respirar(m, 29.6, 36.5)
    boca_m(m, 29.64, sonrisa=0.0, enojo=0.0, triste=0.0)
    boca_m(m, 31.5, sonrisa=0.0, enojo=0.0, triste=1.0)
    gr, _ = grietas_cara(m, 7)
    for gg in gr:
        pegar(m['rig'], gg, 'cuerpo')
    crecer(gr, 31.6, 32.05)
    m['rig'].location = (1.0, 0.6, 0)  # se mueve después de pegar las grietas
    # trozo de masa que se desprende
    trozo = esfera((0.65, -0.35, 2.15), 0.2, MAT['masa'], (1.2, 0.9, 0.8))
    for t, p, r in ((29.64, (1.62, 0.25, 2.15), 0), (31.85, (1.62, 0.25, 2.15), 0), (32.15, (1.9, -0.1, 0.18), 2.5),
                    (32.3, (2.0, -0.2, 0.3), 3.0), (32.45, (2.08, -0.25, 0.18), 3.4)):
        key(trozo, 'location', F(t), p)
        key(trozo, 'rotation_euler', F(t), r, idx=0)
    key(trozo, 'scale', F(29.64), (0.001,) * 3, 'CONSTANT')
    key(trozo, 'scale', F(31.85), (1.2, 0.9, 0.8), 'CONSTANT')
    # Kevin toma el control: ojos rojos, boca de enojo, se lanza contra ti
    sb = [entrada(bsdf(b), 'Emission Strength') for b in (boton_m, boton_c)]
    for b in (boton_m, boton_c):
        entrada(bsdf(b), 'Emission Color', 'Emission').default_value = hexc('#ff1f3a')
    for t, v in ((29.64, 0), (32.6, 0), (32.75, 30), (33.9, 30), (34.3, 0.5), (36.48, 0.5)):
        for s_ in sb:
            key(s_, 'default_value', F(t), v)
    boca_m(m, 32.6, enojo=0.0, triste=1.0)
    boca_m(m, 32.75, enojo=1.0, triste=0.0)
    boca_m(m, 33.9, enojo=1.0, triste=0.0)
    boca_m(m, 34.3, enojo=0.0, triste=1.0)
    for t, y in ((32.6, 0.6), (32.86, -0.7), (33.4, -0.5), (34.3, 0.4)):
        key(m['rig'], 'location', F(t), (1.0, y, 0), 'QUAD' if t == 32.6 else None, easing='EASE_IN')
    brazo(m, 'L', 32.6, 0.2)
    brazo(m, 'R', 32.6, 0.2)
    brazo(m, 'L', 32.86, 2.3, 0.8, -0.6)
    brazo(m, 'R', 32.86, 2.3, 0.8, -0.6)
    brazo(m, 'L', 33.9, 2.0, 0.6, -0.5)
    brazo(m, 'R', 33.9, 2.0, 0.6, -0.5)
    brazo(m, 'L', 34.4, 0.35, 0.9, -0.9)   # se encoge, las manos juntas: perdón
    brazo(m, 'R', 34.4, 0.35, 0.9, -0.9)
    pbc = m['rig'].pose.bones['cuerpo']
    key(pbc, 'rotation_euler', F(32.6), 0.0, idx=0)
    key(pbc, 'rotation_euler', F(32.86), 0.22, idx=0)
    key(pbc, 'rotation_euler', F(33.9), 0.12, idx=0)
    key(pbc, 'rotation_euler', F(34.5), 0.25, idx=0)     # agacha la cabeza
    # los fantasmas de Matthew y Jack se disculpan a su lado
    fm, fj = matthew(fantasma=True), jack(fantasma=True)
    colocar(fm, (0.0, -0.7, 0), 0.25)
    colocar(fj, (2.0, -0.75, 0), -0.25)
    for k, sd in ((fm, 50), (fj, 51)):
        vivir(k, 33.9, 36.5, sd)
        cara(k, 33.9, triste=1.0)
        e = entrada(bsdf(k['fantasma']), 'Emission Strength')
        a = bsdf(k['fantasma']).inputs['Alpha']
        for t, ev, av in ((29.64, 0, 0), (34.0, 0, 0), (34.6, 1.6, 0.5), (36.48, 1.6, 0.5)):
            key(e, 'default_value', F(t), ev)
            key(a, 'default_value', F(t), av)
        pb = k['rig'].pose.bones
        for lado in ('L', 'R'):
            key(pb[f'brazo.{lado}'], 'rotation_euler', F(34.0), -0.7, idx=0)
        key(pb['cabeza'], 'rotation_euler', F(34.6), 0.25, idx=0)
    # el monstruo de chatarra rompe el techo
    g, dedos = garra()
    g.scale = (1.5, 1.5, 1.5)
    lg = luz('POINT', (0, -0.6, 0.2), '#ff1f3a', 120, tam=0.2, nombre='luz_garra')
    lg.parent = g
    for t, p in ((29.64, (-2.4, 0.6, 8.0)), (30.15, (-2.4, 0.6, 6.0)), (30.45, (-2.2, 0.5, 2.4)), (31.2, (-2.0, 0.4, 2.7)),
                 (32.0, (-1.6, 0.2, 2.9)), (33.5, (-2.2, 0.6, 3.1)), (36.48, (-2.6, 0.8, 3.4))):
        key(g, 'location', F(t), p, 'QUAD' if t == 30.15 else None, easing='EASE_IN')
    for d in dedos:
        for t, a in ((29.64, 0.0), (30.4, 0.5), (31.0, -0.3), (31.6, 0.4)):
            key(d, 'rotation_euler', F(t), a, idx=1)
    for i in range(16):  # trozos del techo que caen
        x, y = -2.4 + random.uniform(-1.2, 1.2), 0.6 + random.uniform(-1.0, 1.0)
        s = random.uniform(0.15, 0.5)
        c = caja((x, y, 4.3), (s, s * 0.8, s * 0.4), random.choice([M['pared'], M['oxido_osc'], M['concreto']]), 0.02)
        t0 = 30.3 + random.uniform(0, 0.25)
        caida = t0 + 0.5 + random.uniform(0, 0.2)
        fx = x + random.uniform(-1.2, 1.2)
        fy = y + random.uniform(-1.5, 0.5)
        key(c, 'location', F(29.64), (x, y, 4.3))
        key(c, 'location', F(t0), (x, y, 4.3))
        key(c, 'location', F(caida), (fx, fy, s * 0.2), 'QUAD', easing='EASE_IN')
        key(c, 'location', F(caida + 0.15), (fx + 0.1, fy, s * 0.35))
        key(c, 'location', F(caida + 0.3), (fx + 0.15, fy, s * 0.2))
        key(c, 'rotation_euler', F(t0), (0, 0, 0))
        key(c, 'rotation_euler', F(caida + 0.3), (random.uniform(-2, 2), random.uniform(-2, 2), random.uniform(-1, 1)))
    # alarma roja que gira y la guirnalda que falla
    for i in range(2):
        al = luz('SPOT', (-4 + 8 * i, 3.0, 4.0), '#ff1f3a', 0, tam=0.2, angulo=math.radians(40), nombre='alarma')
        al.rotation_euler = (math.radians(70), 0, 0)
        key(al.data, 'energy', F(29.64), 0, 'CONSTANT')
        key(al.data, 'energy', F(30.45), 3500, 'CONSTANT')
        t = 29.64
        while t < 36.6:
            key(al, 'rotation_euler', F(t), (math.radians(70), 0, (t - 29.64) * 6 + i * 3), 'LINEAR')
            t += 0.5
    for i, b in enumerate(R['bombillas']):
        key(entrada(bsdf(b), 'Emission Strength'), 'default_value', F(3.0), 12, 'CONSTANT')
        parpadeo(b, [], 29.64, 36.48, 12, 70 + i, 0.25)
    for l in R['luces_g']:
        key(l.data, 'energy', F(29.64), 45, 'CONSTANT')
        key(l.data, 'energy', F(30.45), 8, 'CONSTANT')
    foco = vacio('foco_E07')
    cams = [camara('cam_E07a', foco, 26, 3.0), camara('cam_E07b', foco, 40, 2.2), camara('cam_E07c', foco, 24, 2.8),
            camara('cam_E07d', foco, 30, 2.6), camara('cam_E07e', foco, 42, 2.0)]
    A, B, C, D, E = cams
    key(A, 'location', F(29.64), (-0.6, -5.2, 1.3))
    key(A, 'location', F(31.6), (-0.8, -4.7, 1.4))
    key(foco, 'location', F(29.64), (-1.4, 0.4, 2.6), 'CONSTANT')
    key(foco, 'location', F(31.55), (-1.0, 0.4, 2.2))
    key(B, 'location', F(31.6), (1.3, -2.7, 1.9))
    key(B, 'location', F(32.6), (1.15, -2.35, 1.85))
    key(foco, 'location', F(31.6), (1.0, -0.2, 1.85), 'CONSTANT')
    key(foco, 'location', F(32.59), (1.0, -0.2, 1.8))
    key(C, 'location', F(32.6), (1.05, -2.9, 1.0))
    key(C, 'location', F(33.9), (1.0, -3.0, 0.95))
    key(foco, 'location', F(32.6), (1.0, 0.3, 1.7), 'CONSTANT')
    key(foco, 'location', F(32.86), (1.0, -0.9, 1.7))
    key(foco, 'location', F(33.89), (1.0, -0.8, 1.7))
    key(D, 'location', F(33.9), (1.0, -6.0, 1.7))
    key(D, 'location', F(35.2), (1.0, -5.5, 1.65))
    key(foco, 'location', F(33.9), (1.0, 0.0, 1.35), 'CONSTANT')
    key(foco, 'location', F(35.19), (1.0, 0.1, 1.35))
    key(E, 'location', F(35.2), (1.0, -4.4, 1.6))
    key(E, 'location', F(36.48), (1.0, -3.9, 1.55))
    key(foco, 'location', F(35.2), (1.0, 0.0, 1.25), 'CONSTANT')
    key(foco, 'location', F(36.48), (1.0, 0.0, 1.28))
    temblor(A, 30.35, 31.6, 0.09, 2.5)
    temblor(B, 31.6, 32.6, 0.03, 3.0)
    temblor(C, 32.7, 33.9, 0.12, 2.0)
    temblor(D, 33.9, 35.2, 0.02, 4.0)
    for t, c in zip((29.64, 31.6, 32.6, 33.9, 35.2), cams):
        corte(t, c)
    anclar(col, (100, 0, 0))


# ================================================================ E09–E10 · CTA y cierre en bucle (otra vez la fábrica)
def e09_e10(ctx):
    COL[0] = bpy.data.collections['E01_Gancho']
    m, foco, tiras, L = ctx['m'], ctx['foco'], ctx['tiras'], ctx['L']
    parpadeo(MAT['neon_c'], [(l, 140) for l in L['tubos'][::2]], 39.5, FIN + 0.1, 18, 5, 0.6)
    parpadeo(MAT['neon_m'], [(L['anillo'], 900)], 39.5, FIN + 0.1, 22, 13, 1.2)
    respirar(m, 39.0, FIN + 0.1)
    pb = m['rig'].pose.bones
    boca_m(m, 39.0, sonrisa=0.0)
    key(pb['cuerpo'], 'rotation_euler', F(39.0), 0.0, idx=0)
    brazo(m, 'R', 39.0, 0.0, 0.0)
    brazo(m, 'L', 39.0, 0.0)
    boca_m(m, 39.56, sonrisa=0.0)
    boca_m(m, 40.2, sonrisa=0.55)
    for t, a, b in ((39.56, 0.0, 0.0), (40.2, 2.0, 0.5), (40.6, 2.2, 1.0), (41.0, 2.0, 0.3), (41.45, 2.2, 1.0)):
        brazo(m, 'R', t, a, b)
    brazo(m, 'R', 41.6, 2.9, 0.1)    # señala arriba: «sigue la cuenta»
    brazo(m, 'R', 42.64, 2.9, 0.1)
    brazo(m, 'R', 43.6, 0.0, 0.0)
    boca_m(m, 43.0, sonrisa=0.55)
    boca_m(m, 43.9, sonrisa=0.0)     # al final la sonrisa es la misma del cuadro 0
    A = camara('cam_E09a', foco, 34, 2.2)
    B = camara('cam_E09b', foco, 26, 2.4)
    C = camara('cam_E10', foco, 30, 2.2)
    key(A, 'location', F(39.56), (0.9, -4.8, 1.75))
    key(A, 'location', F(41.6), (0.6, -4.3, 1.75))
    key(foco, 'location', F(39.56), (0, -0.7, 1.7), 'CONSTANT')
    key(foco, 'location', F(41.59), (0, -0.7, 1.75))
    key(B, 'location', F(41.6), (-0.4, -3.0, 0.7))
    key(B, 'location', F(42.64), (-0.3, -2.8, 0.65))
    key(foco, 'location', F(41.6), (-0.3, -0.6, 2.3), 'CONSTANT')
    key(foco, 'location', F(42.63), (-0.3, -0.6, 2.4))
    # el cierre vuelve exactamente al encuadre del cuadro 0 (bucle)
    for t, p in ((42.64, (0.1, -4.0, 1.8)), (43.6, (0.25, -7.2, 1.85)), (44.6, (0.55, -12.4, 1.95)), (FIN, (0.9, -17.5, 2.05))):
        key(C, 'location', F(t), p)
    key(foco, 'location', F(42.64), (0, -0.75, 1.65), 'CONSTANT')
    key(foco, 'location', F(FIN), (0, -0.7, 1.7))
    for t in tiras:
        empuje = max(0.0, 1.2 - abs(t.location.x)) * 0.55
        key(t, 'rotation_euler', F(39.5), 0.02, idx=0)
        key(t, 'rotation_euler', F(44.4), 0.0, idx=0)
        for k, f in enumerate((44.65, 44.95, 45.3)):
            key(t, 'rotation_euler', F(f), empuje * (0.5 ** k) * (1 if k % 2 == 0 else -1), idx=0)
        key(t, 'rotation_euler', F(FIN), 0.02, idx=0)
    corte(39.56, A)
    corte(41.6, B)
    corte(42.64, C)


# ================================================================ main
GOLPES = [2.86, 10.54, 20.18, 29.22, 32.86, 37.04, 44.74]
SUSTOS = [2.86, 10.54, 29.22, 30.45, 32.86, 44.74]
SEPIA = (20.0, 26.06)


def main():
    args = sys.argv[sys.argv.index('--') + 1:]
    salida = args[0]
    opt = dict(zip(args[1::2], args[2::2]))
    hasta = float(opt.get('--hasta', FIN))
    fotos = [int(x) for x in opt.get('--fotos', '').split(',') if x]
    muestras = int(opt.get('--muestras', 64))
    pct = int(opt.get('--pct', 100))
    desde = int(opt.get('--desde', 0))

    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.name = 'Poppy'
    ajustes(sc, muestras)
    mundo(sc)
    global MAT
    MAT = materiales()
    ctx = e01_gancho(sc)
    R = e02_refugio()
    e03_experimento()
    e04_ninos()
    e05_flashback()
    e06_mentes()
    e07_destruccion(R)
    e09_e10(ctx)
    if opt.get('--depurar'):
        bocas = [o for o in bpy.data.objects if o.name.startswith('boca') and o.data.shape_keys and 'sonrisa' in o.data.shape_keys.key_blocks and o.name.count('_') == 0]
        for o in bocas:
            ad = o.data.shape_keys.animation_data
            print('DEP', o.name, o.data.shape_keys.name, ad.action.name if ad and ad.action else None, ad.action_slot.identifier if ad and ad.action else None)
        for f in (30, 192, 288, 588):
            sc.frame_set(f)
            print('DEP', f, [(o.name, [round(k.value, 2) for k in o.data.shape_keys.key_blocks]) for o in bocas])
        return
    aplicar_visibilidad()
    for f, cam in sorted(MARCAS, key=lambda x: x[0]):
        mk = sc.timeline_markers.new(cam.name, frame=f)
        mk.camera = cam
    sc.frame_start, sc.frame_end = 0, F(hasta) - 1
    letras = escena_letras(hasta)
    sc.render.resolution_percentage = letras.render.resolution_percentage = pct
    letras.frame_start, letras.frame_end = sc.frame_start, sc.frame_end
    compositor(sc, letras, [F(g) for g in GOLPES if g < hasta], [F(g) for g in SUSTOS if g < hasta], SEPIA)
    se = sc.sequence_editor_create()
    se.strips.new_sound('voz', VOZ, 1, 0)
    imf = sc.render.image_settings
    try:  # el .blend queda listo para sacar el MP4 directo desde Blender
        imf.media_type = 'VIDEO'
    except Exception:
        pass
    imf.file_format = 'FFMPEG'
    ff = sc.render.ffmpeg
    ff.format, ff.codec = 'MPEG4', 'H264'
    ff.constant_rate_factor, ff.ffmpeg_preset = 'HIGH', 'GOOD'
    ff.audio_codec, ff.audio_bitrate, ff.audio_mixrate = 'AAC', 192, 48000
    sc.render.filepath = os.path.join(RAIZ, 'salidas', 'poppy', 'poppy_v1.mp4')
    if opt.get('--blend'):
        os.makedirs(os.path.dirname(opt['--blend']), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=opt['--blend'])
    # render: cuadros PNG (se puede reanudar si se corta) → luego ffmpeg los une con la voz
    try:
        imf.media_type = 'IMAGE'
    except Exception:
        pass
    imf.file_format = 'PNG'
    os.makedirs(salida, exist_ok=True)
    lista = fotos or range(max(desde, sc.frame_start), sc.frame_end + 1)
    for f in lista:
        ruta = os.path.join(salida, f'cuadro_{f:05d}.png')
        if not fotos and os.path.exists(ruta):
            continue
        sc.frame_set(f)
        sc.render.filepath = ruta
        bpy.ops.render.render(write_still=True)
        print('CUADRO', f, flush=True)


main()
