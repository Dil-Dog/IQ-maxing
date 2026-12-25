# ABOUT THIS FILE: draws the mosaic stones of Echo Grid's Greek look (eleven by eleven small cut stones, a star in the middle), one picture for each state.
# Run it here: python3 mosaic.py  (it writes ../mosaic-*.svg). Used by themes/greek/play-pads.css and play-kiln.css.
import random, pathlib
P = ["EEEEEEEEEEE", "EFFFFFFFFFE", "EFFFFMFFFFE", "EFFMFMFMFFE", "EFFFMMMFFFE", "EFMMMCMMMFE"]
P = P + P[4::-1]
LOOK = {  # grout, then three shades each of edge, field, star, middle
 "rest": ("#1F1D1C", ["#38485A", "#334253", "#3E4F62"], ["#7C7365", "#746B5D", "#847B6C"], ["#38485A", "#334253", "#3E4F62"], ["#A08344"]),
 "up":   ("#6E644F", ["#2C5F92", "#285685", "#336A9F"], ["#E9DEC6", "#DFD3B8", "#F0E7D3"], ["#2C5F92", "#285685", "#336A9F"], ["#E0A83A"]),
 "lit":  ("#2F8A1E", ["#C9F9B0", "#BDF3A1", "#D6FCC2"], ["#5CCB3C", "#53C133", "#66D346"], ["#FFFFFF"], ["#FFFFFF"]),
 "won":  ("#1D4E14", ["#7ED957", "#75CF4F", "#88DF63"], ["#3E9B2F", "#38902A", "#45A535"], ["#F1FFE8"], ["#FFF0B8"]),
 "bad":  ("#1B0706", ["#8E211C", "#811C18", "#98261F"], ["#C33A33", "#B7332D", "#CD443C"], ["#8E211C", "#811C18"], ["#8E211C"]),
}
GONE = {(3, 7), (4, 7), (3, 8), (4, 8), (5, 8), (2, 8), (7, 2), (8, 2), (7, 3), (8, 3), (9, 3), (0, 9), (1, 9), (10, 1), (6, 9)}
def draw(name):
    grout, *cols = LOOK[name]
    r, by, loose = random.Random(4), {}, []
    for y in range(11):
        for x in range(11):
            c = r.choice(cols["EFMC".index(P[y][x])])
            j = lambda: round(r.uniform(-.35, .35), 1)
            a, b = 1 + x * 9, 1 + y * 9
            q = [(a + .5 + j(), b + .5 + j()), (a + 8.5 + j(), b + .5 + j()), (a + 8.5 + j(), b + 8.5 + j()), (a + .5 + j(), b + 8.5 + j())]
            d = "M" + "L".join("%g %g" % (round(u, 1), round(v, 1)) for u, v in q) + "Z"
            if name == "bad" and (y, x) in GONE:
                if (x + y) % 2: loose.append("<path d='%s' fill='%s' transform='translate(%d %d) rotate(%d %d %d)'/>" % (d, c, r.choice([-3, 3]), r.choice([1, 3]), r.choice([-34, 28, 41]), a + 4, b + 4))
            else: by[c] = by.get(c, "") + d
    s = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 101 101'><path d='M0 0H101V101H0Z' fill='%s'/>" % grout
    s += "".join("<path d='%s' fill='%s'/>" % (d, c) for c, d in by.items()) + "".join(loose) + "</svg>\n"
    pathlib.Path(__file__).parent.parent.joinpath("mosaic-%s.svg" % name).write_text(s)
for n in LOOK: draw(n)
