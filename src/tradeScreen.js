import { REVEAL_MS } from './offerScreen.js';
import { shirtWithId } from './shirts.js';
import { copiesToGive } from './trades.js';

/**
 * Phases: intro, offering, confirming.
 * The trader talks during the intro, which ends when the dialogue closes and time moves again.
 */
export class TradeScreen {
  kind = 'trade';
  phase = 'intro';
  choiceIndex = 0;
  shownForMs = 0;

  #choicesByPhase = { intro: [], offering: ['Trade', 'Leave'], confirming: ['Yes', 'No'] };

  #choiceActions = {
    Trade: () => this.#askToConfirm(),
    Leave: () => this.#leave(),
    Yes: () => this.#trade(),
    No: () => this.#enter('offering'),
  };

  constructor(game, trader) {
    this.game = game;
    this.trader = trader;
    this.copy = trader.trade.copy;
    this.request = trader.trade.request;
    this.shirt = shirtWithId(this.copy.shirtId);
    this.given = copiesToGive(this.request, game.progress.copies);
    game.say(["TRADER: Money's no good to me, friend. I trade in history.", `"${this.shirt.tale}"`]);
  }

  get choices() {
    return this.#choicesByPhase[this.phase];
  }

  get revealProgress() {
    return Math.min(1, this.shownForMs / REVEAL_MS);
  }

  get isRevealed() {
    return this.revealProgress === 1;
  }

  update(elapsedMs) {
    if (this.phase === 'intro') this.#enter('offering');
    this.shownForMs += elapsedMs;
  }

  pressDirection() {
    if (this.isRevealed) this.choiceIndex = (this.choiceIndex + 1) % this.choices.length;
  }

  pressAction() {
    if (this.isRevealed) this.#choiceActions[this.choices[this.choiceIndex]]();
  }

  pressMenu() {
    if (this.isRevealed) this.#leave();
  }

  #enter(phase) {
    this.phase = phase;
    this.choiceIndex = 0;
  }

  /** Starts on No, so an eager key press can't give shirts away. */
  #showConfirmation() {
    this.#enter('confirming');
    this.choiceIndex = this.choices.indexOf('No');
  }

  #askToConfirm() {
    if (this.given.length === 0) this.game.say([`TRADER: You haven't got ${this.request.description}. Be quick, I won't be here long.`]);
    else this.#showConfirmation();
  }

  #trade() {
    const { game, trader, given, copy, shirt } = this;
    game.progress.trade(given, copy);
    game.save();
    trader.leave();
    game.returnToTown();
    game.say([`${shirt.name} is yours! A piece of history.`, 'You look up, and the trader has gone.']);
  }

  #leave() {
    this.game.returnToTown();
    this.game.say(["TRADER: Suit yourself. I won't be here long."]);
  }
}
