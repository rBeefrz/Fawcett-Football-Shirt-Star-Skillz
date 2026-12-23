import { drawText } from './font.js';
import { drawImageOnceLoaded, loadImages } from './images.js';
import { INK } from './palette.js';
import { TILE_SIZE } from './tiles.js';

/** Sizes are in tiles. A sign's position is in pixels from the building's top left. */
export const BUILDINGS = {
  home: { path: 'assets/buildings/player-home.png', width: 5, height: 4, signs: [] },
  charityShop: {
    path: 'assets/buildings/charity-shop-front.png',
    width: 6,
    height: 4,
    signs: [{ text: '2ND HALF', left: 24, top: 28 }],
  },
};

export function loadBuildingArtwork() {
  return loadImages(Object.fromEntries(Object.entries(BUILDINGS).map(([name, { path }]) => [name, path])));
}

export function drawBuilding(context, artwork, name, { left, top }) {
  const { width, height, signs } = BUILDINGS[name];
  drawImageOnceLoaded(context, artwork.get(name), {
    left, top, width: width * TILE_SIZE, height: height * TILE_SIZE,
  });
  context.fillStyle = INK;
  for (const sign of signs) drawText(context, sign.text, left + sign.left, top + sign.top);
}
