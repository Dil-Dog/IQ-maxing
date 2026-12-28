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
tools/                things used to make the app, not part of it (voice-recording/: records the coach's lines on a computer with an NVIDIA card)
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
- `components/percentiles/` (`NORMS`, `normPct`, `bellSvg`, `normBlock`)
- `components/chess/` (the built-in engine, Stockfish, piece drawings)
- The bold look (v180), rule: the accent color fills one big thing per screen (what to do now); things you only read get no box.
  `pages/progress/verdicts.js` (`gameReport()`): is a game clearly up, steady or down (last 5 rounds vs up to 20 before);
  `pages/progress/progress-lab.js` lists the new Progress parts (Greek keeps the older Progress and results);
  `pages/today/tile-score.js` (a Today tile's score line), `pages/games-list/skill-page.js` (one skill's games with trend lines),
  `pages/games/results-page.js` (`resultPage()`, results with your usual range), `themes/greek/list-screens.css` (those lists in Greek)
- `data/reminder.js` (`Reminder`): evening reminder (played yesterday, not yet today) (Web Push, Home Screen app only, on by default: asks after the first finished round); the server side is
  `/mnt/project-files/app-src/cloud/push.js` in the Cloudflare Worker, and `home-app/sw-push.js` shows it on the phone
- `pages/games/chess-coach/lessons/`: 200 chess lessons in 11 categories, each with Learn, Try, Test and Play it out (`lesson-play.js`), a Beginner/Intermediate/Advanced path (`lesson-levels.js`) and spaced review of failed tests (`lesson-path.js`); the game review links mistakes to lessons (`review-lessons.js`, quiet positional ones via `positional-lessons.js`), and Progress shows a lessons card (`pages/progress/lessons-card.js`) (course outline, teaching boards, opening lines
  with a coach note on every move in `lesson-openings-*.js`, Lichess puzzles by theme or by opening);
  v181: `lesson-course.js` is the outline (one row per lesson), `lesson-data.js` lists every file with boards, lines and puzzles
  (add new ones there, not in app.html), `lesson-drills.js` has the Play it out drills. A row's `upto` = how many moves into the
  game its opening puzzles may come from (12 if left out). When a pawn promotes, `lesPromo` in `lesson-board.js` asks which piece.
  **After adding or changing lessons** (all in `/mnt/project-files/swarm-voice/lessons-200/`): check boards, lines and puzzles with
  `check.py`, prove with `rec-test/` that no real game loses its recommended lesson, open every part with `screens/`, and make the
  recording list again
- `pages/games/chess-coach/bot-face.js` (`ccBotFace(bot)`): a drawn face for every chess bot, seeded by its id;
  `bot-face-looks.js` nudges it by first name and hand-picks the named bots. Show bots with `avatar(b, cls)` in `setup.js`
- `components/voice/` (`Voice`, `VoicePlayer`, `vSpoken`, `vSay`): the Chess Coach talks. It watches the coach's text
  boxes and says whatever appears there, using recordings made ahead of time. v172: Breeze TTS 2 (open model, run
  on a GPU), the "Veteran" voice (older Oxford gentleman, Dylan's pick 2026-12-20). EVERY line is recorded whole,
  never joined (Dylan). Spoken game comments leave the move out (`voice-say.js`: "Black has a knight move,
  attacking..."); the move stays in the text and on the board. Settings > Coach voice and the speaker key turn it off.
  **After changing coach text, re-record**: tools in `/mnt/project-files/app-src/voice/` (README there, Breeze in
  `breeze/`). A line with no recording of its own stays silent. v179: a sentence is first looked up word for word
  (lessons keep their squares), then in its game form (`vSay`). `v179/make-list.js` there writes out every sentence the
  coach can say; new wording in a game comment needs its shape added to `v179/shapes.js`, and `coverage.js` checks it
- `components/voice/voice-habits.js` (`vHabits`, `vNever`, v184): what the coach leaves unsaid so he doesn't get tiresome (routine good moves,
  lines just said, rules heard twice); the text stays on screen. `pages/games/chess-coach/coach-variety.js` (`ccVary("Hold on.")`): other wordings
  for lines heard in every game. Every wording needs a recording: remake the list with `v179/make-list.js`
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
- `pages/games/chess-coach/explain-quiet.js` (v179): why a move is bad when nothing is lost (king safety, blocked pieces, pawns), from the board itself
- `pages/games/chess-coach/game-rating.js` (`ccGameRatings`): the review's "Game rating" for you and the bot, from per-move losses vs
  Lichess rapid players by rating, which moves were chosen (`game-rating-net.js`, the bots' one network) and who won (v176) (`game-rating-model.js`, written by `/mnt/project-files/app-src/game-rating/write_js.py`)
- `pages/games/mate-finder/mate-picker.js` (v185): the next Mate Finder puzzle (`matePick`), never one from `chess.seen`, which Rated and Rush share.
  14,675 Lichess puzzles in `puzzles.js`, `puzzles-more.js`, `puzzles-extra.js`; add new ones after these only (saves store places in the list).
  Tools: `/mnt/project-files/app-src/mate-v185/`
- `pages/games/results-guard.js` (v186): fast taps meant for the game don't press a results key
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
