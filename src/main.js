import { Game } from './game.js';
import { Keyboard } from './input.js';
import { MAPS, START } from './maps.js';
import { render } from './renderer.js';

const LONGEST_FRAME_MS = 100;

const context = document.getElementById('screen').getContext('2d');
const game = new Game(MAPS, START);
const keyboard = new Keyboard(window, () => game.pressAction());

let previousTimestamp = performance.now();

function runFrame(timestamp) {
  const elapsedMs = Math.max(0, Math.min(timestamp - previousTimestamp, LONGEST_FRAME_MS));
  previousTimestamp = timestamp;
  game.update(elapsedMs, keyboard.heldDirections);
  render(context, game);
  requestAnimationFrame(runFrame);
}

requestAnimationFrame(runFrame);
