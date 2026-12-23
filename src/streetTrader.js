import { pickFrom } from './rummage.js';
import { createTrade, missingWorldCupShirts } from './trades.js';

export const SHORTEST_WAIT_MS = 60 * 1000;
export const LONGEST_WAIT_MS = 3 * 60 * 1000;
export const VISIT_MS = 3 * 60 * 1000;

/** Slips into town at random, offers one trade and vanishes again. */
export class StreetTrader {
  person = { look: 'trader', facing: 'down', speech: [] };
  isInTown = false;

  #world;
  #game;
  #nextChangeAt;

  constructor(world, game) {
    this.#world = world;
    this.#game = game;
    this.#scheduleArrival();
  }

  update(player) {
    if (this.#game.now() < this.#nextChangeAt) return;
    if (this.isInTown) this.leave();
    else if (missingWorldCupShirts(this.#game.progress).length > 0) this.#arrive(player);
  }

  leave() {
    this.#world.removePerson(this.person);
    this.isInTown = false;
    this.#scheduleArrival();
  }

  #arrive(player) {
    const { random, progress, now } = this.#game;
    const freeSpots = this.#world.traderSpots.filter(({ x, y }) => (
      this.#world.isWalkable({ x, y }) && !(player.x === x && player.y === y)
    ));
    Object.assign(this.person, pickFrom(freeSpots, random), { facing: 'down' });
    this.trade = createTrade(progress, random);
    this.#world.addPerson(this.person);
    this.isInTown = true;
    this.#nextChangeAt = now() + VISIT_MS;
    this.#game.say(['Psst! A stranger in a long coat has slipped into Nutmeg Town...']);
  }

  #scheduleArrival() {
    const { now, random } = this.#game;
    this.#nextChangeAt = now() + SHORTEST_WAIT_MS + random() * (LONGEST_WAIT_MS - SHORTEST_WAIT_MS);
  }
}
