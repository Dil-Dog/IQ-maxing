/* ABOUT THIS FILE
   Word Logic's analogy and odd-one-out lists.
*/
/* ---------- Word Logic (verbal reasoning) ---------- */
// analogy: "a b c | answer | three distractors | the link, said of both pairs | what each distractor really is, in the same order, for the key you picked | the name of the link, true of both pairs, for the bar between them (at most 19 letters)".
// odd: "four that fit | odd one | what the four share and what the odd one is | the shared thing in a word or two, for their plates | only where the sentence cannot say it alone: why the odd one is odd, for the list at the end: a whole sentence that is clear by itself".
// The sentences leave out the last period and take at most two lines on a phone (about 50 letters); a distractor's own reason fits a key: at most 21 letters
const VB_SRC = {
  analogy: [
    `hand glove foot|sock|hat ring toe|A glove is worn on a hand, a sock on a foot|Worn on the head/Worn on a finger/Part of a foot|WORN ON IT
bird nest bee|hive|honey wasp flower|A bird lives in a nest, a bee in a hive|What bees make/Another insect/Where bees feed|ANIMAL AND HOME
puppy dog kitten|cat|mouse cub milk|A puppy is a young dog, a kitten is a young cat|What cats chase/A young wild animal/A drink|YOUNG AND GROWN
hot cold up|down|high warm sky|Hot and cold are opposites. So are up and down|Goes with low/Goes with cool/What is above us|OPPOSITES
pen write knife|cut|fork sharp spoon|You write with a pen and cut with a knife|Sits beside a knife/How a knife is/Also cutlery|TOOL AND JOB
cow milk hen|egg|farm barn feather|A cow gives milk, a hen gives eggs|Where hens live/A farm building/Grows on a hen|ANIMAL AND PRODUCT
day night summer|winter|spring sun hot|Day and night are opposites. So are summer and winter|The season before/Shines all year/How summer feels|OPPOSITES
fish swim bird|fly|sing nest wing|A fish moves by swimming, a bird by flying|A sound, not a move/A bird’s home/What it flies with|HOW IT MOVES
eye see ear|hear|sound nose head|You see with your eyes and hear with your ears|What ears pick up/For smelling/Where ears sit|ORGAN AND SENSE
tree forest star|galaxy|sky moon night|Trees make up a forest, stars make up a galaxy|Where stars are seen/It orbits a planet/When stars show|ONE AND MANY
finger hand toe|foot|nail leg shoe|A finger is part of a hand, a toe is part of a foot|Part of a toe/Toes sit on the foot/Worn over the toes|PART AND WHOLE
pilot plane captain|ship|sea harbor anchor|A pilot is in charge of a plane, a captain of a ship|Where a ship sails/Where ships dock/Holds a ship still|WHO IS IN CHARGE
wet dry full|empty|big glass water|Wet and dry are opposites. So are full and empty|About size/Something to fill/What fills a glass|OPPOSITES
teacher school doctor|hospital|nurse medicine patient|A teacher works in a school, a doctor in a hospital|Also works there/What doctors give/Who a doctor treats|WORKER AND PLACE
bark dog meow|cat|mouse lion purr|A dog barks, a cat meows|It squeaks/It roars/Another cat sound|SOUND AND ANIMAL
car road train|track|station engine wheel|A car travels on a road, a train on a track|Where trains stop/What pulls the train/Part of the train|VEHICLE AND PATH
apple fruit carrot|vegetable|orange rabbit soup|An apple is a fruit, a carrot is a vegetable|Another fruit/Likes to eat carrots/A dish|WHAT KIND IT IS
window glass table|wood|chair leg kitchen|A window is made of glass, a table of wood|Also furniture/Part of a table/Where a table stands|ITS MATERIAL
hungry eat tired|sleep|bed yawn work|When you are hungry you eat, when tired you sleep|Where you sleep/A sign you are tired/What makes you tired|FEELING AND ACTION
fire hot snow|cold|white winter melt|Fire feels hot, snow feels cold|How snow looks/When snow falls/What warm snow does|HOW IT FEELS
painter brush writer|pen|book paper word|A painter works with a brush, a writer with a pen|What a writer makes/What a pen writes on/What gets written|WORKER AND TOOL
morning breakfast evening|dinner|lunch night moon|Morning is for breakfast, evening is for dinner|A midday meal/Comes after evening/Shines at night|TIME AND MEAL
big large small|little|huge tall wide|Big means large, and small means little|Means very big/About height/About width|SAME MEANING
fast quick happy|glad|sad funny smile|Fast means quick, and happy means glad|The opposite/Makes you laugh/What glad people do|SAME MEANING
library books gallery|paintings|museum artist frame|A library holds books, a gallery holds paintings|Also shows art/Paints the pictures/Goes round a picture|WHAT IT HOLDS`,
    `author novel composer|symphony|piano orchestra conductor|An author writes a novel, a composer a symphony|An instrument/Plays the symphony/Leads the orchestra|MAKER AND WORK
thermometer temperature scale|weight|fish music height|A thermometer measures temperature, a scale weight|An animal with scales/Has another scale/Measured with a ruler|WHAT IT MEASURES
caterpillar butterfly tadpole|frog|lizard pond fish|A caterpillar becomes a butterfly, a tadpole a frog|Never a tadpole/Where tadpoles swim/Begins as a fry|YOUNG AND GROWN
oar boat pedal|bicycle|foot wheel car|Oars drive a boat, pedals drive a bicycle|Pushes the pedal/What pedals turn/Driven by an engine|WHAT MOVES IT
wolf pack fish|school|water fin ocean|Wolves live in a pack, fish swim in a school|Where fish live/Part of a fish/Where some fish live|ANIMAL AND GROUP
chapter book scene|play|actor stage curtain|A chapter is part of a book, a scene is part of a play|Performs the scene/Where scenes happen/Opens the show|PART AND WHOLE
careless care fearless|fear|brave courage danger|Careless means without care, fearless without fear|Means fearless/The brave have it/What you may fear|WHAT IS MISSING
drought water famine|food|hunger rain crop|A drought is a lack of water, a famine a lack of food|What famine causes/Lacking in a drought/One source of food|WHAT IS MISSING
sculptor statue architect|building|city plan stone|A sculptor creates a statue, an architect a building|Many buildings/Only the first step/A building material|MAKER AND WORK
mile distance hour|time|clock speed minute|A mile is a unit of distance, an hour is a unit of time|Shows the time/Distance per hour/A shorter unit|WHAT IT MEASURES
stage actor canvas|painter|frame gallery color|An actor works on a stage, a painter on a canvas|Goes round the canvas/Where paintings hang/What goes on canvas|WHO USES IT
seed tree egg|bird|nest shell yolk|A seed grows into a tree, an egg becomes a bird|Where eggs are laid/An egg’s outside/The yellow of an egg|WHAT IT BECOMES
flock sheep herd|cattle|farmer grass barn|Sheep form a flock, cattle form a herd|Looks after a herd/What a herd eats/A shelter for a herd|GROUP AND ANIMAL
cup coffee vase|flowers|glass table shelf|A cup holds coffee, a vase holds flowers|A material for vases/Where a vase stands/Holds the vase itself|WHAT IT HOLDS
whisper shout drizzle|downpour|rain cloud mist|Whispers grow to shouts, drizzles to downpours|What a drizzle is/Where rain comes from/Lighter than drizzle|WEAK AND STRONG
tired exhausted happy|ecstatic|content smiling sad|Exhausted means very tired, ecstatic means very happy|Milder than ecstatic/How happy looks/The opposite|MILD AND EXTREME
pharmacy medicine bakery|bread|baker oven flour|A pharmacy sells medicine, a bakery sells bread|Works at the bakery/Bakes the bread/An ingredient|WHAT IT SELLS
anchor ship root|plant|soil leaf branch|An anchor holds a ship in place, a root holds a plant|What roots grip/One part of a plant/Grows above ground|HOLDS IT STILL
judge court referee|match|whistle player rule|A judge oversees a court, a referee oversees a match|What a referee blows/Takes part in a match/What gets enforced|WHO IS IN CHARGE
petal flower page|book|paper ink word|A petal is part of a flower, a page is part of a book|The page’s material/Printed on a page/Part of a page|PART AND WHOLE
hammer nail screwdriver|screw|glue wrench drill|A hammer drives in a nail, a screwdriver a screw|Holds without a tool/Another tool/Makes holes|WHAT IT DRIVES IN
hour minute minute|second|clock time day|An hour is 60 minutes, a minute is 60 seconds|Shows the minutes/What minutes measure/Far longer|BIG AND SMALL UNIT
mute speak blind|see|deaf look eye|Mute means unable to speak, blind unable to see|Unable to hear/Aiming the eyes/The part that sees|MISSING ABILITY
novice expert apprentice|master|beginner teacher student|Novices become experts, apprentices masters|What an apprentice is/Teaches others/Also still learning|NEW AND SKILLED`,
    `ephemeral permanent candid|guarded|honest frank open|Ephemeral is not permanent, candid is not guarded|Close to candid/Means candid/Also means candid|OPPOSITES
loquacious talkative frugal|thrifty|wasteful rich poor|Loquacious means talkative, frugal means thrifty|The opposite/Has much money/Has little money|SAME MEANING
benevolent malevolent generous|stingy|kind wealthy giving|Benevolent is not malevolent, generous is not stingy|Close to generous/Rich, generous or not/Means generous|OPPOSITES
prologue novel overture|opera|finale song curtain|A prologue opens a novel, an overture opens an opera|Closes the opera/Has no overture/Rises on the opera|OPENING PART
cartographer maps lexicographer|dictionaries|languages poems novels|A cartographer makes maps, a lexicographer dictionaries|Studied by linguists/Written by poets/Written by novelists|MAKER AND WORK
insomnia sleep amnesia|memory|dream forget brain|Insomnia is a loss of sleep, amnesia is a loss of memory|Comes with sleep/What amnesiacs do/The organ affected|WHAT IS LOST
arid desert humid|rainforest|ocean storm cloud|A desert is arid, a rainforest is humid|Water, not land/Weather, not a place/Floats in the sky|CLIMATE AND PLACE
germinate seed hatch|egg|wing nest feather|A seed germinates, an egg hatches|Used to fly/Where eggs hatch/Grows on a bird|HOW LIFE STARTS
mason stone carpenter|wood|hammer house saw|A mason works with stone, a carpenter with wood|A carpenter’s tool/What gets built/Cuts the wood|WORKER AND MATERIAL
pseudonym name counterfeit|money|fake crime bank|A pseudonym is a false name, a counterfeit is fake money|Means counterfeit/What faking money is/Where money is kept|WHAT IS FAKED
abdicate throne resign|office|letter boss quit|You abdicate a throne and resign from an office|A way to resign/Gets the letter/Means resign|GIVING IT UP
glacier ice dune|sand|desert wind heat|A glacier is made of ice, a dune is made of sand|Where dunes form/Shapes the dune/Not a material|ITS MATERIAL
herbivore plants carnivore|meat|teeth lion hunt|A herbivore eats plants, a carnivore eats meat|What it bites with/Is a carnivore/How it finds food|WHAT IT EATS
telescope stars microscope|cells|lenses light science|Telescopes show us stars, microscopes show us cells|Parts of a microscope/Helps you see them/What it is used in|WHAT IT SHOWS
oasis desert island|ocean|beach palm sand|An oasis is surrounded by desert, an island by ocean|The island’s edge/Grows on an island/Covers the beach|WHAT SURROUNDS IT
pupil eye aperture|camera|tripod photo flash|A pupil lets light into an eye, an aperture into a camera|Holds a camera still/What a camera makes/Adds light|WHERE LIGHT ENTERS
verdict jury diagnosis|doctor|patient illness hospital|A jury gives a verdict, a doctor gives a diagnosis|Receives a diagnosis/What is diagnosed/Where doctors work|WHO GIVES IT
cacophony sound stench|smell|nose garbage taste|A cacophony sounds nasty, a stench smells nasty|Picks up a stench/A source of a stench/Another sense|THE NASTY KIND
nocturnal night diurnal|day|dawn sleep owl|Nocturnal means active by night, diurnal active by day|Only the start of day/Not a time of day/Active by night|WHEN IT IS ACTIVE
sapling tree fawn|deer|forest antler grass|A sapling is a young tree, a fawn is a young deer|Where deer live/Grows on a deer/What deer eat|YOUNG AND GROWN
odometer distance chronometer|time|speed fuel watch|An odometer measures distance, a chronometer time|For a speedometer/For a fuel gauge/Also tells the time|WHAT IT MEASURES
mutiny ship coup|government|army king vote|A mutiny seizes a ship, a coup seizes a government|Often leads the coup/Can lose his power/The peaceful way|WHAT IT SEIZES
eulogy praise diatribe|criticism|speech funeral poem|A eulogy expresses praise, a diatribe criticism|A form it can take/Goes with a eulogy/Another form of text|WHAT IT EXPRESSES
archipelago islands constellation|stars|sky galaxy orbit|Islands form an archipelago, stars form a constellation|Where it is seen/A huge star system/A path in space|GROUP AND MEMBERS`,
  ],
  odd: [
    `apple banana cherry grape|carrot|Four are fruits. A carrot is a vegetable|Fruit
dog cat horse cow|eagle|Four are mammals. An eagle is a bird|Mammal
red blue green yellow|circle|Four are colors. A circle is a shape|Color
chair table sofa bed|apple|Four are furniture. An apple is a fruit|Furniture
piano guitar violin drum|hammer|Four make music. A hammer is a tool|Makes music
car bus train bicycle|house|Four are vehicles. A house stands still|Vehicle
january march july october|monday|Four are months. Monday is a day|Month
rose tulip daisy lily|oak|Four are flowers. An oak is a tree|Flower
shirt jacket sweater coat|boot|Four cover the upper body, a boot the foot|Upper body|A boot is worn on the foot
eye ear nose mouth|knee|Four are on the face. A knee is on the leg|On the face
milk juice water tea|bread|Four are drinks. Bread is food|Drink
spoon fork knife chopsticks|bowl|Four are eating tools. A bowl holds the food|Eating tool
paris london rome madrid|canada|Four are cities. Canada is a country|City
circle square triangle hexagon|cube|Four are flat shapes. A cube is solid|Flat shape
happy glad cheerful joyful|angry|Four are happy feelings. Angry is not|Happy feeling|Angry is a bad mood
two four six eight|nine|Four are even numbers. Nine is odd|Even number
hammer saw drill wrench|brick|Four are tools. A brick is not|Tool|A brick is for building`,
    `salmon trout shark cod|whale|Four are fish. A whale is a mammal|Fish
mercury venus mars jupiter|moon|Four are planets. The moon is not|Planet|The moon circles a planet
violin cello viola harp|trumpet|Four have strings. A trumpet has none|Has strings|A trumpet has no strings
oak maple pine birch|ivy|Four are trees. Ivy is a vine|Tree
sparrow eagle owl robin|bat|Four are birds. A bat is a mammal|Bird
triangle square pentagon hexagon|circle|Four have straight sides. A circle has none|Straight sides|A circle has no straight sides
inch foot yard mile|liter|Four measure length. A liter measures volume|Length
lion tiger leopard cheetah|wolf|Four are in the cat family. A wolf is not|Cat family|A wolf is in the dog family
ankle knee elbow wrist|shin|Four are joints. A shin is not|Joint|A shin is a bone, not a joint
brave bold daring fearless|timid|Four mean brave. Timid is the opposite|Means brave|Timid means easily scared
seven eleven thirteen seventeen|fifteen|Four are prime numbers. Fifteen is not|Prime number|Fifteen is 3 times 5, not prime
penguin ostrich emu kiwi|parrot|Four are birds that cannot fly. A parrot can|Cannot fly|A parrot can fly
whisper murmur mutter mumble|shout|Four are quiet ways to talk. A shout is loud|Quiet
rain snow hail sleet|wind|Four fall from the clouds. Wind does not|From the clouds|Wind blows, it does not fall
sad gloomy glum miserable|content|Four are sad feelings. Content is a good one|Sad feeling|Content means happy enough`,
    `copper iron silver gold|bronze|Four are elements. Bronze is an alloy|Element
saturn neptune uranus jupiter|mars|Four are giant planets. Mars is small and rocky|Giant planet
ant beetle bee wasp|spider|Four have six legs. A spider has eight|Six legs|A spider has eight legs
tomato cucumber pepper pumpkin|carrot|Four are fruits. A carrot is a root|Fruit
square rectangle rhombus parallelogram|trapezoid|Four have two parallel pairs, a trapezoid only one|Parallel pairs|Only one pair of sides is parallel
haiku sonnet limerick ode|novel|Four are poems. A novel is prose|Poem
ottawa canberra brasilia washington|sydney|Four are national capitals. Sydney is not|Capital|Sydney is not a capital
16 25 36 49|50|Four are square numbers. 50 is not|Square number|50 is not a square number
cube pyramid prism cuboid|sphere|Four have flat faces. A sphere has none|Flat faces|A sphere has no flat faces
whale dolphin seal walrus|shark|Four are mammals. A shark is a fish|Mammal
benevolent altruistic generous charitable|frugal|Four mean giving. Frugal means saving|Means giving
oxygen hydrogen nitrogen helium|water|Four are elements. Water is a compound|Element
elated jubilant ecstatic euphoric|serene|Four mean overjoyed. Serene means calm|Overjoyed
pluto ceres eris makemake|venus|Four are dwarf planets. Venus is a full planet|Dwarf planet
sonata concerto symphony fugue|sculpture|Four are pieces of music. A sculpture is not|Piece of music|A sculpture is not music`,
  ],
};
