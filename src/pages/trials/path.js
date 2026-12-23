/* ABOUT THIS FILE
   The six-stop path of a trial: six struck medallions on a stair that climbs to the right, so the way to the sixth can be seen. A blank one is dark metal with its picture inlaid;
   a cleared one is bright metal. On the Trials page the reward stands on a wide landing of its own at the top. The Trials page shows the six skills, the card after a round shows that attempt's six games.
   Only the stop you are at (or start from) is named: its name stands over its medallion, the others are there for a screen reader.
     stairSvg(land)    the stair itself, one drawing, seen from the front, a little from the left and above, so every step shows its front, its tread and its riser; lit from straight above
     trialPath(stops, top)  top = what stands at the summit (HTML), or nothing; stops = [{ icon, name, cls, f }], cls "ok" (cleared), "no" (missed), "now" (next), "first" (where an open trial starts); f = 0 to 1 fills the rim on the way there
     lastTry(t)        "Last attempt" with how many of its six rounds were cleared; "" when there is none to show
   A part of trials.js, which lists it. The look is in themes/lab/screens/trial-path.css.
*/
const STAIR = { in: 22, w: 56, rise: 26, d: [-13, -24], foot: 40 }; // where the first step begins, one step's width and rise, how far its back edge is shifted, the first step's height
function stairSvg(land) {
  const { in: at, w, rise, d: [dx, dy], foot } = STAIR, W = land ? 520 : 380, H = land ? 346 : 220, wide = i => i === 6 ? 162 : w, y = i => H - foot - i * rise - (i === 6 ? 14 : 0), p = (...a) => `M${a.map(q => q.join(" ")).join("L")}Z`;
  const step = i => { const l = at + i * w, x0 = l - (i ? 0 : at + 20), x1 = l + wide(i) + (i === (land ? 6 : 5) ? 20 : 0), t = y(i), low = i ? y(i - 1) : H;
    return `<g class="s${i}"><path class="ris" d="${p([l, low], [l, t], [l + dx, t + dy], [l + dx, low + dy])}"/><path class="fro" d="${p([x0, t], [x1, t], [x1, H], [x0, H])}"/><path class="tre" d="${p([x0, t], [x1, t], [x1 + dx, t + dy], [x0 + dx, t + dy])}"/><path class="lip" d="M${x0} ${t + 1}H${x1}"/></g>`; };
  return `<svg class="stair" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs><linearGradient id="stf" gradientUnits="userSpaceOnUse" x1="0" y1="${y(land ? 6 : 5)}" x2="0" y2="${H}"><stop offset="0"/><stop offset="1"/></linearGradient></defs>${Array.from({ length: land ? 7 : 6 }, (_, i) => step(i)).join("")}</svg>`;
}
const trialPath = (stops, top) => `<ol class="tpath${top ? " summit" : ""}">${stops.map((s, i) => `<li class="${s.cls || ""}" style="--i:${i}${s.f ? `;--f:${s.f.toFixed(3)}` : ""}"><span class="coin">${s.icon}</span><small>${s.name}</small></li>`).join("")}${top ? `<li class="land" style="--i:6"><span class="tprize">${top}</span></li>` : ""}<li class="stl" aria-hidden="true">${stairSvg(!!top)}</li></ol>`;
const lastTry = t => t.last && !t.last.cleared && !(t.g1 && t.g1.done > t.last.at)
  ? `<p class="ltry"><span>Last attempt</span><span class="pips" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < t.last.n ? "ok" : ""}"></i>`).join("")}</span><b>${t.last.n} of 6</b></p>` : "";
