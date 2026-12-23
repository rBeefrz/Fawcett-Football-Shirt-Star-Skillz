import { BLUE, GRASS, GREY, INK, PAPER, PINK, PURPLE, RED, SKIN, WOOD, YELLOW } from './palette.js';
import { TILE_SIZE } from './tiles.js';

const mirrorRow = (row) => [...row].reverse().join('');
const completeSymmetricRow = (leftHalf) => leftHalf + mirrorRow(leftHalf);

const FRONT = [
  '........', '.....ooo', '....ohhh', '...ohhhh', '...ohhhh', '...ossss', '...ososs', '...ossss',
  '....osss', '...okkkk', '..okkkkk', '..oskkkk', '...ollll', '...oolll', '....ollo', '....ooo.',
].map(completeSymmetricRow);

const BACK = [
  '........', '.....ooo', '....ohhh', '...ohhhh', '...ohhhh', '...ohhhh', '...ohhhh', '...oshhh',
  '....osss', '...okkkk', '..okkkkk', '..oskkkk', '...ollll', '...oolll', '....ollo', '....ooo.',
].map(completeSymmetricRow);

const LEFT = [
  '................', '.....oooooo.....', '....ohhhhhho....', '...ohhhhhhhho...',
  '..oohhhhhhhho...', '...ossshhhhho...', '...ososssshho...', '...osssssssso...',
  '....ossssoo.....', '.....okkkko.....', '....okkkkkko....', '....okksskko....',
  '....ookkkkoo....', '.....ollllo.....', '.....ollllo.....', '.....oooooo.....',
];

const POSES = { down: FRONT, up: BACK, left: LEFT, right: LEFT.map(mirrorRow) };

/** Colours for (o)utline, (h)air or hat, (s)kin, (k)it and (l)egs. */
const LOOKS = {
  player: { o: INK, h: RED, s: SKIN, k: BLUE, l: PAPER },
  elder: { o: INK, h: GREY, s: SKIN, k: GRASS.dark, l: WOOD.dark },
  kid: { o: INK, h: WOOD.dark, s: SKIN, k: YELLOW, l: BLUE },
  rival: { o: INK, h: YELLOW, s: SKIN, k: PURPLE, l: PAPER },
  trader: { o: INK, h: WOOD.darkest, s: SKIN, k: WOOD.dark, l: INK },
  clerk: { o: INK, h: INK, s: SKIN, k: RED, l: GREY },
  shopkeeper: { o: INK, h: WOOD.light, s: SKIN, k: PINK, l: GREY },
};

export function drawCharacter(context, { look, facing }, left, top) {
  for (let y = 0; y < TILE_SIZE; y++) {
    for (let x = 0; x < TILE_SIZE; x++) {
      const part = POSES[facing][y][x];
      if (part === '.') continue;
      context.fillStyle = LOOKS[look][part];
      context.fillRect(left + x, top + y, 1, 1);
    }
  }
}
