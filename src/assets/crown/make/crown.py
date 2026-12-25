"""ABOUT THIS FILE
   Draws the crown of the game Crowns as a solid thing: a cast band with pearls, five points that lean out, a ball on each. Two pictures:
   polished silver (Lab) and marble with a gold band (Greek). Run: python3 crown.py OUT_FOLDER, then copy silver.webp and marble.webp to
   src/assets/crown/. gold.webp (the crowns of a solved board) is silver.webp with its grays turned
   into the brass of Trail's last number. Needs numpy and Pillow. Every point of the picture follows a ray to the shape (solid()), then asks what light meets it there.
"""
import sys, numpy as np
from PIL import Image, ImageFilter
OUT, N, S = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 960, 240
W, PITCH, MID = 31.4, np.radians(17), 10.9                       # units across the picture, how far you look down, the height in its middle
R, LEAN, LOW, HIGH = 8.9, .13, 8.2, 19.0                         # foot radius, how much it widens, the valleys, the points
sm = lambda a, b, k: np.minimum(a, b) - np.maximum(k - np.abs(a - b), 0) ** 2 / (4 * k)
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
nz = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
dot = lambda a, b: (a * np.asarray(b)).sum(-1)
STEP = 2 * np.pi / 5

def solid(p):
    """distance to the crown, and which part is nearest: 0 body, 1 band, 2 pearls and balls"""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]; r = np.hypot(x, z); a = np.arctan2(x, z)
    t = np.abs((a / STEP + .5) % 1 - .5) * 2                     # 0 at a point, 1 in the valley between two
    top = LOW + (HIGH - LOW) * (1 - t) ** 1.55
    wall = R + LEAN * np.maximum(y, 0) + .0065 * np.maximum(y, 0) ** 2
    shell = np.abs(r - wall) - .8 + .14 * ss(4, HIGH, y)
    k = .3; cut = (y - top) * .62; shell = -sm(-shell, -cut, k); shell = -sm(-shell, y, k)
    rib = np.hypot((r - wall - .42) * 1.0, (y - top + .55) * .62) - .34   # a fine raised line follows the edge
    shell = sm(shell, np.where(y > 3, rib, 9), .25)
    q = np.hypot(np.maximum(np.abs(r - R - .45) - .75, 0), np.maximum(np.abs(y - 1.95) - 1.55, 0)) - .22
    ring = lambda h, w: np.hypot(r - R - 1.25 - LEAN * h * .3, y - h) - w
    band = np.minimum(q, sm(ring(.45, .62), ring(3.65, .5), .1))
    def beads(at, h, rad, size, n):
        s = 2 * np.pi / n; b = (a - at + s / 2) % s - s / 2
        return np.sqrt((r * np.sin(b)) ** 2 + (r * np.cos(b) - rad) ** 2 + (y - h) ** 2) - size
    gem = np.minimum(beads(0, 2.05, R + 1.3, .98, 5), beads(STEP / 2, 2.05, R + 1.3, .62, 5))
    balls = np.minimum(beads(0, HIGH + .75, R + LEAN * HIGH + 2.25, 2.15, 5), 99)
    body = sm(shell, balls, .5)
    d = np.stack([body, band, gem], -1); i = d.argmin(-1)
    i = np.where((i == 0) & (balls < shell), 2, i)
    return sm(body, band, .25).clip(None, gem) * .82, i

def march(o, d, far, eps=.006, n=130):
    s = np.zeros(o.shape[0]); on = np.ones(len(s), bool); hit = np.zeros(len(s), bool)
    for _ in range(n):
        i = np.flatnonzero(on)
        if not len(i): break
        h = solid(o[i] + (d[i] if d.ndim > 1 else d) * s[i, None])[0]; hit[i[h < eps]] = True; s[i] += np.maximum(h, eps); on[i[(h < eps) | (s[i] > far)]] = False
    return s, hit

U, F = np.array([0, np.cos(PITCH), -np.sin(PITCH)]), np.array([0, -np.sin(PITCH), -np.cos(PITCH)])
g = (np.arange(N) + .5) / N * W - W / 2; X, Y = np.meshgrid(g, -g)
o = (np.stack([X, 0 * X, 0 * X], -1) + U * (Y + MID * np.cos(PITCH))[..., None] - F * 40).reshape(-1, 3)
s, hit = march(o, F, 80); idx = np.flatnonzero(hit); p = o[idx] + F * s[idx, None]; e = .03
n = nz(np.stack([solid(p + v)[0] - solid(p - v)[0] for v in np.eye(3) * e], -1)); part = solid(p)[1]
LAMP = nz(np.array([-.34, .86, .48])); q = p + n * .1
key = np.maximum(dot(n, LAMP), 0) * np.where(march(q, LAMP, 30, .02, 60)[1], .2, 1)
sky = np.zeros(len(p)); wt = sky.copy()
for i in range(26):                                              # how open the place is to the light above it
    yy = 1 - (i + .5) / 26; w = np.sqrt(1 - yy * yy); a = i * 2.39996; d = np.array([w * np.cos(a), yy, w * np.sin(a)]); c = np.maximum(dot(n, d), 0)
    sky += c * ~march(q, d, 16, .03, 40)[1]; wt += c
amb = sky / np.maximum(wt, .4) * np.clip(.35 + wt / 8, 0, 1); ndv = np.maximum(dot(n, -F), 0); fr = (1 - ndv) ** 4
refl = nz(2 * ndv[:, None] * n + F); block = march(q, refl, 22, .03, 60)[1]
def room(d):                                                     # what polished metal sees: a wide lamp above, a tall window at the left, a dark horizon, the pale floor
    y = d[:, 1]; l = np.hypot(d[:, 0], d[:, 2]) + 1e-6; az = (d[:, 0] * -.72 + d[:, 2] * .69) / l; bz = (d[:, 0] * .98 + d[:, 2] * .2) / l
    return .05 + .34 * ss(.0, .9, y) + 1.1 * ss(.72, .92, dot(d, nz(np.array([-.3, .8, .5])))) + 1.0 * ss(.8, .96, az) * ss(-.7, -.1, y) + .6 * ss(.78, .97, bz) + .22 * ss(-.15, -.8, y)
def paint(kind):
    env = sum(room(nz(refl + j)) for j in np.array([[0, 0, 0], [.16, 0, 0], [-.16, 0, 0], [0, .16, 0], [0, -.16, 0], [0, 0, .16], [0, 0, -.16]])) / 7
    env = env * np.where(block, .28, 1); inside = ss(.2, -.5, (n[:, 0] * p[:, 0] + n[:, 2] * p[:, 2]) / np.hypot(p[:, 0], p[:, 2]))
    silver = (.03 + .24 * amb + .3 * key + env * (.62 + .3 * fr) * (.35 + .65 * amb)) * (1 - .62 * inside)
    lum = silver * 1.02; lum = lum * (.7 + .46 * ss(.1, .9, lum)); col = np.tile([.965, .98, 1.035], (len(p), 1))
    if kind == "marble":
        lum = (.16 + .52 * amb + .42 * key + .07 * env) * (1 - .45 * inside); col = np.tile([1.02, .965, .87], (len(p), 1))
        gold = part > 0; lum = np.where(gold, .1 + silver * .95, lum); col[gold] = [1.05, .74, .32]
    v = lum[:, None] * col; v = v / (1 + np.maximum(v - .6, 0) * .55)
    im = np.zeros((N * N, 4)); im[idx, :3] = 255 * np.clip(v, 0, 1) ** (1 / 2.2); im[idx, 3] = 255; im = im.reshape(N, N, 4)
    edge, ec = Image.fromarray(im[..., 3].astype(np.uint8)), np.array([22, 22, 32] if kind == "silver" else [44, 26, 16])
    for _ in range(int(N * .0125)): edge = edge.filter(ImageFilter.MaxFilter(3))
    k = np.asarray(edge.filter(ImageFilter.GaussianBlur(1.4))) / 255 * .92; A = im[..., 3:] / 255; al = np.maximum(A[..., 0], k)[..., None]
    pre = np.dstack([(im[..., :3] * A + ec * (1 - A)) * al, al * 255]); f = N // S; pre = pre.reshape(S, f, S, f, 4).mean((1, 3)); al = pre[..., 3:] / 255
    Image.fromarray(np.dstack([pre[..., :3] / np.maximum(al, 1e-4), pre[..., 3:]]).clip(0, 255).round().astype(np.uint8), "RGBA").crop((0, 10, S, 228)).save(f"{OUT}/{kind}.webp", quality=84, alpha_quality=90, method=6)
for kind in ("silver", "marble"): paint(kind)
