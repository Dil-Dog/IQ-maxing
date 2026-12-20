/* ABOUT THIS FILE
   Human move network: the fitted numbers that mix its move chances with the engine's deep look, per rating (used by hm-bot.js).
*/
// a, beta (HM_FIT_A, HM_FIT_B) and the sharpness K (HM_SHARP), fitted for v173 on 8,800 held-out October 2026 positions, 800 per
// band (app-src/hm2/app/refit3.py): the mix that best predicts the moves real players chose, at a set amount given away per move.
// That amount comes from the v168 bots (fitted to 5,500 real games), then eased after 440 games against those bots at the same
// rating: with equal mistakes the new ones still scored about 60 points too well under 1500 and 150 above.
const HM_FIT_A = {"400": 1.033, "600": 0.958, "800": 0.967, "1000": 0.975, "1200": 0.933, "1400": 0.958, "1600": 0.917, "1800": 1.05, "2000": 0.95, "2200": 0.892, "2400": 0.9};
const HM_FIT_B = {"400": 0.015, "600": 0.027, "800": 0.027, "1000": 0.023, "1200": 0.041, "1400": 0.043, "1600": 0.013, "1800": 0.076, "2000": 0.249, "2200": 0.424, "2400": 0.764};
const HM_SHARP = {"400": 0.77, "600": 0.83, "800": 0.83, "1000": 0.82, "1200": 0.86, "1400": 0.83, "1600": 0.87, "1800": 0.95, "2000": 1.05, "2200": 1.01, "2400": 1.0};
