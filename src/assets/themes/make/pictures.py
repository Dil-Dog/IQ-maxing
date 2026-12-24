# ABOUT THIS FILE
# Makes the small theme pictures of Settings (pages/settings/theme-pictures.js) from pictures of the real Today screen.
#   python3 pictures.py <folder>   the folder holds lab-light.png, lab-dark.png, greek-light.png, greek-dark.png: the upper left of Today with all six done, 252 x 336 points,
#                                  four times as large, red accent, at noon. Only the top, so its words can still be read when it is 96 wide. To bring the planet into it, Lab is taken on a page
#                                  252 wide with .rg at right:-70px and .picks 342px wide; Greek on one 393 wide with .h2inst 136px high, its scene 92% wide at 14px 96%
# Each is cut to 3:4 from the top and made 288 wide. Lab's is split in two, because the accent can be another color: the picture without its red, and where
# the red lies (its alpha), which the page fills with the accent. Run it again when Today looks different.
import sys, os
from PIL import Image
import numpy as np
src, out = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
RED = np.array([229, 36, 43], float)
def cut(name):
    im = Image.open(os.path.join(src, name + ".png")).convert("RGB"); w = im.width
    return im.crop((0, 0, w, round(w * 4 / 3))).resize((288, 384), Image.LANCZOS)
for name in ("greek-light", "greek-dark"):
    cut(name).save(os.path.join(out, name + ".webp"), quality=74, method=6)
for name in ("lab-light", "lab-dark"):
    p = np.asarray(cut(name), float)
    m = np.clip((p[..., 0] - np.maximum(p[..., 1], p[..., 2])) / (RED[0] - RED[2]), 0, 1); m[m < .06] = 0
    base = np.where(m[..., None] > .985, 128, (p - RED * m[..., None]) / np.maximum(1 - m[..., None], .015))
    base = np.clip(base, 0, 255); base = base.mean(axis=2, keepdims=True) * np.minimum(1, m[..., None] * 8) + base * (1 - np.minimum(1, m[..., None] * 8))
    Image.fromarray(base.round().astype("uint8")).save(os.path.join(out, name + ".webp"), quality=74, method=6)
    a = Image.fromarray((m * 255).round().astype("uint8")); rgba = Image.merge("RGBA", [Image.new("L", a.size, 0)] * 3 + [a])
    rgba.save(os.path.join(out, name + "-accent.webp"), quality=50, alpha_quality=80, method=6)
