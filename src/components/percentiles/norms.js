/* ABOUT THIS FILE
   Published test norms each percentile is compared with, and their sources.
*/
/* ---------- percentiles against published norms ---------- */
// like: how the result names a test that is only similar (the second one for low phones); left: what the left end of its curve means.
// Only games whose score measures the same thing as a published test get a percentile. Everything else is
// compared with your own past rounds instead. Each norm keeps its source so the app never shows a made-up number.
const NORM_SRC = {
  woods: { cite: "Woods, Kishiyama, Yund, Herron, Edwards, Poliva, Hink & Reed (2011). Improving digit span assessment of short-term verbal memory. Journal of Clinical and Experimental Neuropsychology 33(1), 101–111. Experiment 2, Table 6: 763 adults aged 18–65, two-error maximum span.", via: "Free author copy on PubMed Central", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2978794/" },
  kiely: { cite: "Kiely, Butterworth, Watson & Wooden (2014). The Symbol Digit Modalities Test: normative data from a large nationally representative sample of Australians. Archives of Clinical Neuropsychology 29(8), 767–775. n = 14,456.", via: "Ages 20–34, men and women averaged", url: "https://openresearch-repository.anu.edu.au/server/api/core/bitstreams/86926e55-1503-43fd-b621-05b4969855b4/content" },
};
Object.assign(NORM_SRC, {
  ecorsi: { cite: "Brunetti, Del Gatto & Delogu (2014). eCorsi: implementation and testing of the Corsi block-tapping task for digital tablets. Frontiers in Psychology 5:939. Table 1, forward span, 73 young adults (mean age 21.6), iPad, 500 ms flashes one per second, two tries per length.", via: "Free from Frontiers", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2014.00939/full" },
  barik: { cite: "Barik, Chakraborty, Harrison, Roberts & St. Amant (2013). Speed/Accuracy Tradeoff in ACT-R Models of the Concentration Game. North Carolina State University. 168 adults, mean age 30, 16-card game, told to be accurate.", via: "Free PDF from NC State", url: "https://ciigar.csc.ncsu.edu/files/bib/Barik2013-ConcentrationACTR.pdf" },
  tombaugh: { cite: "Tombaugh (2004). Trail Making Test A and B: normative data stratified by age and education. Archives of Clinical Neuropsychology 19(2), 203–214. Table 2, ages 18–24, n = 155.", via: "Free copy hosted by the Indian Academy of Neurology", url: "https://www.ianindia.org/uploads/files/TMT.norms.pdf" },
  lichess: { cite: "Lichess weekly rapid rating distribution, 587,964 players with an established rating, read 27 Nov 2026. Mean and SD computed from its 25-point bins.", via: "lichess.org rating stats", url: "https://lichess.org/stat/rating/distribution/rapid" },
  lsample: { cite: "Own sample, not a published norm: puzzle ratings of 3,623 Lichess players drawn at random from the 2026 Summer Marathon arena (20 or more puzzles played), read from the Lichess API on 27 Nov 2026. Raw mean 1961, SD 422; marathon players are stronger than average, so it was adjusted to the whole site with the sample's puzzle-vs-blitz fit (r = 0.73) applied to the site's blitz distribution.", via: "Lichess has no published puzzle-rating table", url: "https://lichess.org/stat/rating/distribution/blitz" },
});
const NORMS = {
  "span.fwd": { mean: 6.35, sd: 1.15, src: "woods", test: "forward digit span", note: "Estimate: the study read the digits aloud, and the app shows them on screen." },
  "span.back": { mean: 4.61, sd: 1.22, src: "woods", test: "backward digit span", note: "Estimate: the study read the digits aloud, and the app shows them on screen." },
  sequence: { mean: 6.11, sd: 0.80, src: "ecorsi", test: "Corsi block span on a tablet", note: "Estimate: Echo Grid uses a regular grid instead of scattered blocks. Young adults, mean age 22." },
  "pairs.16": { mean: 15.7, sd: 4.0, floor: 8, lo: true, src: "barik", test: "16-card Concentration game", unit: "moves", note: "Close match: a move is two flips in both. Fewer is better. Nobody can finish in under 8 moves, so the curve is skewed and stops there." },
  schulte: { mean: 22.93, sd: 6.87, floor: 5.78, lo: true, src: "tombaugh", test: "Trail Making Test A (1 to 25 in order)", unit: "s", like: ["compared with a similar test, Trail Making Test A", "similar test: Trail Making A"], left: "faster", note: "Estimate: the published test draws a pencil line between scattered circles instead of tapping a grid. Ages 18–24. Times are skewed (fastest 12 s, slowest 57 s), so the curve is too." },
  coach: { mean: 1363, sd: 390, cur: () => { const c = S().coach; return c && c.rk && c.rk.n ? coachElo() : null; }, // a starting level is only your own guess
    src: "lichess", test: "Lichess rapid rating pool", note: "Estimate: your Coach rating comes from ranked games against bots rated on the same Lichess rapid scale, so it is only as exact as their labels (about ±50 points)." },
  mate: { mean: 1760, sd: 416, cur: () => S().chess && S().stats && S().stats.mate ? S().chess.rating : null, src: "lsample", test: "Lichess puzzle ratings (own sample)", note: "Estimate from a sample of real Lichess players taken for this app, not a published norm. Mate Finder only shows mates, which tend to be easier for their rating." },
  coding: { mean: 55.5, sd: 10.6, src: "kiely", test: "Symbol Digit Modalities Test (90 seconds)", note: "Estimate: the published test is written by hand, and tapping is a little faster. Ages 20–34." },
};
const NO_NORM = {
  mate: "Puzzle Rush has no published norms. Your Rated puzzle rating has a percentile on the Progress page.",
  pairs: "Only the 4×4 board has published data.",
  rotate: "Published mental rotation tests use a different format and scoring.",
  fold: "Published paper-folding tests use a different format and scoring.",
  stroop: "Published Stroop norms count spoken answers on a printed sheet, which isn't comparable with tapping.",
};

