import { formatChoices } from './choices.js';
import { drawReveal } from './reveal.js';
import { priceOf } from './shirts.js';
import { drawTextBox } from './textBox.js';

function describeOffer({ shirt, copy, choices, choiceIndex, game }) {
  return [
    shirt.name,
    `${copy.condition}, ${shirt.rarity}`,
    `${formatChoices(choices, choiceIndex)}  £${priceOf(copy)} of £${game.progress.pounds}`,
  ];
}

export function renderOffer(layers, screen) {
  drawReveal(layers, screen.shirt, screen.revealProgress);
  drawTextBox(layers.pixels, screen.isRevealed ? describeOffer(screen) : ["What's this?"]);
}
