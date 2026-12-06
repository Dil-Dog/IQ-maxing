/* ABOUT THIS FILE
   Human move networks: the fitted numbers that mix each band's network with the engine's deep look (used by hm-bot.js).
*/
// a, beta: fitted per band by the moves real Lichess players chose in 5,448 held-out October 2026 positions
// (app-src/hm/fithyb.py). Low bands barely use the engine (beta near 0); from 1800 up it matters a lot.
const HM_FIT_A = {"400": 0.886, "600": 0.913, "800": 0.945, "1000": 0.934, "1200": 0.855, "1400": 0.924, "1600": 0.871, "1800": 0.87, "2000": 0.833, "2200": 0.832, "2400": 0.883};
const HM_FIT_B = {"400": 0.016, "600": 0.046, "800": 0.083, "1000": 0.102, "1200": 0.166, "1400": 0.119, "1600": 0.236, "1800": 0.744, "2000": 0.727, "2200": 0.602, "2400": 0.507};
// HM_SHARP: bots play whole games with the mistake rates of real players of their band (Stockfish check, app-src/hm/).
const HM_SHARP = {"400": 0.85, "600": 1.0, "800": 0.9, "1000": 0.95, "1200": 1.15, "1400": 1.2, "1600": 1.15, "1800": 1.05, "2000": 1.1, "2200": 1.3, "2400": 2.5};
