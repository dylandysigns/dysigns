"""The liquid chrome emblem of the homepage hero, rendered with Blender (Cycles).

Drops of liquid metal fly in out of the dark, run together along the line of the DYSIGNS logo and
set into the emblem (`intro`). After that the emblem turns a little and back again (`loop`).

    python3 -m venv venv && venv/bin/pip install bpy==5.3.1 numpy scipy scikit-image
    venv/bin/python scripts/blender/hero_emblem.py intro OUT_DIR [first last [step]]
    venv/bin/python scripts/blender/hero_emblem.py loop  OUT_DIR [first last [step]]

It writes PNG frames; scripts/blender/encode.sh turns them into the files in public/videos.
The outline is the same as emblemOutlines() in preview/chrome3d.ts (120 x 101 logo pixels).
"""

import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes

FPS = 30
INTRO = 126  # frames
LOOP = 180
RES = tuple(int(v) for v in os.environ.get("RES", "1600x900").split("x"))
SAMPLES = int(os.environ.get("SAMPLES", "24"))

# ─── The outline of the logo ───
CX, CY = 60.0, 50.5
STROKE = 9.5
C = np.array([67.0, 50.0])
R1, R2 = 15.0, 29.25
TIP = np.array([23.0, 41.5])
START = np.array([45.0, 43.5])
END = np.array([5.5, 48.5])


def tangent(p, c, r, side):
    d = c - p
    dist = np.hypot(*d)
    a = math.atan2(d[1], d[0]) + side * math.asin(r / dist)
    return p + np.array([math.cos(a), math.sin(a)]) * math.sqrt(dist * dist - r * r)


def arc(c, r, a, b, steps=96):
    a0 = math.atan2(a[1] - c[1], a[0] - c[0])
    a1 = math.atan2(b[1] - c[1], b[0] - c[0])
    while a1 <= a0:
        a1 += 2 * math.pi
    t = np.linspace(a0, a1, steps + 1)
    return np.stack([c[0] + np.cos(t) * r, c[1] + np.sin(t) * r], 1)


def stroke_outline(pts, width):
    d = np.diff(pts, axis=0)
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    n = np.stack([-d[:, 1], d[:, 0]], 1)
    n1 = np.vstack([n[:1], n])
    n2 = np.vstack([n, n[-1:]])
    m = n1 + n2
    m /= np.linalg.norm(m, axis=1, keepdims=True)
    k = np.minimum(3, 1 / np.maximum(0.2, (m * n1).sum(1)))[:, None] * width / 2
    return np.vstack([pts + m * k, (pts - m * k)[::-1]])


def band_end(r, near):
    p1, p2 = np.array([82.5, 0.7]), np.array([70.0, 8.5])
    d, f = p2 - p1, p1 - np.array([68.0, 50.0])
    a, b, c = d @ d, 2 * (f @ d), f @ f - r * r
    q = math.sqrt(b * b - 4 * a * c)
    hits = [p1 + d * t for t in ((-b - q) / (2 * a), (-b + q) / (2 * a))]
    return min(hits, key=lambda h: np.hypot(*(h - near)))


a1, b1 = tangent(START, C, R1, -1), tangent(TIP, C, R1, 1)
a2, b2 = tangent(TIP, C, R2, -1), tangent(END, C, R2, 1)
SPIRAL = np.vstack([START, arc(C, R1, a1, b1), TIP, arc(C, R2, a2, b2), END])
CO = np.array([68.0, 50.0])
o_top, i_top = band_end(51.4, np.array([82.5, 0.7])), band_end(41.6, np.array([70.0, 8.5]))
flip = lambda p: np.array([p[0], 100 - p[1]])
BAND = np.vstack([arc(CO, 51.4, o_top, flip(o_top)), arc(CO, 41.6, i_top, flip(i_top))[::-1]])
m_top = (o_top + i_top) / 2
BAND_LINE = arc(CO, np.hypot(*(m_top - CO)), m_top, flip(m_top))


def local(p):  # logo pixels to the emblem's own axes: x right, y up, middle at the origin
    p = np.asarray(p, float)
    return np.stack([p[..., 0] - CX, CY - p[..., 1]], -1)


PARTS = [(local(stroke_outline(SPIRAL, STROKE)), local(SPIRAL)), (local(BAND), local(BAND_LINE))]


def seg_dist(px, py, a, b):
    d = b - a
    t = np.clip(((px - a[0]) * d[0] + (py - a[1]) * d[1]) / (d @ d + 1e-12), 0, 1)
    return np.hypot(px - a[0] - d[0] * t, py - a[1] - d[1] * t), t


def polygon_sdf(px, py, poly):
    dist = np.full(px.shape, 1e9)
    inside = np.zeros(px.shape, bool)
    for a, b in zip(poly, np.roll(poly, -1, 0)):
        dist = np.minimum(dist, seg_dist(px, py, a, b)[0])
        if a[1] != b[1]:
            inside ^= ((a[1] > py) != (b[1] > py)) & (px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0])
    return np.where(inside, -dist, dist)


def along(px, py, line):
    """Per point: how far along the line (0..1) its nearest point is, and the length of the line."""
    best, u = np.full(px.shape, 1e9), np.zeros(px.shape)
    seg = np.linalg.norm(np.diff(line, axis=0), axis=1)
    start = np.concatenate([[0], np.cumsum(seg)])
    for i, (a, b) in enumerate(zip(line[:-1], line[1:])):
        d, t = seg_dist(px, py, a, b)
        near = d < best
        best = np.where(near, d, best)
        u = np.where(near, start[i] + t * seg[i], u)
    return u, start


STEP = float(os.environ.get("VOXEL", "0.5"))
X = np.arange(-78, 74, STEP)
Y = np.arange(-66, 66, STEP)
Z = np.arange(-20, 20, STEP)
GX, GY = np.meshgrid(X, Y, indexing="ij")
FIELD = []
for outline, line in PARTS:
    u, start = along(GX, GY, line)
    FIELD.append(dict(d=polygon_sdf(GX, GY, outline), u=u, start=start, line=line))

HALF, ROUND = 6.4, 4.4


def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * h * k / 6


def smax(a, b, k):
    return -smin(-a, -b, k)


def ease(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


def point_on(f, s):
    i = min(len(f["line"]) - 2, max(0, np.searchsorted(f["start"], s) - 1))
    t = (s - f["start"][i]) / (f["start"][i + 1] - f["start"][i])
    return f["line"][i] * (1 - t) + f["line"][i + 1] * t


def front(f, t):
    """How far the metal has run at time t (seconds)."""
    total = f["start"][-1]
    return -8 + (total + 16) * ease((t - 0.75) / 2.35)


# ─── The drops ───
rng = np.random.default_rng(11)
DROPS = []
for part, count in ((0, 26), (1, 13)):
    f = FIELD[part]
    for i in range(count):
        goal = (i + 0.5) / count * f["start"][-1]
        ts = np.linspace(0, 3.6, 361)
        hit = ts[np.argmax([front(f, t) >= goal for t in ts])]
        a = rng.uniform(0, 2 * math.pi)
        far = rng.uniform(95, 170)
        DROPS.append(dict(
            goal=np.array([*point_on(f, goal), 0.0]),
            src=np.array([math.cos(a) * far, math.sin(a) * far * 0.6, rng.uniform(-70, 120)]),
            swirl=rng.uniform(0.5, 1.2),
            hit=hit,
            fly=rng.uniform(1.0, 1.5),
            r=rng.uniform(2.2, 5.2),
            wob=rng.uniform(0, 6.28),
        ))


def drop_at(d, t):
    p = min(1, (t - (d["hit"] - d["fly"])) / d["fly"])
    k = 1 - p
    away = k ** 1.35
    a = d["swirl"] * k
    v = d["src"] * away
    x, y = v[0] * math.cos(a) - v[1] * math.sin(a), v[0] * math.sin(a) + v[1] * math.cos(a)
    return d["goal"] + np.array([x, y, v[2]])


def drops(t):
    out = []
    for d in DROPS:
        if t < d["hit"] - d["fly"] or t > d["hit"] + 0.35:
            continue
        grow = ease((t - d["hit"] + d["fly"]) / 0.35)
        melt = 1 - ease((t - d["hit"]) / 0.35)
        r = d["r"] * grow * melt
        if r < 0.15:
            continue
        head, tail = drop_at(d, t), drop_at(d, t - 0.05)
        wob = 1 + 0.10 * math.sin(t * 11 + d["wob"])
        out.append((head, tail, r * wob))
    return out


def drop_sdf(px, py, pz, drop):
    """A head and a thinner tail, run together: a teardrop without a crease."""
    head, tail, r = drop
    ball = lambda c, rad: np.sqrt((px - c[0]) ** 2 + (py - c[1]) ** 2 + (pz - c[2]) ** 2) - rad
    pull = tail - head
    reach = np.linalg.norm(pull)
    pull = pull * min(1, 2.2 * r / (reach + 1e-9))  # never longer than the drop can hold together
    d = ball(head, r)
    for k, size in ((0.4, 0.8), (0.75, 0.55), (1.0, 0.34)):
        d = smin(d, ball(head + pull * k, r * size), r * 1.1)
    return d


def emblem_field(t):
    vol = None
    for f in FIELD:
        s = front(f, t)
        total = f["start"][-1]
        d = f["d"]
        if s < total + 7.9:
            d = smax(d, f["u"] - s, 5.0)
        # while it runs the metal is fatter and rounder; it sets into the sharp profile behind the front
        soft = np.clip((s - f["u"]) / 60, 0, 1)
        soft = np.where(s > total, np.maximum(soft, ease((t - 2.9) / 0.7)), soft)
        rnd = ROUND + (1 - soft) * 0.35
        qx = d + rnd
        qz = np.abs(Z)[None, None, :] - (HALF - rnd[:, :, None])
        qx = qx[:, :, None]
        v = np.minimum(np.maximum(qx, qz), 0) + np.hypot(np.maximum(qx, 0), np.maximum(qz, 0)) - rnd[:, :, None]
        vol = v if vol is None else np.minimum(vol, v)
    return vol


def surface(vol, origin, step):
    if vol.min() > 0 or vol.max() < 0:
        return None
    verts, faces, _, _ = marching_cubes(vol, 0)
    grad = np.stack([map_coordinates(g, verts.T, order=1) for g in np.gradient(vol)], 1)
    grad /= np.linalg.norm(grad, axis=1, keepdims=True) + 1e-9
    return verts * step + origin, faces, grad


def shapes(t):
    vol = emblem_field(t).astype(np.float32)
    out = []
    lo, hi = np.array([X[0], Y[0], Z[0]]), np.array([X[-1], Y[-1], Z[-1]])
    for drop in drops(t):
        head, tail, r = drop
        a, b = np.minimum(head, tail) - 1.6 * r - 1, np.maximum(head, tail) + 1.6 * r + 1
        if np.all(a > lo) and np.all(b < hi):
            i0 = np.maximum(((a - 6 - lo) / STEP).astype(int), 0)
            i1 = ((b + 6 - lo) / STEP).astype(int) + 1
            sl = tuple(slice(p, q) for p, q in zip(i0, i1))
            px, py, pz = np.meshgrid(X[sl[0]], Y[sl[1]], Z[sl[2]], indexing="ij")
            vol[sl] = smin(vol[sl], drop_sdf(px, py, pz, drop), 6.0)
        else:
            st = max(0.15, r / 14)
            ax = [np.arange(p, q + st, st) for p, q in zip(a, b)]
            m = surface(drop_sdf(*np.meshgrid(*ax, indexing="ij"), drop), a, st)
            if m:
                out.append(m)
    m = surface(vol, lo, STEP)
    if m:
        out.append(m)
    return out


# ─── The scene ───
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
cy = scene.cycles
cy.device = "CPU"
cy.samples = SAMPLES
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.03
cy.use_denoising = True
cy.denoiser = "OPENIMAGEDENOISE"
cy.denoising_quality = "FAST"
cy.denoising_prefilter = "FAST"
cy.max_bounces = 4
cy.sample_clamp_indirect = 6
scene.render.resolution_x, scene.render.resolution_y = RES
scene.render.film_transparent = False
scene.render.use_persistent_data = True
scene.render.image_settings.file_format = "PNG"
scene.render.dither_intensity = 0
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - High Contrast"
scene.view_settings.exposure = 0.6

world = bpy.data.worlds.new("space")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0, 0, 0, 1)

metal = bpy.data.materials.new("liquid chrome")
metal.use_nodes = True
bsdf = metal.node_tree.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.86, 0.89, 0.92, 1)
bsdf.inputs["Metallic"].default_value = 1
bsdf.inputs["Roughness"].default_value = 0.09


def light(name, size, pos, power, color):
    """A softbox: it only shows in the metal, never to the camera."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    em, out = nt.nodes.new("ShaderNodeEmission"), nt.nodes.new("ShaderNodeOutputMaterial")
    em.inputs[0].default_value = (*color, 1)
    # bright in the middle and falling off to the edges, like a real softbox
    co, mid, grad, gain = (nt.nodes.new("ShaderNode" + k) for k in ("TexCoord", "Mapping", "TexGradient", "Math"))
    mid.inputs["Location"].default_value = (-1, -1, 0)
    mid.inputs["Scale"].default_value = (2, 2, 1)
    grad.gradient_type = "SPHERICAL"
    gain.operation = "MULTIPLY"
    gain.inputs[1].default_value = power * 2
    nt.links.new(co.outputs["Generated"], mid.inputs[0])
    nt.links.new(mid.outputs[0], grad.inputs[0])
    nt.links.new(grad.outputs["Fac"], gain.inputs[0])
    nt.links.new(gain.outputs[0], em.inputs[1])
    nt.links.new(em.outputs[0], out.inputs[0])
    m.cycles.emission_sampling = "NONE"  # near-mirror metal finds the lights by itself: faster, same picture
    w, h = size[0] / 2, size[1] / 2
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-w, -h, 0), (w, -h, 0), (w, h, 0), (-w, h, 0)], [], [(0, 1, 2, 3)])
    me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    ob.location = pos
    ob.rotation_euler = (-Vector(pos)).to_track_quat("Z", "Y").to_euler()
    ob.visible_camera = False
    scene.collection.objects.link(ob)


# y is up, the camera looks down the z axis; the pale blue of the site's own sky comes from the lower left
ICE, WHITE = (0.60, 0.86, 0.93), (1.0, 1.0, 1.0)
light("top", (420, 60), (0, 330, 90), 9, WHITE)
light("sky lower left", (260, 330), (-330, -190, 120), 3.2, ICE)
light("sky upper right", (90, 300), (360, 170, 40), 6, ICE)
light("strip", (26, 420), (-210, 120, 330), 5, WHITE)
light("rim", (500, 40), (0, 40, -330), 7, WHITE)
light("room", (1500, 1500), (0, 0, 700), 0.02, ICE)  # just enough that the black metal keeps a shape
light("floor", (300, 40), (60, -300, 160), 2.5, ICE)

cam_data = bpy.data.cameras.new("cam")
cam_data.angle = math.radians(30)
cam_data.clip_end = 5000
cam_data.dof.use_dof = True
cam_data.dof.focus_distance = 385
cam_data.dof.aperture_fstop = 0.055
cam_data.sensor_width = 36
cam = bpy.data.objects.new("cam", cam_data)
cam.location = (0, 0, 385)
scene.collection.objects.link(cam)
scene.camera = cam

root = bpy.data.objects.new("root", None)
scene.collection.objects.link(root)
REST_TURN, X_TILT = math.radians(-24), math.radians(-9)


def pose(turn):
    root.matrix_world = Matrix.Rotation(X_TILT, 4, "X") @ Matrix.Rotation(turn, 4, "Y")


def put(meshes):
    for ob in [o for o in scene.objects if o.name.startswith("metal")]:
        me = ob.data
        bpy.data.objects.remove(ob)
        bpy.data.meshes.remove(me)
    for i, (v, f, n) in enumerate(meshes):
        me = bpy.data.meshes.new(f"metal{i}")
        me.from_pydata(v.tolist(), [], f.tolist())
        me.materials.append(metal)
        me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
        me.normals_split_custom_set_from_vertices(n.tolist())
        ob = bpy.data.objects.new(f"metal{i}", me)
        ob.parent = root
        scene.collection.objects.link(ob)


def main():
    mode, out = sys.argv[1], os.path.abspath(sys.argv[2])
    total = INTRO if mode == "intro" else LOOP // 2 + 1  # the way back is the way there, mirrored
    first, last = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, total - 1)
    step = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    os.makedirs(out, exist_ok=True)
    if mode == "loop":
        put(shapes(99))
    for n in range(first, last + 1, step):
        path = os.path.join(out, f"{mode}-{n:04d}.png")
        if os.path.exists(path):
            continue
        if mode == "intro":
            t = n / FPS
            put(shapes(t))
            k = 1 - min(1, t / ((INTRO - 1) / FPS))
            pose(REST_TURN + math.radians(62) * k ** 3)  # swings round into its resting pose
        else:
            pose(REST_TURN + math.radians(34) * (1 - math.cos(2 * math.pi * n / LOOP)) / 2)
        scene.render.filepath = path
        bpy.ops.render.render(write_still=True)


main()
