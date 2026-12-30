import bpy, math, sys
from mathutils import Vector
from math import sin, cos, pi, radians as R
sc = bpy.context.scene
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); global sc; sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = 8; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 2; c.diffuse_bounces = 2; c.glossy_bounces = 1; c.use_fast_gi = True; c.fast_gi_method = 'REPLACE'; c.ao_bounces_render = 1; c.use_adaptive_sampling = True; c.caustics_reflective = c.caustics_refractive = False
    sc.render.use_persistent_data = True; sc.render.resolution_x, sc.render.resolution_y = 540, 960; sc.render.fps = 30; sc.render.threads_mode = 'AUTO'
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; M.clear(); _ball.clear()
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
def world(col, s=1):
    b = sc.world.node_tree.nodes['Background']; b.inputs[0].default_value = (*col, 1); b.inputs[1].default_value = s
M = {}
def hexc(h): h = h.lstrip('#'); return tuple(((int(h[i:i+2], 16) / 255) ** 2.2) for i in (0, 2, 4))
def mat(col, rough=.55, sss=0, emit=0, coat=0, bump=0):
    k = (col, rough, sss, emit, coat, bump)
    if k in M: return M[k]
    m = bpy.data.materials.new(col); m.use_nodes = True; n = m.node_tree; b = n.nodes['Principled BSDF']; c = (*hexc(col), 1)
    b.inputs['Base Color'].default_value = c; b.inputs['Roughness'].default_value = rough; b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .08
    if sss: b.inputs['Sheen Weight'].default_value = sss; b.inputs['Sheen Tint'].default_value = (1, .7, .55, 1)
    if emit: b.inputs['Emission Color'].default_value = c; b.inputs['Emission Strength'].default_value = emit
    if bump:
        t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = bump; bp = n.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .03
        tc = n.nodes.new('ShaderNodeTexCoord'); n.links.new(tc.outputs['Object'], t.inputs['Vector']); n.links.new(t.outputs[0], bp.inputs['Height']); n.links.new(bp.outputs[0], b.inputs['Normal'])
    M[k] = m; return m
def link(o, m, par=None):
    sc.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if par: o.parent = par
    return o
_ball = {}
def smooth(me):
    for p in me.polygons: p.use_smooth = True
def ball(loc, s, m, par=None, rot=(0, 0, 0)):
    import bmesh
    if m.name not in _ball:
        me = bpy.data.meshes.new('b'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=36, v_segments=20, radius=1); bm.to_mesh(me); bm.free(); smooth(me); me.materials.append(m); _ball[m.name] = me
    o = link(bpy.data.objects.new('b', _ball[m.name]), None, par); o.location = loc; o.scale = (s,) * 3 if not hasattr(s, '__len__') else s; o.rotation_euler = rot; return o
def cone(loc, r, h, m, par=None, rot=(0, 0, 0), r2=0.0, bev=0, seg=24):
    import bmesh
    me = bpy.data.meshes.new('c'); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r2 or r * .12, depth=h); bm.to_mesh(me); bm.free(); smooth(me)
    o = link(bpy.data.objects.new('c', me), m, par); o.location = loc; o.rotation_euler = rot
    b = o.modifiers.new('b', 'BEVEL'); b.width = bev or r * .15; b.segments = 3; b.angle_limit = R(40); return o
def box(loc, s, m, par=None, rot=(0, 0, 0), bev=.05):
    import bmesh
    me = bpy.data.meshes.new('x'); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=s, verts=bm.verts); bm.to_mesh(me); bm.free(); smooth(me)
    o = link(bpy.data.objects.new('x', me), m, par); o.location = loc; o.rotation_euler = rot; b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 4; return o
def lathe(prof, m, par=None, loc=(0, 0, 0), sy=1, wav=0, n=8):
    """prof: [(radius, z)]; wav = Faltenwurf"""
    N = 64; vs = []; fs = []
    for r, z in prof:
        for k in range(N):
            a = 2 * pi * k / N; f = r * (1 + wav * cos(a * n) * max(0, (prof[0][1] - z) / (prof[0][1] - prof[-1][1] + 1e-6)))
            vs.append((cos(a) * f, sin(a) * f * sy, z))
    for i in range(len(prof) - 1):
        for k in range(N): a, b = i * N + k, i * N + (k + 1) % N; fs.append((a, b, b + N, a + N))
    me = bpy.data.meshes.new('l'); me.from_pydata(vs, [], fs); smooth(me); o = link(bpy.data.objects.new('l', me), m, par); o.location = loc
    u = o.modifiers.new('s', 'SUBSURF'); u.levels = u.render_levels = 1; return o
def tube(pts, rad, m, par=None):
    cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 6; cu.resolution_u = 10; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts) - 1); o = link(bpy.data.objects.new('t', cu), m, par); settube(o, pts, rad); return o
def settube(o, pts, rad):
    for i, (p, q) in enumerate(zip(o.data.splines[0].bezier_points, pts)):
        p.co = q; p.handle_left_type = p.handle_right_type = 'AUTO'; p.radius = rad[i] if hasattr(rad, '__len__') else rad
def empty(loc=(0, 0, 0), par=None):
    o = bpy.data.objects.new('e', None); sc.collection.objects.link(o); o.location = loc
    if par: o.parent = par
    return o
def area(loc, tgt, size, e, col=(1, 1, 1)):
    l = bpy.data.lights.new('a', 'AREA'); l.size = size; l.energy = e; l.color = col; o = bpy.data.objects.new('a', l); sc.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def point(loc, e, col, r=.15):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = e; l.color = col; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); sc.collection.objects.link(o); o.location = loc; return o
CAM = None
def camera(lens=40, dof=None, f=2.8):
    global CAM; c = bpy.data.cameras.new('c'); c.lens = lens; CAM = bpy.data.objects.new('c', c); sc.collection.objects.link(CAM); sc.camera = CAM
    if dof: c.dof.use_dof = True; c.dof.focus_distance = dof; c.dof.aperture_fstop = f
    return CAM
def look(loc, tgt, roll=0, fd=None):
    d = Vector(tgt) - Vector(loc); q = d.to_track_quat('-Z', 'Y').to_euler(); CAM.location = loc; q.rotate_axis('Z', roll); CAM.rotation_euler = q
    if CAM.data.dof.use_dof: CAM.data.dof.focus_distance = fd or d.length
cl = lambda x, a=0, b=1: max(a, min(b, x))
ramp = lambda t, a, b: cl((t - a) / (b - a))
eo = lambda x: 1 - (1 - cl(x)) ** 3
ez = lambda x: (lambda y: y * y * (3 - 2 * y))(cl(x))
def back(x): x = cl(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2   # federt über
lerp = lambda a, b, k: a + (b - a) * k
# ---------- Augen ----------
class Eye:
    def __init__(s, par, loc, r, iris, skin, slit=False, white='#fdf8ee'):
        s.r = r; s.root = empty(loc, par); ball((0, 0, 0), r, mat(white, .12, coat=1), s.root); s.g = empty((0, 0, 0), s.root)
        # Augen schauen nach -Y (zur Kamera)
        ball((0, -r * .50, 0), (r * .62, r * .56, r * .62), mat(iris, .2, coat=1), s.g); ball((0, -r * .70, 0), ((r * .15 if slit else r * .40), r * .42, r * .5 if slit else r * .40), mat('#0b0708', .08, coat=1), s.g)
        ball((r * .24, -r * 1.06, r * .27), r * .13, mat('#ffffff', .3, emit=2.5), s.g); ball((-r * .2, -r * 1.08, -r * .2), r * .06, mat('#ffffff', .3, emit=1.5), s.g)
        s.lid = []
        for up in (1, -1):
            import bmesh
            me = bpy.data.meshes.new('lid'); bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=r * 1.07); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z * up < -1e-4], context='VERTS'); bm.to_mesh(me); bm.free(); smooth(me)
            o = link(bpy.data.objects.new('lid', me), skin, s.root); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = r * .08; s.lid.append(o)
    def set(s, gx=0, gz=0, offen=1.0, tilt=0, big=1.0):
        s.g.rotation_euler = (-gz * .55, 0, gx * .6); s.root.scale = (big,) * 3   # gz>0 = nach oben
        for c in s.g.children: c.hide_render = offen < .12   # sonst ragt die Pupille durchs geschlossene Lid
        a = lerp(.02, 1.25, offen); s.lid[0].rotation_euler = (-a, tilt, 0); s.lid[1].rotation_euler = (a * .75, 0, 0)
