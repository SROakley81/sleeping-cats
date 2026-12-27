// Every word of the story, the clues and the hints.
import { birdsCanvas } from './rooms.js';

export const OPENING = [
  'Mrrp? It is very quiet in here. No paws on the stairs. No one asking for breakfast.',
  'Everybody is asleep. Everybody but me!',
  'There is a letter on that little table. I should read it.',
];
export const CLUES = {
  letter: { title: 'The Professor’s letter', text: 'Dear {name}, if you are reading this, my new Lullaby Machine has worked much too well. The whole house has nodded off. Each of my four friends guards a puzzle. Solve it, and that friend will wake and give you a bell. Hang all four bells on the great cat clock and ring them in the right order. Then come up and find me. Yours, very sleepily, Professor Tuppence.' },
  library: { title: 'Library: The Five China Cats', text: 'Five china cats sit in a row. They are fussy about their seats.', list: [
    'The pink cat sits exactly in the middle.',
    'The ginger cat will only sit at an end.',
    'The white cat sits right beside the ginger cat.',
    'The black cat sits right beside the pink cat.',
    'The blue cat sits somewhere to the left of the black cat.'] },
  kitchen: { title: 'Kitchen: Biscuit’s breakfast', text: 'Exactly 4 cups of milk. Not 3. Not 5. Biscuit always knows. The big jug holds 5 cups. The small jug holds 3 cups. The milk churn never runs out, and spare milk can go down the drain.' },
  music: { title: 'Music room: Birds on the wires', text: 'Out of the window, eight birds are sitting on five wires. The brass plate under the bells says: “The birds wrote this tune. Read it from left to right. High bird, high bell.”', image: () => birdsCanvas().toDataURL('image/png'), alt: 'Eight birds sitting on five wires' },
  moon: { title: 'Moon room: The moon garden', text: 'Turn the mirrors to bend the moonbeam. It must swim through all three crystal fish, and then reach the sleeping moonflower. Beams cannot pass through flower pots.' },
  inky: { title: 'Inky said', text: '“My bell never rings first, and it never rings last.”' },
  biscuit: { title: 'Biscuit said', text: '“My bell rings straight after Inky’s.”' },
  melody: { title: 'Melody said', text: '“My bell and Luna’s ring one straight after the other. I forget which of us goes first.”' },
  luna: { title: 'Luna said', text: '“My bell rings some time after Melody’s.”' },
  stars: { title: 'Observatory: The Great Cat', text: 'Draw the Great Cat in the stars. Go along every line once, and only once, without lifting your paw.' },
};
export const HINTS = {
  hall: ['There are four doors with lamps above them. An unlit lamp means a cat in that room is still asleep. Try any door you like.'],
  clock: ['Hang the bells on the clock. The four cats in the hall each know something about the order, so talk to all of them.', 'Two of the bells ring one straight after the other: first Inky, then Biscuit. Melody and Luna go together too, and Luna told you which of them is later. So you only have two pairs to put in order.', 'Inky never rings first. So Melody and Luna’s pair must come before Inky and Biscuit’s pair.', 'Ring Melody (pink note), Luna (blue moon), Inky (purple book), Biscuit (orange fish).'],
  library: ['Tap one china cat, then tap another, and they swap places. The rules are in the open book on the stand.', 'Start with the cat you are sure about: pink goes in the middle. Ginger takes one end, with white beside it. That leaves the two seats at the other end for blue and black.', 'Black must be beside pink, so blue is at an end. Blue is to the left of black, so blue has the left end.', 'From left to right: blue, black, pink, white, ginger.'],
  kitchen: ['Tap a jug to pick it up, then tap where the milk should go: the churn to fill it, the drain to empty it, the other jug, or the bowl.', 'You can make 2 cups. Fill the big jug, then pour it into the small jug until the small one is full. What is left in the big jug?', 'Keep those 2 cups. Empty the small jug, pour the 2 cups into it, and fill the big jug again. The small jug now has room for just 1 more cup.', 'Fill big. Big into small. Empty small. Big into small. Fill big. Big into small. The big jug now has 4. Pour it into the bowl.'],
  music: ['Look out of the window. The birds are not sitting just anywhere.', 'There are five wires and five bells. A bird on the lowest wire means the lowest bell. A bird on the top wire means the highest bell.', 'Counting bells from the lowest (1) to the highest (5), the first four birds are 3, 3, 4, 5.', 'Counting from the lowest bell: 3, 3, 4, 5, 5, 4, 3, 2.'],
  moon: ['Tap a mirror to turn it. The beam always bounces off at a right angle.', 'Try working backwards. Which mirror could send the beam into the flower, and which fish does it swim through on the way?', 'The first mirror should send the beam towards you, to the bottom edge of the garden. The next one sends it right, through the first fish.', 'You do not need every mirror. The beam goes: towards you, right along the bottom, up the right-hand side, left through the middle, up, then right along to the flower.'],
  stars: ['Tap a star to begin, then tap the next one along a line. Tap the star you just left to take back a step.', 'You can visit a star more than once, but not a line. Getting stuck usually means you closed a corner too early.', 'Try the outside first. Start at the left ear tip and go across the top of the head to the right ear tip.', 'Left ear tip, left ear corner, right ear corner, right ear tip, right cheek, right ear corner, right eye, nose, right cheek, chin, left cheek, left ear corner, left eye, nose, left cheek, left ear tip.'],
  done: ['You have solved this one. Have you found all nine toy mice? They hide on shelves, behind pots and in corners.'],
};
