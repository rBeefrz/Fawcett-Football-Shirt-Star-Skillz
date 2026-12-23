import { CONDITIONS, priceOf, resaleValueOf } from './shirts.js';

export const STARTING_POUNDS = 20;
export const RESTOCK_MS = 2 * 60 * 1000;

const byWorstCondition = (one, other) => (
  CONDITIONS[one.condition].priceMultiplier - CONDITIONS[other.condition].priceMultiplier
);

/** Everything about a playthrough that is worth saving. */
export class Progress {
  constructor({ pounds = STARTING_POUNDS, copies = [], railSearchTimes = {}, wins = {} } = {}) {
    this.pounds = pounds;
    this.copies = copies;
    this.railSearchTimes = railSearchTimes;
    this.wins = wins;
  }

  /** Worst condition first. */
  copiesOf(shirtId) {
    return this.copies.filter((copy) => copy.shirtId === shirtId).sort(byWorstCondition);
  }

  get distinctShirtCount() {
    return new Set(this.copies.map(({ shirtId }) => shirtId)).size;
  }

  poundsShortFor(copy) {
    return Math.max(0, priceOf(copy) - this.pounds);
  }

  buy(copy) {
    if (this.poundsShortFor(copy) > 0) throw new Error(`Cannot afford ${copy.shirtId}`);
    this.spend(priceOf(copy));
    this.copies.push(copy);
  }

  owns(shirtId) {
    return this.copies.some((copy) => copy.shirtId === shirtId);
  }

  trade(copiesGiven, copyReceived) {
    if (!copiesGiven.every((copy) => this.copies.includes(copy))) throw new Error('Cannot trade shirts not owned');
    this.copies = [...this.copies.filter((copy) => !copiesGiven.includes(copy)), copyReceived];
  }

  hasSpare(shirtId) {
    return this.copiesOf(shirtId).length > 1;
  }

  sellSpare(shirtId) {
    if (!this.hasSpare(shirtId)) throw new Error(`No spare ${shirtId} to sell`);
    const [worstCopy] = this.copiesOf(shirtId);
    this.copies = this.copies.filter((copy) => copy !== worstCopy);
    this.pounds += resaleValueOf(worstCopy);
  }

  earn(pounds) {
    this.pounds += pounds;
  }

  spend(pounds) {
    if (pounds > this.pounds) throw new Error(`Cannot spend £${pounds} of £${this.pounds}`);
    this.pounds -= pounds;
  }

  winsAgainst(rivalId) {
    return this.wins[rivalId] ?? 0;
  }

  recordWin(rivalId) {
    this.wins[rivalId] = this.winsAgainst(rivalId) + 1;
  }

  /** The best copy of each shirt owned. */
  get bestCopies() {
    const shirtIds = [...new Set(this.copies.map(({ shirtId }) => shirtId))];
    return shirtIds.map((shirtId) => this.copiesOf(shirtId).pop());
  }

  isRailStocked(railId, now) {
    return !(railId in this.railSearchTimes) || now - this.railSearchTimes[railId] >= RESTOCK_MS;
  }

  markRailSearched(railId, now) {
    this.railSearchTimes[railId] = now;
  }
}
