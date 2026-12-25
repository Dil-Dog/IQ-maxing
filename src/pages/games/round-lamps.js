/* ABOUT THIS FILE
   The round's lamps: twelve in the place of the ruler, one for each question. A right answer lights its lamp green as the answer lands in the
   question's gap, a wrong one leaves a thin dark line, the question you are on has a dark lamp. For games of twelve questions (Word Logic, Matrix, Series), and N-Back, where they only count its squares.
   rollCount() moves the count on the readout line ("3 correct", "12 pts") on at the same moment. Listed by question-box.js. Looks: themes/lab/screens/round-lamps.css.
*/
function rollCount(line, n, unit) {
  const b = $("b", line); b.innerHTML = `<span>${n}</span> ${unit}`; const s = b.firstChild; s.style.display = "inline-block";
  FX.a(s, [{ transform: "translateY(12px)", opacity: 0.35 }, { transform: "translateY(-2px)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], { duration: 220 });
}
const ptsWord = n => n === 1 ? "pt" : "pts";
function roundLamps(stage, n = 12) {
  const box = document.createElement("div"); box.className = "rlamps"; box.setAttribute("aria-hidden", "true"); box.innerHTML = "<i></i>".repeat(n);
  $(".status", stage).after(box);
  return {
    gap(k) { if (box.children[k]) box.children[k].className = "no gap"; }, // something was there and was not answered (N-Back: a missed match)
    at(k) { if (box.children[k]) box.children[k].className = "now"; },
    past(k) { if (box.children[k]) box.children[k].className = "past"; }, // over, and nothing is said about it (N-Back)
    wait(k) { if (box.children[k]) box.children[k].className = "wait"; }, // right not to press (N-Back)
    set(k, ok) { const i = box.children[k]; if (!i) return; i.className = ok ? "ok" : "no"; if (ok) FX.a(i, [{ transform: "scaleY(1)" }, { transform: "scaleY(2.6)", offset: 0.4 }, { transform: "none" }], { duration: 260 }); }
  };
}
