/* ABOUT THIS FILE
   Chess lessons: the path by level. Every lesson is Beginner, Intermediate or Advanced, and your ranked rating
   picks your level (under 1000 Beginner, under 1600 Intermediate, then Advanced). The lessons screen uses this
   to suggest the next lesson and to show the lessons in order, by level and in each category. Add every new lesson to one of the lists.
*/
const CC_LES_LVS = [
  { k: "b", n: "Beginner", d: "The rules, simple tricks and your first openings.", top: 1000 },
  { k: "i", n: "Intermediate", d: "Combinations, plans and the main openings.", top: 1600 },
  { k: "a", n: "Advanced", d: "Sacrifices, deep mates and sharp openings.", top: 1e9 },
];
// CC_LES_PATH: each level's lessons in the order they are best learned: an idea before its refinements, with an opening about
// every third lesson. CC_LES_LV: which level a lesson is. An id that isn't in the course is passed over.
const CC_LES_LV = {}, CC_LES_PATH = {};
[["b", "pieces board value check outofcheck hanging safe castle promote opening stalemate enpassant ladder center scholar queenhelp attacktwice pin italian fork " +
  "takeback backrank vsitalian cct knightforks queenmate queenearly london mate2 skewer scandinavian queenforks rookmate f7 fourknights pawnforks " +
  "kpawn carokann queensgambit activeking qgd vsscandi"],
 ["i", "discovered ruylopez bait removedef sicilian trade trapped colle openfile tempo vsfrench opposition double twoknights opera traps alapin defense deflect " +
  "vsruylopez passed backrankwins french weakpawns overload scotch sac seventh rook slav smothered decoy vscarokann passedmid breakpin vslondon centerking " +
  "outpost vienna pillsbury clearance petroff rookpawn perpetual slowitalian doublerooks qga exposed anastasia opensicilian promotetactics doubled " +
  "philidor arabian goodbishop vskingsgambit outsidepasser queentrade bishopsopening worstpiece kingattack damiano vsscotch connected breaks english lolli rooklift " +
  "qgexchange pawnrace breakthrough openlines vsvienna queenknight backward torre bishopknight greco danish queen twobishops fpawn epaulette space closedsicilian blindswine " +
  "chains budapest morphymate swindle kia killbox cornermate oldindian"],
 ["a", "zwischen evans mate3 nimzo kingsindian lucena dragon quiet vskid oppcastle kingsgambit greekgift isolani najdorf desperado catalan " +
  "dovetail morra minor grunfeld exchangesac pirc xray counterattack semislav hook vsenglish bishoppair reti queenvpawn berlin interference colorholes " +
  "benoni boden queensindian underpromote bogo dutch crosscheck trompowsky zugzwang prevent accdragon bishops modern rookvpawns alekhine hangingpawns benko " +
  "windmill vsreti oppbishops regroup tarrasch vukovic marshall triangulation bird minorityattack sveshnikov swallowtail ponziani " +
  "chigorin"],
].forEach(([k, ids]) => { CC_LES_PATH[k] = ids.split(" ").filter(ccLes); CC_LES_PATH[k].forEach(id => { CC_LES_LV[id] = k; }); });
CC_LES.forEach(l => { if (!CC_LES_LV[l.id]) { CC_LES_LV[l.id] = "i"; CC_LES_PATH.i.push(l.id); } }); // a lesson not listed yet: last of Intermediate
// each category lists its lessons in the same order
{ const all = CC_LES_LVS.flatMap(v => CC_LES_PATH[v.k]), unit = l => CC_LES_UNITS.findIndex(u => u.id === l.u); CC_LES.sort((a, b) => unit(a) - unit(b) || all.indexOf(a.id) - all.indexOf(b.id)); }
// your level from a rating, and a lesson's level
const ccLesLvFor = elo => CC_LES_LVS.find(v => elo < v.top) || CC_LES_LVS[2];
const ccLesLvOf = id => CC_LES_LVS.find(v => v.k === (CC_LES_LV[id] || "i"));
