import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { BUILDINGS } from '../src/buildings.js';
import { CHARACTERS_PER_LINE, wrapText } from '../src/dialogue.js';
import { hasGlyphFor } from '../src/font.js';
import { MAPS, START } from '../src/maps.js';
import { drawCharacter } from '../src/sprites.js';
import { drawTile } from '../src/tiles.js';
import { World } from '../src/world.js';

const blankContext = { fillRect() {} };

for (const [mapId, map] of Object.entries(MAPS)) {
  test(`${mapId} is rectangular`, () => {
    assert.ok(map.rows.every((row) => row.length === map.rows[0].length));
  });

  test(`${mapId} only uses tiles that can be drawn`, () => {
    for (const tile of map.rows.join('')) drawTile(blankContext, tile, 0, 0);
  });

  test(`${mapId} trader spots are free and block no doorway`, () => {
    const world = new World(mapId, map);
    const arrivals = Object.values(MAPS).flatMap(({ warps }) => warps.map(({ destination }) => destination));
    for (const spot of map.traderSpots) {
      assert.ok(world.isWalkable(spot), JSON.stringify(spot));
      assert.ok(!arrivals.some(({ mapId: arrivalMap, x, y }) => arrivalMap === mapId && x === spot.x && y === spot.y));
    }
  });

  test(`${mapId} people can be drawn`, () => {
    for (const person of map.people) drawCharacter(blankContext, person, 0, 0);
  });

  test(`${mapId} warps arrive on walkable tiles`, () => {
    for (const { destination } of map.warps) {
      assert.ok(new World(destination.mapId, MAPS[destination.mapId]).isWalkable(destination));
    }
  });

  test(`${mapId} buildings cover exactly the tiles reserved for them`, () => {
    const covered = map.buildings.flatMap(({ name, x, y }) => {
      const { width, height } = BUILDINGS[name];
      return Array.from({ length: width * height }, (_, index) => `${x + (index % width)},${y + Math.floor(index / width)}`);
    });
    const reserved = map.rows.flatMap((row, y) => [...row].flatMap((tile, x) => (tile === 'B' ? [`${x},${y}`] : [])));
    assert.deepEqual(covered.sort(), reserved.sort());
  });

  test(`${mapId} text fits the dialogue box and font`, () => {
    const passages = [...map.people.flatMap((p) => p.speech), ...map.notices.flatMap((n) => n.text)];
    for (const line of passages.flatMap(wrapText)) {
      assert.ok(line.length <= CHARACTERS_PER_LINE, line);
      assert.ok([...line].every(hasGlyphFor), line);
    }
  });
}

test('the game starts on a walkable tile', () => {
  assert.ok(new World(START.mapId, MAPS[START.mapId]).isWalkable(START));
});

test('every building has artwork', () => {
  for (const { path } of Object.values(BUILDINGS)) {
    assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), path);
  }
});
