import { drawText } from './font.js';
import { INK, PAPER } from './palette.js';

const BOX = { left: 0, top: 100, width: 160, height: 44 };
const BORDER = 2;
const PADDING = 8;
const LINE_HEIGHT = 10;

export function drawTextBox(context, lines) {
  context.fillStyle = INK;
  context.fillRect(BOX.left, BOX.top, BOX.width, BOX.height);
  context.fillStyle = PAPER;
  context.fillRect(BOX.left + BORDER, BOX.top + BORDER, BOX.width - 2 * BORDER, BOX.height - 2 * BORDER);
  context.fillStyle = INK;
  lines.forEach((line, index) => {
    drawText(context, line, BOX.left + PADDING, BOX.top + PADDING + index * LINE_HEIGHT);
  });
}
