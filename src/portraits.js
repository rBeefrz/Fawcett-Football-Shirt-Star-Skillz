import { drawImageOnceLoaded, loadImages } from './images.js';
import { GRASS, PAPER, WATER } from './palette.js';

export const PORTRAIT_PATHS = {
  tarquin: 'assets/portraits/rival.png',
  trader: 'assets/portraits/trader.png',
};

const SCENE = { width: 160, height: 100 };
const HORIZON = 38;
const MOWN_STRIPE_WIDTH = 16;
const PORTRAIT = { left: 38, top: 14, width: 84, height: 84 };

export function loadPortraits() {
  return loadImages(PORTRAIT_PATHS);
}

function drawPitch(context) {
  context.fillStyle = WATER.lightest;
  context.fillRect(0, 0, SCENE.width, HORIZON);
  for (let left = 0; left < SCENE.width; left += MOWN_STRIPE_WIDTH) {
    context.fillStyle = (left / MOWN_STRIPE_WIDTH) % 2 === 0 ? GRASS.light : GRASS.lightest;
    context.fillRect(left, HORIZON, MOWN_STRIPE_WIDTH, SCENE.height - HORIZON);
  }
  context.fillStyle = PAPER;
  context.fillRect(0, HORIZON, SCENE.width, 1);
}

/** Enlarged on the sharp layer, where one and a half game pixels still land on whole screen pixels. */
export function renderPortrait({ pixels, sharp, portraits }, name) {
  drawPitch(pixels);
  sharp.save();
  sharp.imageSmoothingEnabled = false;
  drawImageOnceLoaded(sharp, portraits.get(name), PORTRAIT);
  sharp.restore();
}
