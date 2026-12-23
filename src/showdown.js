import { SHIRTS_PER_SHOWDOWN } from './rivals.js';
import { pickFrom } from './rummage.js';
import { STATS, strengthOf } from './stats.js';

const CHANCE_RIVAL_CALLS_BEST_STAT = 0.4;

function shuffled(items, random) {
  return items
    .map((item) => ({ item, position: random() }))
    .sort((one, other) => one.position - other.position)
    .map(({ item }) => item);
}

/** The rules of a Shirt Showdown, with no knowledge of how it is shown. */
export class Showdown {
  isPlayersCall;
  isRivalCopyKnown = false;

  #random;
  #rivalCopies;
  #playerCopies = [];
  #isPlayerCopyBeaten = false;
  #lastCalledStats = [];

  constructor(rivalTeam, random) {
    this.#random = random;
    this.#rivalCopies = shuffled(rivalTeam, random);
    this.isPlayersCall = random() < 0.5;
  }

  get playerCopy() {
    return this.#playerCopies[this.#playerCopies.length - 1];
  }

  get rivalCopy() {
    return this.#rivalCopies[0];
  }

  get playerShirtsLeft() {
    return SHIRTS_PER_SHOWDOWN - this.#playerCopies.length + (this.#hasPlayerCopyOn ? 1 : 0);
  }

  get rivalShirtsLeft() {
    return this.#rivalCopies.length;
  }

  get isWon() {
    return this.rivalShirtsLeft === 0;
  }

  get isLost() {
    return this.playerShirtsLeft === 0;
  }

  get needsPlayerCopy() {
    return !this.#hasPlayerCopyOn && !this.isLost;
  }

  get #hasPlayerCopyOn() {
    return this.#playerCopies.length > 0 && !this.#isPlayerCopyBeaten;
  }

  hasUsed({ shirtId }) {
    return this.#playerCopies.some((copy) => copy.shirtId === shirtId);
  }

  canCall(stat) {
    return !this.#lastCalledStats.includes(stat);
  }

  sendOut(copy) {
    this.#playerCopies.push(copy);
    this.#isPlayerCopyBeaten = false;
  }

  chooseRivalStat() {
    const callable = STATS.filter((stat) => this.canCall(stat));
    if (this.#random() >= CHANCE_RIVAL_CALLS_BEST_STAT) return pickFrom(callable, this.#random);
    return callable.reduce((best, stat) => (
      strengthOf(this.rivalCopy, stat) > strengthOf(this.rivalCopy, best) ? stat : best
    ));
  }

  /** Plays one round and returns what happened. The side that called the stat wins a tie. */
  call(stat) {
    if (!this.canCall(stat)) throw new Error(`${stat.name} was only just called`);
    const { playerCopy, rivalCopy } = this;
    const playerValue = stat.valueOf(playerCopy);
    const rivalValue = stat.valueOf(rivalCopy);
    const isPlayerWinner = playerValue === rivalValue ? this.isPlayersCall : playerValue > rivalValue;
    this.#subOffLoser(isPlayerWinner);
    this.#lastCalledStats = [stat];
    this.isPlayersCall = !this.isPlayersCall;
    return { stat, playerCopy, rivalCopy, playerValue, rivalValue, isPlayerWinner };
  }

  #subOffLoser(isPlayerWinner) {
    if (isPlayerWinner) this.#rivalCopies = this.#rivalCopies.slice(1);
    else this.#isPlayerCopyBeaten = true;
    this.isRivalCopyKnown = !isPlayerWinner;
  }
}
