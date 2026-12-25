/* ABOUT THIS FILE
   Symbol Code's results: the wheel, your key with your answers round its edge, stays. It flies up to the dial's place as it is. Inside the ring an arc runs up to this round's share of your best, which is the mark on top.
   A new best: the face turns to red enamel and a light runs round the nine plates. The number of the wheel is the score of the page, carried along.
     codeStay(old, dial, el, wheel)   called by results-handover.js (ownWay): old = the old screen over the results, dial = .scorewrap, el = the disc (.cend), wheel = codeWheel()
     codeStill(stage, wheel)          the same at once, for reduced motion
     codeSet(dial, el, wheel)         makes the disc a part of the page
   Looks: themes/lab/screens/code-dial.css. Listed by symbol-code.js.
*/
const CD_FLY = 420;
function codeSet(dial, el, { best, share }) {
  const page = dial.closest(".rpage"), won = page.matches(".isbest"), svg = $("svg", el), mark = best && share < 1; page.classList.add("cowheel"); el.className = "cdisc cstay" + (won ? " won" : ""); el.removeAttribute("style");
  svg.insertAdjacentHTML("beforeend", (won ? `<circle class="cdface" cx="180" cy="180" r="105.500"/>` : `<circle class="cdgrv" cx="180" cy="180" r="100.500"/><circle class="cdarc" cx="180" cy="180" r="100.500" pathLength="100" style="--sh:${share * 100}"/>`)
    + (mark ? `<path class="cdmark" d="M180 72V82"/><text class="cdbest" x="180" y="97.500">best ${best}</text>` : ""));
  dial.prepend(el); new ResizeObserver(() => el.classList.toggle("cdplain", el.offsetWidth < 225)).observe(el); // too small for digits: only the signs, and the face is larger
}
function codeStill(stage, wheel) {
  const dial = $(".scorewrap", stage); if (!dial) return; const el = document.createElement("div"); el.setAttribute("aria-hidden", "true"); el.innerHTML = wheel.svg; codeSet(dial, el, wheel);
}
function codeStay(old, dial, el, wheel) {
  const was = el.getBoundingClientRect(), num = $(".cmid b", el), n0 = num.getBoundingClientRect(), size = e => parseFloat(getComputedStyle(e).fontSize), f0 = size(num), h2 = $(".gbar h2"), ink = getComputedStyle(num).color;
  $$(":scope>*", old).forEach(e => { if (e.tagName !== "B") e.style.display = "none"; }); // the small name of a low phone stays until the wheel has landed
  $(".cmid", el).remove(); codeSet(dial, el, wheel);
  const mid = e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2, q.width]; }, [X, Y, W] = mid(el), score = $("#scoreN", dial), [x, y] = mid(score), won = el.matches(".won"), fly = { duration: CD_FLY, easing: "cubic-bezier(.45,0,.15,1)", fill: "backwards" };
  FX.a(el, [{ transform: `translate(${was.left + was.width / 2 - X}px,${was.top + was.height / 2 - Y}px) scale(${was.width / W})` }, { transform: "none" }], fly);
  FX.a(score, [{ transform: `translate(${n0.left + n0.width / 2 - x}px,${n0.top + n0.height / 2 - y}px) scale(${f0 / size(score)})`, color: ink }, { transform: "none", color: ink }], fly);
  const late = (e, k, o) => e && FX.a(e, k, { fill: "backwards", delay: CD_FLY, ...o });
  late($(".rscore span", dial), [{ opacity: 0 }, { opacity: 1 }], { duration: 160 }); [".cdgrv", ".cdmark", ".cdbest"].forEach(c => late($(c, el), [{ opacity: 0 }, { opacity: 1 }], { duration: 140 }));
  late($(".cdarc", el), [{ strokeDasharray: "0 100" }, { strokeDasharray: `${wheel.share * 100} 100` }], { duration: 460, easing: "cubic-bezier(.4,.1,.3,1)" });
  if (won) {
    late($(".cdface", el), [{ transform: "scale(0)" }, { transform: "none" }], { duration: 280, easing: "cubic-bezier(.3,0,.3,1)" }); FX.a(score, [{ color: ink }, { color: "#FFF" }], { duration: 80, delay: CD_FLY + 130, fill: "backwards" });
    late($(".burst", dial), [{ opacity: 0, transform: "scale(.72)" }, { opacity: 1, transform: "none" }], { duration: 600, delay: CD_FLY + 140, easing: "cubic-bezier(.15,.8,.3,1)" });
    const t = $$(".cksec", el); t.forEach((e, i) => late(e, [{ filter: "none" }, { filter: "brightness(1.5)", offset: .4 }, { filter: "none" }], { duration: 300, delay: CD_FLY + 200 + i * 560 / t.length }));
  }
  setTimeout(() => { old.remove(); if (h2) h2.style.opacity = ""; }, CD_FLY);
}
