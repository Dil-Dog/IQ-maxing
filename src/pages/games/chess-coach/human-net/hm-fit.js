/* ABOUT THIS FILE
   Human move network: the fitted numbers that mix its move chances with the engine's deep look, per rating (used by hm-bot.js).
*/
// a, beta (HM_FIT_A, HM_FIT_B) and the sharpness K (HM_SHARP), fitted for v173 on 8,800 held-out October 2026 positions, 800 per
// band (app-src/hm2/app/refit3.py): the mix that best predicts the moves real players chose, at a set amount given away per move.
// That amount comes from the v168 bots (fitted to 5,500 real games). v174: each rating was then shifted until the new bots scored
// level with the v168 bots at the same rating, over about 5,000 bot games (app-src/hm2/app/refit4.py, runbig2.py, elo.py).
const HM_FIT_A = {"400": 1.033, "600": 0.958, "800": 0.967, "1000": 0.975, "1200": 0.933, "1400": 0.958, "1600": 0.917, "1800": 1.05, "2000": 0.95, "2200": 0.892, "2400": 0.9};
const HM_FIT_B = {"400": 0.01, "600": 0.013, "800": 0.027, "1000": 0.008, "1200": 0.026, "1400": 0.021, "1600": 0.016, "1800": 0.057, "2000": 0.19, "2200": 0.341, "2400": 0.6};
const HM_SHARP = {"400": 0.77, "600": 0.83, "800": 0.83, "1000": 0.82, "1200": 0.86, "1400": 0.83, "1600": 0.91, "1800": 1.05, "2000": 0.95, "2200": 1.01, "2400": 0.975};
// v175: the network's lowest rating is 400, so weaker bots use its 400 moves with less sharpness: this much less at 100, evenly
// less in between. Over about 1,050 bot games against the 400 bot, 0.34 put the 100/200/300 bots 239/111/65 points below it and
// 0.40 put them 354/247/94 below, so 0.37 was picked. Checked at 0.37 in about 760 more games:
// 262/193/97 below, so the labels 100/200/300 play like about 140/205/305.
const HM_WEAK = 0.37;
