import { PAPER, WATER } from './palette.js';
import { drawShirt } from './shirtArt.js';
import { priceOf } from './shirts.js';
import { drawTextBox } from './textBox.js';

const STAGE = { width: 160, height: 100 };
const STRIPE_HEIGHT = 5;
const SHIRT_SIZE = 96;
const SMALLEST_REVEAL_SCALE = 0.6;

function drawStage(context) {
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

function describeOffer({ shirt, copy, choices, choiceIndex, game }) {
  const options = choices.map((choice, index) => `${index === choiceIndex ? '>' : ' '}${choice}`).join(' ');
  return [
    shirt.club,
    `${copy.condition}, ${shirt.rarity}`,
    `${options}  £${priceOf(copy)} of £${game.progress.pounds}`,
  ];
}

export function renderOffer(layers, screen) {
  drawStage(layers.pixels);
  drawFadingFlash(layers.pixels, screen.revealProgress);
  drawArrivingShirt(layers, screen.shirt, screen.revealProgress);
  drawTextBox(layers.pixels, screen.isRevealed ? describeOffer(screen) : ["What's this?"]);
}
