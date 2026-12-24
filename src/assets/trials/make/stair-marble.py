"""ABOUT THIS FILE (Greek: the marble stair of Trials. Lab's own, with the steel medals: stair.py)
Renders the Trials picture of the Lab look: the stair with the small temple on its landing, one block of the rock Sisyphus climbs (../rock.webp),
in the warm light that falls from the painting above. Written once into ../stair.webp, with nothing behind it (transparent).
The camera is the one of components/hero-art/solids.js, so the medallions stand where pages/trials/path.js puts them: one unit here is one unit of stairSvg().
The same stair in Greek's look, new and in white marble under an open sky, goes into ../stair-marble.webp: python3 stair-marble.py 4 marble
Run:  python3 stair.py [scale]   (needs numpy and Pillow; scale = how fine it is drawn before it is made smaller, 4 takes a minute)
"""
import sys, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = 2; SS = float(sys.argv[1]) if len(sys.argv) > 1 else 4; MARBLE = "marble" in sys.argv; OUTFILE = "stair-marble.webp" if MARBLE else "stair.webp"
W, H = 520, 346; SP, CP = np.sin(np.radians(24)), np.cos(np.radians(24)); SLANT = -.22; T = np.float32
rng = np.random.default_rng(7); LAT = rng.random((32, 32, 32)).astype(T)

def noise(p, s):                                        # smooth value noise, -1 to 1
    q = p / s; i = np.floor(q).astype(int); f = q - i; f = f * f * (3 - 2 * f); i &= 31; j = (i + 1) & 31; x, y, z = f.T
    a = LAT[i[:, 0], i[:, 1], i[:, 2]] * (1 - x) + LAT[j[:, 0], i[:, 1], i[:, 2]] * x; b = LAT[i[:, 0], j[:, 1], i[:, 2]] * (1 - x) + LAT[j[:, 0], j[:, 1], i[:, 2]] * x
    c = LAT[i[:, 0], i[:, 1], j[:, 2]] * (1 - x) + LAT[j[:, 0], i[:, 1], j[:, 2]] * x; d = LAT[i[:, 0], j[:, 1], j[:, 2]] * (1 - x) + LAT[j[:, 0], j[:, 1], j[:, 2]] * x
    return ((a * (1 - y) + b * y) * (1 - z) + (c * (1 - y) + d * y) * z) * 2 - 1

def box(p, lo, hi, r):                                  # a block from corner lo to corner hi, its edges rounded by r
    lo, hi = np.array(lo, T), np.array(hi, T); q = np.abs(p - (lo + hi) / 2) - (hi - lo) / 2 + r
    return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r

STEP = [(-60 if i == 0 else 22 + 56 * i, 700 if i == 6 else 78 + 56 * i, (40 + 26 * i + (14 if i == 6 else 0)) / CP) for i in range(7)]
TOP = STEP[6][2]; TX, TY = 441., 27.                    # where the temple stands

def temple(p):
    q = p - np.array([TX, TY, TOP], T); d = box(q, (-73, -24, -3), (73, 24, 4.5), .8); d = np.minimum(d, box(q, (-68, -21.5, 3), (68, 21.5, 9.5), .8))
    d = np.minimum(d, box(q, (-48, -4, 8), (48, 16, 76), .5))                                                      # the room inside
    door = box(q, (-9.5, -14, 8), (9.5, 10, 55), .5); d = np.maximum(d, -door)
    xs = np.array([-59, -35.4, -11.8, 11.8, 35.4, 59], T); near = xs[np.abs(q[:, :1] - xs).argmin(1)]              # six columns in front
    u, v, z = q[:, 0] - near, q[:, 1] + 14.5, q[:, 2]; r = np.hypot(u, v); t = np.clip((z - 9) / 64, 0, 1)
    flute = .45 * np.abs(np.cos(np.arctan2(v, u) * 6)); shaft = np.maximum(r - (5.3 - 1.0 * t - flute + .45), np.maximum(9 - z, z - 73)) * .8
    cap = np.maximum(r - (4.6 + np.clip(z - 68, 0, 5) * .55), np.maximum(68 - z, z - 73.5)) * .8; aba = np.maximum(np.maximum(np.abs(u), np.abs(v)) - 7.4, np.maximum(73 - z, z - 76.5))
    d = np.minimum(d, np.minimum(shaft, np.minimum(cap, aba)))
    d = np.minimum(d, box(q, (-67, -21.5, 76), (67, 21, 87), .8)); d = np.minimum(d, box(q, (-72, -25, 87), (72, 25, 91.5), .8))
    slope = 27 / 72.; n = np.hypot(1, slope); roof = np.maximum(np.maximum((np.abs(q[:, 0]) * slope + q[:, 2] - 91 - 27) / n, 91 - q[:, 2]), np.abs(q[:, 1]) - 25) # the gable
    field = np.maximum(np.maximum((np.abs(q[:, 0]) * slope + q[:, 2] - 91 - 20.5) / n, 94.5 - q[:, 2]), np.abs(q[:, 1] + 26) - 4.5)
    return np.minimum(d, np.maximum(roof, -field))

def scene(p):
    d = np.full(len(p), 1e3, T)
    for x0, x1, h in STEP:
        d = np.minimum(d, box(p, (x0, 0, -80), (x1, 59, h), 1.1 if MARBLE else 1.9))
        if MARBLE: d = np.minimum(d, box(p, (x0, -4, h - 8), (x1, 59, h), 1.6)); d = np.minimum(d, box(p, (x0, -1.8, h - 12), (x1, 59, h), .8))  # a moulded lip on every tread
    near = (p[:, 0] > 350) & (p[:, 2] > TOP - 8)
    if near.any(): d[near] = np.minimum(d[near], temple(p[near]))
    if MARBLE: return d + noise(p, 7.) * .1
    return d + (noise(p, 9.) * .55 + noise(p, 3.1) * .22) * np.where(p[:, 2] > TOP + 6, .5, 1)  # worn, not machined

def march(o, d, far, steps, soft=0):
    t = np.zeros(len(o), T); hit = np.zeros(len(o), bool); light = np.ones(len(o), T); on = np.arange(len(o)); t[:] = 1.5 if soft else 0
    for _ in range(steps):
        s = scene(o[on] + d[on] * t[on, None]); 
        if soft: light[on] = np.minimum(light[on], np.clip(soft * s / t[on], 0, 1))
        h = s < (.02 if soft else .04); hit[on[h]] = True; t[on] += np.maximum(s * .85, .03); on = on[~h & (t[on] < far)]
        if not len(on): break
    return (light * ~hit) if soft else (t, hit)

ROCK = np.asarray(Image.open(HERE + "/../rock.webp").convert("L"), T) / 255; ROCK = np.block([[ROCK, ROCK[:, ::-1]], [ROCK[::-1], ROCK[::-1, ::-1]]]); RH, RW = ROCK.shape
def photo(u, v, s):
    u, v = u * s % RW, v * s % RH; i, j = u.astype(int), v.astype(int); a, b = u - i, v - j; k, l = (i + 1) % RW, (j + 1) % RH; i %= RW; j %= RH
    return (ROCK[j, i] * (1 - a) + ROCK[j, k] * a) * (1 - b) + (ROCK[l, i] * (1 - a) + ROCK[l, k] * a) * b
def grain(p, n, s=1.): w = np.abs(n) ** 4; w /= w.sum(1, keepdims=True); return w[:, 0] * photo(p[:, 1] + 90, p[:, 2], s) + w[:, 1] * photo(p[:, 0], -p[:, 2], s) + w[:, 2] * photo(p[:, 0] + 40, p[:, 1] + 150, s)

w, h = int(W * SS), int(H * SS); X, Y = np.meshgrid((np.arange(w) + .5) / SS, H - (np.arange(h) + .5) / SS); X, Y = X.ravel().astype(T), Y.ravel().astype(T)
# a point (x, y, z) stands at x + y * slant, z * cos + y * sin on the page; the ray runs along what does not move there
D = np.array([-SLANT, 1, -SP / CP], T); L = np.linalg.norm(D); D /= L; y0 = -60.; o = np.stack([X - y0 * SLANT, np.full_like(X, y0), (Y - y0 * SP) / CP], 1).astype(T); d = np.broadcast_to(D, o.shape)
t, hit = march(o, d, 330, 220); P = (o + d * t[:, None])[hit]; e = .35; print("seen", hit.mean())
N = np.stack([scene(P + np.eye(3, dtype=T)[i] * e) - scene(P - np.eye(3, dtype=T)[i] * e) for i in range(3)], 1); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
g = grain(P, N); fine = grain(P, N, 2.3); b = .8; bump = np.stack([grain(P + np.eye(3, dtype=T)[i] * b, N, 1.4) - grain(P - np.eye(3, dtype=T)[i] * b, N, 1.4) for i in range(3)], 1); M = N - bump * 1.5; M /= np.linalg.norm(M, axis=1, keepdims=True)
occ = np.zeros(len(P), T)
for k, r in enumerate((2, 5, 11, 22)): occ += np.clip(r - scene(P + N * r), 0, r) / r * .5 ** (k * .5)
occ = np.clip(1 - occ * .42, 0, 1) ** 1.3
# marble: the sun stands high on the left, the sky fills the shade with blue; soft gray veins run through every block
def veins(p):
    # the bed of the stone runs slanting down to the right; warped, so no vein is straight
    w = p + np.stack([noise(p + 31, 38.), noise(p + 77, 38.), noise(p + 5, 38.)], 1) * 9 + np.stack([noise(p + 13, 9.), noise(p + 4, 9.), noise(p + 61, 9.)], 1) * 1.6
    def run(d, gap, wide): t = (w @ np.array(d, T)) / gap; return np.exp(-((np.abs(t - np.round(t)) * gap) / wide) ** 2)
    big = run((.5, .3, .81), 47., 1.1) * np.clip(noise(p + 50, 30.) * 1.6 + .45, 0, 1); soft = run((.5, .3, .81), 47., 7.) * np.clip(noise(p + 50, 30.) + .4, 0, 1)
    thin = run((.74, .2, .64), 21., .5) * np.clip(noise(p + 9, 22.) * 1.6, 0, 1); cross = run((-.6, .4, .7), 63., .5) * np.clip(noise(p + 90, 25.) * 1.5, 0, 1)
    return (.3 * big + .1 * soft + .17 * thin + .15 * cross) * np.where(p[:, 2] > TOP + 6, .3, 1) + .03 * (noise(w, 60.) + 1)
def day():
    sun = np.array([-.52, -.5, .69], T); sun /= np.linalg.norm(sun); v = np.broadcast_to(sun, P.shape)
    sh = march(P + N * .8, v, 260, 90, soft=22.); lit = np.clip((N * sun).sum(1), 0, 1) * sh; up = np.clip(N[:, 2] * .5 + .5, 0, 1)
    block = np.minimum(np.floor((P[:, 0] - 22) / 56), 6); tone = 1 + .035 * np.sin(block * 2.4)                             # no two blocks quite alike
    alb = np.array([.93, .90, .85], T) * ((1 - veins(P)) * tone * (.97 + .06 * fine))[:, None]
    low = np.clip((P[:, 2] - 0) / 60, 0, 1)
    return alb * (lit[:, None] * np.array([1.0, .90, .74], T) * 1.06 + (occ * (.20 + .26 * up) * (.75 + .25 * low))[:, None] * np.array([.80, .90, 1.10], T) + (occ * np.clip(-N[:, 2], 0, 1) * .16)[:, None] * np.array([1., .9, .7], T))
if MARBLE: C = np.clip(day(), 0, 1) ** (1 / 1.9)
else:
    # the lamp: up where the fingers meet, in front of the stair; it reaches the landing first and pales on the way down
    lamp = np.array([385., -125., 600.], T); v = lamp - P; far = np.linalg.norm(v, axis=1); v /= far[:, None]
    sh = march(P + N * .6, v, 300, 80, soft=7.); lit = np.clip((M * v).sum(1), 0, 1) * sh * np.clip(330 / far, 0, 1.4) ** 3.6
    up = np.clip(M[:, 2] * .5 + .5, 0, 1); isT = P[:, 2] > TOP + 1.2
    stone = (.03 + .52 * g + .2 * fine) * np.where(isT, 1.15, .62); warm, cool = np.array([1., .74, .47], T), np.array([.62, .66, .78], T)
    half = v - D; half /= np.linalg.norm(half, axis=1, keepdims=True); shine = np.clip((M * half).sum(1), 0, 1) ** 18 * sh * .16
    C = stone[:, None] * (lit[:, None] * warm * np.where(isT, 5.6, 7.4)[:, None] + (occ * (.05 + .2 * up))[:, None] * cool) + (shine * np.clip(300 / far, 0, 1.3))[:, None] * warm
    C = 1 - np.exp(-C * 1.35); C = np.clip(C, 0, 1) ** (1 / 1.75)
img = np.zeros((h * w, 4), T); img[hit, :3] = C; img[hit, 3] = 1; img = img.reshape(h, w, 4)
a = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8), "RGBA")
# mixed with its own see-through part, so the edge keeps no dark line
if SS != OUT: pre = a.convert("RGBa").resize((W * OUT, H * OUT), Image.LANCZOS); a = pre.convert("RGBA")
a.save(HERE + "/../" + OUTFILE, quality=80, method=6, alpha_quality=90); print(os.path.getsize(HERE + "/../" + OUTFILE))
