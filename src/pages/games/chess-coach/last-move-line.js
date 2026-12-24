/* ABOUT THIS FILE
   Chess Coach: the move that was just played, in plain words ("Otto took your knight"). It stands in the coach's case, beside his dimmed helmet, while he has nothing to say,
   with the name of the opening under it in the first ten moves, as soon as it has one (the same names as in the review: ccBookMap in move-classes.js).
   Only what already happened on the board, never a hint, and it is not spoken. Part of coach.js, which lists it. Looks: themes/lab/screens/chess-hush.css.
*/
    // h: the moves so far (chess.js, verbose), you: your color, name: the bot's name, check: the move gives check, fens: every position so far. Empty when nobody has moved
    function lastMoveLine(h, you, name, check, fens) {
      const m = h[h.length - 1]; if (!m) return "";
      const mine = m.color === you, who = mine ? "You" : esc(name), whose = mine ? "Your" : `${esc(name)}'s`, pn = CC_PN[m.piece], also = check ? " with check" : "";
      const words = m.captured ? `${who} took ${mine ? "a" : "your"} ${CC_PN[m.captured]}${also}` : m.promotion ? `${who} got a new ${CC_PN[m.promotion]}${also}`
        : check ? `${whose} ${pn} gives check` : /[kq]/.test(m.flags) ? `${who} castled` : `${whose} ${pn} went to ${m.to}`;
      const known = fens.length > 21 ? [] : fens.map(f => (ccBookMap().get(ccKey(f)) || {}).name).filter(Boolean); // the last name it got on the way
      return `<span>${words}</span>${known.length ? `<small>${esc(known.pop())}</small>` : ""}`;
    }
