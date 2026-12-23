/* ABOUT THIS FILE
   The six-stop path of a trial: six struck medallions on a stair that climbs to the right, so the way to the sixth can be seen. A blank one is dark metal with its picture inlaid;
   a cleared one is bright metal. On the Trials page the reward stands at the top, beside the sixth stop. The Trials page shows the six skills, the card after a round shows that attempt's six games.
     trialPath(stops, top)  top = what stands at the summit (HTML), or nothing; stops = [{ icon, name, cls, f }], cls "ok" (cleared), "no" (missed), "now" (next); f = 0 to 1 fills the rim on the way there
     lastTry(t)        "Last attempt" with how many of its six rounds were cleared; "" when there is none to show
   A part of trials.js, which lists it. The look is in themes/lab/screens/trial-path.css.
*/
const trialPath = (stops, top) => `<ol class="tpath${top ? " summit" : ""}">${stops.map((s, i) => `<li class="${s.cls || ""}" style="--i:${i}${s.f ? `;--f:${s.f.toFixed(3)}` : ""}">${top && i === 5 ? `<span class="tprize">${top}</span>` : ""}<span class="coin">${s.icon}</span><small>${s.name}</small></li>`).join("")}</ol>`;
const lastTry = t => t.last && !t.last.cleared && !(t.g1 && t.g1.done > t.last.at)
  ? `<p class="ltry"><span>Last attempt</span><span class="pips" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < t.last.n ? "ok" : ""}"></i>`).join("")}</span><b>${t.last.n} of 6</b></p>` : "";
