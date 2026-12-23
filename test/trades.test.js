import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHARACTERS_PER_LINE, LINES_PER_PAGE, wrapText } from '../src/dialogue.js';
import { hasGlyphFor } from '../src/font.js';
import { Game } from '../src/game.js';
import { MAPS, START } from '../src/maps.js';
import { REVEAL_MS } from '../src/offerScreen.js';
import { Progress, STARTING_POUNDS } from '../src/progress.js';
import { CLUB_SHIRTS, WORLD_CUP_SHIRTS } from '../src/shirts.js';
import { LONGEST_WAIT_MS, VISIT_MS } from '../src/streetTrader.js';
import { copiesToGive, REQUESTS } from '../src/trades.js';

const copy = (shirtId, condition = 'Good') => ({ shirtId, condition });
const requestFor = (description) => REQUESTS.find((request) => request.description === description);
const TWO_RARES = requestFor('2 rare shirts');
const everyWorldCupCopy = () => WORLD_CUP_SHIRTS.map(({ id }) => copy(id, 'Mint'));

function townWith(copies) {
  const clock = { now: 0 };
  const progress = new Progress({ copies });
  const game = new Game(MAPS, START, { progress, save() {}, random: () => 0, now: () => clock.now });
  return { game, clock, progress };
}

function closeDialogue(game) {
  while (game.dialogue.isOpen) game.pressAction();
}

function waitForTrader({ game, clock }) {
  clock.now += LONGEST_WAIT_MS;
  game.update(0, []);
  closeDialogue(game);
}

function talkToTrader(game) {
  const { x, y } = game.town.trader.person;
  game.town.player.placeAt({ x, y: y + 1, facing: 'up' });
  game.pressAction();
  closeDialogue(game);
  game.update(REVEAL_MS, []);
}

test('spares are given before a last copy, even when worth more', () => {
  const lastMulan = copy('inter-mulan', 'Curry stain');
  const chelskis = [copy('chelski', 'Good'), copy('chelski', 'Mint'), copy('chelski', 'Mint')];
  const given = copiesToGive(TWO_RARES, [lastMulan, ...chelskis]);
  assert.ok(!given.includes(lastMulan));
  assert.equal(given.length, 2);
});

test('one shirt cannot fill two needs', () => {
  assert.deepEqual(copiesToGive(requestFor('a rare and a mint'), [copy('chelski', 'Mint')]), []);
});

test('every way of filling a request is considered', () => {
  const mintTeeth = copy('borussia-teeth', 'Mint');
  const mintArsenull = copy('arsenull', 'Mint');
  const given = copiesToGive(requestFor('a mint & uncommon'), [mintTeeth, mintArsenull]);
  assert.deepEqual(new Set(given), new Set([mintTeeth, mintArsenull]));
});

test('World Cup shirts are never given away', () => {
  assert.deepEqual(copiesToGive(requestFor('a rare and a mint'), [copy('chelski'), copy('brazil-1970', 'Mint')]), []);
});

test('the trader arrives, then vanishes when the visit is over', () => {
  const town = townWith([]);
  assert.ok(!town.game.town.trader.isInTown);
  waitForTrader(town);
  assert.ok(town.game.town.trader.isInTown);
  town.clock.now += VISIT_MS;
  town.game.update(0, []);
  assert.ok(!town.game.town.trader.isInTown);
  assert.ok(!town.game.town.worlds.nutmegTown.people.includes(town.game.town.trader.person));
});

test('the trader stays away once every World Cup shirt is found', () => {
  const town = townWith(everyWorldCupCopy());
  waitForTrader(town);
  assert.ok(!town.game.town.trader.isInTown);
});

test('a confirmed trade swaps the shirts, costs no money and sends the trader away', () => {
  const town = townWith([copy('chelski'), copy('chelski'), copy('arsenull')]);
  const { game, progress } = town;
  waitForTrader(town);
  talkToTrader(game);
  game.pressAction();
  assert.equal(game.screen.phase, 'confirming');
  game.pressDirection('left');
  game.pressAction();
  assert.deepEqual(progress.copies, [copy('arsenull'), copy(WORLD_CUP_SHIRTS[0].id, 'Mint')]);
  assert.equal(progress.pounds, STARTING_POUNDS);
  assert.ok(!game.town.trader.isInTown);
});

test('mashing the action button keeps every shirt', () => {
  const copies = [copy('chelski'), copy('chelski')];
  const town = townWith(copies);
  waitForTrader(town);
  talkToTrader(town.game);
  town.game.pressAction();
  town.game.pressAction();
  assert.equal(town.game.screen.phase, 'offering');
  assert.deepEqual(town.progress.copies, copies);
});

test('a player without the right shirts is turned down', () => {
  const town = townWith([copy('arsenull')]);
  waitForTrader(town);
  talkToTrader(town.game);
  town.game.pressAction();
  assert.equal(town.game.screen.phase, 'offering');
  assert.ok(town.game.dialogue.isOpen);
});

test('the kit bag turns to the World Cup page and back', () => {
  const { game } = townWith([]);
  game.pressMenu();
  game.pressDirection('right');
  game.pressDirection('right');
  assert.equal(game.screen.selectedShirt, WORLD_CUP_SHIRTS[0]);
  game.pressDirection('left');
  assert.ok(CLUB_SHIRTS.includes(game.screen.selectedShirt));
});

test('trade text fits the box and font', () => {
  for (const { description } of REQUESTS) assert.ok(`Wants ${description}`.length <= CHARACTERS_PER_LINE, description);
  for (const { name, nickname, tale } of WORLD_CUP_SHIRTS) {
    assert.ok(name.length <= CHARACTERS_PER_LINE && nickname.length <= 11, name);
    assert.ok([...tale].every(hasGlyphFor), tale);
  }
  assert.ok(wrapText('Give Borechester, Liverpuddle, Barcelover?').length < LINES_PER_PAGE);
});
