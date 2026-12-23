import { drawBuilding } from './buildings.js';
import { drawShirt } from './shirtArt.js';
import { shirtWithId } from './shirts.js';
import { drawCharacter } from './sprites.js';
import { drawTile, TILE_SIZE } from './tiles.js';

const VIEW = { width: 160, height: 144 };
const WALKING_BOB_PIXELS = 1;
const BOBS_PER_TILE = 2;
const DISPLAY_LIFT = 4;

const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(value, maximum));

function cameraFor(world, focus) {
  const centre = (focusTile, viewSize) => Math.round(focusTile * TILE_SIZE) - (viewSize - TILE_SIZE) / 2;
  return {
    left: clamp(centre(focus.x, VIEW.width), 0, world.width * TILE_SIZE - VIEW.width),
    top: clamp(centre(focus.y, VIEW.height), 0, world.height * TILE_SIZE - VIEW.height),
  };
}

function drawWorld(context, world, camera) {
  world.rows.forEach((row, y) => {
    [...row].forEach((tile, x) => {
      drawTile(context, tile, x * TILE_SIZE - camera.left, y * TILE_SIZE - camera.top);
    });
  });
}

function drawBuildings(context, artwork, buildings, camera) {
  for (const { name, x, y } of buildings) {
    drawBuilding(context, artwork, name, { left: x * TILE_SIZE - camera.left, top: y * TILE_SIZE - camera.top });
  }
}

function drawDisplays({ sharp, shirtArtwork }, displays, camera) {
  for (const { x, y, shirtId } of displays) {
    drawShirt(sharp, shirtArtwork, shirtWithId(shirtId), {
      left: x * TILE_SIZE - camera.left, top: y * TILE_SIZE - camera.top - DISPLAY_LIFT, size: TILE_SIZE,
    });
  }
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

export function renderTown(layers, { world, player }) {
  const { pixels, buildingArtwork } = layers;
  const camera = cameraFor(world, player.visiblePosition);
  drawWorld(pixels, world, camera);
  drawBuildings(pixels, buildingArtwork, world.buildings, camera);
  drawDisplays(layers, world.displays, camera);
  drawPeople(pixels, world.people, camera);
  drawPlayer(pixels, player, camera);
}
