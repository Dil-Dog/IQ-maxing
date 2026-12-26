/* ABOUT THIS FILE
   Chess Coach: how a game ends (mate, draw, time, resigning) and the card that shows the result. Part of play.js: it shares that file's variables, so play.js lists it instead of app.html.
*/
      function checkEnd() {
        if (!game.game_over()) return false;
        if (game.in_checkmate()) finish(turn() === you ? "loss" : "win", "Checkmate");
        else if (game.in_stalemate()) finish("draw", "Stalemate");
        else if (game.in_threefold_repetition()) finish("draw", "Threefold repetition");
        else if (game.insufficient_material()) finish("draw", "Not enough material to mate");
        else finish("draw", "50-move rule");
        return true;
      }
      // out of time: a loss, unless the other side has only a king left and could never give mate (then it's a draw)
      function flagged(side) {
        if (!game.board().some(row => row.some(p => p && p.color !== side && p.type !== "k"))) return finish("draw", "Out of time, but a lone king can't mate");
        finish(side === you ? "loss" : "win", side === you ? "You ran out of time" : `${bot.name} ran out of time`);
      }
      function finish(res, why) {
        if (over) return; over = true; locked = true; draw();
        // the coach's last word, in the bubble and out loud (the result card doesn't stop it)
        say(res === "win" ? `${why === "Checkmate" ? "Checkmate." : "You won."} ${ccVary("Well played.")}` : res === "draw" ? `${why === "Stalemate" ? "Stalemate, so it's a draw." : "It's a draw."} ${ccVary("Let's see what we can learn from it.")}` : `${why === "Checkmate" ? "That's checkmate. " : ""}${ccVary("Good game.")} ${ccVary("Let's see what we can learn from it.")}`);
        if (G0.ranked) {
          const rec = finishR(G0, bot, game, res, why, you);
          if (!game.in_checkmate()) SFX.p(res === "win" ? "mate.mate" : "mate.wrong"); else if (res !== "win") ctx.t(() => SFX.p("mate.wrong"), 700); if (res === "win") Sound.play("win");
          const title = res === "win" ? "You won" : res === "draw" ? "Draw" : `${esc(bot.name)} won`;
          ctx.t(() => {
            if (!live()) return;
            stage.querySelector(".cc-play").insertAdjacentHTML("beforeend", overR(rec, bot, why, title));
            $(".ccover", stage).onclick = e => { const o = e.target.closest("[data-o]")?.dataset.o; if (o === "review") review(rec); if (o === "next") lobby(); };
          }, res === "win" && game.in_checkmate() ? 1100 : 500);
          return;
        }
        const sc = res === "win" ? 1 : res === "draw" ? 0.5 : 0;
        const oppR = bot.id === "mirror" ? G0.botR + (G0.adj || 0) / 2 : G0.botR;
        // practice games are unrated (v132): no rating moves (before/after = your ranked Elo, for the saved-games record); the old C.rating is kept only as the starting estimate
        C.wdl[res === "win" ? 0 : res === "draw" ? 1 : 2]++;
        const rec = { id: G0.id, t: Date.now(), bot: bot.id, botR: Math.round(oppR), color: you, res, why, moves: game.history({ verbose: true }).map(ccUci).join(" "), before: myElo(), after: myElo(), hints: G0.hints, takebacks: G0.takebacks, saves: G0.saves || 0 };
        C.games.unshift(rec); if (C.games.length > 30) C.games.length = 30; if (window.Online) Online.chess(rec, G0);
        curGone(); record("coach", myElo(), "hi"); meta();
        if (!game.in_checkmate()) SFX.p(res === "win" ? "mate.mate" : "mate.wrong"); else if (res !== "win") ctx.t(() => SFX.p("mate.wrong"), 700); if (res === "win") Sound.play("win");
        const title = res === "win" ? "You won" : res === "draw" ? "Draw" : `${esc(bot.name)} won`;
        ctx.t(() => {
          if (!live()) return;
          stage.querySelector(".cc-play").insertAdjacentHTML("beforeend", `<div class="ccover"><div class="panel result"><span class="eyebrow">Game over · ${esc(why)}</span><div class="ccbig">${title}</div><p class="rknote">Practice game, unrated. Play Ranked to move your Elo.</p><p>The coach will go through every move with you.</p><div class="row"><button class="btn pri" data-o="review">Review game</button><button class="btn" data-o="again">Rematch</button><button class="btn" data-o="lobby">Lobby</button></div></div></div>`);
          $(".ccover", stage).onclick = e => { const o = e.target.closest("[data-o]")?.dataset.o; if (o === "review") review(rec); if (o === "again") newGame(); if (o === "lobby") lobby(); };
        }, res === "win" && game.in_checkmate() ? 1100 : 500);
      }
