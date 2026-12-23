/* ABOUT THIS FILE
   The round's lamps: twelve in the place of the ruler, one for each question. A right answer lights its lamp green as the answer lands in the
   question's gap, a wrong one leaves a thin dark line, the question you are on has a dark lamp. For games of twelve questions (Word Logic, Matrix, Series).
   Listed by question-box.js. Looks: themes/lab/screens/round-lamps.css.
*/
function roundLamps(stage, n = 12) {
  const box = document.createElement("div"); box.className = "rlamps"; box.setAttribute("aria-hidden", "true"); box.innerHTML = "<i></i>".repeat(n);
  $(".status", stage).after(box);
  return {
    at(k) { if (box.children[k]) box.children[k].className = "now"; },
    set(k, ok) { const i = box.children[k]; if (!i) return; i.className = ok ? "ok" : "no"; if (ok) FX.a(i, [{ transform: "scaleY(1)" }, { transform: "scaleY(2.6)", offset: 0.4 }, { transform: "none" }], { duration: 260 }); }
  };
}
