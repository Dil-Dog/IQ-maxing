/* ABOUT THIS FILE
   Word Logic's analogy and odd-one-out lists.
*/
/* ---------- Word Logic (verbal reasoning) ---------- */
// analogy: "a b c | answer | three distractors | the link, said of both pairs | what every distractor fails, for the key you picked"
// (left out where one of the three could be argued: then the key says "Not quite"). odd: "four that fit | odd one | what the four share and what the
// odd one is | the shared thing in a word or two, for their plates". The sentences leave out the last period and take at most two lines on a phone
// (about 50 letters); the last part fits a key: at most 21 letters
const VB_SRC = {
  analogy: [
    `hand glove foot|sock|hat ring toe|A glove is worn on a hand, a sock on a foot|Not worn on a foot
bird nest bee|hive|honey wasp flower|A bird lives in a nest, a bee in a hive|Not a bee’s home
puppy dog kitten|cat|mouse cub milk|A puppy is a young dog, a kitten is a young cat|Not a grown kitten
hot cold up|down|high warm sky|Hot and cold are opposites. So are up and down|Not the opposite
pen write knife|cut|fork sharp spoon|You write with a pen and cut with a knife|Not what a knife does
cow milk hen|egg|farm barn feather|A cow gives milk, a hen gives eggs|Not food from a hen
day night summer|winter|spring sun hot|Day and night are opposites. So are summer and winter|Not the opposite
fish swim bird|fly|sing nest wing|A fish moves by swimming, a bird by flying|Not a way to move
eye see ear|hear|sound nose head|You see with your eyes and hear with your ears|Not what ears do
tree forest star|galaxy|sky moon night|Trees make up a forest, stars make up a galaxy|Not a group of stars
finger hand toe|foot|nail leg shoe|A finger is part of a hand, a toe is part of a foot
pilot plane captain|ship|sea harbor anchor|A pilot is in charge of a plane, a captain of a ship|Not a craft to steer
wet dry full|empty|big glass water|Wet and dry are opposites. So are full and empty|Not the opposite
teacher school doctor|hospital|nurse medicine patient|A teacher works in a school, a doctor in a hospital|Not a place to work
bark dog meow|cat|mouse lion purr|A dog barks, a cat meows|Does not meow
car road train|track|station engine wheel|A car travels on a road, a train on a track|Not a path for trains
apple fruit carrot|vegetable|orange rabbit soup|An apple is a fruit, a carrot is a vegetable|Not a food group
window glass table|wood|chair leg kitchen|A window is made of glass, a table of wood|Not a material
hungry eat tired|sleep|bed yawn work|When you are hungry you eat, when tired you sleep
fire hot snow|cold|white winter melt|Fire feels hot, snow feels cold|Not how snow feels
painter brush writer|pen|book paper word|A painter works with a brush, a writer with a pen|Not a writing tool
morning breakfast evening|dinner|lunch night moon|Morning is for breakfast, evening is for dinner|Not the evening meal
big large small|little|huge tall wide|Big means large, and small means little|Does not mean small
fast quick happy|glad|sad funny smile|Fast means quick, and happy means glad|Does not mean happy
library books gallery|paintings|museum artist frame|A library holds books, a gallery holds paintings|Not the art it shows`,
    `author novel composer|symphony|piano orchestra conductor|An author writes a novel, a composer a symphony|Not a written work
thermometer temperature scale|weight|fish music height|A thermometer measures temperature, a scale weight|Not read off a scale
caterpillar butterfly tadpole|frog|lizard pond fish|A caterpillar becomes a butterfly, a tadpole a frog|Not a grown tadpole
oar boat pedal|bicycle|foot wheel car|Oars drive a boat, pedals drive a bicycle|Not a pedaled vehicle
wolf pack fish|school|water fin ocean|Wolves live in a pack, fish swim in a school|Not a group of fish
chapter book scene|play|actor stage curtain|A chapter is part of a book, a scene is part of a play|Not made of scenes
careless care fearless|fear|brave courage danger|Careless means without care, fearless without fear|Not what is missing
drought water famine|food|hunger rain crop|A drought is a lack of water, a famine a lack of food
sculptor statue architect|building|city plan stone|A sculptor creates a statue, an architect a building
mile distance hour|time|clock speed minute|A mile is a unit of distance, an hour is a unit of time|Not measured in hours
stage actor canvas|painter|frame gallery color|An actor works on a stage, a painter on a canvas|Not a canvas artist
seed tree egg|bird|nest shell yolk|A seed grows into a tree, an egg becomes a bird|Not what hatches
flock sheep herd|cattle|farmer grass barn|Sheep form a flock, cattle form a herd|Not animals in a herd
cup coffee vase|flowers|glass table shelf|A cup holds coffee, a vase holds flowers|Not what a vase holds
whisper shout drizzle|downpour|rain cloud mist|Whispers grow to shouts, drizzles to downpours|Not a heavy rain
tired exhausted happy|ecstatic|content smiling sad|Exhausted means very tired, ecstatic means very happy|Not the stronger word
pharmacy medicine bakery|bread|baker oven flour|A pharmacy sells medicine, a bakery sells bread|Not a bakery’s goods
anchor ship root|plant|soil leaf branch|An anchor holds a ship in place, a root holds a plant
judge court referee|match|whistle player rule|A judge oversees a court, a referee oversees a match|Not run by a referee
petal flower page|book|paper ink word|A petal is part of a flower, a page is part of a book|Not made of pages
hammer nail screwdriver|screw|glue wrench drill|A hammer drives in a nail, a screwdriver a screw|Not what it drives in
hour minute minute|second|clock time day|An hour is 60 minutes, a minute is 60 seconds|Not part of a minute
mute speak blind|see|deaf look eye|Mute means unable to speak, blind unable to see
novice expert apprentice|master|beginner teacher student|Novices become experts, apprentices masters`,
    `ephemeral permanent candid|guarded|honest frank open|Ephemeral is not permanent, candid is not guarded|Not the opposite
loquacious talkative frugal|thrifty|wasteful rich poor|Loquacious means talkative, frugal means thrifty|Does not mean frugal
benevolent malevolent generous|stingy|kind wealthy giving|Benevolent is not malevolent, generous is not stingy|Not the opposite
prologue novel overture|opera|finale song curtain|A prologue opens a novel, an overture opens an opera|Has no overture
cartographer maps lexicographer|dictionaries|languages poems novels|A cartographer makes maps, a lexicographer dictionaries|Not what they make
insomnia sleep amnesia|memory|dream forget brain|Insomnia is a loss of sleep, amnesia is a loss of memory|Not what is lost
arid desert humid|rainforest|ocean storm cloud|A desert is arid, a rainforest is humid|Not a humid land
germinate seed hatch|egg|wing nest feather|A seed germinates, an egg hatches|Does not hatch
mason stone carpenter|wood|hammer house saw|A mason works with stone, a carpenter with wood|Not the raw material
pseudonym name counterfeit|money|fake crime bank|A pseudonym is a false name, a counterfeit is fake money|Not what is faked
abdicate throne resign|office|letter boss quit|You abdicate a throne and resign from an office|Not a post to leave
glacier ice dune|sand|desert wind heat|A glacier is made of ice, a dune is made of sand|Not a dune’s material
herbivore plants carnivore|meat|teeth lion hunt|A herbivore eats plants, a carnivore eats meat|Not a type of food
telescope stars microscope|cells|lenses light science|Telescopes show us stars, microscopes show us cells|Not what it magnifies
oasis desert island|ocean|beach palm sand|An oasis is surrounded by desert, an island by ocean
pupil eye aperture|camera|tripod photo flash|A pupil lets light into an eye, an aperture into a camera|Has no aperture
verdict jury diagnosis|doctor|patient illness hospital|A jury gives a verdict, a doctor gives a diagnosis|Does not diagnose
cacophony sound stench|smell|nose garbage taste|A cacophony sounds nasty, a stench smells nasty|Not what a stench is
nocturnal night diurnal|day|dawn sleep owl|Nocturnal means active by night, diurnal active by day|Not when it is active
sapling tree fawn|deer|forest antler grass|A sapling is a young tree, a fawn is a young deer|Not a grown fawn
odometer distance chronometer|time|speed fuel watch|An odometer measures distance, a chronometer time|Not what it measures
mutiny ship coup|government|army king vote|A mutiny seizes a ship, a coup seizes a government
eulogy praise diatribe|criticism|speech funeral poem|A eulogy expresses praise, a diatribe criticism|Not what it expresses
archipelago islands constellation|stars|sky galaxy orbit|Islands form an archipelago, stars form a constellation|Not what forms one`,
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
shirt jacket sweater coat|boot|Four cover the upper body, a boot the foot|Upper body
eye ear nose mouth|knee|Four are on the face. A knee is on the leg|On the face
milk juice water tea|bread|Four are drinks. Bread is food|Drink
spoon fork knife chopsticks|bowl|Four are eating tools. A bowl holds the food|Eating tool
paris london rome madrid|canada|Four are cities. Canada is a country|City
circle square triangle hexagon|cube|Four are flat shapes. A cube is solid|Flat shape
happy glad cheerful joyful|angry|Four are happy feelings. Angry is not|Happy feeling
two four six eight|nine|Four are even numbers. Nine is odd|Even number
hammer saw drill wrench|brick|Four are tools. A brick is not|Tool`,
    `salmon trout shark cod|whale|Four are fish. A whale is a mammal|Fish
mercury venus mars jupiter|moon|Four are planets. The moon is not|Planet
violin cello viola harp|trumpet|Four have strings. A trumpet has none|Has strings
oak maple pine birch|ivy|Four are trees. Ivy is a vine|Tree
sparrow eagle owl robin|bat|Four are birds. A bat is a mammal|Bird
triangle square pentagon hexagon|circle|Four have straight sides. A circle has none|Straight sides
inch foot yard mile|liter|Four measure length. A liter measures volume|Length
lion tiger leopard cheetah|wolf|Four are in the cat family. A wolf is not|Cat family
ankle knee elbow wrist|shin|Four are joints. A shin is not|Joint
brave bold daring fearless|timid|Four mean brave. Timid is the opposite|Means brave
seven eleven thirteen seventeen|fifteen|Four are prime numbers. Fifteen is not|Prime number
penguin ostrich emu kiwi|parrot|Four are birds that cannot fly. A parrot can|Cannot fly
whisper murmur mutter mumble|shout|Four are quiet ways to talk. A shout is loud|Quiet
rain snow hail sleet|wind|Four fall from the clouds. Wind does not|From the clouds
sad gloomy glum miserable|content|Four are sad feelings. Content is a good one|Sad feeling`,
    `copper iron silver gold|bronze|Four are elements. Bronze is an alloy|Element
saturn neptune uranus jupiter|mars|Four are giant planets. Mars is small and rocky|Giant planet
ant beetle bee wasp|spider|Four have six legs. A spider has eight|Six legs
tomato cucumber pepper pumpkin|carrot|Four are fruits. A carrot is a root|Fruit
square rectangle rhombus parallelogram|trapezoid|Four have two parallel pairs, a trapezoid only one|Parallel pairs
haiku sonnet limerick ode|novel|Four are poems. A novel is prose|Poem
ottawa canberra brasilia washington|sydney|Four are national capitals. Sydney is not|Capital
16 25 36 49|50|Four are square numbers. 50 is not|Square number
cube pyramid prism cuboid|sphere|Four have flat faces. A sphere has none|Flat faces
whale dolphin seal walrus|shark|Four are mammals. A shark is a fish|Mammal
benevolent altruistic generous charitable|frugal|Four mean giving. Frugal means saving|Means giving
oxygen hydrogen nitrogen helium|water|Four are elements. Water is a compound|Element
elated jubilant ecstatic euphoric|serene|Four mean overjoyed. Serene means calm|Overjoyed
pluto ceres eris makemake|venus|Four are dwarf planets. Venus is a full planet|Dwarf planet
sonata concerto symphony fugue|sculpture|Four are pieces of music. A sculpture is not|Piece of music`,
  ],
};
