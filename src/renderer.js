import { renderKitBag } from './kitBagRenderer.js';
import { renderOffer } from './offerRenderer.js';
import { renderShowdown } from './showdownRenderer.js';
import { drawTextBox } from './textBox.js';
import { renderTrade } from './tradeRenderer.js';
import { renderTown } from './townRenderer.js';

const SCREEN_RENDERERS = { town: renderTown, offer: renderOffer, showdown: renderShowdown, trade: renderTrade, kitBag: renderKitBag };

/**
 * Both layers share the 160x144 coordinate system.
 * @param layers `pixels` for chunky pixel art, `sharp` for high-detail shirts above it, plus their loaded artwork
 */
export function render(layers, { screen, dialogue }) {
  layers.sharp.clearRect(0, 0, layers.sharp.canvas.width, layers.sharp.canvas.height);
  SCREEN_RENDERERS[screen.kind](layers, screen);
  if (dialogue.isOpen) drawTextBox(layers.pixels, dialogue.currentLines);
}
