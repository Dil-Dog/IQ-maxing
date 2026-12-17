/* ABOUT THIS FILE
   Skill categories, game lookups, daily picks, icons, globe and theme helpers.
*/
/* ================= APP SHELL ================= */
const CATS = [
  { k: "logic", name: "Logic", sub: "Deduction and planning", color: "var(--logic)" },
  { k: "reasoning", name: "Reasoning", sub: "Patterns and rules", color: "var(--reason)" },
  { k: "verbal", name: "Verbal", sub: "Word meaning and relationships", color: "var(--verbal)" },
  { k: "spatial", name: "Spatial", sub: "Rotating and folding shapes in your head", color: "var(--spatial)" },
  { k: "memory", name: "Memory", sub: "Working and short-term memory", color: "var(--memory)" },
  { k: "speed", name: "Speed", sub: "Processing speed and focus", color: "var(--speed)" },
];
const catOf = k => CATS.find(c => c.k === k);
const gameById = id => GAMES.find(g => g.id === id);
// Chess Coach rating: the ranked Elo (practice games are unrated since v132); before any ranked game it is the starting level
const coachElo = () => { const c = S().coach; if (!c) return null; return c.rk && c.rk.elo != null ? c.rk.elo : c.rating || null; };
const modeOf = g => g.modes ? (S().modes[g.id] && g.modes.some(m => m.k === S().modes[g.id]) ? S().modes[g.id] : g.modes[0].k) : null;

function spark(hist, dir, color, all) {
  let v = (all ? hist : hist.slice(-12)).map(h => h[1]);
  if (all && v.length > 20) { const w = Math.round(v.length / 12); v = v.map((_, i) => { const s = v.slice(Math.max(0, i - w + 1), i + 1); return s.reduce((a, b) => a + b, 0) / s.length; }); } if (v.length < 2) return "";
  const lo = Math.min(...v), hi = Math.max(...v), W = 84, H = 26, p = 3;
  const y = x => hi === lo ? H / 2 : dir === "lo" ? p + (x - lo) / (hi - lo) * (H - 2 * p) : H - p - (x - lo) / (hi - lo) * (H - 2 * p);
  const SP = all && hist.length === v.length ? histPos(hist) : v.map((_, i) => i), ST = SP[SP.length - 1] || 1;
  const pts = v.map((x, i) => [p + SP[i] * (W - 2 * p) / ST, y(x)]);
  const d = pts.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ");
  const last = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${d} L${last[0]} ${H} L${p} ${H}Z" fill="${color}" opacity=".12"/><path d="${d}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="${last[0]}" cy="${last[1]}" r="2.6" fill="${color}"/></svg>`;
}
function dailyPicks() {
  const t = todayKey(); let h = 0; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return CATS.map((c, i) => { const gs = GAMES.filter(g => g.cat === c.k && g.id !== "coach"); return gs[(h + i * 7) % gs.length]; });
}

const ICON = {
  verbal: `<svg viewBox="0 0 40 40" fill="none" stroke="#EDEDED" stroke-width="1"><rect x="4" y="9" width="13" height="9"/><rect x="23" y="9" width="13" height="9"/><rect x="4" y="24" width="13" height="9"/><rect x="23" y="24" width="13" height="9" stroke="var(--red)" stroke-dasharray="2 2"/><path d="M18.5 13.5h3M18.5 28.5h3" stroke-opacity=".5"/></svg>`,
  spatial: `<svg viewBox="0 0 40 40" fill="none" stroke="#EDEDED" stroke-width="1"><path d="M20 5l13 7.5v15L20 35 7 27.5v-15z"/><path d="M7 12.5L20 20l13-7.5M20 20v15" stroke-opacity=".5"/><path d="M28 6.5a12 12 0 0 1 6 8" stroke="var(--red)"/><path d="M34.5 11l-.5 3.5-3-1.5" stroke="var(--red)"/></svg>`,
  logic: `<svg viewBox="0 0 40 40" fill="none" stroke="#EDEDED" stroke-width="1"><rect x="4" y="4" width="32" height="32"/><path d="M4 12h32M4 20h32M4 28h32M12 4v32M20 4v32M28 4v32" stroke-opacity=".3"/><circle cx="24" cy="16" r="3" fill="var(--red)" stroke="none"/></svg>`,
  reasoning: `<svg viewBox="0 0 40 40" fill="none" stroke="#EDEDED" stroke-width="1"><circle cx="9" cy="9" r="4"/><rect x="16" y="5" width="8" height="8"/><path d="M31 5l4 8h-8z"/><rect x="5" y="16" width="8" height="8"/><path d="M20 16l4 8h-8z"/><circle cx="31" cy="20" r="4"/><path d="M9 27l4 8H5z"/><circle cx="20" cy="31" r="4"/><rect x="27" y="27" width="8" height="8" stroke="var(--red)" stroke-dasharray="2 2"/></svg>`,
  memory: `<svg viewBox="0 0 40 40" fill="none" stroke="#EDEDED" stroke-width="1"><rect x="5" y="5" width="12" height="12"/><rect x="23" y="5" width="12" height="12"/><rect x="5" y="23" width="12" height="12" stroke="var(--red)" stroke-width="1.6"/><rect x="23" y="23" width="12" height="12"/></svg>`,
  speed: `<svg viewBox="0 0 40 40" fill="none" stroke="#EDEDED" stroke-width="1"><path d="M4 30l8-10 7 6 9-14 8 8"/><circle cx="28" cy="12" r="2.4" fill="var(--red)" stroke="none"/></svg>`,
};
const GLOBE = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width=".7" aria-hidden="true"><circle cx="50" cy="50" r="40" stroke-opacity=".55"/><ellipse cx="50" cy="50" rx="40" ry="14" stroke-opacity=".35"/><ellipse cx="50" cy="50" rx="40" ry="28" stroke-opacity=".25"/><ellipse cx="50" cy="50" rx="14" ry="40" stroke-opacity=".35"/><ellipse cx="50" cy="50" rx="28" ry="40" stroke-opacity=".25"/><line x1="10" y1="50" x2="90" y2="50" stroke-opacity=".4"/></svg>`;
const GPTS = [[50,22],[74,36],[74,64],[50,78],[26,64],[26,36]];
const globeSvg = n => GLOBE.replace("<svg ", `<svg class="gsv${window.__glNew ? " turn" : ""}" `).replace("</svg>", GPTS.map((p, i) => i < n ? (i === n - 1 && window.__glNew) ? `<circle class="gnew" cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--red)" stroke="none"/><circle class="gpulse" cx="${p[0]}" cy="${p[1]}" r="4" fill="none" stroke="var(--red)" stroke-width="1.2"/>` : `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--red)" stroke="none"/>` : `<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="var(--panel,#fff)" stroke="currentColor" stroke-width="1.1" stroke-opacity=".7"/>`).join("") + "</svg>");
const weekPlays = pred => Object.entries(S().stats).filter(([k]) => pred(k.split(".")[0])).reduce((a, [, s]) => a + s.hist.filter(h => Date.now() - h[0] < 7 * 864e5).length, 0);
let pendingCat = null;
const SUN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
const MOON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>`;
const themeNow = () => S().theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
function applyTheme() {
  Sound.paint();
  const t = themeNow(); document.documentElement.dataset.theme = t; document.documentElement.dataset.accent = S().accent || "red";
  const b = document.getElementById("tgl"); if (b) { b.innerHTML = t === "dark" ? SUN : MOON; b.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode"); b.title = b.getAttribute("aria-label"); }
}
