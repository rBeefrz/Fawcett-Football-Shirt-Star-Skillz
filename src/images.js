/** Starts loading every image; each can be drawn as soon as it arrives. */
export function loadImages(pathsByName) {
  return new Map(Object.entries(pathsByName).map(([name, path]) => {
    const image = new Image();
    image.src = path;
    return [name, image];
  }));
}

export function drawImageOnceLoaded(context, image, { left, top, width, height }) {
  const isLoaded = image.complete && image.naturalWidth > 0;
  if (isLoaded) context.drawImage(image, left, top, width, height);
}
