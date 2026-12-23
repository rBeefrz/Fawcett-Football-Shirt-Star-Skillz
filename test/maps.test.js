import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHARACTERS_PER_LINE, wrapText } from '../src/dialogue.js';
import { hasGlyphFor } from '../src/font.js';
import { MAPS, START } from '../src/maps.js';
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

  test(`${mapId} warps arrive on walkable tiles`, () => {
    for (const { destination } of map.warps) {
      assert.ok(new World(destination.mapId, MAPS[destination.mapId]).isWalkable(destination));
    }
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
