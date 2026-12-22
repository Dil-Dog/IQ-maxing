/* ABOUT THIS FILE
   Chess lessons: the path by level. Every lesson is Beginner, Intermediate or Advanced, and your ranked rating
   picks your level (under 1000 Beginner, under 1600 Intermediate, then Advanced). The lessons screen uses this
   to suggest the next lesson and to show each level's lessons in order. Add every new lesson to one of the lists.
*/
const CC_LES_LVS = [
  { k: "b", n: "Beginner", d: "The rules, simple tricks and your first openings.", top: 1000 },
  { k: "i", n: "Intermediate", d: "Combinations, plans and the main openings.", top: 1600 },
  { k: "a", n: "Advanced", d: "Sacrifices, deep mates and sharp openings.", top: 1e9 },
];
// CC_LES_PATH: each level's lessons in the order they are best learned: an idea before its refinements, with an opening about
// every third lesson. CC_LES_LV: which level a lesson is. An id that isn't in the course is passed over.
const CC_LES_LV = {}, CC_LES_PATH = {};
[["b", "board pieces value check outofcheck hanging safe castle promote opening stalemate ladder center scholar queenhelp attacktwice italian fork enpassant " +
  "takeback backrank vsitalian pin cct knightforks queenmate queenearly london mate2 skewer scandinavian queenforks rookmate f7 fourknights pawnforks " +
  "kpawn carokann queensgambit activeking vsscandi colle"],
 ["i", "discovered ruylopez bait removedef sicilian trade trapped qgd openfile tempo vsfrench opposition double twoknights opera traps alapin defense deflect " +
  "vsruylopez passed backrankwins french weakpawns overload scotch seventh rook slav smothered decoy vscarokann passedmid breakpin vslondon centerking " +
  "outpost vienna pillsbury clearance petroff rookpawn perpetual slowitalian doublerooks qga exposed anastasia opensicilian promotetactics doubled " +
  "philidor arabian goodbishop vskingsgambit outsidepasser queentrade bishopsopening worstpiece damiano vsscotch connected breaks english lolli rooklift " +
  "qgexchange pawnrace openlines vsvienna queenknight backward torre bishopknight greco danish queen fpawn bogo epaulette space closedsicilian blindswine " +
  "chains budapest morphymate swindle kia killbox cornermate oldindian"],
 ["a", "zwischen evans mate3 nimzo sac kingattack kingsindian lucena dragon quiet vskid oppcastle kingsgambit greekgift isolani najdorf desperado catalan " +
  "dovetail morra minor grunfeld exchangesac pirc xray counterattack semislav hook vsenglish bishoppair reti queenvpawn berlin interference colorholes " +
  "benoni boden queensindian underpromote dutch crosscheck trompowsky zugzwang prevent accdragon bishops modern rookvpawns alekhine hangingpawns benko " +
  "windmill vsreti oppbishops regroup tarrasch vukovic marshall triangulation bird minorityattack sveshnikov swallowtail breakthrough ponziani twobishops " +
  "chigorin"],
].forEach(([k, ids]) => { CC_LES_PATH[k] = ids.split(" ").filter(ccLes); CC_LES_PATH[k].forEach(id => { CC_LES_LV[id] = k; }); });
CC_LES.forEach(l => { if (!CC_LES_LV[l.id]) { CC_LES_LV[l.id] = "i"; CC_LES_PATH.i.push(l.id); } }); // a lesson not listed yet: last of Intermediate
// your level from a rating, and a lesson's level
const ccLesLvFor = elo => CC_LES_LVS.find(v => elo < v.top) || CC_LES_LVS[2];
const ccLesLvOf = id => CC_LES_LVS.find(v => v.k === (CC_LES_LV[id] || "i"));
