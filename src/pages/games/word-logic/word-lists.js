/* ABOUT THIS FILE
   Word Logic's analogy and odd-one-out lists.
*/
/* ---------- Word Logic (verbal reasoning) ---------- */
// analogy: "a b c | answer | three distractors | the link, said of both pairs"; odd: "four that fit | odd one | why". Both are full sentences
// without the last period; an analogy's takes at most two lines on a phone (about 50 letters)
const VB_SRC = {
  analogy: [
    `hand glove foot|sock|hat ring toe|A glove is worn on a hand, a sock on a foot
bird nest bee|hive|honey wasp flower|A bird lives in a nest, a bee in a hive
puppy dog kitten|cat|mouse cub milk|A puppy is a young dog, a kitten is a young cat
hot cold up|down|high warm sky|Hot and cold are opposites. So are up and down
pen write knife|cut|fork sharp spoon|You write with a pen and cut with a knife
cow milk hen|egg|farm barn feather|A cow gives milk, a hen gives eggs
day night summer|winter|spring sun hot|Day and night are opposites. So are summer and winter
fish swim bird|fly|sing nest wing|A fish moves by swimming, a bird by flying
eye see ear|hear|sound nose head|You see with your eyes and hear with your ears
tree forest star|galaxy|sky moon night|Trees make up a forest, stars make up a galaxy
finger hand toe|foot|nail leg shoe|A finger is part of a hand, a toe is part of a foot
pilot plane captain|ship|sea harbor anchor|A pilot is in charge of a plane, a captain of a ship
wet dry full|empty|big glass water|Wet and dry are opposites. So are full and empty
teacher school doctor|hospital|nurse medicine patient|A teacher works in a school, a doctor in a hospital
bark dog meow|cat|mouse lion purr|A dog barks, a cat meows
car road train|track|station engine wheel|A car travels on a road, a train on a track
apple fruit carrot|vegetable|orange rabbit soup|An apple is a fruit, a carrot is a vegetable
window glass table|wood|chair leg kitchen|A window is made of glass, a table of wood
hungry eat tired|sleep|bed yawn work|When you are hungry you eat, when tired you sleep
fire hot snow|cold|white winter melt|Fire feels hot, snow feels cold
painter brush writer|pen|book paper word|A painter works with a brush, a writer with a pen
morning breakfast evening|dinner|lunch night moon|Morning is for breakfast, evening is for dinner
big large small|little|huge tall wide|Big means large, and small means little
fast quick happy|glad|sad funny smile|Fast means quick, and happy means glad
library books gallery|paintings|museum artist frame|A library holds books, a gallery holds paintings`,
    `author novel composer|symphony|piano orchestra conductor|An author writes a novel, a composer a symphony
thermometer temperature scale|weight|fish music height|A thermometer measures temperature, a scale weight
caterpillar butterfly tadpole|frog|lizard pond fish|A caterpillar becomes a butterfly, a tadpole a frog
oar boat pedal|bicycle|foot wheel car|Oars drive a boat, pedals drive a bicycle
wolf pack fish|school|water fin ocean|Wolves live in a pack, fish swim in a school
chapter book scene|play|actor stage curtain|A chapter is part of a book, a scene is part of a play
careless care fearless|fear|brave courage danger|Careless means without care, fearless without fear
drought water famine|food|hunger rain crop|A drought is a lack of water, a famine a lack of food
sculptor statue architect|building|city plan stone|A sculptor creates a statue, an architect a building
mile distance hour|time|clock speed minute|A mile is a unit of distance, an hour is a unit of time
stage actor canvas|painter|frame gallery color|An actor works on a stage, a painter on a canvas
seed tree egg|bird|nest shell yolk|A seed grows into a tree, an egg becomes a bird
flock sheep herd|cattle|farmer grass barn|Sheep form a flock, cattle form a herd
cup coffee vase|flowers|glass table shelf|A cup holds coffee, a vase holds flowers
whisper shout drizzle|downpour|rain cloud mist|Whispers grow to shouts, drizzles to downpours
tired exhausted happy|ecstatic|content smiling sad|Exhausted means very tired, ecstatic means very happy
pharmacy medicine bakery|bread|baker oven flour|A pharmacy sells medicine, a bakery sells bread
anchor ship root|plant|soil leaf branch|An anchor holds a ship in place, a root holds a plant
judge court referee|match|whistle player rule|A judge oversees a court, a referee oversees a match
petal flower page|book|paper ink word|A petal is part of a flower, a page is part of a book
hammer nail screwdriver|screw|glue wrench drill|A hammer drives in a nail, a screwdriver a screw
hour minute minute|second|clock time day|An hour is 60 minutes, a minute is 60 seconds
mute speak blind|see|deaf look eye|Mute means unable to speak, blind unable to see
novice expert apprentice|master|beginner teacher student|Novices become experts, apprentices masters`,
    `ephemeral permanent candid|guarded|honest frank open|Ephemeral is not permanent, candid is not guarded
loquacious talkative frugal|thrifty|wasteful rich poor|Loquacious means talkative, frugal means thrifty
benevolent malevolent generous|stingy|kind wealthy giving|Benevolent is not malevolent, generous is not stingy
prologue novel overture|opera|finale song curtain|A prologue opens a novel, an overture opens an opera
cartographer maps lexicographer|dictionaries|languages poems novels|A cartographer makes maps, a lexicographer dictionaries
insomnia sleep amnesia|memory|dream forget brain|Insomnia is a loss of sleep, amnesia is a loss of memory
arid desert humid|rainforest|ocean storm cloud|A desert is arid, a rainforest is humid
germinate seed hatch|egg|wing nest feather|A seed germinates, an egg hatches
mason stone carpenter|wood|hammer house saw|A mason works with stone, a carpenter with wood
pseudonym name counterfeit|money|fake crime bank|A pseudonym is a false name, a counterfeit is fake money
abdicate throne resign|office|letter boss quit|You abdicate a throne and resign from an office
glacier ice dune|sand|desert wind heat|A glacier is made of ice, a dune is made of sand
herbivore plants carnivore|meat|teeth lion hunt|A herbivore eats plants, a carnivore eats meat
telescope stars microscope|cells|lenses light science|Telescopes show us stars, microscopes show us cells
oasis desert island|ocean|beach palm sand|An oasis is surrounded by desert, an island by ocean
pupil eye aperture|camera|tripod photo flash|A pupil lets light into an eye, an aperture into a camera
verdict jury diagnosis|doctor|patient illness hospital|A jury gives a verdict, a doctor gives a diagnosis
cacophony sound stench|smell|nose garbage taste|A cacophony sounds nasty, a stench smells nasty
nocturnal night diurnal|day|dawn sleep owl|Nocturnal means active by night, diurnal active by day
sapling tree fawn|deer|forest antler grass|A sapling is a young tree, a fawn is a young deer
odometer distance chronometer|time|speed fuel watch|An odometer measures distance, a chronometer time
mutiny ship coup|government|army king vote|A mutiny seizes a ship, a coup seizes a government
eulogy praise diatribe|criticism|speech funeral poem|A eulogy expresses praise, a diatribe criticism
archipelago islands constellation|stars|sky galaxy orbit|Islands form an archipelago, stars form a constellation`,
  ],
  odd: [
    `apple banana cherry grape|carrot|A carrot is a vegetable
dog cat horse cow|eagle|An eagle is a bird
red blue green yellow|circle|A circle is a shape, not a color
chair table sofa bed|apple|An apple is not furniture
piano guitar violin drum|hammer|A hammer is not an instrument
car bus train bicycle|house|A house is not a vehicle
january march july october|monday|Monday is a day, not a month
rose tulip daisy lily|oak|An oak is a tree
shirt jacket sweater coat|boot|A boot is worn on the foot
eye ear nose mouth|knee|A knee is not on the face
milk juice water tea|bread|Bread is not a drink
spoon fork knife chopsticks|bowl|A bowl is not something you eat with
paris london rome madrid|canada|Canada is a country, not a city
circle square triangle hexagon|cube|A cube is solid, not flat
happy glad cheerful joyful|angry|Anger is not a happy feeling
two four six eight|nine|Nine is odd
hammer saw drill wrench|brick|A brick is not a tool`,
    `salmon trout shark cod|whale|A whale is a mammal, not a fish
mercury venus mars jupiter|moon|The moon is not a planet
violin cello viola harp|trumpet|A trumpet has no strings
oak maple pine birch|ivy|Ivy is a vine, not a tree
sparrow eagle owl robin|bat|A bat is a mammal, not a bird
triangle square pentagon hexagon|circle|A circle has no straight sides
inch foot yard mile|liter|A liter measures volume, not length
lion tiger leopard cheetah|wolf|A wolf is not a cat
ankle knee elbow wrist|shin|A shin is not a joint
brave bold daring fearless|timid|Timid is the opposite of brave
seven eleven thirteen seventeen|fifteen|Fifteen is not prime
penguin ostrich emu kiwi|parrot|A parrot can fly
whisper murmur mutter mumble|shout|Shouting is loud, the others are quiet
rain snow hail sleet|wind|Wind is not precipitation
sad gloomy glum miserable|content|Content is a good feeling`,
    `copper iron silver gold|bronze|Bronze is an alloy, not an element
saturn neptune uranus jupiter|mars|Mars is small and rocky, not a giant
ant beetle bee wasp|spider|A spider has eight legs, not six
tomato cucumber pepper pumpkin|carrot|A carrot is a root, not a fruit
square rectangle rhombus parallelogram|trapezoid|A trapezoid has only one pair of parallel sides
haiku sonnet limerick ode|novel|A novel is prose, not poetry
ottawa canberra brasilia washington|sydney|Sydney is not a national capital
16 25 36 49|50|50 is not a square number
cube pyramid prism cuboid|sphere|A sphere has no flat faces
whale dolphin seal walrus|shark|A shark is a fish, not a mammal
benevolent altruistic generous charitable|frugal|Frugal means saving, not giving
oxygen hydrogen nitrogen helium|water|Water is a compound, not an element
elated jubilant ecstatic euphoric|serene|Serene means calm, not overjoyed
pluto ceres eris makemake|venus|Venus is not a dwarf planet
sonata concerto symphony fugue|sculpture|Sculpture is not music`,
  ],
};
