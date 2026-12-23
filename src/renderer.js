import { drawText } from './font.js';
import { INK, PAPER } from './palette.js';
import { drawCharacter } from './sprites.js';
import { drawTile, TILE_SIZE } from './tiles.js';

const SCREEN = { width: 160, height: 144 };
const DIALOGUE_BOX = { left: 0, top: 100, width: 160, height: 44 };
const DIALOGUE_PADDING = 8;
const LINE_HEIGHT = 10;
const WALKING_BOB_PIXELS = 1;
const BOBS_PER_TILE = 2;

const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(value, maximum));

function cameraFor(world, focus) {
  const centre = (focusTile, screenSize) => Math.round(focusTile * TILE_SIZE) - (screenSize - TILE_SIZE) / 2;
  return {
    left: clamp(centre(focus.x, SCREEN.width), 0, world.width * TILE_SIZE - SCREEN.width),
    top: clamp(centre(focus.y, SCREEN.height), 0, world.height * TILE_SIZE - SCREEN.height),
  };
}

function drawWorld(context, world, camera) {
  world.rows.forEach((row, y) => {
    [...row].forEach((tile, x) => {
      drawTile(context, tile, x * TILE_SIZE - camera.left, y * TILE_SIZE - camera.top);
    });
  });
}

function drawPeople(context, people, camera) {
  for (const person of people) {
    drawCharacter(context, person, person.x * TILE_SIZE - camera.left, person.y * TILE_SIZE - camera.top);
  }
}

function walkingBob({ x, y }) {
  const distanceIntoTile = Math.abs(x + y) % 1;
  return Math.floor(distanceIntoTile * BOBS_PER_TILE * 2) % 2 === 1 ? WALKING_BOB_PIXELS : 0;
}

function drawPlayer(context, player, camera) {
  const position = player.visiblePosition;
  const left = Math.round(position.x * TILE_SIZE) - camera.left;
  const top = Math.round(position.y * TILE_SIZE) - camera.top - walkingBob(position);
  drawCharacter(context, { look: 'player', facing: player.facing }, left, top);
}

function drawDialogue(context, lines) {
  const { left, top, width, height } = DIALOGUE_BOX;
  context.fillStyle = INK;
  context.fillRect(left, top, width, height);
  context.fillStyle = PAPER;
  context.fillRect(left + 2, top + 2, width - 4, height - 4);
  context.fillStyle = INK;
  lines.forEach((line, index) => {
    drawText(context, line, left + DIALOGUE_PADDING, top + DIALOGUE_PADDING + index * LINE_HEIGHT);
  });
}

export function render(context, { world, player, dialogue }) {
  const camera = cameraFor(world, player.visiblePosition);
  drawWorld(context, world, camera);
  drawPeople(context, world.people, camera);
  drawPlayer(context, player, camera);
  if (dialogue.isOpen) drawDialogue(context, dialogue.currentLines);
}
