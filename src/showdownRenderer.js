import { wrapText } from './dialogue.js';
import { drawText } from './font.js';
import { drawImageOnceLoaded } from './images.js';
import { GRASS, GREY, INK, PAPER, TEAL, WATER, YELLOW } from './palette.js';
import { drawShirt } from './shirtArt.js';
import { shirtWithId } from './shirts.js';
import { STATS } from './stats.js';
import { drawTextBox } from './textBox.js';

const STAGE = { width: 160, height: 100 };
const CHARACTER_WIDTH = 6;
const HORIZON = 38;
const MOWN_STRIPE_WIDTH = 16;
const PORTRAIT = { left: 38, top: 14, width: 84, height: 84 };
const HEADER_HEIGHT = 13;
const CARD_SHIRT = { left: 3, top: 19, size: 72 };
const STAT_LIST = { left: 77, top: 17, width: 80, rowHeight: 13 };
const PLAYER_SIDE = { left: 4, top: 15, width: 74 };
const RIVAL_SIDE = { left: 82, top: 15, width: 74 };
const SIDE_HEIGHT = 82;
const SIDE_SHIRT_SIZE = 66;

function fillBox(context, colour, left, top, width, height) {
  context.fillStyle = colour;
  context.fillRect(left, Math.round(top), width, Math.round(height));
}

function drawCentredText(context, text, left, width, top) {
  drawText(context, text, Math.round(left + (width - text.length * CHARACTER_WIDTH) / 2), top);
}

function drawPitch(context) {
  fillBox(context, WATER.lightest, 0, 0, STAGE.width, HORIZON);
  for (let left = 0; left < STAGE.width; left += MOWN_STRIPE_WIDTH) {
    const colour = (left / MOWN_STRIPE_WIDTH) % 2 === 0 ? GRASS.light : GRASS.lightest;
    fillBox(context, colour, left, HORIZON, MOWN_STRIPE_WIDTH, STAGE.height - HORIZON);
  }
  fillBox(context, PAPER, 0, HORIZON, STAGE.width, 1);
}

/** Enlarged on the sharp layer, where one and a half game pixels still land on whole screen pixels. */
function renderPortrait({ pixels, sharp, portraits }, { rivalProfile }) {
  drawPitch(pixels);
  sharp.save();
  sharp.imageSmoothingEnabled = false;
  drawImageOnceLoaded(sharp, portraits.get(rivalProfile.id), PORTRAIT);
  sharp.restore();
}

function drawTable(context, { score, rivalProfile }) {
  fillBox(context, TEAL.dark, 0, 0, STAGE.width, STAGE.height);
  fillBox(context, INK, 0, 0, STAGE.width, HEADER_HEIGHT);
  context.fillStyle = PAPER;
  const scoreline = `YOU ${score.player} v ${score.rival} ${rivalProfile.name}`;
  drawCentredText(context, scoreline, 0, STAGE.width, 3);
}

function drawStatRow(context, { name, value, colour }, index) {
  const top = STAT_LIST.top + index * STAT_LIST.rowHeight;
  fillBox(context, colour, STAT_LIST.left, top, STAT_LIST.width, STAT_LIST.rowHeight - 1);
  context.fillStyle = INK;
  drawText(context, name, STAT_LIST.left + 2, Math.round(top) + 3);
  const valueText = String(value);
  drawText(context, valueText, STAT_LIST.left + STAT_LIST.width - valueText.length * CHARACTER_WIDTH, Math.round(top) + 3);
}

/** @param colourOf the background colour for a stat's row */
function drawCard({ pixels, sharp, shirtArtwork }, copy, colourOf) {
  fillBox(pixels, TEAL.lightest, CARD_SHIRT.left, STAT_LIST.top, CARD_SHIRT.size, STATS.length * STAT_LIST.rowHeight - 1);
  drawShirt(sharp, shirtArtwork, shirtWithId(copy.shirtId), CARD_SHIRT);
  STATS.forEach((stat, index) => {
    drawStatRow(pixels, { name: stat.name, value: stat.valueOf(copy), colour: colourOf(stat) }, index);
  });
}

function describeRivalShirt({ isRivalCopyKnown, rivalCopy }) {
  return isRivalCopyKnown ? `v ${shirtWithId(rivalCopy.shirtId).nickname}` : 'v a mystery shirt';
}

function renderShirtChoice(layers, screen) {
  drawTable(layers.pixels, screen);
  drawCard(layers, screen.candidate, () => PAPER);
  drawTextBox(layers.pixels, [
    `< ${shirtWithId(screen.candidate.shirtId).nickname} >`,
    describeRivalShirt(screen.showdown),
    'Z: send it out',
  ]);
}

function renderStatChoice(layers, screen) {
  const { showdown, selectedStat } = screen;
  const colourOf = (stat) => {
    if (stat === selectedStat) return YELLOW;
    return showdown.canCall(stat) ? PAPER : GREY;
  };
  drawTable(layers.pixels, screen);
  drawCard(layers, showdown.playerCopy, colourOf);
  drawTextBox(layers.pixels, ['Your call! Pick a stat', describeRivalShirt(screen.showdown), `Z: call ${selectedStat.name}`]);
}

function renderRivalCall(layers, screen) {
  const { showdown, rivalStat, rivalProfile } = screen;
  drawTable(layers.pixels, screen);
  drawCard(layers, showdown.playerCopy, (stat) => (stat === rivalStat ? YELLOW : PAPER));
  drawTextBox(layers.pixels, [`${rivalProfile.name} calls`, `${rivalStat.name}!`, 'Z: show shirts']);
}

function drawSide({ pixels, sharp, shirtArtwork }, { copy, shownValue, isWinner }, side) {
  fillBox(pixels, isWinner ? YELLOW : TEAL.lightest, side.left, side.top, side.width, SIDE_HEIGHT);
  drawShirt(sharp, shirtArtwork, shirtWithId(copy.shirtId), {
    left: side.left + (side.width - SIDE_SHIRT_SIZE) / 2, top: side.top + 1, size: SIDE_SHIRT_SIZE,
  });
  pixels.fillStyle = INK;
  drawCentredText(pixels, String(shownValue), side.left, side.width, side.top + SIDE_HEIGHT - 11);
}

function renderComparison(layers, screen) {
  const { round, countProgress, isResultShown, resultText } = screen;
  const countUp = (value) => Math.round(value * countProgress);
  drawTable(layers.pixels, screen);
  drawSide(layers, {
    copy: round.playerCopy, shownValue: countUp(round.playerValue), isWinner: isResultShown && round.isPlayerWinner,
  }, PLAYER_SIDE);
  drawSide(layers, {
    copy: round.rivalCopy, shownValue: countUp(round.rivalValue), isWinner: isResultShown && !round.isPlayerWinner,
  }, RIVAL_SIDE);
  drawTextBox(layers.pixels, isResultShown ? wrapText(resultText) : [`${round.stat.name}...`]);
}

const PHASE_RENDERERS = {
  intro: renderPortrait,
  outro: renderPortrait,
  choosingShirt: renderShirtChoice,
  choosingStat: renderStatChoice,
  rivalCalling: renderRivalCall,
  comparing: renderComparison,
};

export function renderShowdown(layers, screen) {
  PHASE_RENDERERS[screen.phase](layers, screen);
}
