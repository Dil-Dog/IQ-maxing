/* ABOUT THIS FILE
   The slim header that slides in when you scroll down. On Games: the title and six skill icons that jump to their
   section, with the one you are looking at marked. On Today: the title and how many of the six are done.
   Its look is in scroll-header.css. A part of chrome.js.
*/
const ScrollHeader = {
  paint(el, doneN, all) {
    const games = document.documentElement.dataset.scr === "games";
    el.innerHTML = games ? `<button type="button" class="mtop" data-top="1" aria-label="Games, back to top">Games</button><div class="mjump">${CATS.map(c => `<button type="button" data-jumpcat="${c.k}" aria-label="${c.name}">${catIco(c.k)}</button>`).join("")}</div>`
      : `<button type="button" class="mtop" data-top="1" aria-label="Today, back to top">Today</button><span class="mfact">${doneN} of ${all} done</span>`;
    this.mark();
  },
  // the skill whose section is under the header now; at the very end of the page, the last one
  mark() {
    const keys = $$("#minibar [data-jumpcat]"); if (!keys.length) return;
    const cats = $$("#app .cat"), end = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const at = end ? cats[cats.length - 1] : cats.filter(c => c.getBoundingClientRect().top < 120).pop();
    keys.forEach(k => { const on = !!at && at.id === "cat-" + k.dataset.jumpcat; k.classList.toggle("on", on); if (on) k.setAttribute("aria-current", "true"); else k.removeAttribute("aria-current"); });
  },
  click(e) {
    const how = { behavior: reduced ? "auto" : "smooth" };
    if (e.target.closest("[data-top]")) { window.scrollTo({ top: 0, ...how }); return true; }
    const j = e.target.closest("[data-jumpcat]"); if (!j) return false;
    const el = document.getElementById("cat-" + j.dataset.jumpcat); if (el) el.scrollIntoView(how);
    return true;
  }
};
