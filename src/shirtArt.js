import { artworkPathOf, SHIRTS } from './shirts.js';

function loadArtwork(shirt) {
  const image = new Image();
  image.src = artworkPathOf(shirt);
  return image;
}

export function loadShirtArtwork() {
  return new Map(SHIRTS.map((shirt) => [shirt.id, loadArtwork(shirt)]));
}

export function drawShirt(context, artwork, shirt, { left, top, size }) {
  const image = artwork.get(shirt.id);
  const isLoaded = image.complete && image.naturalWidth > 0;
  if (isLoaded) context.drawImage(image, left, top, size, size);
}
