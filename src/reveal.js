import { PAPER, WATER } from './palette.js';
import { drawShirt } from './shirtArt.js';

const STAGE = { width: 160, height: 100 };
const STRIPE_HEIGHT = 5;
const SHIRT_SIZE = 96;
const SMALLEST_REVEAL_SCALE = 0.6;

export function drawStage(context) {
  for (let top = 0; top < STAGE.height; top += STRIPE_HEIGHT) {
    context.fillStyle = (top / STRIPE_HEIGHT) % 2 === 0 ? WATER.light : WATER.lightest;
    context.fillRect(0, top, STAGE.width, STRIPE_HEIGHT);
  }
}

function drawFadingFlash(context, revealProgress) {
  context.save();
  context.globalAlpha = 1 - revealProgress;
  context.fillStyle = PAPER;
  context.fillRect(0, 0, STAGE.width, STAGE.height);
  context.restore();
}

function drawArrivingShirt({ sharp, shirtArtwork }, shirt, revealProgress) {
  const size = SHIRT_SIZE * (SMALLEST_REVEAL_SCALE + (1 - SMALLEST_REVEAL_SCALE) * revealProgress);
  sharp.save();
  sharp.globalAlpha = revealProgress;
  drawShirt(sharp, shirtArtwork, shirt, { left: (STAGE.width - size) / 2, top: (STAGE.height - size) / 2, size });
  sharp.restore();
}

/** A shirt appearing out of a flash of light. Progress runs from 0 to 1. */
export function drawReveal(layers, shirt, revealProgress) {
  drawStage(layers.pixels);
  drawFadingFlash(layers.pixels, revealProgress);
  drawArrivingShirt(layers, shirt, revealProgress);
}
