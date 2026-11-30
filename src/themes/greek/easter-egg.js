/* ABOUT THIS FILE
   Greek theme: adds the Sisyphus medallion to the Today Easter egg (#egg, made in
   pages/today/living-globe.js). CSS in easter-egg.css shows the jar in Lab and this in Greek.
*/
(() => {
  const add = () => {
    const egg = document.getElementById("egg"); if (!egg || egg.querySelector(".gkegg")) return;
    const d = document.createElement("div"); d.className = "gkegg";
    d.innerHTML = {{json-string assets/greek/egg-sisyphus.svg}} + '<div class="gkcap"><b>Sisyphus</b> · he kept going forever<br>you don\'t have to. Play a game.</div>';
    egg.appendChild(d);
  };
  add(); if (!document.getElementById("egg")) addEventListener("load", add);
})();
