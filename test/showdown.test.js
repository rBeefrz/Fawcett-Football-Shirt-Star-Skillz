import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { LINES_PER_PAGE, wrapText } from '../src/dialogue.js';
import { Game } from '../src/game.js';
import { MAPS } from '../src/maps.js';
import { Progress, STARTING_POUNDS } from '../src/progress.js';
import { PORTRAIT_PATHS } from '../src/portraits.js';
import { RIVALS, SHIRTS_PER_SHOWDOWN } from '../src/rivals.js';
import { COLLECTIONS } from '../src/shirts.js';
import { Showdown } from '../src/showdown.js';
import { COUNT_UP_MS } from '../src/showdownScreen.js';
import { STATS, strengthOf } from '../src/stats.js';

const BESIDE_TARQUIN = { mapId: 'nutmegTown', x: 10, y: 14, facing: 'right' };
const { tarquin } = RIVALS;
const copiesOf = (condition, ...shirtIds) => shirtIds.map((shirtId) => ({ shirtId, condition }));
const STARTER_SHIRTS = copiesOf('Good', 'arsenull', 'borechester-utd', 'tottering-hotspuds');
const MINT_GEMS = copiesOf('Mint', 'inter-mulan', 'barcelover', 'chelski');
const PLAYER_CALLS_FIRST = () => 0;
const RIVAL_CALLS_FIRST = () => 0.99;
const statNamed = (name) => STATS.find((stat) => stat.name === name);

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function showdownBetween([playerCopy], rivalTeam, random) {
  const showdown = new Showdown(rivalTeam, random);
  showdown.sendOut(playerCopy);
  return showdown;
}

function challengeTarquin({ copies = STARTER_SHIRTS, pounds = STARTING_POUNDS, random = seededRandom(1) } = {}) {
  const progress = new Progress({ pounds, copies: [...copies] });
  const game = new Game(MAPS, BESIDE_TARQUIN, { progress, save() {}, random, now: () => 0 });
  game.pressAction();
  return { game, progress };
}

function mashThroughShowdown(game) {
  const PRESS_LIMIT = 1000;
  for (let press = 0; press < PRESS_LIMIT; press++) {
    game.update(1000, []);
    if (game.screen === game.town && !game.dialogue.isOpen) return;
    game.pressAction();
  }
  throw new Error('The showdown never ended');
}

function thoughtfulWinFraction(copies) {
  const SHOWDOWNS = 1000;
  let wins = 0;
  for (let seed = 1; seed <= SHOWDOWNS; seed++) {
    const showdown = new Showdown(tarquin.team, seededRandom(seed * 7919));
    const bench = [...copies];
    while (!showdown.isWon && !showdown.isLost) {
      if (showdown.needsPlayerCopy) showdown.sendOut(bench.shift());
      const [bestStat] = STATS.filter((stat) => showdown.canCall(stat))
        .sort((one, other) => strengthOf(showdown.playerCopy, other) - strengthOf(showdown.playerCopy, one));
      showdown.call(showdown.isPlayersCall ? bestStat : showdown.chooseRivalStat());
    }
    wins += showdown.isWon ? 1 : 0;
  }
  return wins / SHOWDOWNS;
}

test('a rival refuses a player without enough different shirts', () => {
  const { game } = challengeTarquin({ copies: copiesOf('Good', 'arsenull', 'arsenull', 'chelski') });
  assert.equal(game.screen, game.town);
  assert.ok(game.dialogue.isOpen);
});

test('the higher stat wins and the loser is subbed off', () => {
  const showdown = showdownBetween(copiesOf('Good', 'real-madrizzle'), copiesOf('Good', 'chelski'), PLAYER_CALLS_FIRST);
  const round = showdown.call(statNamed('Titles'));
  assert.ok(round.isPlayerWinner);
  assert.ok(showdown.isWon);
});

test('a beaten player shirt must be replaced', () => {
  const showdown = showdownBetween(copiesOf('Good', 'real-madrizzle'), copiesOf('Good', 'chelski'), PLAYER_CALLS_FIRST);
  showdown.call(statNamed('Loudness'));
  assert.equal(showdown.playerShirtsLeft, SHIRTS_PER_SHOWDOWN - 1);
  assert.ok(showdown.needsPlayerCopy);
  assert.ok(showdown.isRivalCopyKnown);
});

test('the caller wins a tie', () => {
  const winnerWith = (random) => (
    showdownBetween(copiesOf('Good', 'chelski'), copiesOf('Good', 'chelski'), random).call(statNamed('Rarity')).isPlayerWinner
  );
  assert.equal(winnerWith(PLAYER_CALLS_FIRST), true);
  assert.equal(winnerWith(RIVAL_CALLS_FIRST), false);
});

test('turns alternate and a stat cannot be called twice running', () => {
  const showdown = showdownBetween(copiesOf('Mint', 'real-madrizzle'), tarquin.team, PLAYER_CALLS_FIRST);
  showdown.call(statNamed('Condition'));
  assert.equal(showdown.isPlayersCall, false);
  assert.throws(() => showdown.call(statNamed('Condition')), /only just called/);
});

for (const { title, shirts } of COLLECTIONS) test(`none of the ${title} shirts is outclassed by another on every stat`, () => {
  const goodCopies = shirts.map(({ id }) => ({ shirtId: id, condition: 'Good' }));
  const statsThatVary = STATS.filter(({ name }) => name !== 'Condition');
  for (const copy of goodCopies) {
    const isOutclassed = goodCopies.some((other) => statsThatVary.every((stat) => stat.valueOf(other) > stat.valueOf(copy)));
    assert.ok(!isOutclassed, copy.shirtId);
  }
});

test('winning pays the prize and losing never costs a shirt', () => {
  const outcomes = new Set();
  for (let seed = 1; seed <= 60; seed++) {
    const { game, progress } = challengeTarquin({ pounds: 2, random: seededRandom(seed * 7919) });
    mashThroughShowdown(game);
    const hasWon = progress.winsAgainst('tarquin') === 1;
    outcomes.add(hasWon);
    assert.equal(progress.pounds, hasWon ? 2 + tarquin.firstWinPrize : 0);
    assert.deepEqual(progress.copies, STARTER_SHIRTS);
  }
  assert.equal(outcomes.size, 2);
});

test('the score changes only once the numbers have counted up', () => {
  const { game } = challengeTarquin({ random: PLAYER_CALLS_FIRST });
  while (game.dialogue.isOpen) game.pressAction();
  game.update(0, []);
  game.pressAction();
  game.pressAction();
  assert.equal(game.screen.phase, 'comparing');
  assert.deepEqual(game.screen.score, { player: 3, rival: 3 });
  game.update(COUNT_UP_MS, []);
  assert.equal(game.screen.score.player + game.screen.score.rival, 5);
});

test('a rematch pays less than the first win', () => {
  const progress = new Progress({ copies: STARTER_SHIRTS, wins: { tarquin: 1 } });
  for (let seed = 1; progress.winsAgainst('tarquin') === 1; seed++) {
    progress.pounds = STARTING_POUNDS;
    const game = new Game(MAPS, BESIDE_TARQUIN, { progress, save() {}, random: seededRandom(seed * 7919), now: () => 0 });
    game.pressAction();
    mashThroughShowdown(game);
  }
  assert.equal(progress.pounds, STARTING_POUNDS + tarquin.rematchPrize);
});

test('the first rival is a fair contest, and better shirts help', () => {
  const withStarters = thoughtfulWinFraction(STARTER_SHIRTS);
  const withGems = thoughtfulWinFraction(MINT_GEMS);
  console.log(`Thoughtful win rate: starters ${withStarters}, mint gems ${withGems}`);
  assert.ok(withStarters > 0.45 && withStarters < 0.75, `starters won ${withStarters}`);
  assert.ok(withGems > withStarters, `gems won ${withGems}`);
});

test('the longest result fits the text box', () => {
  const longestResults = [
    'Condition: tie! Caller wins. Their Liverpuddle is subbed off.',
    'Condition: Liverpuddle wins! Their Borechester is subbed off.',
  ];
  for (const result of longestResults) assert.ok(wrapText(result).length <= LINES_PER_PAGE, result);
});

test('every rival has a portrait and a full team', () => {
  for (const [id, { team }] of Object.entries(RIVALS)) {
    assert.ok(existsSync(new URL(`../${PORTRAIT_PATHS[id]}`, import.meta.url)), id);
    assert.equal(team.length, SHIRTS_PER_SHOWDOWN);
  }
});
