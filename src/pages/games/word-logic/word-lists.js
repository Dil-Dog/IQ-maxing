/* ABOUT THIS FILE
   Word Logic's analogy and odd-one-out lists.
*/
/* ---------- Word Logic (verbal reasoning) ---------- */
// analogy: "a b c | answer | three distractors | the link"; odd: "four that fit | odd one | why"
const VB_SRC = {
  analogy: [
    `hand glove foot|sock|hat ring toe|worn on
bird nest bee|hive|honey wasp flower|lives in
puppy dog kitten|cat|mouse cub milk|young of
hot cold up|down|high warm sky|opposites
pen write knife|cut|fork sharp spoon|used to
cow milk hen|egg|farm barn feather|produces
day night summer|winter|spring sun hot|opposites
fish swim bird|fly|sing nest wing|moves by
eye see ear|hear|sound nose head|sense of
tree forest star|galaxy|sky moon night|many make up
finger hand toe|foot|nail leg shoe|part of
pilot plane captain|ship|sea harbor anchor|in charge of
wet dry full|empty|big glass water|opposites
teacher school doctor|hospital|nurse medicine patient|works in
bark dog meow|cat|mouse lion purr|sound made by
car road train|track|station engine wheel|travels on
apple fruit carrot|vegetable|orange rabbit soup|kind of
window glass table|wood|chair leg kitchen|made of
hungry eat tired|sleep|bed yawn work|what you need
fire hot snow|cold|white winter melt|feels
painter brush writer|pen|book paper word|tool of
morning breakfast evening|dinner|lunch night moon|meal of
big large small|little|huge tall wide|same meaning
fast quick happy|glad|sad funny smile|same meaning
library books gallery|paintings|museum artist frame|holds`,
    `author novel composer|symphony|piano orchestra conductor|creates
thermometer temperature scale|weight|fish music height|measures
caterpillar butterfly tadpole|frog|lizard pond fish|grows into
oar boat pedal|bicycle|foot wheel car|drives
wolf pack fish|school|water fin ocean|group of them
chapter book scene|play|actor stage curtain|part of
careless care fearless|fear|brave courage danger|without
drought water famine|food|hunger rain crop|a lack of
sculptor statue architect|building|city plan stone|makes
mile distance hour|time|clock speed minute|unit of
stage actor canvas|painter|frame gallery color|works on
seed tree egg|bird|nest shell yolk|becomes
flock sheep herd|cattle|farmer grass barn|group of
cup coffee vase|flowers|glass table shelf|holds
whisper shout drizzle|downpour|rain cloud mist|mild vs. extreme
tired exhausted happy|ecstatic|content smiling sad|extreme of
pharmacy medicine bakery|bread|baker oven flour|sells
anchor ship root|plant|soil leaf branch|holds in place
judge court referee|match|whistle player rule|oversees
petal flower page|book|paper ink word|part of
hammer nail screwdriver|screw|glue wrench drill|drives in
hour minute minute|second|clock time day|made of 60
mute speak blind|see|deaf look eye|unable to
novice expert apprentice|master|beginner teacher student|grows into`,
    `ephemeral permanent candid|guarded|honest frank open|opposites
loquacious talkative frugal|thrifty|wasteful rich poor|same meaning
benevolent malevolent generous|stingy|kind wealthy giving|opposites
prologue novel overture|opera|finale song curtain|opens
cartographer maps lexicographer|dictionaries|languages poems novels|compiles
insomnia sleep amnesia|memory|dream forget brain|loss of
arid desert humid|rainforest|ocean storm cloud|climate of
germinate seed hatch|egg|wing nest feather|what does it
mason stone carpenter|wood|hammer house saw|works with
pseudonym name counterfeit|money|fake crime bank|a false
abdicate throne resign|office|letter boss quit|give up
glacier ice dune|sand|desert wind heat|made of
herbivore plants carnivore|meat|teeth lion hunt|eats
telescope stars microscope|cells|lenses light science|used to see
oasis desert island|ocean|beach palm sand|surrounded by
pupil eye aperture|camera|tripod photo flash|opening of
verdict jury diagnosis|doctor|patient illness hospital|given by
cacophony sound stench|smell|nose garbage taste|unpleasant
nocturnal night diurnal|day|dawn sleep owl|active by
sapling tree fawn|deer|forest antler grass|young of
odometer distance chronometer|time|speed fuel watch|measures
mutiny ship coup|government|army king vote|overthrow of
eulogy praise diatribe|criticism|speech funeral poem|expresses
archipelago islands constellation|stars|sky galaxy orbit|group of`,
  ],
  odd: [
    `apple banana cherry grape|carrot|is a vegetable
dog cat horse cow|eagle|is a bird
red blue green yellow|circle|is a shape, not a color
chair table sofa bed|apple|is not furniture
piano guitar violin drum|hammer|is not an instrument
car bus train bicycle|house|is not a vehicle
january march july october|monday|is a day, not a month
rose tulip daisy lily|oak|is a tree
shirt jacket sweater coat|boot|is worn on the feet
eye ear nose mouth|knee|is not on the face
milk juice water tea|bread|is not a drink
spoon fork knife chopsticks|bowl|is a dish, not something you eat with
paris london rome madrid|canada|is a country, not a city
circle square triangle hexagon|cube|is solid, not flat
happy glad cheerful joyful|angry|is not a happy feeling
two four six eight|nine|is odd
hammer saw drill wrench|brick|is not a tool`,
    `salmon trout shark cod|whale|is a mammal, not a fish
mercury venus mars jupiter|moon|is not a planet
violin cello viola harp|trumpet|has no strings
oak maple pine birch|ivy|is a vine, not a tree
sparrow eagle owl robin|bat|is a mammal, not a bird
triangle square pentagon hexagon|circle|has no straight sides
inch foot yard mile|liter|measures volume, not length
lion tiger leopard cheetah|wolf|is not a cat
ankle knee elbow wrist|shin|is not a joint
brave bold daring fearless|timid|means the opposite
seven eleven thirteen seventeen|fifteen|is not prime
penguin ostrich emu kiwi|parrot|can fly
whisper murmur mutter mumble|shout|is loud
rain snow hail sleet|wind|is not precipitation
sad gloomy glum miserable|content|is a good feeling`,
    `copper iron silver gold|bronze|is an alloy, not an element
saturn neptune uranus jupiter|mars|is a small rocky planet, the rest are giants
ant beetle bee wasp|spider|has eight legs, not six
tomato cucumber pepper pumpkin|carrot|is a root, the rest are fruits
square rectangle rhombus parallelogram|trapezoid|has only one pair of parallel sides
haiku sonnet limerick ode|novel|is prose, not poetry
ottawa canberra brasilia washington|sydney|is not a capital
16 25 36 49|50|is not a square number
cube pyramid prism cuboid|sphere|has no flat faces
whale dolphin seal walrus|shark|is a fish, not a mammal
benevolent altruistic generous charitable|frugal|is about saving, not giving
oxygen hydrogen nitrogen helium|water|is a compound, not an element
elated jubilant ecstatic euphoric|serene|is calm, not overjoyed
pluto ceres eris makemake|venus|is a planet, not a dwarf planet
sonata concerto symphony fugue|sculpture|is not music`,
  ],
};
