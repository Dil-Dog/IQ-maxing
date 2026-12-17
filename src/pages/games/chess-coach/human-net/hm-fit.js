/* ABOUT THIS FILE
   Human move networks: the fitted numbers that mix each band's network with the engine's deep look (used by hm-bot.js).
*/
// a, beta: fitted per band by the moves real Lichess players chose in 5,448 held-out October 2026 positions
// (app-src/hm/fithyb.py). Low bands barely use the engine (beta near 0); from 1800 up it matters a lot.
const HM_FIT_A = {"400": 0.922, "600": 0.913, "800": 0.945, "1000": 0.934, "1200": 0.855, "1400": 0.924, "1600": 0.871, "1800": 0.87, "2000": 0.833, "2200": 0.832, "2400": 0.883};
const HM_FIT_B = {"400": 0.016, "600": 0.046, "800": 0.083, "1000": 0.102, "1200": 0.166, "1400": 0.119, "1600": 0.236, "1800": 0.744, "2000": 0.727, "2200": 0.602, "2400": 0.507};
// HM_SHARP: bots play whole games with the mistake rates of real players of their band. v168: fitted from 5,690 bot games
// at three settings per band against 5,500 real Lichess games (500 per band), all scored by Stockfish (app-src/hm/rt/fitk3.py).
// The 400 network was retrained on 3x more games. Each band lands within about 20-70 rating points of its label.
const HM_SHARP = {"400": 0.88, "600": 0.98, "800": 1.01, "1000": 0.99, "1200": 1.09, "1400": 1.13, "1600": 1.1, "1800": 0.94, "2000": 1.18, "2200": 1.51, "2400": 4.0};
