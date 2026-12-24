"""ABOUT THIS FILE
Makes ../wall.webp, the bare plaster of the painting going on below the hands: the ground of the whole Trials card in the Lab look. Everything in it comes from the painting's own two layers
(../fresco-left.webp, ../fresco-right.webp): its grain, the long cracks, the old edges between two days' plaster. The light on it falls from where the fingers meet.
Run:  python3 wall.py   (needs numpy and Pillow)
"""
import os
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); W, H = 852, 1700; F = np.float32
load = lambda f, m: Image.open(f"{HERE}/../fresco-{f}.webp").convert(m)
blur = lambda a, r: np.asarray(Image.fromarray(np.clip(a * 160, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), F) / 160
def grain(im, r=60):                                    # a patch without its own light: 1 = as bright as what is round it
    a = np.asarray(im, F) / 255; return np.clip(a / (np.asarray(im.filter(ImageFilter.GaussianBlur(r)), F) / 255 + 1e-3), .3, 1.5)
left, right = load("left", "RGB"), load("right", "RGBA").convert("RGB")
plain = grain(left.crop((900, 0, 2010, 561)))[:, 100:952]
# courses of plain plaster, turned over every time, each melting into the next
out = np.ones((H, W, 3), F); y, n, soft = 0, 0, 90
while y < H:
    p = plain[::(-1 if n % 2 else 1), ::(-1 if n % 3 == 1 else 1)]; h = min(561, H - y); a = np.ones((h, 1, 1), F)
    if n: a[:soft, 0, 0] = np.linspace(0, 1, soft)
    out[y:y + h] = out[y:y + h] * (1 - a) + p[:h] * a; y += 561 - soft; n += 1
# cracks: only what is darker than the plaster round it, faded at the patch's edges
def crack(box, x, y, flip=False, turn=0, k=1.):
    im = right.crop(box) if box[0] > 1200 else left.crop(box); g = 1 - np.clip(grain(im, 9).mean(2), 0, 1); g = np.clip(g - .035, 0, 1) * 1.6; g = Image.fromarray((np.clip(g, 0, 1) * 255).astype(np.uint8))
    if flip: g = g.transpose(Image.FLIP_LEFT_RIGHT)
    if turn: g = g.rotate(turn, Image.BICUBIC, expand=True)
    g = np.asarray(g, F) / 255; h, w = g.shape; e = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / 24, 0, 1); g = g * e(h)[:, None] * e(w)
    y0, x0, y1, x1 = max(y, 0), max(x, 0), min(y + h, H), min(x + w, W); out[y0:y1, x0:x1] *= 1 - k * g[y0 - y:y1 - y, x0 - x:x1 - x, None] * np.array([.8, .95, 1.1], F)
LONG, FORK = (1310, 330, 1500, 561), (785, 0, 905, 98)
crack(LONG, 640, 30, k=1.15); crack(LONG, 590, 236, turn=-10, k=1.1); crack(FORK, 560, 440, turn=190, k=1.1)
crack(LONG, 40, 420, flip=True, turn=14, k=1.1); crack(FORK, 30, 640, turn=12, k=1.1); crack(LONG, 250, 640, turn=-24, k=.8)
# the color of the painting's lower edge, warmer and deeper the farther from the fingers
yy, xx = np.mgrid[0:H, 0:W].astype(F); far = np.hypot((xx - 400) / 1.0, yy + 180); t = np.clip((far - 260) / 1500, 0, 1)[..., None]
near, deep = np.array([.905, .878, .815], F), np.array([.70, .60, .485], F); lilac = np.array([.845, .815, .79], F)
base = near * (1 - t) + deep * t; day = np.clip((330 - xx - 40 * np.sin(yy / 90)) / 60, 0, 1)[..., None] * np.clip(1 - yy / 520, 0, 1)[..., None]; base = base * (1 - day) + lilac * day
img = Image.fromarray((np.clip(base * out, 0, 1) * 255).astype(np.uint8)).resize((722, round(H * 722 / W)), Image.LANCZOS)
img.save(HERE + "/../wall.webp", quality=68, method=6); print(img.size, os.path.getsize(HERE + "/../wall.webp"))
