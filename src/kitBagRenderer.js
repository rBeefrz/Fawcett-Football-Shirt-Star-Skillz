import { drawText } from './font.js';
import { KIT_BAG_COLUMNS } from './kitBagScreen.js';
import { INK, PAPER, TEAL, YELLOW } from './palette.js';
import { drawShirt } from './shirtArt.js';
import { resaleValueOf, SHIRTS } from './shirts.js';
import { drawTextBox } from './textBox.js';

const SCREEN = { width: 160, height: 144 };
const PREVIEW = { left: 4, top: 14, size: 84 };
const GRID = { left: 94, top: 14 };
const CELL = { width: 30, height: 17 };
const CELL_SHIRT_SIZE = 15;
const CELL_GAP = 1;

function cellAt(index) {
  return {
    left: GRID.left + (index % KIT_BAG_COLUMNS) * CELL.width,
    top: GRID.top + Math.floor(index / KIT_BAG_COLUMNS) * CELL.height,
  };
}

function drawHeader(context, progress) {
  context.fillStyle = PAPER;
  drawText(context, `KIT BAG ${progress.distinctShirtCount}/${SHIRTS.length}`, 4, 3);
  drawText(context, `£${progress.pounds}`, 124, 3);
}

function drawCell({ pixels, sharp, shirtArtwork }, shirt, { left, top, isSelected, isOwned }) {
  pixels.fillStyle = isSelected ? YELLOW : TEAL.light;
  pixels.fillRect(left, top, CELL.width - CELL_GAP, CELL.height - CELL_GAP);
  if (isOwned) {
    drawShirt(sharp, shirtArtwork, shirt, { left: left + (CELL.width - CELL_SHIRT_SIZE) / 2, top: top + 0.5, size: CELL_SHIRT_SIZE });
    return;
  }
  pixels.fillStyle = INK;
  drawText(pixels, '?', left + 12, top + 5);
}

function drawPreview({ pixels, sharp, shirtArtwork }, shirt, isOwned) {
  pixels.fillStyle = TEAL.lightest;
  pixels.fillRect(PREVIEW.left, PREVIEW.top, PREVIEW.size, PREVIEW.size);
  if (isOwned) {
    drawShirt(sharp, shirtArtwork, shirt, PREVIEW);
    return;
  }
  pixels.fillStyle = TEAL.dark;
  drawText(pixels, '?', PREVIEW.left + PREVIEW.size / 2 - 3, PREVIEW.top + PREVIEW.size / 2 - 4);
}

function describeSelection(shirt, copies) {
  if (copies.length === 0) return ['Not found yet.', 'Keep rummaging!', 'X: close'];
  const best = copies[copies.length - 1];
  const spareOption = copies.length > 1 ? `Z: sell 1 of ${copies.length}, £${resaleValueOf(copies[0])}` : 'X: close';
  return [shirt.club, `${best.condition}, ${shirt.rarity}`, spareOption];
}

export function renderKitBag(layers, { cursor, selectedShirt, game: { progress } }) {
  layers.pixels.fillStyle = TEAL.dark;
  layers.pixels.fillRect(0, 0, SCREEN.width, SCREEN.height);
  drawHeader(layers.pixels, progress);
  SHIRTS.forEach((shirt, index) => {
    const isOwned = progress.copiesOf(shirt.id).length > 0;
    drawCell(layers, shirt, { ...cellAt(index), isSelected: index === cursor, isOwned });
  });
  const copies = progress.copiesOf(selectedShirt.id);
  drawPreview(layers, selectedShirt, copies.length > 0);
  drawTextBox(layers.pixels, describeSelection(selectedShirt, copies));
}
