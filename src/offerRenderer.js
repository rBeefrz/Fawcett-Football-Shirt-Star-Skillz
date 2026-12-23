import { formatChoices } from './choices.js';
import { drawText } from './font.js';
import { INK, PAPER } from './palette.js';
import { drawReveal } from './reveal.js';
import { drawTextBox } from './textBox.js';

const PURSE = { left: 2, top: 2, width: 29, height: 21 };

function drawPurse(context, pounds) {
  context.fillStyle = INK;
  context.fillRect(PURSE.left, PURSE.top, PURSE.width, PURSE.height);
  context.fillStyle = PAPER;
  drawText(context, 'HAVE', PURSE.left + 3, PURSE.top + 2);
  drawText(context, `£${pounds}`, PURSE.left + 3, PURSE.top + 11);
}

function describeOffer({ shirt, copy, price, choices, choiceIndex }) {
  return [`${shirt.name}  £${price}`, `${copy.condition}, ${shirt.rarity}`, formatChoices(choices, choiceIndex)];
}

export function renderOffer(layers, screen) {
  drawReveal(layers, screen.shirt, screen.revealProgress);
  drawPurse(layers.pixels, screen.game.progress.pounds);
  drawTextBox(layers.pixels, screen.isRevealed ? describeOffer(screen) : ["What's this?"]);
}
