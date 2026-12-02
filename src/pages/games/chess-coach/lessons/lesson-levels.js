/* ABOUT THIS FILE
   Chess lessons: the path by level. Every lesson is Beginner, Intermediate or Advanced, and your ranked rating
   picks your level (under 1000 Beginner, under 1600 Intermediate, then Advanced). The lessons screen uses this
   to suggest the next lesson and to show each level's lessons in order.
*/
const CC_LES_LVS = [
  { k: "b", n: "Beginner", d: "The rules, simple tricks and your first openings.", top: 1000 },
  { k: "i", n: "Intermediate", d: "Combinations, plans and the main openings.", top: 1600 },
  { k: "a", n: "Advanced", d: "Sacrifices, deep mates and sharp openings.", top: 1e9 },
];
const CC_LES_LV = {};
[["b", "check castle enpassant promote opening italian london queensgambit fourknights scandinavian carokann hanging fork pin skewer f7 backrank kpawn opposition"],
 ["i", "ruylopez scotch vienna english sicilian french twoknights petroff philidor vsscotch qgd slav vslondon qga discovered double removedef deflect decoy trapped weakpawns passedmid openfile seventh outpost exposed smothered anastasia arabian mate2 passed rook queen defense"],
 ["a", "kingsgambit evans catalan reti pirc modern alekhine berlin dragon kingsindian nimzo grunfeld dutch benoni benko queensindian vsenglish vsreti zwischen sac oppcastle hook boden bishops dovetail mate3 minor kingattack quiet"],
].forEach(([k, ids]) => ids.split(" ").forEach(id => { if (!CC_LES_LV[id]) CC_LES_LV[id] = k; }));
// your level from a rating, and a lesson's level (lessons not listed count as Intermediate)
const ccLesLvFor = elo => CC_LES_LVS.find(v => elo < v.top) || CC_LES_LVS[2];
const ccLesLvOf = id => CC_LES_LVS.find(v => v.k === (CC_LES_LV[id] || "i"));
