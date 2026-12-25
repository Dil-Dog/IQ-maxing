/* ABOUT THIS FILE
   The end of an N-Back round, counted on the closed block: a line for the matches you caught, one for those you missed and one for false alarms, each with its number and that many lamps. A line with nothing to count is left out.
   Not on the nine squares: there a mark means a place. A part of nback-block.js. Looks: themes/lab/screens/nback-sum.css.
     nbSum(got, missed, fa)   the lines as HTML
     nbSumIn(front)           they come in one after another
*/
const nbSum = (got, missed, fa) => {
  const line = (cls, n, word) => n || cls === "ok" ? `<p class="${cls}"><b>${n}</b><span>${word}</span><u>${"<i></i>".repeat(Math.min(6, n))}</u></p>` : "";
  return `<div class="nbsum">${line("ok", got, "caught")}${line("gap", missed, "missed")}${line("no", fa, fa === 1 ? "false alarm" : "false alarms")}</div>`;
};
const nbSumIn = front => {
  FX.a($(".nbsum", front), [{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: "backwards" });
  $$(".nbsum p", front).forEach((p, k) => FX.a(p, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 220, delay: 160 + k * 170, fill: "backwards" }));
};
