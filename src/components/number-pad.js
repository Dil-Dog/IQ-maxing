/* ABOUT THIS FILE
   On-screen number pad (keeps the phone keyboard from covering the game).
*/
/* ---------- on-screen number pad (keeps the phone keyboard from covering the game) ---------- */
function keypad(inp, box, o = {}) {
  if (!inp || !box) return;
  if (matchMedia("(pointer:coarse)").matches) inp.setAttribute("inputmode", "none");
  inp.classList.add("kin"); inp.placeholder = " "; // an empty box can then show a cursor (:placeholder-shown)
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", o.neg ? "±" : "C", "0", "⌫"], lab = { "⌫": "Delete", C: "Clear", "±": "Plus or minus" };
  box.innerHTML = keys.map(k => `<button type="button" class="${/\d/.test(k) ? "" : "fn"}" data-k="${k}" aria-label="${lab[k] || k}">${k === "⌫" ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5h11v14H9l-6-7z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>' : k}</button>`).join("");
  box.addEventListener("pointerdown", e => { if (e.target.closest("[data-k]")) e.preventDefault(); });
  box.onclick = e => {
    const b = e.target.closest("[data-k]"); if (!b || inp.readOnly || inp.disabled) return;
    const k = b.dataset.k; let v = inp.value;
    if (k === "⌫") v = v.slice(0, -1); else if (k === "C") v = ""; else if (k === "±") v = v.startsWith("-") ? v.slice(1) : "-" + v; else if (v.replace("-", "").length < (o.max || 9)) v += k;
    inp.value = v; try { Sound.play("tap"); } catch (er) {}
    inp.dispatchEvent(new Event("input", { bubbles: true }));
  };
}
(function cubeDefs() {
  const g = (id, a, b, x2, y2) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" style="stop-color:var(${a})"/><stop offset="1" style="stop-color:var(${b})"/></linearGradient>`;
  document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${g("cfT", "--cft1", "--cft2", 1, 1)}${g("cfL", "--cfl1", "--cfl2", 0, 1)}${g("cfR", "--cfr1", "--cfr2", 1, 1)}</defs></svg>`);
})();
