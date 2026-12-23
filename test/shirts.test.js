import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { Game } from '../src/game.js';
import { MAPS } from '../src/maps.js';
import { HAGGLE_SUCCESS_CHANCE, OfferScreen, REVEAL_MS } from '../src/offerScreen.js';
import { Progress, RESTOCK_MS, STARTING_POUNDS } from '../src/progress.js';
import { pickWeighted, rummage } from '../src/rummage.js';
import { artworkPathOf, CLUB_SHIRTS, CONDITIONS, MODERN_SHIRTS, priceOf, resaleValueOf, SHIRTS } from '../src/shirts.js';
import { SOURCES } from '../src/sources.js';
import { loadProgress, saveProgress } from '../src/storage.js';

const FACING_A_RAIL = { mapId: 'charityShop', x: 1, y: 2, facing: 'up' };
const ALWAYS_A_SHIRT = () => 0;
const ALWAYS_COINS = () => 0.99;
const GOOD_CHELSKI = { shirtId: 'chelski', condition: 'Good' };
const MINT_CHELSKI = { shirtId: 'chelski', condition: 'Mint' };

function shopVisit({ progress = new Progress(), random = ALWAYS_A_SHIRT } = {}) {
  const clock = { now: 0 };
  const game = new Game(MAPS, FACING_A_RAIL, { progress, save() {}, random, now: () => clock.now });
  return { game, clock, progress };
}

function finishReveal(game) {
  game.update(REVEAL_MS, []);
}

function closeDialogue(game) {
  while (game.dialogue.isOpen) game.pressAction();
}

function memoryStorage() {
  const entries = new Map();
  return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => entries.set(key, value) };
}

test('buying a found shirt costs its price and adds it to the kit bag', () => {
  const { game, progress } = shopVisit();
  game.pressAction();
  const { copy } = game.screen;
  finishReveal(game);
  game.pressAction();
  assert.deepEqual(progress.copies, [copy]);
  assert.equal(progress.pounds, STARTING_POUNDS - priceOf(copy));
  assert.equal(game.screen, game.town);
});

test('a shirt cannot be bought before it is revealed', () => {
  const { game, progress } = shopVisit();
  game.pressAction();
  game.pressAction();
  assert.equal(progress.copies.length, 0);
});

test('leaving a shirt costs nothing', () => {
  const { game, progress } = shopVisit();
  game.pressAction();
  finishReveal(game);
  game.pressDirection('right');
  game.pressAction();
  assert.equal(progress.pounds, STARTING_POUNDS);
  assert.equal(progress.copies.length, 0);
});

test('a shirt the player cannot afford stays unsold', () => {
  const { game, progress } = shopVisit({ progress: new Progress({ pounds: 0 }) });
  game.pressAction();
  finishReveal(game);
  game.pressAction();
  assert.match(game.dialogue.currentLines[0], /short/);
  assert.equal(progress.copies.length, 0);
});

test('a searched rail is empty until it restocks', () => {
  const { game, clock, progress } = shopVisit({ random: ALWAYS_COINS });
  const searchRail = () => { game.pressAction(); closeDialogue(game); };
  searchRail();
  const poundsAfterFirstSearch = progress.pounds;
  assert.ok(poundsAfterFirstSearch > STARTING_POUNDS);
  searchRail();
  assert.equal(progress.pounds, poundsAfterFirstSearch);
  clock.now = RESTOCK_MS;
  searchRail();
  assert.ok(progress.pounds > poundsAfterFirstSearch);
});

test('selling a spare keeps the best copy', () => {
  const progress = new Progress({ pounds: 0, copies: [MINT_CHELSKI, GOOD_CHELSKI] });
  const { game } = shopVisit({ progress });
  game.pressMenu();
  game.pressDirection('right');
  game.pressAction();
  assert.deepEqual(progress.copies, [MINT_CHELSKI]);
  assert.equal(progress.pounds, resaleValueOf(GOOD_CHELSKI));
});

test('the only copy of a shirt cannot be sold', () => {
  assert.throws(() => new Progress({ copies: [GOOD_CHELSKI] }).sellSpare('chelski'), /No spare/);
});

test('no shirt can be resold for more than it cost', () => {
  for (const { id } of SHIRTS) {
    for (const condition of Object.keys(CONDITIONS)) {
      const copy = { shirtId: id, condition };
      assert.ok(resaleValueOf(copy) < priceOf(copy), `${id}, ${condition}`);
    }
  }
});

test('progress survives saving and loading', () => {
  const storage = memoryStorage();
  const progress = new Progress({ pounds: 7, copies: [MINT_CHELSKI], searchTimes: { rail: 5 } });
  saveProgress(storage, progress);
  assert.deepEqual(loadProgress(storage), progress);
});

test('a new player starts with an empty kit bag', () => {
  assert.deepEqual(loadProgress(memoryStorage()), new Progress());
});

test('weighted picks follow their likelihoods', () => {
  const table = { often: { likelihood: 75 }, seldom: { likelihood: 25 } };
  assert.equal(pickWeighted(table, () => 0.74), 'often');
  assert.equal(pickWeighted(table, () => 0.76), 'seldom');
});

test('rummaging finds every club shirt and nothing else', () => {
  const found = new Set();
  for (let attempt = 0; attempt < 5000; attempt++) {
    const outcome = rummage(SOURCES.charityRail, Math.random);
    if (outcome.kind === 'shirt') found.add(outcome.offer.copy.shirtId);
  }
  assert.deepEqual([...found].sort(), CLUB_SHIRTS.map(({ id }) => id).sort());
});

function marketOffer(random) {
  const { game, progress } = shopVisit({ random });
  game.show(new OfferScreen(game, { copy: GOOD_CHELSKI, price: 10, canHaggle: true }));
  finishReveal(game);
  game.pressDirection('right');
  game.pressAction();
  closeDialogue(game);
  return { game, progress };
}

test('a good haggle lowers the price the player pays', () => {
  const { game, progress } = marketOffer(() => 0);
  game.pressAction();
  assert.equal(progress.pounds, STARTING_POUNDS - 7);
});

test('a bad haggle raises the price, and nobody can haggle twice', () => {
  const { game } = marketOffer(() => HAGGLE_SUCCESS_CHANCE);
  assert.equal(game.screen.price, 11);
  assert.deepEqual(game.screen.choices, ['Buy', 'Leave']);
});

test('car boots turn up more rare shirts than charity shops, and more stains', () => {
  const SEARCHES = 20000;
  const tally = (source) => {
    const copies = Array.from({ length: SEARCHES }, () => rummage(source, Math.random))
      .filter(({ kind }) => kind === 'shirt').map(({ offer }) => offer.copy);
    const rareIds = CLUB_SHIRTS.filter(({ rarity }) => rarity === 'rare').map(({ id }) => id);
    return {
      rares: copies.filter(({ shirtId }) => rareIds.includes(shirtId)).length,
      stains: copies.filter(({ condition }) => condition === 'Curry stain').length,
    };
  };
  const carBoot = tally(SOURCES.carBoot);
  const charity = tally(SOURCES.charityRail);
  assert.ok(carBoot.rares > charity.rares);
  assert.ok(carBoot.stains > charity.stains);
});

test('the sports shop displays every modern shirt, always mint', () => {
  assert.deepEqual(MAPS.sportsShop.displays.map(({ shirtId }) => shirtId).sort(), MODERN_SHIRTS.map(({ id }) => id).sort());
  const game = new Game(MAPS, { mapId: 'sportsShop', x: 1, y: 2, facing: 'up' }, {
    progress: new Progress(), save() {}, random: () => 0, now: () => 0,
  });
  game.pressAction();
  assert.equal(game.screen.copy.condition, 'Mint');
});

test('every shirt has artwork', () => {
  for (const shirt of SHIRTS) {
    const path = artworkPathOf(shirt);
    assert.ok(existsSync(new URL(`../${path}`, import.meta.url)), path);
  }
});
