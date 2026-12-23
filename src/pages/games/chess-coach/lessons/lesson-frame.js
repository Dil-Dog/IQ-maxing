/* ABOUT THIS FILE
   Chess Coach lessons: what is the same on every lesson screen. The app's own back key goes one step back (a step of a
   lesson, the lesson, its list, the lobby), and the step bar (Learn, Try, Test, Play) opens a step when tapped.
   Part of coach.js: it shares that file's variables, so coach.js lists it instead of app.html.
*/
    /* ================= LESSONS: the frame ================= */
    // each screen has its own way back (.lesx, not drawn); the key at the top presses it
    $(".gbar").addEventListener("click", e => {
      const x = e.target.closest("#back") && $(".les .lesx", stage); if (!x) return;
      e.stopPropagation(); e.preventDefault(); x.click();
    }, true);
    // the four steps. at: the one that is open; pips: its puzzles so far, drawn in its bar
    const LES_STEPS = [["learn", "Learn", "s"], ["try", "Try", "t"], ["test", "Test", "p"], ["play", "Play", "w"]];
    const LES_TICK = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.6 4.6L19 7.6"/></svg>`;
    const lesSteps = (id, at, pips) => `<div class="lesseg" role="group" aria-label="Lesson steps">${LES_STEPS.map(([k, name, done]) => {
      const on = !!lesRec(id)[done];
      return `<button data-step="${k}" data-id="${id}" class="${on ? "on" : ""}${at === k ? " at" : ""}" ${at === k ? `aria-current="step" ` : ""}aria-label="${name}${on ? ", done" : ""}">${at === k && pips ? pips : `<i class="bar"></i>`}<span>${on ? LES_TICK : ""}${name}</span></button>`;
    }).join("")}</div>`;
    stage.addEventListener("click", e => {
      const b = e.target.closest("[data-step]"); if (!b || b.classList.contains("at")) return;
      e.stopPropagation(); const k = b.dataset.step, id = b.dataset.id;
      $(".lesx", stage).click(); // leave the open step the usual way first, so it stops
      if (k === "learn") lesLearn(id, 0); else if (k === "play") lesPlayOut(id); else lesQuiz(id, k);
    }, true);
    // the line above the coach's words: a short label, replaced by how your move went
    const lesLine = label => `<div class="lesln"><span class="eyebrow">${label}</span><p class="status" id="less"></p></div>`;
