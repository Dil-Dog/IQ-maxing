/* ABOUT THIS FILE
   Bot faces, part 1: which look each bot leans toward. bot-face.js draws the face itself.
   The face is random but seeded by the bot's id, so it never changes. This file only nudges it:
   first names say whether beards or long hair fit (m = masculine, f = feminine, anything else = either),
   and CC_FACE_FIX hand-picks a few features for the named bots so their faces suit their names and tags.
   A new bot needs nothing here: it gets a face from its id alone.
*/
const CC_FACE_NAMES = {
  m: "Abel Anselm Arlo Basil Cael Cato Dorian Elio Emmett Flint Gideon Hale Ivo Jasper Leif Linus Milo Nico Oren Silas Soren Teo Viggo Zane Ansel Dex Gus Idris Bram Otto Atlas Corvin Orrin Halden",
  f: "Beatrix Blythe Calla Dara Delphine Edda Fenna Greer Ilsa Kaia Maren Nadia Odile Petra Rhea Saskia Talia Thea Ulla Willa Yara Coral Esme Faye Hazel Juniper Juno Mira Tess Ines Tamsin Vesper",
};
// first name -> "m" | "f" | "" (either)
function ccFaceLean(name) {
  const first = String(name || "").split(" ")[0];
  for (const k of ["m", "f"]) if (CC_FACE_NAMES[k].split(" ").includes(first)) return k;
  return "";
}
// hand-picked features for named bots (any key left out stays random). Keys match bot-face.js:
// hair: crop part long bun curl bald buzz bob tall; glasses, beard, stache: true/false; age: 0 young .. 2 old
const CC_FACE_FIX = {
  pip: { hair: "tall", glasses: false, beard: false, age: 0 },
  bram: { hair: "crop", beard: false },
  juno: { hair: "bun", glasses: false },
  otto: { hair: "part", stache: true, glasses: true },
  mira: { hair: "long", glasses: true, beard: false },
  wren: { hair: "bob", glasses: false },
  vale: { hair: "part", glasses: false, beard: true },
  atlas: { hair: "bald", glasses: true, beard: true, age: 2 },
  rkh0: { hair: "curl", glasses: false, age: 0 },   // Tess 100
  rkh1: { hair: "buzz", age: 0 },                   // Moss 300
  rkh2: { hair: "tall", age: 0 },                   // Kip 500
  rkh12: { hair: "crop", glasses: true },           // Kestrel 2500
  rkh13: { hair: "bald", glasses: true, age: 2 },   // Monolith 2800
  rkh14: { hair: "buzz", glasses: false, age: 2 },  // Apex 3000
};
