/* ABOUT THIS FILE
   The six-stop path of a trial: six struck medallions on one line. A blank one is dark metal with its picture only pressed in;
   a cleared one is bright metal. The Trials page shows the six skills, the card after a round shows that attempt's six games.
     trialPath(stops)  stops = [{ icon, name, cls, f }], cls "ok" (cleared), "no" (missed), "now" (next); f = 0 to 1 fills the rim on the way there
     lastTry(t)        "Last attempt" with how many of its six rounds were cleared; "" when there is none to show
   A part of trials.js, which lists it. The look is in themes/lab/screens/trial-path.css.
*/
const trialPath = stops => `<ol class="tpath">${stops.map(s => `<li class="${s.cls || ""}"${s.f ? ` style="--f:${s.f.toFixed(3)}"` : ""}><span class="coin">${s.icon}</span><small>${s.name}</small></li>`).join("")}</ol>`;
const lastTry = t => t.last && !t.last.cleared && !(t.g1 && t.g1.done > t.last.at)
  ? `<p class="ltry"><span>Last attempt</span><span class="pips" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i < t.last.n ? "ok" : ""}"></i>`).join("")}</span><b>${t.last.n} of 6</b></p>` : "";
