import { drawImageOnceLoaded, loadImages } from './images.js';
import { artworkPathOf, SHIRTS } from './shirts.js';

export function loadShirtArtwork() {
  return loadImages(Object.fromEntries(SHIRTS.map((shirt) => [shirt.id, artworkPathOf(shirt)])));
}

export function drawShirt(context, artwork, shirt, { left, top, size }) {
  drawImageOnceLoaded(context, artwork.get(shirt.id), { left, top, width: size, height: size });
}
