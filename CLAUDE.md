# IQ Maxing: rules for working on this code

IQ Maxing is a brain-training app: 19 games, six skills, Progress, Trials, online leaderboards,
and two looks (Lab and Greek). It is one web page, built from many small files in `src/`.

## Dylan's rules (always follow these)

1. **Keep the app organized so a beginner can read it.** Plain names, short files, a note at the top of
   every file saying what it does.
2. **Screens go in `src/pages/`.** Today, Games list, Progress, Trials, Leaderboard, Settings, and every
   game (`src/pages/games/`).
3. **Shared pieces go in `src/components/`.** Anything used by more than one screen: helpers, sounds,
   icons, the tab bar, the number pad, the chess engine, percentiles.
4. **Saving and loading goes in `src/data/`.** Progress storage, score history, backup/restore, and
   talking to the online leaderboard server.
5. **One job per file.** If a file does two things, split it.
6. **No file over 300 lines.** `build.py` refuses to build if one is.
7. **Before writing anything new, check if it already exists.** Search `src/` first
   (`grep -rn "name" src/`) and reuse what is there. See "Things that already exist" below.
8. **Save these rules here.** This file is the rules file. Keep it up to date when the rules change.

## Where things are

```
build.py              turns src/ into the finished page (run: python3 build.py)
src/app.html          the page skeleton; its @include lines list every file, in order
src/pages/            screens: today/, games-list/, progress/, trials/, leaderboard/, settings/, games/
src/components/       shared pieces used by several screens (chess/, percentiles/, tab-bar/, ...)
src/data/             saving and loading: store.js, history.js, backup.js, cloud/
src/themes/lab/       the Lab Instruments look (white page, graphite, red accent, dark mode)
src/themes/lab/screens/  the bold look (v180), one file per screen; Greek shares its Games, skill, Trials and Leaderboard layouts
src/themes/greek/     the Greek look (Trial 01 reward)
src/assets/           pictures and fonts (fonts/, greek/, sisyphus/, trials/)
src/home-app/         extras only for the Home Screen app (offline worker, update bar)
boot.js               (in src/) starts the app
voice/                the Chess Coach's recorded voice (audio files + index). Made by the recording tool, never by hand.
hm/                   the chess bots' human move network (hm-one-*.json); the other files, one per rating band, are for old app versions.
index.html, sw.js     BUILT files for the Home Screen app. Never edit by hand.
dist/iq-maxing.html   BUILT page for the Claude artifact. Never edit by hand (not committed).
```

Every source file starts with an `ABOUT THIS FILE` note. `build.py` leaves the note out of the page.

## How to make a change

1. Find the file: look in the folder for that screen, or `grep -rn "something on screen" src/`.
2. Edit it. Keep it under 300 lines and keep its ABOUT note true.
3. New file? Put it in the right folder, start it with an ABOUT note, and add an `@include` line for it in
   `src/app.html`. Order matters: styles later in the list win, and code can only use what came before it.
4. Bump the version: `window.IQM_VERSION` in `src/pages/settings/version-row.js`.
5. Build: `python3 build.py`. It checks the rules and writes `dist/iq-maxing.html`, `index.html` and `sw.js`.
6. Test the built page (Lab and Greek themes, light and dark). Saved player data must keep working.
7. Release: publish `dist/iq-maxing.html` to the Claude artifact
   (https://claude.ai/artifact/NN3WSbGr1o9GNe6zzbfQ8T, re-read it first because other threads publish too),
   copy it to `/mnt/project-files/app-src/iq-maxing-vN.html`, and push `main` so GitHub Pages
   (https://dil-dog.github.io/IQ-maxing/) updates the Home Screen app.

`python3 build.py --check` builds and fails if any built file changed. Use it after moving code around
without meaning to change the app: it proves the page came out byte-for-byte the same.

## Things that already exist (reuse them)

- `components/helpers.js`: `$`, `$$`, `rnd`, `pick`, `shuffle`, `fmtTime`, `todayKey`, `dayDiff`
- `data/store.js`: `Store` (load, save, cloud sync) and `S()` (the saved progress object)
- `data/merge.js` (v175): `mergeProgress()` joins this device's progress with the cloud's. `Store` always reads the cloud copy before replacing it;
  erase and restore set `data.epoch` so older rounds don't come back. `betterScore()` compares two scores (a game can give its own `rank`, as N-Back does)
- `data/migrations.js` (v178): the one-time fixes for old saves (`fixRules128`, `fixSdmt`, `fixNback`), run at start and on a cloud copy before a merge.
  `data/other-copies.js` (`OtherCopies`): two open copies of the app keep each other's rounds
- `data/history.js`: `record()` for a finished round, `daysPlayed()` and `daysThisWeek()` (v169: the app counts days played, not a streak; `streak()` is left only for friend profiles), `playedToday()`
- `components/game-list.js` (v178): `GAMES` and `G({...})`, how every game adds itself to the app; `pages/today/new-day.js` redraws Today after midnight
- `components/router.js`: `App` (opens screens and games); games register with `G({...})`
- `components/tab-bar/chrome.js`: `Chrome` (header, tab bar, Settings sheet)
- `components/sound.js`, `components/game-sounds.js`, `components/ui-sounds.js`, `components/haptics.js`
- `components/effects.js` (`FX`; `FX.accent()` = the current accent color), `components/motion.js` (`go`, `buildIn`, `countUp`)
- `components/number-pad.js` (`keypad`), `components/level-strip.js` (`lvStrip`), `components/levels.js` (`LVL`)
- `components/percentiles/` (`NORMS`, `normPct`, `bellSvg`)
- `components/chess/` (the built-in engine, Stockfish, piece drawings)
- The bold look (v180), rule: the accent color fills one big thing per screen (what to do now); things you only read get no box.
  `pages/progress/verdicts.js` (`gameReport()`): is a game clearly up, steady or down (last 5 rounds vs up to 20 before);
  `pages/progress/progress-lab.js` lists the new Progress parts (Greek keeps the older Progress; results are shared since v183);
  `pages/today/tile-score.js` (a Today tile's score line), `pages/games-list/skill-page.js` (one skill's games with trend lines),
  `pages/games/results-page.js` (`resultPage()`, results with your usual range), `themes/greek/list-screens.css` (those lists in Greek)
- v183 (five review loops on the bold look): `components/manual/` (`manual.js`: the how-to card, with a worked example drawn for every game),
  `components/tab-bar/scroll-header.js`, `pages/games/readouts.js` (the line above a game: time, points, level, best),
  `pages/games-list/round-trace.js` (a skill page's round charts), `pages/leaderboard/todays-ranking.js`, `pages/trials/trial-facts.js`,
  `pages/settings/theme-pictures.js`; Chess Coach: `coach-words.js` (fits the coach's text without changing the board's size),
  `review-graph.js` (who was better), `lessons/lesson-frame.js` (name, step bar and keys around every lesson step).
  Dylan's own picks, keep them: the round color dial, the Colosseum, green Greek Today tiles (the bright green), time-of-day Greek skies,
  green hills on Greek Trials, the coach's old helmet, a Mirror with no face, the chess advantage bar beside the board in both looks, the home key red on Today
- v183, second round (ten review loops): every skill has its own stage in `themes/lab/screens/` (`dark-room.css` memory, `studio.css` Rotation and Cube Fold,
  `type-tray.css` words, `machine-body.css` speed, `logic-stage.css` boards; Greek: `play-vase.css`, `play-stages.css`, `play-wax.css`, `play-pads.css`).
  Shared: `materials.css` and `key-depth.css` (keys and light), `say-strip.css` and `why-line.css` (what the game says after an answer),
  `answer-shown.css` and `shape-shown.css` (solid green only when earned, a shown answer is outlined), `round-lamps.js` (one lamp a question).
  Screens: `skill-lanes.js` (Progress rows), `round-trace.js` (skill page lines), `row-art.js` (a row's drawing, filled in after opening), `results-dial.js` and
  `results-strip.js` (results), `stair-art.js` (Trials), `podium-art.js` and `next-step.js` (Leaderboard), `trail-board.js`, `region-slabs.js` (Crowns),
  `turned-pieces.js` (solid chess pieces, render tool in `src/assets/chess/make/`).
  Round three (v183): Series is a padlock (`series-lock.js`, `series-lock.css`, Greek `play-lock.css`), Unscramble a lit sign (`sign.css`, `sign-letters.css`, `sign-letters.js`,
  Greek `play-architrave.css`), `live-line.js` (the big time and score above every game), `board-case.css` (a board and its tools in one case), Greek `play-crafts.css` and `play-tray.css`,
  `pawn-art.js` (Leaderboard), the wall and rock stairs of Trials (render scripts in `src/assets/trials/make/`).
  The things games are made of: Pairs is a cabinet of lockers (`pairs-door.css`, `pairs-motion.css`), Crowns stand on velvet (`crowns-stand.css`, pictures and script in
  `src/assets/crown/`), Trail has a rope spool (`trail-spool.js`), N-Back a board of light bulbs with the past in layers under it (`nback-block.js`, `nback-block.css`, `nback-room.js` the lamps at the end, Greek `play-shields.css`), Quick Math drums
  (`math-machine.css`), Echo Grid and Digit Span cases (`echo-case.css`, `digit-case.css`), Symbol Code's belt (`code-belt.css`), Ink's drips (`ink-drip.js`), Mate Finder's banner
  and move strip (`mate-scene.css`, `mate-moves.js`). `mode-key.js`: the small key above a game that opens its modes; `race-bar.js`: the bar that races your best.
  `why-line.css` (the reason after an answer; the mistake is marked on the key you pressed), `answer-won.css`, `answer-plate.css`.
  One chart line for results and skill pages: `traceLine` in `round-trace.js` (up is always better, no dot per round). `hero-art/pictures.js` (`heroPicture`): objects for lists and pages.
  Greek games stand before a horizon (`play-landscape.css`). `fast_css.py` (called by `build.py`) writes out `:is(...)` lists in the built page only.
  A name registered with `@property` belongs to the whole page: `build.py` stops when another screen uses it too.
  **Never write `[style*=...]` in CSS**: it makes every small style change on a page with drawings about 25 times slower (chess drawings carry `data-f`/`data-s` instead).
- v183, round four (ten loops, notes in `/mnt/project-files/improved-look-v183/round4/`): `sign-fall.js` (a wrong word tumbles), `quick-math-method.js` (a way to work it out),
  `rotation/odd-squares.js` (which square is mirrored), `word-logic/word-strap.js` (the group of Odd one out), `sudoku-solved.css` (the solved sheet turns over), `sudoku-wrong.js` (what a wrong number breaks), `sudoku-proof.js` (why a hint is right; the player lays the number), `number-shaped.css` (Number Hunt's keys and gold end), `word-logic/word-end.js` (the stack of links at the end), `digit-stairs.css`, `number-lit.css` (Number Hunt: a panel of lit keys),
  `sudoku-lock.css` and `sudoku-say.js` (green edge on a finished box; the reason has a place that is always kept free, so no key moves), chess: `board-acts.js`, `last-move-line.js`,
  `chess-acts.css`, `chess-hush.css`; Greek: `play-wins.css`, `play-one-light.css`, `play-floor.css`. Lesson: put a change beside the old version blind before keeping it; strong screens only get repairs.
- v183, round five (nine loops, notes in `/mnt/project-files/improved-look-v183/round5/`): the ends are made of the player's own round and stay round the score:
  `number-hunt-end.js` (25 keys fly into a ring, `number-medal.css`), `sudoku-end.js` (the solved sheet lies down, the time stands on it), `word-logic/word-end.js` then `word-ring.js`,
  `symbol-code-end.js`, `symbol-code-wheel.js` and `symbol-code-dial.js` (the key becomes a wheel), `nback-room.js` (a lamp for every match, caught or missed) and `nback-ring.js`.
  Sudoku: `sudoku-ask.js` (a hint asks first), `sudoku-lift.js` (a finished box lifts), `sudoku-notes.js`, `sudoku-count.css` ("3 left" on every number key), `sudoku-show.js` (the bands).
  N-Back: the bulb itself answers (`nback-answer.css`), a missed match is told once the next light is out (`nback-miss.css`). Odd one out hangs on chains (`word-chain.css`).
  Shared: `badges.css` (check and cross), low phones `small-line.css`, `small-room.css`, `small-words.css`, `small-fit.css`, results there `results-low.css`.
  Number Hunt's clock starts when the numbers appear (Dylan, 2026-12-25). Symbol Code keeps its look in play (Dylan, 2026-12-25).
- `data/reminder.js` (`Reminder`): evening reminder (played yesterday, not yet today) (Web Push, Home Screen app only, on by default: asks after the first finished round); the server side is
  `/mnt/project-files/app-src/cloud/push.js` in the Cloudflare Worker, and `home-app/sw-push.js` shows it on the phone
- `pages/games/chess-coach/lessons/`: chess lessons in 9 categories, each with Learn, Try, Test and Play it out (`lesson-play.js`), a Beginner/Intermediate/Advanced path (`lesson-levels.js`) and spaced review of failed tests (`lesson-path.js`); the game review links mistakes to lessons (`review-lessons.js`, quiet positional ones via `positional-lessons.js`), and Progress shows a lessons card (`pages/progress/lessons-card.js`) (course outline, teaching boards, opening lines
  with a coach note on every move in `lesson-openings-*.js`, Lichess puzzles by theme or by opening);
  the scripts that pick the puzzles and check every teaching board with Stockfish are in
  `/mnt/project-files/app-src/lessons/`
- `pages/games/chess-coach/bot-face.js` (`ccBotFace(bot)`): a drawn face for every chess bot, seeded by its id;
  `bot-face-looks.js` nudges it by first name and hand-picks the named bots. Show bots with `avatar(b, cls)` in `setup.js`
- `components/voice/` (`Voice`, `VoicePlayer`, `vSpoken`, `vSay`): the Chess Coach talks. It watches the coach's text
  boxes and says whatever appears there, using recordings made ahead of time. v172: Breeze TTS 2 (open model, run
  on a GPU), the "Veteran" voice (older Oxford gentleman, Dylan's pick 2026-12-20). EVERY line is recorded whole,
  never joined (Dylan). Spoken game comments leave the move out (`voice-say.js`: "Black has a knight move,
  attacking..."); the move stays in the text and on the board. Settings > Coach voice and the speaker key turn it off.
  **After changing coach text, re-record**: tools in `/mnt/project-files/app-src/voice/` (README there, Breeze in
  `breeze/`). A line with no recording of its own stays silent.
- `pages/games/chess-coach/play-end.js` (v178): how a coach or ranked game ends (mate, draws, time out against a lone king)
- Chess bots play like people: `pages/games/chess-coach/human-net/` (v173: one network of our own for every
  rating 400-2400, `hm/hm-one-*.json`, run in a background worker by `hm-one.js` and mixed with the engine's deep look in
  `hm-bot.js`; tools in `/mnt/project-files/v173-one-net-kit.zip`; v174 set each rating level with
  the v168 bots over about 5,000 bot games. v175: bots under 400 play the 400 moves less sharply, `HM_WEAK`. The 11 per-band files in `hm/` are unused
  since v176 and stay only for phones on older versions). Until the network has downloaded, bots use the older
  `pages/games/chess-coach/bot-human-model.js` (human move model fitted to Lichess games),
  `bot-human.js` (what a player notices about a move), `bot-lapses.js` (deep look, quick look or blind glance each move),
  `bot-resign.js` (when a losing bot resigns); ratings in `ranked-bots.js` (`CC_RK_CAL`). How long a ranked bot
  thinks per move is `bot-think-time.js` (`ccRkPace`; v167 longer on hard positions, `CC_THINK`, tools and README in
  `/mnt/project-files/app-src/think-time/`). The fitting and rating tools
  are in `/mnt/project-files/app-src/cal3/` (README there)
- `pages/games/chess-coach/game-rating.js` (`ccGameRatings`): the review's "Game rating" for you and the bot, from per-move losses vs
  Lichess rapid players by rating, which moves were chosen (`game-rating-net.js`, the bots' one network) and who won (v176) (`game-rating-model.js`, written by `/mnt/project-files/app-src/game-rating/write_js.py`)
- `pages/games/results-fit.js` (+ `.css`): results screens shrink step by step until they fit one phone screen (v170, no-scroll rule)
- `pages/games/first-play.js`: a game's how-to card with a Start key on its first play (localStorage `iqmax.howto`);
  `pages/settings/reset-row.js`: Settings > Data > Erase all progress, with a confirm card (v169)
- `components/game-icons.js` (`gameIco`), `components/catalog.js` (`CATS`, `gameById`, `ICON`)

## Keep players' saved data safe

Progress lives in `localStorage` key `iqmax.v1` (and other `iqmax.*` keys) and in the private cloud doc
`data/users/<id>/progress`. Never rename or reshape saved fields without a one-time migration (see
`data/migrations.js` for examples), and never clear data a player did not ask to clear.

## Files made of parts

Five pieces of code share many variables, so their files list their own parts with `@include` lines,
the same way `src/app.html` does:

- `components/chess/engine.js` (the chess engine): it must stay one function, because `engines.js`
  copies its source into a background worker. Parts are in `components/chess/engine/`.
- `pages/games/chess-coach/coach.js` (Chess Coach): its screens share the saved coach data.
- `data/cloud/online.js` (leaderboards, friends, saved chess games): its parts share the connection.
- `pages/games/chess-coach/play.js` (a coach game on the board): the ending is in `play-end.js`.
- `pages/games/chess-coach/human-net/hm-one.js` and `hm-bot.js` (the bots' network and how a bot picks a move).

A part file's ABOUT note names the file that lists it. Every other file stands on its own.

## How this code was organized (2026-11-30)

Until v129 the app was built by stacking patch scripts (`/mnt/project-files/app-src/fixNN/fix.py`) onto
one big HTML file. On 2026-11-30 the v129 page was split into `src/` exactly as it was (building `src/` gave
a page byte-for-byte identical to v129), then the files that only continued the previous file were turned
into the parts above or into stand-alone files. Some files are still named after a feature that was added
on top of an earlier one; tidying them is welcome, one small, tested step at a time. The old `fixNN`
patch folders are history only: do not add new ones.
