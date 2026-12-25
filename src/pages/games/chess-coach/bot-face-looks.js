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
// hair: crop part long bun curl bald buzz bob tall; glasses, beard, stache: true/false; red: the one red thing (scarf tie glasses cords lining band clip stud pin); age: 0 young .. 2 old;
// wear: dark light stripe hood jacket scarf; tilt: degrees; look: -1.6 left .. 1.6 right (2.8: turned well away);
// near: how close the small portrait is (1 = as drawn), at: its shift to the side, disc: the tone behind it, 0 middle 1 pale 2 dark; hood: worn up; knit: a knitted cap
const CC_FACE_FIX = {
  pip: { near: .94, at: -2, disc: 1, wear: "hood", tilt: -8, look: 2.6, hair: "tall", glasses: false, beard: false, age: 0 },
  bram: { near: 1.08, at: 0, disc: 2, knit: true, wear: "dark", tilt: 3, look: 0, hair: "crop", beard: false },
  juno: { near: .98, at: 2, disc: 0, wear: "stripe", tilt: 9, look: -2.6, hair: "bun", glasses: false },
  otto: { near: 1.2, at: -1, disc: 1, wear: "scarf", tilt: -5, look: 0, hair: "part", stache: true, glasses: true },
  mira: { near: 1.1, at: 2, disc: 0, wear: "light", tilt: 5, look: 1.6, hair: "long", glasses: true, beard: false },
  wren: { near: 1.02, at: -3, disc: 1, wear: "stripe", tilt: -9, look: -2.4, hair: "bob", glasses: false },
  vale: { near: 1.02, at: 1, disc: 1, hood: true, red: "lining", wear: "hood", tilt: 2, look: 2.2, hair: "part", glasses: false, beard: true },
  atlas: { near: 1.16, at: 0, disc: 2, wear: "jacket", tilt: 0, look: 0, hair: "bald", glasses: true, beard: true, age: 2 },
  rkh0: { hair: "curl", glasses: false, age: 0 },   // Tess 100
  rkh1: { hair: "buzz", age: 0 },                   // Moss 300
  rkh2: { hair: "tall", age: 0 },                   // Kip 500
  rkh12: { hair: "crop", glasses: true },           // Kestrel 2500
  rkh13: { hair: "bald", glasses: true, age: 2 },   // Monolith 2800
  rkh14: { hair: "buzz", glasses: false, age: 2 },  // Apex 3000
};
