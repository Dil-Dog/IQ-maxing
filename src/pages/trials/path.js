/* ABOUT THIS FILE
   The six-stop path of a trial: six struck medallions on a stair that climbs to the right, so the way to the sixth can be seen. A blank one is dark metal with its picture inlaid;
   a cleared one is bright metal. On the Trials page the reward stands on a wide landing of its own at the top. The Trials page shows the six skills, the card after a round shows that attempt's six games.
   Only the stop you are at (or start from) is named: its name stands over its medallion, the others are there for a screen reader.
     trialPath(stops, top)  top = what stands at the summit (HTML), or nothing; stops = [{ icon, name, cls, f, obj }], cls "ok" (cleared), "no" (missed), "now" (next), "first" (where an open trial starts); obj = the game whose own thing stands on that step in place of a medal (Lab, the first round); f = 0 to 1 fills the rim on the way there
     lastTry(t)        "Last attempt" with how many of its six rounds were cleared; "" when there is none to show
   The stair and the reward on it are drawn by stair-art.js. A part of trials.js, which lists it. The look is in themes/lab/screens/trial-path.css.
*/
@include pages/trials/stair-art.js
const trialPath = (stops, top) => `<ol class="tpath${top ? " summit" : ""}">${stops.map((s, i) => `<li class="${s.cls || ""}${s.f ? " part" : ""}" style="--i:${i}${s.f ? `;--f:${s.f.toFixed(3)}` : ""}"><span class="coin">${s.icon}</span>${s.obj ? `<span class="fobj">${artSpot(s.obj, 58, 58, "xMidYMax")}</span>` : ""}<small>${s.name}</small></li>`).join("")}${top ? `<li class="land" style="--i:6"><span class="tprize">${top}</span></li>` : ""}<li class="stl" aria-hidden="true">${stairSvg(!!top, stops[0].cls === "first")}</li></ol>`;
const lastTry = t => t.last && !t.last.cleared && !(t.g1 && t.g1.done > t.last.at)
  ? `<p class="ltry"><span>Last attempt</span><span class="pips" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < t.last.n ? "ok" : ""}"></i>`).join("")}</span><b>${t.last.n} of 6</b></p>` : "";
