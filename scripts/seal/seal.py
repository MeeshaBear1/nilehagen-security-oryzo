"""seal.py: turns the record's seals in Blender, so every seal on the stage can be made again.

  blender -b --factory-startup -P scripts/seal/seal.py -- [--only seal|chain] [--samples 256] [--no-bake] [--out DIR]

Blender 5.2 (the house install is 5.2.2 LTS). Reads media/seal/record.json, which scripts/build-record.mjs writes from
js/gate.js, and writes:
  media/seal/seal.glb    entry 1's seal, the first screen
  media/seal/chain.glb   entries 2 to 4, and entry 3's face a second time with its answer rewritten (the tamper)

How a seal is made. Blender's units, Z up (the exporter turns it to Y up): 1 unit = 40 mm, so a seal is 80 mm across
and 12 mm thick.
  - The body is two lathes turned from a filleted profile at 264 segments, with the knurl between them as real teeth: a
    diamond lattice of four-sided pyramids, 132 pitches round and three pitches tall, in 528 columns, every other one
    on a lathe vertex so the rim closes. Each of the three is one mesh datablock linked into every seal, so a file stores it once.
  - The face is a slab of steel with the engraving cut into it by an exact boolean. Each line of type is a Blender text
    object in Cascadia Mono (C:/Windows/Fonts/CascadiaMono.ttf, SIL OFL) turned into a mesh and sunk 0.3 mm into the
    slab; the two rings are V grooves turned into it. The variable font loads at its Regular weight and draws a glyph
    as overlapping outlines, so each glyph is first unioned to the one outline a reader sees, and the heavier weights
    the layout asks for grow that outline outward. A zero is cut without the dot the font draws in it, so a ring of
    zeros reads as zeros. The slab's hidden sides are deleted after the cut.
  - The cut's floor and walls are their own material, cut steel: darker and rougher than the turned face.
  - Ambient occlusion is baked with Cycles into one grey texture per file (cut floors, knurl valleys, grooves). The
    specular light stays live, since it moves with the stage's key light and HDR (.bake-allow at the repository root).
  - The face's handling wear is a roughness field made here from seeded noise and short scratches, and the lathes'
    roughness runs along their profile, a little duller on the fillets and chamfers. Both go into G of the occlusion's
    texture, with the metal in B, so each file carries one texture.
  - Each seal's empty carries what it strikes as a custom property, struck, which the exporter writes as node extras;
    scripts/check-seals.mjs holds it to the gate.
  - Exported with Blender's glTF exporter: meshes compressed with EXT_meshopt_compression, images as lossless WebP
    (quality 100), since the wear and occlusion are smooth fields that lossy blocks show as squares at 3x.
The same record gives the same files: every random draw is seeded, and so is Cycles.
"""
import bpy, bmesh, json, math, os, sys, time
import numpy as np
from mathutils import Matrix

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d=None): return ARGS[ARGS.index(k) + 1] if k in ARGS else d
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = arg('--out', os.path.join(ROOT, 'media', 'seal'))
ONLY = arg('--only')
SAMPLES = int(arg('--samples', '256'))
BAKE = '--no-bake' not in ARGS
FONT_FILE = 'C:/Windows/Fonts/CascadiaMono.ttf'
t0 = time.time()
def log(*a): print(f'[seal {time.time() - t0:6.1f}s]', *a, flush=True)

# ---- Dimensions -------------------------------------------------------------------------------------------------------
R, T, CH = 1.0, 0.3, 0.04              # outer radius, thickness, top chamfer
RF = R - CH                            # face radius (scene.js holds the same number)
FE = RF - 0.002                        # where the upper lathe meets the face
KN = 132                               # knurl pitches round the rim
PITCH = 2 * math.pi * R / KN
K0 = 0.075; K1 = K0 + 3 * PITCH        # the knurl band, three pitches tall
RK, KD = R - 0.012, 0.0095             # the knurl's root (the relief groove's radius) and its depth
SEG = KN * 2                           # segments round every turned part, two per knurl pitch
COLS = KN * 4                          # the knurl's columns, a quarter pitch apart: every other one on a lathe vertex
DEPTH = 0.0075                         # the engraving's depth, 0.3 mm
LIFT = 0.005                           # how far a cutter stands above the face
SLAB = 0.03                            # the face slab's thickness before the cut

# Cascadia Mono, measured in this Blender: a size-1 text has an em of 0.64 units (2048 font units to the em, H 1420
# high, every advance 1200). Heavier weights are the Regular outline grown by this much per side, in ems: a stem gains
# about 0.018 em for every hundred of weight between Cascadia's Regular and Bold (grow() below).
EM, ADV = 0.64, 1200 / 2048
GROW = {400: 0.0, 500: 0.009, 600: 0.018, 700: 0.027}
WORD = {'deny': 'REFUSED', 'allow': 'ALLOWED', 'hold': 'HELD', 'approved': 'APPROVED', 'rejected': 'REJECTED'}

# Where each part's occlusion lies in the file's one texture (Blender UV, origin bottom left). Seal 1's face takes most
# of it; the chain's four faces share it as quarters. The lathes are strips and the knurl one pitch, every segment and
# pitch laid over the same texels, since the body is the same all the way round.
LOWER_UV = (0.0, 0.90, 1.0, 0.02)      # u0, v0, width, height
UPPER_UV = (0.0, 0.95, 1.0, 0.02)
TURNED, EDGE = 0.3, 0.42               # the lathes' roughness on their turned faces, and on their fillets and chamfers
KNURL_UV = (0.89, 0.10, 0.10, 0.30)


def reset():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
    for c in (bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.curves, bpy.data.cameras, bpy.data.lights):
        for x in list(c): c.remove(x)


# ---- The body -----------------------------------------------------------------------------------------------------------
def fillet(pts, cx, cy, r, a0, a1, n=12):
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))


def profiles():
    """The turned profile as (radius, height), from the bottom's centre to the knurl, and from the knurl to the face."""
    f, d = 0.008, math.pi / 180
    lo = [(0.0, 0.0), (R - 0.035 - f, 0.0)]
    fillet(lo, R - 0.035 - f, f, f, -90 * d, -45 * d)
    fillet(lo, R - f, 0.035 - f * 0.4, f, -45 * d, 0)
    lo += [(R, K0 - 0.012), (RK, K0 - 0.004), (RK, K0)]
    up = [(RK, K1), (RK, K1 + 0.004), (R, K1 + 0.012), (R, T - CH - f)]
    fillet(up, R - f, T - CH - f, f, 0, 45 * d)
    fillet(up, RF - 0.001, T - f, f, 45 * d, 90 * d)
    up.append((FE, T))
    dedupe = lambda p: [q for i, q in enumerate(p) if i == 0 or math.dist(q, p[i - 1]) > 1e-9]
    return dedupe(lo), dedupe(up)


def ring_xy(r, k, n=SEG): return (r * math.cos(2 * math.pi * k / n), r * math.sin(2 * math.pi * k / n))


def lathe(name, prof, uv=None, closed=False, seg=SEG):
    """A surface of revolution. Each quad runs (k, k+1) round and (i, i+1) along the profile, which faces it outward for a
    profile read bottom to top on the outside. With uv, every quad's texels are one strip laid along the profile's
    length: even segments at the strip's bottom edge and odd ones at its top, so each vertex keeps one UV."""
    bm = bmesh.new()
    lay = bm.loops.layers.uv.new('UVMap')
    rings = []
    for r, h in prof:
        if r < 1e-9: rings.append([bm.verts.new((0, 0, h))] * seg)
        else: rings.append([bm.verts.new((*ring_xy(r, k, seg), h)) for k in range(seg)])
    s = [0.0]
    for i in range(1, len(prof)): s.append(s[-1] + math.dist(prof[i], prof[i - 1]))
    n = len(prof) if closed else len(prof) - 1
    for i in range(n):
        i1 = (i + 1) % len(prof)
        a, b = rings[i], rings[i1]
        for k in range(seg):
            k1 = (k + 1) % seg
            quad = [(a[k], i, k % 2), (a[k1], i, k1 % 2), (b[k1], i1, k1 % 2), (b[k], i1, k % 2)]
            seen, vs = set(), []
            for q in quad:
                if id(q[0]) in seen: continue
                seen.add(id(q[0])); vs.append(q)
            f = bm.faces.new([q[0] for q in vs])
            if uv:
                u0, v0, w, hgt = uv
                for loop, (_, pi, side) in zip(f.loops, vs):
                    side = 0.5 if len(vs) == 3 and a[0] is a[1] and pi == i else side
                    loop[lay].uv = (u0 + w * s[pi] / s[-1], v0 + hgt * side)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    return me


def knurl(name):
    """A diamond knurl: on a grid a quarter pitch apart every pyramid face is flat, so each square is split along the one
    diagonal that is a crease. The teeth run out over the first and last half pitch onto the relief groove's radius; there
    the even columns sit on the lathes' vertices and the odd ones on the chord between them, so the rim closes. The teeth
    are the same every pitch and mirror about each tooth's tip, so the texels of one pitch serve every pitch, read
    forward and back, and each vertex keeps one UV."""
    C, ROWS = COLS, 12
    tri = lambda t: abs(((t % 1) + 1) % 1 - 0.5) * 2
    bm = bmesh.new()
    lay = bm.loops.layers.uv.new('UVMap')
    V = []
    for j in range(ROWS + 1):
        v = j / 4; ramp = min(v, 3 - v) / 0.5
        row = []
        for i in range(C):
            u = i / 4
            h = min(1 - tri(u + v), 1 - tri(u - v), ramp)
            r = RK + KD * max(0.0, h)
            if j in (0, ROWS) and i % 2: r = RK * math.cos(math.pi / SEG)
            row.append(bm.verts.new((*ring_xy(r, i, C), K0 + v * PITCH)))
        V.append(row)
    u0, v0, w, hgt = KNURL_UV
    uv = lambda i, di, j: (u0 + w * (1 - abs(((i + di) / 4) % 2 - 1)), v0 + hgt * j / ROWS)
    for j in range(ROWS):
        for i in range(C):
            i1 = (i + 1) % C
            a, b, c, e = (V[j][i], i, 0, j), (V[j][i1], i, 1, j), (V[j + 1][i], i, 0, j + 1), (V[j + 1][i1], i, 1, j + 1)
            tris = [(a, b, e), (a, e, c)] if (i - j) % 2 == 0 else [(a, b, c), (b, e, c)]
            for t in tris:
                f = bm.faces.new([q[0] for q in t])
                for loop, q in zip(f.loops, t): loop[lay].uv = uv(q[1], q[2], q[3])
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me); bm.free()
    return me


# ---- The face -----------------------------------------------------------------------------------------------------------
FONT = None
NOTHING = None                         # an empty collection: the operand of a union with itself
_glyphs = {}


def text_mesh(body, fs, weight, res, spacing=0.0, align_y='CENTER'):
    """A line of type as a closed mesh, centred on x, from the engraving's floor to above the face. fs is the font size in
    units (the em), spacing the extra advance after each character in units."""
    key = (body, fs, weight, res, spacing, align_y)
    if key in _glyphs: return _glyphs[key]
    cu = bpy.data.curves.new('cut', 'FONT')
    cu.body, cu.font, cu.size = body, FONT, fs / EM
    cu.space_character = (ADV * fs + spacing) / (ADV * fs)
    cu.resolution_u = res
    cu.align_x, cu.align_y = 'CENTER', align_y
    cu.extrude = 0.01
    ob = bpy.data.objects.new('cut', cu)
    bpy.context.scene.collection.objects.link(ob)
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(ob); bpy.data.curves.remove(cu)
    # A variable font draws a glyph as overlapping outlines (a d is a bowl laid over a stem). The exact solver unions them
    # first, so the outline a reader sees is the only one left, and growing it below cannot push a hidden corner out.
    ob = bpy.data.objects.new('cut', me)
    bpy.context.scene.collection.objects.link(ob)
    u = ob.modifiers.new('union', 'BOOLEAN')
    u.operation, u.solver, u.operand_type, u.collection, u.use_self = 'UNION', 'EXACT', 'COLLECTION', NOTHING, True
    solid = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    bm = bmesh.new(); bm.from_mesh(solid); bpy.data.meshes.remove(solid)
    top = max(v.co.z for v in bm.verts)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if min(v.co.z for v in f.verts) < top - 1e-6], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
    for v in bm.verts: v.co.z = 0.0
    if body == '0':
        # Cascadia draws a dot inside its zero; a ring of 64 dotted zeros read as washers. The dot is its own island.
        ys = [v.co.y for v in bm.verts]; tall = max(ys) - min(ys)
        for isl in islands(bm):
            yy = [v.co.y for v in isl]
            if max(yy) - min(yy) < 0.35 * tall: bmesh.ops.delete(bm, geom=list(isl), context='VERTS')
    held = grow(bm, GROW[weight] * fs)
    if held: log(f'{body!r} at {weight}: {held} outline vertices held back so the fill does not fold')
    h = (DEPTH + LIFT) / 2
    ret = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
    moved = {v for v in ret['geom'] if isinstance(v, bmesh.types.BMVert)}
    for v in bm.verts: v.co.z = -h if v in moved else h
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    me = bpy.data.meshes.new('glyph')
    bm.to_mesh(me); bm.free()
    _glyphs[key] = me
    return me


def grow(bm, d):
    """Moves a flat region's outline out by d, holes included. Each outline vertex goes out along its corner's bisector
    far enough to carry both its edges d out, held to 2d so a sharp corner does not spike. Where that would fold a
    triangle of the fill over (in a tight notch, like the waist of a 3), that triangle's vertices go out half as far,
    until nothing folds. Returns how many vertices were held back."""
    if d <= 0: return 0
    bmesh.ops.dissolve_degenerate(bm, dist=d * 1e-3, edges=bm.edges[:])
    bmesh.ops.triangulate(bm, faces=bm.faces[:], quad_method='BEAUTY', ngon_method='BEAUTY')
    off = {}
    for e in bm.edges:
        if len(e.link_faces) != 1: continue
        a, b = e.verts
        n = (b.co - a.co).xy.normalized().orthogonal()
        if n.dot((a.co + b.co).xy / 2 - e.link_faces[0].calc_center_median().xy) < 0: n = -n
        for v in (a, b): off.setdefault(v, []).append(n)
    for v, ns in list(off.items()):
        m = sum(ns, ns[0] * 0)
        if m.length < 1e-9: del off[v]; continue
        m.normalize()
        off[v] = m * min(d / max(min(m.dot(n) for n in ns), 1e-6), 2 * d)
    def area(f):
        a, b, c = (l.vert.co for l in f.loops)
        return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
    home = {v: v.co.xy.copy() for v in off}
    eps = 0.01 * d * d                            # a fold smaller than this is a hundredth of d across: unseen
    scale = dict.fromkeys(off, 1.0)
    for _ in range(16):
        for v in off: v.co.xy = home[v] + off[v] * scale[v]
        folded = {v for f in bm.faces if area(f) < -eps for v in f.verts if v in off}
        if not folded: return sum(k < 1 for k in scale.values())
        for v in folded: scale[v] *= 0.5
    for v in off: v.co.xy = home[v]               # never fold: this glyph stays at the Regular weight
    return len(off)


def islands(bm):
    seen, out = set(), []
    for v in bm.verts:
        if v in seen: continue
        stack, isl = [v], []
        seen.add(v)
        while stack:
            x = stack.pop(); isl.append(x)
            for e in x.link_edges:
                y = e.other_vert(x)
                if y not in seen: seen.add(y); stack.append(y)
        out.append(isl)
    return out


def place(bm, me, M):
    tmp = me.copy(); tmp.transform(M)
    bm.from_mesh(tmp)
    bpy.data.meshes.remove(tmp)


def ring(bm, text, r, fs, weight, start, span, res):
    """One glyph per character round a circle, read clockwise from start degrees (0 at the top, toward +Y), each turned
    to face out from the centre, as faceSVG drew them."""
    step = span / len(text)
    zc = T - DEPTH + (DEPTH + LIFT) / 2
    for i, ch in enumerate(text):
        a = math.radians(start + (i + 0.5) * step)
        M = Matrix.Translation((r * math.sin(a), r * math.cos(a), zc)) @ Matrix.Rotation(-a, 4, 'Z')
        place(bm, text_mesh(ch, fs, weight, res), M)


def line(bm, text, y, fs, weight, res, spacing=0.0):
    """A centred line of type with its baseline at y."""
    zc = T - DEPTH + (DEPTH + LIFT) / 2
    place(bm, text_mesh(text, fs, weight, res, spacing, 'TOP_BASELINE'), Matrix.Translation((0, y, zc)))


def vgroove(bm, r, w, seg=SEG):
    """A turned V groove, w wide at the face and w/2 deep: its cutter is a ring of triangular section, seg segments round."""
    d, s = w / 2, LIFT
    me = lathe('groove', [(r, T - d), (r + w / 2 + s, T + s), (r - w / 2 - s, T + s)], closed=True, seg=seg)
    bm.from_mesh(me); bpy.data.meshes.remove(me)


def cutter(entry, decision, detail):
    """Everything struck into one face, as one mesh: faceSVG's layout in build-seal.mjs, unchanged."""
    bm = bmesh.new()
    # Curve steps per segment of a glyph's outline. Cascadia draws a zero in four quarter curves, so at 6 steps each of its
    # corners turned 15 degrees and the ring of zeros read as octagons at 3x (review 27, finding 3); the first screen's seal
    # (detail) now turns 9 degrees a corner on the rings and the rule's name, about 4 on the hub's larger lines, and its
    # grooves are cut in twice as many segments. The ceiling is the scene's load budget (under 5 MiB, build/BRIEF.md):
    # 16 steps on the rings made seal.glb 2.09 MB, past it (build/instruments/r38/glb-sizes.txt). The chain's seals stand
    # a fifth as large, fade their fine engraving into the face (src/seal/scene.js, FINE_LOD) and keep the coarse steps.
    rr = 10 if detail else 3
    gs = SEG * 2 if detail else SEG
    ring(bm, entry['hash'], 0.865, 0.074, 500, 14, 332, rr)
    ring(bm, 'SHA-256', 0.865, 0.05, 600, -10, 20, rr)
    vgroove(bm, 0.792, 0.012, gs)
    ring(bm, entry['prev'], 0.70, 0.062, 500, 12, 336, rr)
    ring(bm, 'PREV', 0.70, 0.05, 600, -8, 16, rr)
    vgroove(bm, 0.608, 0.008, gs)
    line(bm, 'ENTRY', 0.33, 0.085, 600, 12 if detail else 4, 0.03)
    line(bm, str(entry['seq']), -0.155, 0.5, 700, 24 if detail else 6)
    line(bm, WORD[decision], -0.36, 0.09, 600, 12 if detail else 4, 0.025)
    # The rule's name as large as the longest (money-waits-for-a-person) allows inside the inner groove (review 14, finding 3).
    line(bm, entry['rule'], -0.45, 0.052, 400, 10 if detail else 4)
    me = bpy.data.meshes.new('cutter')
    bm.to_mesh(me); bm.free()
    return me


def face(name, entry, decision, tile, detail, mats):
    """The face: a slab with the engraving cut into it, its hidden sides deleted, the cut given cut steel, planar UVs
    into its tile of the texture (u along +X, v along +Y)."""
    bm = bmesh.new()
    top = [bm.verts.new((*ring_xy(FE, k), T)) for k in range(SEG)]
    bot = [bm.verts.new((*ring_xy(FE, k), T - SLAB)) for k in range(SEG)]
    bm.faces.new(top); bm.faces.new(list(reversed(bot)))
    for k in range(SEG):
        k1 = (k + 1) % SEG
        bm.faces.new([bot[k], bot[k1], top[k1], top[k]])
    slab_me = bpy.data.meshes.new(name); bm.to_mesh(slab_me); bm.free()
    slab = bpy.data.objects.new(name, slab_me)
    cut_me = cutter(entry, decision, detail)
    cut = bpy.data.objects.new('cutter', cut_me)
    for o in (slab, cut): bpy.context.scene.collection.objects.link(o)
    mod = slab.modifiers.new('engrave', 'BOOLEAN')
    mod.operation, mod.solver, mod.object = 'DIFFERENCE', 'EXACT', cut
    mod.use_self = True
    t = time.time()
    me = bpy.data.meshes.new_from_object(slab.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    log(f'{name}: boolean {time.time() - t:.1f}s, cutter {len(cut_me.polygons)} faces')
    for o in (slab, cut): bpy.data.objects.remove(o)
    bpy.data.meshes.remove(cut_me); bpy.data.meshes.remove(slab_me)
    me.name = name
    bm = bmesh.new(); bm.from_mesh(me)
    hidden = [f for f in bm.faces if any(v.co.z < T - DEPTH - 1e-5 for v in f.verts)]
    bmesh.ops.delete(bm, geom=hidden, context='FACES')
    lay = bm.loops.layers.uv.get('UVMap') or bm.loops.layers.uv.new('UVMap')
    u0, v0, w = tile
    for f in bm.faces:
        f.material_index = 0 if all(v.co.z > T - 1e-6 for v in f.verts) else 1
        for loop in f.loops:
            x, y = loop.vert.co.x, loop.vert.co.y
            loop[lay].uv = (u0 + w * (x / RF + 1) / 2, v0 + w * (y / RF + 1) / 2)
    zs = sorted({round(v.co.z, 5) for v in bm.verts})
    log(f'{name}: {sum(f.material_index == 0 for f in bm.faces)} top faces, {sum(f.material_index == 1 for f in bm.faces)} cut faces, heights {zs[:4]} .. {zs[-3:]}')
    # Slots before the faces: clearing a mesh's slots drops its material indices.
    me.materials.clear(); me.materials.append(mats['face']); me.materials.append(mats['cut'])
    bm.to_mesh(me); bm.free()
    if me.validate(verbose=True): log(f'{name}: validate corrected the mesh')
    idx = [0] * len(me.materials)
    for pg in me.polygons: idx[pg.material_index] += 1
    log(f'{name}: slots {[m.name for m in me.materials]} polygons {idx}')
    smooth(me)
    return me


def smooth(me, angle=30):
    me.shade_smooth()
    me.set_sharp_from_angle(angle=math.radians(angle))


# ---- Materials and textures ----------------------------------------------------------------------------------------------
def gltf_output():
    g = bpy.data.node_groups.get('glTF Material Output')
    if g: return g
    g = bpy.data.node_groups.new('glTF Material Output', 'ShaderNodeTree')
    g.interface.new_socket('Occlusion', in_out='INPUT', socket_type='NodeSocketFloat')
    g.nodes.new('NodeGroupInput')
    return g


def material(name, color, rough, ao=None):
    m = bpy.data.materials.new(name)
    m.use_backface_culling = True                 # exported single sided, as the stage draws it
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Base Color'].default_value = (*color, 1)
    bsdf.inputs['Metallic'].default_value = 1.0
    bsdf.inputs['Roughness'].default_value = rough
    if ao:
        im = nt.nodes.new('ShaderNodeTexImage'); im.image = ao[0]
        nt.nodes.active = im                      # the bake writes here
        if ao[1]:                                 # and the exporter reads occlusion from it
            sep = nt.nodes.new('ShaderNodeSeparateColor')
            out = nt.nodes.new('ShaderNodeGroup'); out.node_tree = gltf_output()
            nt.links.new(im.outputs['Color'], sep.inputs['Color'])
            nt.links.new(sep.outputs['Red'], out.inputs['Occlusion'])
    return m


def rough_from(m, im):
    """After the bake: roughness from G and metal from B of the file's one texture, which also carries the occlusion in R.
    The exporter then writes that texture once, for occlusion and for metal and roughness alike."""
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    node = next(n for n in nt.nodes if n.type == 'TEX_IMAGE' and n.image == im)
    sep = next((l.to_node for l in nt.links if l.from_node == node and l.to_node.type == 'SEPARATE_COLOR'), None)
    if not sep:
        sep = nt.nodes.new('ShaderNodeSeparateColor')
        nt.links.new(node.outputs['Color'], sep.inputs['Color'])
    nt.links.new(sep.outputs['Green'], bsdf.inputs['Roughness'])
    nt.links.new(sep.outputs['Blue'], bsdf.inputs['Metallic'])


def data_image(name, size):
    im = bpy.data.images.new(name, size, size, alpha=False)
    im.colorspace_settings.name = 'Non-Color'
    return im


def value_noise(n, size, rng):
    """Smooth noise over an n by n wrapping grid of seeded values, sampled at size by size."""
    g = rng.random((n, n))
    x = np.arange(size) / size * n
    i0 = np.floor(x).astype(int); t = x - i0; t = t * t * (3 - 2 * t)
    i1 = (i0 + 1) % n; i0 %= n
    a = g[np.ix_(i0, i0)]; b = g[np.ix_(i0, i1)]; c = g[np.ix_(i1, i0)]; d = g[np.ix_(i1, i1)]
    tx, ty = t[None, :], t[:, None]
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty


def wear_field(size, seed, strips=()):
    """Roughness for the turned face, in G (B is the metal, all metal): handling wear with no centre, and short faint
    scratches, as a steel part collects in a drawer. A fresh scratch is a shade smoother than the satin round it. Each
    scratch is laid with its weight shared over the four texels round each point, so its edge has no steps at 3x.
    strips: [(uv rectangle, profile)] for the lathes, whose roughness is laid along the profile: the turned faces at
    TURNED, the fillets and chamfers, which a deburring tool leaves a little duller, at EDGE (review 14, finding 2: the
    polished edges clipped to white)."""
    rng = np.random.default_rng(seed)
    w = (value_noise(5, size, rng) - 0.5) * 0.7 + (value_noise(19, size, rng) - 0.5) * 0.3
    sc = np.zeros((size, size))
    for _ in range(204):                          # as many as round 24 drew at 1024, so the face keeps its look
        x, y, a = rng.random() * size, rng.random() * size, rng.random() * 2 * math.pi
        # From round 36 a scratch bows by up to a fifth of its length, as a part dragged across another curves its mark;
        # round 35's tenth read as straight segments at 3x (review 25, finding 3).
        L = size * (0.02 + rng.random() * rng.random() * 0.18); bend = (rng.random() - 0.5) * L * 0.8
        x2, y2 = x + math.cos(a) * L, y + math.sin(a) * L
        mx, my = (x + x2) / 2 - math.sin(a) * bend, (y + y2) / 2 + math.cos(a) * bend
        s = np.linspace(0, 1, int(L * 3) + 2)
        px = (1 - s) ** 2 * x + 2 * (1 - s) * s * mx + s * s * x2
        py = (1 - s) ** 2 * y + 2 * (1 - s) * s * my + s * s * y2
        v, ix, iy = 0.35 + rng.random() * 0.65, np.floor(px).astype(int), np.floor(py).astype(int)
        fx, fy = px - ix, py - iy
        for dx, dy, wt in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)):
            np.maximum.at(sc, (np.clip(iy + dy, 0, size - 1), np.clip(ix + dx, 0, size - 1)), v * wt)
    sc = (sc + np.roll(sc, 1, 0) * 0.5 + np.roll(sc, -1, 0) * 0.5 + np.roll(sc, 1, 1) * 0.5 + np.roll(sc, -1, 1) * 0.5) / 3
    g = np.clip(0.27 + 0.07 * w - 0.06 * np.clip(sc, 0, 1), 0.05, 1)
    for (u0, v0, w, hgt), prof in strips:
        s = [0.0]
        for i in range(1, len(prof)): s.append(s[-1] + math.dist(prof[i], prof[i - 1]))
        # A vertex is on a fillet where the profile turns by more than a degree there.
        turn = [0.0] + [abs(math.atan2(prof[i + 1][1] - prof[i][1], prof[i + 1][0] - prof[i][0]) - math.atan2(prof[i][1] - prof[i - 1][1], prof[i][0] - prof[i - 1][0])) for i in range(1, len(prof) - 1)] + [0.0]
        r = [EDGE if t > math.radians(1) else TURNED for t in turn]
        cols = np.arange(size) + 0.5
        row = np.interp(cols / size, [u0 + w * x / s[-1] for x in s], r)
        y0, y1 = int(v0 * size) - 3, int(math.ceil((v0 + hgt) * size)) + 3
        g[max(0, y0):min(size, y1), :] = row
    return g


# ---- Assembly -----------------------------------------------------------------------------------------------------------
def struck(e, decision=None):
    return {'seq': e['seq'], 'hash': e['hash'], 'prev': e['prev'], 'decision': decision or e['decision'], 'rule': e['rule']}


def build(name, seals, tiles, detail):
    """seals: [(empty name, entry, [(face name, decision or None)])]. Writes OUT/name."""
    reset()
    global FONT, NOTHING
    FONT = bpy.data.fonts.load(FONT_FILE, check_existing=True)
    NOTHING = bpy.data.collections.get('nothing') or bpy.data.collections.new('nothing')
    sc = bpy.context.scene
    # One texture per file: the baked occlusion in R, the roughness in G (the face's wear and the lathes' profile), the
    # metal in B. Packed channels are why it goes out lossless: a lossy WebP shares colour between neighbouring texels.
    ao = data_image(f'{name} occlusion', 2048)
    lo, up = profiles()
    wear = wear_field(2048, 7 if name == 'seal.glb' else 11, [(LOWER_UV, lo), (UPPER_UV, up)])
    steel = (0.56, 0.565, 0.575)                   # linear: turned carbon steel, faintly cool
    mats = {
        'body': material('turned steel', steel, TURNED, ao=(ao, True)),
        'knurl': material('knurled steel', (0.5, 0.505, 0.515), 0.34, ao=(ao, True)),
        'face': material('face steel', steel, 0.27, ao=(ao, False)),
        'cut': material('cut steel', (0.36, 0.365, 0.375), 0.62, ao=(ao, True)),   # matte where the cutter went, so a stroke reads against the polish from any angle
    }
    body = {'lower': lathe('turned body, lower', lo, LOWER_UV), 'upper': lathe('turned body, upper', up, UPPER_UV), 'knurl': knurl('knurl')}
    for k, me in body.items():
        me.materials.append(mats['knurl' if k == 'knurl' else 'body'])
        if k == 'knurl': me.shade_flat()            # every facet crisp: the silhouette is the teeth
        else: smooth(me)
    empties, faces = [], []
    for (sname, entry, face_list), tile in zip(seals, tiles):
        e = bpy.data.objects.new(sname, None)
        e['struck'] = struck(entry)
        sc.collection.objects.link(e); empties.append(e)
        for part, me in body.items():
            o = bpy.data.objects.new(f'{sname}-{part}', me); o.parent = e
            sc.collection.objects.link(o)
        for (fname, decision), ft in zip(face_list, tile):
            me = face(fname, entry, decision or entry['decision'], ft, detail, mats)
            o = bpy.data.objects.new(fname, me); o.parent = e
            if decision: o['struck'] = struck(entry, decision)
            sc.collection.objects.link(o); faces.append(o)
    for o in sc.objects:
        if o.type == 'MESH': log(f'  {o.name}: {sum(len(p.vertices) - 2 for p in o.data.polygons)} triangles')
    if BAKE: bake(ao, empties, faces)
    else: ao.generated_color = (1, 1, 1, 1)
    px = np.empty(2048 * 2048 * 4, np.float32); ao.pixels.foreach_get(px)
    px = px.reshape(2048, 2048, 4); px[..., 1] = wear; px[..., 2] = 1.0; px[..., 3] = 1.0
    ao.pixels.foreach_set(px.ravel())
    ao.pack()
    for k in ('body', 'face'): rough_from(mats[k], ao)
    # Baked with true facets; exported so the flat parts share their vertices (FlatSteel below).
    body['knurl'].shade_smooth()
    for f in faces: sharp_only_between_materials(f.data)
    path = os.path.join(OUT, name)
    position_bits(18)
    import io_scene_gltf2
    io_scene_gltf2.glTF2ExportUserExtension = FlatSteel
    bpy.ops.export_scene.gltf(
        filepath=path, export_format='GLB', use_selection=False, export_extras=True, export_yup=True,
        export_apply=False, export_texcoords=True, export_normals=True, export_tangents=False,
        export_materials='EXPORT', export_image_format='WEBP', export_image_quality=int(arg('--quality', '100')),
        export_meshopt_compression_enable=True, export_cameras=False, export_lights=False, export_animations=False)
    log(f'{name}: {os.path.getsize(path) / 1e6:.2f} MB')


FLAT = ('knurled steel', 'cut steel')


class FlatSteel:
    """An exporter hook (the glTF add-on reads glTF2ExportUserExtension from its own module like any add-on's). The
    knurl's facets and the cut's walls and floor are flat, so their primitives go out with no normals: GLTFLoader
    flat-shades a primitive that has none, which is the same light at a third of the size, since the vertices are
    exported smooth and so are shared between facets."""
    def gather_mesh_hook(self, mesh, *args):
        for p in mesh.primitives:
            if getattr(p.material, 'name', None) in FLAT: p.attributes.pop('NORMAL', None)


def sharp_only_between_materials(me):
    """The face's top keeps its normals and must stay flat to its edge; the cut loses its normals anyway. So the only
    sharp edges left are where the two meet, and the cut's vertices are shared between its walls and its floor."""
    bm = bmesh.new(); bm.from_mesh(me)
    for f in bm.faces: f.smooth = True
    for e in bm.edges: e.smooth = len({f.material_index for f in e.link_faces}) < 2
    bm.to_mesh(me); bm.free()


def position_bits(bits):
    """The exporter quantises positions to a 12-bit mantissa (io/exp/meshopt.py, EXP_FILTER_BITS): steps of 0.02 mm on
    an 80 mm seal, a thirteenth of a ring stroke, enough to flip the long thin triangles of the face's top. Positions
    get `bits`; normals keep 12, which is plenty for a unit vector."""
    from io_scene_gltf2.io.exp import meshopt as mo
    enc = mo.MeshoptEncoder.__dict__['encode_attribute'].__func__
    if getattr(enc, 'seal_bits', None) == bits: return
    def encode(name, data, stride, settings):
        mo.EXP_FILTER_BITS = bits if 'POSITION' in name else 12
        try: return enc(name, data, stride, settings)
        finally: mo.EXP_FILTER_BITS = 12
    encode.seal_bits = bits
    mo.MeshoptEncoder.encode_attribute = staticmethod(encode)


def bake(ao, empties, faces):
    """Ambient occlusion within 1.6 mm, so the cut floors, the knurl valleys and the grooves darken and nothing else
    does. The seals are pulled apart for the bake, and every face away from its body, so no part occludes another
    that it does not touch on the stage (entry 3's two faces lie in the same place)."""
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'OPTIX'; prefs.get_devices()
    for d in prefs.devices: d.use = d.type == 'OPTIX'
    sc.cycles.device = 'GPU' if any(d.use for d in prefs.devices) else 'CPU'
    sc.cycles.samples, sc.cycles.seed, sc.cycles.use_denoising = SAMPLES, 0, False
    sc.render.dither_intensity = 0
    w = bpy.data.worlds.new('bake'); sc.world = w
    w.light_settings.distance = 0.04
    for i, e in enumerate(empties): e.location.x = 6 * i
    for i, f in enumerate(faces): f.location.x, f.location.y = 3, 3 * (i + 1)
    bpy.context.view_layer.update()
    for o in sc.objects: o.select_set(o.type == 'MESH')
    bpy.context.view_layer.objects.active = next(o for o in sc.objects if o.type == 'MESH')
    t = time.time()
    bpy.ops.object.bake(type='AO', margin=6, margin_type='EXTEND', use_clear=True)
    log(f'bake {sc.cycles.device} {SAMPLES} samples: {time.time() - t:.1f}s')
    for e in empties: e.location = (0, 0, 0)
    for f in faces: f.location = (0, 0, 0)
    bpy.context.view_layer.update()


record = json.load(open(os.path.join(ROOT, 'media', 'seal', 'record.json'), encoding='utf8'))
e1, e2, e3, e4 = record['entries'][:4]
rewritten = 'deny' if e3['decision'] == 'allow' else 'allow'
if ONLY in (None, 'seal'):
    build('seal.glb', [('seal-1', e1, [('seal-1-face', None)])], [[(0.0, 0.0, 0.875)]], True)
if ONLY in (None, 'chain'):
    q = 0.4375
    build('chain.glb', [
        ('seal-2', e2, [('seal-2-face', None)]),
        # The tamper: entry 3's answer rewritten in place, with the hash it was struck with left as it was.
        ('seal-3', e3, [('seal-3-face', None), ('seal-3-face-rewritten', rewritten)]),
        ('seal-4', e4, [('seal-4-face', None)]),
    ], [[(0, 0, q)], [(q, 0, q), (q, q, q)], [(0, q, q)]], False)
log('done')
