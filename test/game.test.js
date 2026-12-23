import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Game } from '../src/game.js';
import { MAPS, START } from '../src/maps.js';
import { STEP_DURATION_MS } from '../src/player.js';
import { Progress } from '../src/progress.js';

const services = () => ({ progress: new Progress(), save() {}, random: () => 0, now: () => 0 });
const gameAt = (placement) => new Game(MAPS, { ...START, ...placement }, services());

function walk(game, ...directions) {
  for (const direction of directions) {
    game.update(0, [direction]);
    game.update(STEP_DURATION_MS, []);
  }
}

const positionOf = ({ town: { player } }) => ({ x: player.x, y: player.y });

test('the player walks one tile per step', () => {
  const game = gameAt({ x: 5, y: 7 });
  walk(game, 'right', 'right');
  assert.deepEqual(positionOf(game), { x: 7, y: 7 });
});

test('trees block the player, who still turns to face them', () => {
  const game = gameAt({ x: 1, y: 1 });
  walk(game, 'left');
  assert.deepEqual(positionOf(game), { x: 1, y: 1 });
  assert.equal(game.town.player.facing, 'left');
});

test('people block the player', () => {
  const game = gameAt({ x: 7, y: 9 });
  walk(game, 'right');
  assert.deepEqual(positionOf(game), { x: 7, y: 9 });
});

test('the player can walk from home into the charity shop and back out', () => {
  const game = gameAt({});
  walk(game, 'down', ...Array(10).fill('right'), 'up', 'up');
  assert.equal(game.town.world, game.town.worlds.charityShop);
  walk(game, 'down');
  assert.equal(game.town.world, game.town.worlds.nutmegTown);
  assert.deepEqual(positionOf(game), { x: 15, y: 6 });
});

test('the south road leads to Stoppage-on-Sea and back', () => {
  const game = gameAt({ x: 9, y: 16 });
  walk(game, 'down');
  assert.equal(game.town.world, game.town.worlds.stoppageOnSea);
  walk(game, 'up');
  assert.equal(game.town.world, game.town.worlds.nutmegTown);
});

test('the player can walk from the south road into the sports shop', () => {
  const game = gameAt({ mapId: 'stoppageOnSea', x: 9, y: 1 });
  walk(game, ...Array(6).fill('down'), ...Array(4).fill('left'), 'up', 'up');
  assert.equal(game.town.world, game.town.worlds.sportsShop);
});

test('talking turns the person around and pauses walking', () => {
  const game = gameAt({ x: 7, y: 9, facing: 'right' });
  game.pressAction();
  assert.equal(game.town.world.peopleAt({ x: 8, y: 9 })[0].facing, 'left');
  walk(game, 'left');
  assert.deepEqual(positionOf(game), { x: 7, y: 9 });
});

test('dialogue closes after its last page', () => {
  const game = gameAt({ x: 5, y: 6, facing: 'up' });
  game.pressAction();
  assert.ok(game.dialogue.isOpen);
  while (game.dialogue.pages.length > 1) game.pressAction();
  game.pressAction();
  assert.ok(!game.dialogue.isOpen);
});

test('the shopkeeper can be spoken to across the counter', () => {
  const game = gameAt({ mapId: 'charityShop', x: 7, y: 4, facing: 'up' });
  game.pressAction();
  assert.match(game.dialogue.currentLines[0], /VOLUNTEER/);
});
