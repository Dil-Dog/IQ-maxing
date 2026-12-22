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
// CC_LES_PATH: each level's lessons in the order they are best learned. CC_LES_LV: which level a lesson is.
const CC_LES_LV = {}, CC_LES_PATH = {};
[["b", "pieces value check hanging safe castle promote stalemate enpassant opening ladder queenhelp backrank fork pin skewer mate2 f7 italian queenmate rookmate kpawn fourknights queensgambit london scandinavian carokann board outofcheck scholar attacktwice takeback center queenearly vsscandi colle vsitalian knightforks queenforks pawnforks cct activeking"],
 ["i", "discovered removedef deflect decoy double trapped tempo clearance trade opposition passed rook rookpawn queen defense perpetual opera pillsbury smothered anastasia arabian weakpawns openfile seventh outpost passedmid exposed ruylopez scotch vienna english sicilian french twoknights petroff philidor vsscotch qgd slav vslondon qga bait traps bishopsopening danish slowitalian closedsicilian alapin vsfrench vscarokann qgexchange torre kia vsruylopez vskingsgambit vsvienna bogo oldindian budapest breakpin overload backrankwins promotetactics goodbishop bishopknight queentrade space worstpiece rooklift doublerooks fpawn doubled backward chains breaks epaulette damiano greco lolli morphymate queenknight blindswine killbox cornermate outsidepasser connected pawnrace openlines centerking swindle"],
 ["a", "zwischen sac quiet mate3 kingattack oppcastle lucena minor hook dovetail boden bishops kingsgambit evans catalan reti pirc modern alekhine berlin dragon kingsindian nimzo grunfeld dutch benoni benko queensindian vsenglish vsreti ponziani opensicilian morra trompowsky bird vskid najdorf sveshnikov accdragon marshall semislav tarrasch chigorin interference xray windmill desperado underpromote greekgift exchangesac bishoppair colorholes prevent regroup isolani hangingpawns minorityattack swallowtail vukovic twobishops triangulation oppbishops queenvpawn rookvpawns zugzwang breakthrough counterattack giveback"],
].forEach(([k, ids]) => { CC_LES_PATH[k] = ids.split(" "); CC_LES_PATH[k].forEach(id => { CC_LES_LV[id] = k; }); });
// your level from a rating, and a lesson's level (lessons not listed count as Intermediate)
const ccLesLvFor = elo => CC_LES_LVS.find(v => elo < v.top) || CC_LES_LVS[2];
const ccLesLvOf = id => CC_LES_LVS.find(v => v.k === (CC_LES_LV[id] || "i"));
