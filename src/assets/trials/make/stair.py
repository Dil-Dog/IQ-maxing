"""ABOUT THIS FILE
Renders the Trials picture of the Lab look: the stair with the small temple on its landing, one block of the rock Sisyphus climbs (../rock.webp),
in the warm light that falls from the painting above. Written once into ../stair.webp, with nothing behind it (transparent).
Six blank medals stand on the treads, each with its shadow at its foot, and a light burns inside the temple; their pictures are drawn on them by the page. The camera is the one of components/hero-art/solids.js, so the medallions stand where pages/trials/path.js puts them: one unit here is one unit of stairSvg().
Run:  python3 stair.py [scale]   (needs numpy and Pillow; scale = how fine it is drawn before it is made smaller, 4 takes a minute)
"""
import sys, os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = 2; SS = float(sys.argv[1]) if len(sys.argv) > 1 else 4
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

# six blank medals of dark steel, one standing on every tread: they lean back to face you, so each is a true circle on the page (COIN in pages/trials/stair-art.js), their feet a hair in the stone
CR, SINK, CY = 21.5, .3, 37.; CV = np.array([.089, .4067, .9135], T); CV /= np.linalg.norm(CV); CU = np.array([1, 0, 0], T) - CV * CV[0]; CU /= np.linalg.norm(CU); CN = np.cross(CU, CV)  # to the right, up, to you
MID = [np.array([51.2 + 56 * i, CY, STEP[i][2]], T) + CV * (CR - SINK) for i in range(6)]
def coins(p):                                   # with a raised rim round a field that lies lower
    i = np.clip(np.round((p[:, 0] - 51.2) / 56), 0, 5).astype(int); q = p - np.array(MID)[i]; r = np.hypot(q @ CU, q @ CV); n = q @ CN
    a, b = r - CR + .9, np.abs(n) - 2.6 + .9; d = np.hypot(np.maximum(a, 0), np.maximum(b, 0)) + np.minimum(np.maximum(a, b), 0) - .9
    return np.maximum(d, -np.maximum(r - CR + 3.1, 1.1 - n))

def scene(p, parts=False):
    d = np.full(len(p), 1e3, T)
    for x0, x1, h in STEP: d = np.minimum(d, box(p, (x0, 0, -80), (x1, 59, h), 1.9))
    near = (p[:, 0] > 350) & (p[:, 2] > TOP - 8)
    if near.any(): d[near] = np.minimum(d[near], temple(p[near]))
    d = d + (noise(p, 9.) * .55 + noise(p, 3.1) * .22) * np.where(p[:, 2] > TOP + 6, .5, 1); c = coins(p)  # the stone is worn, not machined
    return (d, c) if parts else np.minimum(d, c)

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
# the lamp: up where the fingers meet, in front of the stair; it reaches the landing first and pales on the way down; the treads, which face it, take the most of it
lamp = np.array([385., -125., 600.], T); v = lamp - P; far = np.linalg.norm(v, axis=1); v /= far[:, None]
sh = march(P + N * .6, v, 300, 80, soft=7.); lit = np.clip((M * v).sum(1), 0, 1) * sh * np.clip(330 / far, 0, 1.4) ** .8
up = np.clip(M[:, 2] * .5 + .5, 0, 1); isT = P[:, 2] > TOP + 1.2
stone = (.03 + .52 * g + .2 * fine) * np.where(isT, 1.15, .62); warm, cool = np.array([1., .74, .47], T), np.array([.62, .66, .78], T)
half = v - D; half /= np.linalg.norm(half, axis=1, keepdims=True); shine = np.clip((M * half).sum(1), 0, 1) ** 18 * sh * .16
C = stone[:, None] * (lit[:, None] * warm * np.where(isT, 5.6, np.where(N[:, 2] > .6, 12.5, 7.8))[:, None] + (occ * (.05 + .2 * up))[:, None] * cool) + (shine * np.clip(300 / far, 0, 1.3))[:, None] * warm
# the shadow at the foot of every medal, deepest where it touches
k = np.clip(np.round((P[:, 0] - 51.2) / 56), 0, 5).astype(int); foot = P - np.array([[51.2 + 56 * i, CY, STEP[i][2]] for i in range(6)], T)[k]
C *= (1 - .85 * np.exp(-((foot[:, 0] - 1.5) / 11) ** 2 - ((foot[:, 1] + 1.5) / 5.5) ** 2) * (np.abs(foot[:, 2]) < 4))[:, None]
# a light inside the temple: it fills the door and falls out between the columns on the steps
q = P - np.array([TX, TY, TOP], T); inside = (np.abs(q[:, 0]) < 9.7) & (q[:, 1] > -3.6) & (q[:, 2] > 8) & (q[:, 2] < 55.6)
C += (inside * (1.25 - .014 * np.clip(q[:, 2] - 8, 0, 50)) + isT * ~inside * 1.3 * np.exp(-(q[:, 0] / 17) ** 2 - (np.clip(q[:, 2] - 9, -9, 99) / 26) ** 2) * (.3 + .7 * np.clip(N[:, 2] + np.abs(N[:, 0]), 0, 1)))[:, None] * np.array([1.5, .66, .19], T)
# a warm rim of light along the front edge of every tread, bottom step to landing, broken a little by the grain
step = np.clip(np.floor((P[:, 0] - 22) / 56) + 0, 0, 6).astype(int); edge = P[:, 2] - np.array([s[2] for s in STEP], T)[step]
rimlit = np.exp(-(np.clip(-edge, 0, 9) / 1.5) ** 2 - (np.clip(P[:, 1], 0, 30) / 2.4) ** 2) * (np.abs(edge) < 9) * ~isT * (.45 + 1.1 * g)
C += (rimlit * 3.8)[:, None] * np.array([1., .7, .38], T)
# the metal: turned on a lathe, so its field has fine rings and shows the lamp as two soft fans, as the dial in Settings does; brighter on the rim
ds, dc = scene(P, True); m = dc < ds; q = P[m]; k = np.clip(np.round((q[:, 0] - 51.2) / 56), 0, 5).astype(int); q = q - np.array(MID)[k]; cu, cv = q @ CU, q @ CV; r = np.hypot(cu, cv) + 1e-6
face = (N[m] @ CN > .9) & (r < CR - 3); ring = np.sin(r * 5.2) * .03; tilt = np.where(face, -.1 * r / CR + ring, 0)[:, None]; K = N[m] + tilt * (cu / r)[:, None] * CU + tilt * (cv / r)[:, None] * CV; K /= np.linalg.norm(K, axis=1, keepdims=True)
R = D - 2 * (K @ D)[:, None] * K; sky = np.clip(R[:, 2] * .5 + .5, 0, 1) ** 2.2; key = np.clip((R * v[m]).sum(1), 0, 1); near = np.clip(330 / far[m], .62, 1.25)
fan = np.clip(np.cos(np.arctan2(cv, cu) - 2.2) ** 2, 0, 1) ** 4 * np.clip(r / 9, 0, 1); lip = np.clip((r - CR + 8) / 5, 0, 1)                # lip: the shade of the rim on the field, up where the light comes from
low = .1 + .05 * near + .17 * fan * near - .02 * lip * np.clip(cv / r, 0, 1)
rim = .035 + .16 * sky * occ[m] ** .7 + (key ** 5 * .5 + key ** 40 * 1.3) * (.35 + .65 * sh[m]) * near + .16 * np.clip((K * v[m]).sum(1), 0, 1) * near
C[m] = np.where(face, low * (.45 + .55 * occ[m]), rim * 1.5 + .05)[:, None] * np.where(face[:, None], np.array([1., .9, .82], T), np.array([1.08, .9, .74], T))
C = 1 - np.exp(-C * 1.35); C = np.clip(C, 0, 1) ** (1 / 1.75)
img = np.zeros((h * w, 4), T); img[hit, :3] = C; img[hit, 3] = 1; img = img.reshape(h, w, 4)
a = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8), "RGBA")
# mixed with its own see-through part, so the edge keeps no dark line
if SS != OUT: pre = a.convert("RGBa").resize((W * OUT, H * OUT), Image.LANCZOS); a = pre.convert("RGBA")
a.save(HERE + "/../stair.webp", quality=80, method=6, alpha_quality=90); print(os.path.getsize(HERE + "/../stair.webp"))
