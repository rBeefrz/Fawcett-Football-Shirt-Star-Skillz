import { loadBuildingArtwork } from './buildings.js';
import { Game } from './game.js';
import { Keyboard } from './input.js';
import { MAPS, START } from './maps.js';
import { render } from './renderer.js';
import { loadPortraits } from './portraits.js';
import { loadShirtArtwork } from './shirtArt.js';
import { loadProgress, saveProgress } from './storage.js';

const LONGEST_FRAME_MS = 100;

function createLayers() {
  const pixels = document.getElementById('pixel-layer');
  const sharp = document.getElementById('sharp-layer');
  const layers = {
    pixels: pixels.getContext('2d'),
    sharp: sharp.getContext('2d'),
    shirtArtwork: loadShirtArtwork(),
    buildingArtwork: loadBuildingArtwork(),
    portraits: loadPortraits(),
  };
  layers.sharp.scale(sharp.width / pixels.width, sharp.height / pixels.height);
  layers.sharp.imageSmoothingQuality = 'high';
  return layers;
}

const layers = createLayers();
const game = new Game(MAPS, START, {
  progress: loadProgress(localStorage),
  save: (progress) => saveProgress(localStorage, progress),
  random: Math.random,
  now: Date.now,
});
const keyboard = new Keyboard(window, {
  onAction: () => game.pressAction(),
  onMenu: () => game.pressMenu(),
  onDirection: (direction) => game.pressDirection(direction),
});

let previousTimestamp = performance.now();

function runFrame(timestamp) {
  const elapsedMs = Math.max(0, Math.min(timestamp - previousTimestamp, LONGEST_FRAME_MS));
  previousTimestamp = timestamp;
  game.update(elapsedMs, keyboard.heldDirections);
  render(layers, game);
  requestAnimationFrame(runFrame);
}

requestAnimationFrame(runFrame);
