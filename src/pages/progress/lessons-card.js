/* ABOUT THIS FILE
   Progress: the Chess lessons card. Shows lessons passed (in all and per level), Play it out wins, and any test
   reviews that are due, with a key that opens Chess Coach on its Lessons page. Only shows once a lesson is started.
*/
(() => {
  function lessonsCard() {
    const C = (S().coach || {}), L = C.les || {};
    if (typeof CC_LES === "undefined" || !Object.keys(L).some(id => ccLes(id))) return "";
    const passed = CC_LES.filter(l => L[l.id] && L[l.id].p), wins = CC_LES.reduce((a, l) => a + ((L[l.id] || {}).w || 0), 0);
    const due = CC_LES.filter(l => L[l.id] && L[l.id].rv && dayDiff(L[l.id].rv, todayKey()) >= 0);
    const next = CC_LES.filter(l => L[l.id] && L[l.id].rv && dayDiff(L[l.id].rv, todayKey()) < 0).sort((a, b) => L[a.id].rv < L[b.id].rv ? -1 : 1)[0];
    const lv = CC_LES_LVS.map(v => { const ls = CC_LES.filter(l => ccLesLvOf(l.id) === v), n = ls.filter(l => L[l.id] && L[l.id].p).length; return `<div class="plv"><span>${v.n}</span><b>${n}<em>/${ls.length}</em></b><i><u style="width:${(n / ls.length * 100).toFixed(1)}%"></u></i></div>`; }).join("");
    const names = due.slice(0, 3).map(l => l.n).join(", ") + (due.length > 3 ? ` and ${due.length - 3} more` : "");
    const nd = next && dayDiff(todayKey(), L[next.id].rv);
    return `<h3 class="plab">Chess lessons</h3><div class="pcard ples"><div class="ph"><h3>${passed.length}<em>/${CC_LES.length}</em> passed</h3><span>${wins} Play it out win${wins === 1 ? "" : "s"}</span></div>
      <div class="plvs">${lv}</div>
      <div class="pdue${due.length ? " on" : ""}"><p>${due.length ? `<b>${due.length} review${due.length === 1 ? "" : "s"} due</b> ${names}` : next ? `Next review in ${nd} day${nd === 1 ? "" : "s"}: ${next.n}` : "No reviews due. Failed tests come back here 2 days later."}</p>
      <button class="btn${due.length ? " pri" : ""}" data-lessons>${due.length ? "Review now" : "Open lessons"}</button></div></div>`;
  }
  const rp0 = renderProgress;
  renderProgress = function () {
    const out = rp0.apply(this, arguments);
    try {
      const h = lessonsCard(), prog = document.querySelector("section.prog");
      if (h && prog && !prog.querySelector(".ples")) {
        const at = prog.querySelector("#norms") || prog.querySelector(".pskills");
        if (at) at.insertAdjacentHTML("afterend", h);
        prog.querySelector("[data-lessons]").onclick = e => { const C = S().coach; C.set = C.set || {}; C.set.mode = "lessons"; Store.saveLocal(); go("coach", e.currentTarget); };
      }
    } catch (e) { console.error(e); }
    return out;
  };
})();
