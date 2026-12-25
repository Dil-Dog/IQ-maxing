/* ABOUT THIS FILE
   A lantern with nine panes, set as the nine windows of N-Back's board: which square it was. Lab: a lantern of black metal and glass; Greek: a small temple of fired clay. A part of nback-block.js, used at the end of a round
   (nback-room.js). Looks: themes/lab/screens/nback-lantern.css.
     nbLantern(sq, cls)   sq = the square (0 to 8); cls: "ok" caught (it burns, its pane green with a check), "gap" missed (dark, its pane an empty red frame), "no" pressed for nothing (dark, its pane red with a cross)
     The pane it is about is half as large again as the others, with a dark rim, so it reads at arm's length
     nbLanternInk()       the shared colors of all of them, once on the page
*/
function nbLantern(sq, cls) {
  const greek = S().skin === "greek", mark = { ok: "M5 10.500l3.600 3.800L15.200 6", no: "M5.500 5.500l9 9M14.500 5.500l-9 9" }[cls];
  const pane = (k, c) => { const x = 17 + k % 3 * 23, y = 40 + Math.floor(k / 3) * 23; return greek ? `<path class="${c}" d="M${x} ${y + 20}V${y + 9}a10 9 0 0 1 20 0V${y + 20}z"/>` : `<rect class="${c}" x="${x}" y="${y}" width="20" height="20" rx="2"/>`; };
  const nine = c => Array.from({ length: 9 }, (_, k) => k === sq ? "" : pane(k, c)).join(""), [x, y] = [17 + sq % 3 * 23, 40 + Math.floor(sq / 3) * 23];
  const body = greek ? `<path class="edge" d="M50 3L97 31H3z"/><path class="top" d="M50 8L86 29H14z"/><path class="wall" d="M12 31H88V112H12z"/><path class="edge" d="M6 29H94V36H6zM8 110H92V116H8zM3 116H97V123H3z"/>`
    : `<circle class="hook" cx="50" cy="8" r="6"/><path class="top" d="M32 13H68L86 29H14z"/><path class="side" d="M88 34l7 5v68l-7 6z"/><path class="wall" d="M12 34H88V113H12z"/><path class="edge" d="M9 28H91V35H9zM9 111H91V118H9z"/><path class="edge" d="M16 118H28V123H16zM72 118H84V123H72z"/>`;
  return `<svg class="nblan ${cls}" viewBox="0 0 100 124">${body}${nine("dim")}${cls === "ok" ? `<g class="fire">${nine("lit")}</g>` : ""}${pane(sq, "dim")}<g class="at"><g transform="translate(${x + 10} ${y + 10}) scale(1.5) translate(${-x - 10} ${-y - 10})">${pane(sq, "sq rim")}${pane(sq, "sq")}${mark ? `<path class="mk" d="${mark}" transform="translate(${x} ${greek ? y + 1.5 : y})"/>` : ""}</g></g></svg>`;
}
const nbLanternInk = () => `<svg width="0" height="0" style="position:absolute"><defs>
<linearGradient id="nblmetal" x2="1"><stop stop-color="#2B2E3A"/><stop offset=".22" stop-color="#8E93A8"/><stop offset=".5" stop-color="#454958"/><stop offset="1" stop-color="#1E2029"/></linearGradient>
<linearGradient id="nblclay" x2="1" y2="1"><stop stop-color="#E9A873"/><stop offset=".5" stop-color="#C06C38"/><stop offset="1" stop-color="#7E3A1B"/></linearGradient>
<radialGradient id="nblfire" gradientUnits="userSpaceOnUse" cx="50" cy="76" r="50"><stop stop-color="#FFFDF0"/><stop offset=".45" stop-color="#FFE29A"/><stop offset="1" stop-color="#F0962A"/></radialGradient>
<linearGradient id="nblglass" x2="1" y2="1"><stop stop-color="#414759"/><stop offset=".35" stop-color="#232733"/><stop offset="1" stop-color="#14161D"/></linearGradient></defs></svg>`;
