import { formatChoices } from './choices.js';
import { wrapText } from './dialogue.js';
import { renderPortrait } from './portraits.js';
import { drawReveal, drawStage } from './reveal.js';
import { drawShirt } from './shirtArt.js';
import { shirtWithId } from './shirts.js';
import { drawTextBox } from './textBox.js';

const STAGE = { width: 160, height: 100 };
const GIVEN_SHIRT_SIZE = 52;

function renderOffering(layers, { shirt, request, choices, choiceIndex, revealProgress, isRevealed }) {
  drawReveal(layers, shirt, revealProgress);
  drawTextBox(layers.pixels, isRevealed
    ? [shirt.name, `Wants ${request.description}`, formatChoices(choices, choiceIndex)]
    : ['Is that...?']);
}

function drawGivenShirts({ sharp, shirtArtwork }, given) {
  const firstLeft = (STAGE.width - given.length * GIVEN_SHIRT_SIZE) / 2;
  given.forEach(({ shirtId }, index) => {
    drawShirt(sharp, shirtArtwork, shirtWithId(shirtId), {
      left: firstLeft + index * GIVEN_SHIRT_SIZE, top: (STAGE.height - GIVEN_SHIRT_SIZE) / 2, size: GIVEN_SHIRT_SIZE,
    });
  });
}

function renderConfirming(layers, { given, choices, choiceIndex }) {
  const names = given.map(({ shirtId }) => shirtWithId(shirtId).nickname).join(', ');
  drawStage(layers.pixels);
  drawGivenShirts(layers, given);
  drawTextBox(layers.pixels, [...wrapText(`Give ${names}?`), formatChoices(choices, choiceIndex)]);
}

const PHASE_RENDERERS = {
  intro: (layers) => renderPortrait(layers, 'trader'),
  offering: renderOffering,
  confirming: renderConfirming,
};

export function renderTrade(layers, screen) {
  PHASE_RENDERERS[screen.phase](layers, screen);
}
