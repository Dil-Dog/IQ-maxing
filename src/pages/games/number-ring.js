/* ABOUT THIS FILE
   Number Hunt: the ring of 25 teeth round the counter's window. Every number you find lights one, from the top round to the right; the 25th closes the ring.
   It counts only what is found and says nothing about where the next number is. numberRing(count) draws it into .hcount and returns light(n).
   Looks: number-roller.css. Listed by number-hunt.js.
*/
function numberRing(count) {
  const N = 25, GAP = 5, svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "hring"); svg.setAttribute("aria-hidden", "true");
  svg.innerHTML = "<path/>".repeat(N) + `<path class="hwhole"/>`; count.prepend(svg);
  // a rounded frame through the middle of the rail, begun at the top; every tooth is one dash of it
  const draw = () => {
    const w = count.clientWidth, h = count.clientHeight, c = getComputedStyle(count), m = parseFloat(c.paddingLeft) / 2, t = parseFloat(c.paddingTop) - m, r = 10; if (!w) return;
    const d = `M${w / 2} ${t}H${w - m - r}a${r} ${r} 0 0 1 ${r} ${r}V${h - m - r}a${r} ${r} 0 0 1 ${-r} ${r}H${m + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${t + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
    const all = [...svg.children]; all.forEach(p => p.setAttribute("d", d)); const step = all[0].getTotalLength() / N;
    all.slice(0, N).forEach((p, k) => p.setAttribute("stroke-dasharray", `0 ${(k * step + GAP / 2).toFixed(1)} ${(step - GAP).toFixed(1)} 9999`));
  };
  draw(); new ResizeObserver(draw).observe(count);
  return n => { const p = svg.children[n - 1]; p.setAttribute("class", "on"); FX.a(p, [{ opacity: .2 }, { opacity: 1 }], { duration: 120 }); };
}
