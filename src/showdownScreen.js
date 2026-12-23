import { shirtWithId } from './shirts.js';
import { Showdown } from './showdown.js';
import { STATS } from './stats.js';

export const COUNT_UP_MS = 900;

const isForwards = (direction) => direction === 'right' || direction === 'down';
const nicknameOf = ({ shirtId }) => shirtWithId(shirtId).nickname;

/**
 * Phases: intro, choosingShirt, choosingStat, rivalCalling, comparing, outro.
 * The rival talks during intro and outro, which end when the dialogue closes and time moves again.
 */
export class ShowdownScreen {
  kind = 'showdown';
  phase = 'intro';
  candidateIndex = 0;
  statIndex = 0;

  #comparedForMs = 0;
  #scoreBeforeRound;

  #phaseUpdates = {
    intro: () => { this.phase = 'choosingShirt'; },
    comparing: (elapsedMs) => { this.#comparedForMs += elapsedMs; },
    outro: () => this.game.returnToTown(),
  };

  #phaseActions = {
    choosingShirt: () => this.#sendOutCandidate(),
    choosingStat: () => this.#compare(this.selectedStat),
    rivalCalling: () => this.#compare(this.rivalStat),
    comparing: () => this.#finishComparing(),
  };

  #phaseDirections = {
    choosingShirt: (direction) => this.#moveCandidate(direction),
    choosingStat: (direction) => this.#moveStatCursor(isForwards(direction) ? 1 : -1),
  };

  constructor(game, rival) {
    this.game = game;
    this.rivalProfile = rival;
    this.showdown = new Showdown(rival.team, game.random);
  }

  get candidates() {
    return this.game.progress.bestCopies.filter((copy) => !this.showdown.hasUsed(copy));
  }

  get candidate() {
    return this.candidates[this.candidateIndex];
  }

  get selectedStat() {
    return STATS[this.statIndex];
  }

  /** From 0 to 1 as the two numbers count up. */
  get countProgress() {
    return Math.min(1, this.#comparedForMs / COUNT_UP_MS);
  }

  get isResultShown() {
    return this.countProgress === 1;
  }

  get #currentScore() {
    return { player: this.showdown.playerShirtsLeft, rival: this.showdown.rivalShirtsLeft };
  }

  /** Shirts left on each side, without giving away a result that is still counting up. */
  get score() {
    return this.phase === 'comparing' && !this.isResultShown ? this.#scoreBeforeRound : this.#currentScore;
  }

  get resultText() {
    const { stat, isPlayerWinner, playerCopy, rivalCopy, playerValue, rivalValue } = this.round;
    const [winner, loser] = isPlayerWinner ? [playerCopy, rivalCopy] : [rivalCopy, playerCopy];
    const outcome = playerValue === rivalValue ? 'tie! Caller wins.' : `${nicknameOf(winner)} wins!`;
    return `${stat.name}: ${outcome} ${isPlayerWinner ? 'Their' : 'Your'} ${nicknameOf(loser)} is subbed off.`;
  }

  update(elapsedMs) {
    this.#phaseUpdates[this.phase]?.(elapsedMs);
  }

  pressAction() {
    this.#phaseActions[this.phase]?.();
  }

  pressDirection(direction) {
    this.#phaseDirections[this.phase]?.(direction);
  }

  /** There is no walking away from a showdown. */
  pressMenu() {}

  #moveCandidate(direction) {
    const { length } = this.candidates;
    this.candidateIndex = (this.candidateIndex + (isForwards(direction) ? 1 : -1) + length) % length;
  }

  /** Skips the stat that was just called. */
  #moveStatCursor(step) {
    do {
      this.statIndex = (this.statIndex + step + STATS.length) % STATS.length;
    } while (!this.showdown.canCall(this.selectedStat));
  }

  #sendOutCandidate() {
    this.showdown.sendOut(this.candidate);
    this.#startNextRound();
  }

  #startNextRound() {
    if (this.showdown.isPlayersCall) {
      if (!this.showdown.canCall(this.selectedStat)) this.#moveStatCursor(1);
      this.phase = 'choosingStat';
    } else {
      this.rivalStat = this.showdown.chooseRivalStat();
      this.phase = 'rivalCalling';
    }
  }

  #compare(stat) {
    this.#scoreBeforeRound = this.#currentScore;
    this.round = this.showdown.call(stat);
    this.#comparedForMs = 0;
    this.phase = 'comparing';
  }

  #finishComparing() {
    if (!this.isResultShown) return;
    if (this.showdown.isWon) this.#celebrate();
    else if (this.showdown.isLost) this.#commiserate();
    else if (this.showdown.needsPlayerCopy) this.#askForShirt();
    else this.#startNextRound();
  }

  #askForShirt() {
    this.candidateIndex = 0;
    this.phase = 'choosingShirt';
  }

  #celebrate() {
    const { id, firstWinPrize, rematchPrize, lines } = this.rivalProfile;
    const { progress } = this.game;
    const prize = progress.winsAgainst(id) === 0 ? firstWinPrize : rematchPrize;
    progress.earn(prize);
    progress.recordWin(id);
    this.#finish([...lines.playerWon, `You won £${prize}!`]);
  }

  #commiserate() {
    const { defeatCost, lines } = this.rivalProfile;
    const { progress } = this.game;
    const cost = Math.min(defeatCost, progress.pounds);
    progress.spend(cost);
    this.#finish([...lines.playerLost, `You lost £${cost}, but kept all your shirts.`]);
  }

  #finish(passages) {
    this.phase = 'outro';
    this.game.save();
    this.game.say(passages);
  }
}
