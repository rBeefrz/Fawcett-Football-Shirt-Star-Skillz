import {
  BLUE, BRICK, GRASS, INK, PAPER, PINK, PLASTER, RED, SAND, TEAL, WATER, WOOD, YELLOW,
} from './palette.js';

export const TILE_SIZE = 16;

/** Each tile is a list of [colour, x, y, width, height] rectangles, painted in order. */
const fill = (colour) => [colour, 0, 0, TILE_SIZE, TILE_SIZE];
const LAWN = [
  fill(GRASS.lightest),
  [GRASS.light, 3, 4, 1, 2], [GRASS.light, 5, 3, 1, 3], [GRASS.light, 11, 11, 1, 2], [GRASS.light, 13, 10, 1, 3],
];
const WALL = [fill(PLASTER.lightest), [PLASTER.light, 0, 7, 16, 1], [PLASTER.light, 0, 15, 16, 1]];
const FLOOR = [fill(WOOD.lightest), [WOOD.light, 0, 7, 16, 1], [WOOD.light, 0, 15, 16, 1], [WOOD.light, 5, 0, 1, 7], [WOOD.light, 12, 8, 1, 7]];

const TILE_ART = {
  '.': LAWN,
  ',': [fill(SAND.lightest), [SAND.light, 2, 3, 2, 1], [SAND.light, 10, 6, 2, 1], [SAND.light, 5, 12, 2, 1]],
  f: [...LAWN, [RED, 7, 6, 3, 3], [YELLOW, 8, 7, 1, 1], [PINK, 2, 10, 3, 3], [PAPER, 3, 11, 1, 1]],
  T: [
    fill(GRASS.lightest), [WOOD.darkest, 6, 12, 4, 4], [GRASS.darkest, 2, 2, 12, 10], [GRASS.darkest, 4, 0, 8, 13],
    [GRASS.dark, 3, 3, 10, 8], [GRASS.dark, 5, 1, 6, 11], [GRASS.light, 5, 3, 3, 2], [GRASS.light, 9, 7, 2, 1],
  ],
  R: [
    fill(BRICK.dark), [BRICK.light, 0, 1, 16, 1], [BRICK.light, 0, 9, 16, 1],
    [BRICK.darkest, 0, 0, 16, 1], [BRICK.darkest, 0, 8, 16, 1], [BRICK.darkest, 4, 0, 1, 8], [BRICK.darkest, 12, 8, 1, 8],
  ],
  W: WALL,
  O: [...WALL, [INK, 3, 3, 10, 10], [WATER.light, 4, 4, 8, 8], [WATER.lightest, 5, 5, 3, 3], [INK, 8, 4, 1, 8]],
  D: [...WALL, [INK, 2, 1, 12, 15], [BLUE, 3, 2, 10, 14], [YELLOW, 10, 9, 2, 2]],
  s: [...LAWN, [WOOD.darkest, 7, 11, 2, 5], [WOOD.darkest, 1, 2, 14, 10], [WOOD.lightest, 2, 3, 12, 8], [WOOD.dark, 4, 5, 8, 1], [WOOD.dark, 4, 8, 6, 1]],
  '~': [fill(WATER.dark), [WATER.light, 2, 4, 5, 1], [WATER.light, 10, 7, 4, 1], [WATER.light, 4, 12, 5, 1]],
  p: [fill(GRASS.dark), [GRASS.light, 0, 0, 8, 16]],
  n: [
    ...LAWN, [PLASTER.light, 4, 0, 1, 16], [PLASTER.light, 8, 0, 1, 16],
    [PLASTER.light, 0, 4, 14, 1], [PLASTER.light, 0, 10, 14, 1], [INK, 12, 0, 4, 16], [PAPER, 13, 0, 2, 16],
  ],
  b: [fill(SAND.lightest), [INK, 2, 10, 2, 5], [INK, 12, 10, 2, 5], [INK, 0, 4, 16, 7], [RED, 0, 5, 16, 5], [PAPER, 1, 5, 4, 5], [PAPER, 9, 5, 4, 5]],
  '#': [fill(TEAL.light), [TEAL.lightest, 0, 0, 16, 2], [TEAL.dark, 0, 12, 16, 3], [TEAL.darkest, 0, 15, 16, 1]],
  _: FLOOR,
  h: [
    ...FLOOR, [INK, 0, 2, 16, 1],
    [RED, 1, 4, 6, 3], [RED, 2, 7, 4, 6],
    [YELLOW, 9, 4, 6, 3], [YELLOW, 10, 7, 4, 6], [BLUE, 11, 4, 2, 9],
  ],
  k: [
    fill(WOOD.dark), [WOOD.darkest, 0, 7, 16, 1], [WOOD.darkest, 0, 15, 16, 1],
    [RED, 2, 2, 3, 5], [YELLOW, 6, 3, 3, 4], [TEAL.lightest, 11, 1, 2, 6], [PINK, 3, 10, 5, 5], [WATER.light, 10, 11, 4, 4],
  ],
  c: [fill(WOOD.light), [WOOD.lightest, 0, 0, 16, 9], [WOOD.darkest, 0, 9, 16, 1], [WOOD.dark, 0, 10, 16, 6]],
  m: [...FLOOR, [BRICK.darkest, 1, 3, 14, 10], [BRICK.light, 3, 5, 10, 6]],
};

export function drawTile(context, tile, left, top) {
  if (!(tile in TILE_ART)) throw new Error(`No art for tile "${tile}"`);
  for (const [colour, x, y, width, height] of TILE_ART[tile]) {
    context.fillStyle = colour;
    context.fillRect(left + x, top + y, width, height);
  }
}
