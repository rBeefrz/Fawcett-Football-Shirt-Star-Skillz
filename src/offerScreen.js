import { shirtWithId } from './shirts.js';

export const REVEAL_MS = 700;
const CHOICES = ['Buy', 'Leave'];

/** A shirt has been found: buy it or put it back. */
export class OfferScreen {
  kind = 'offer';
  choices = CHOICES;
  choiceIndex = 0;
  shownForMs = 0;

  constructor(game, copy) {
    this.game = game;
    this.copy = copy;
    this.shirt = shirtWithId(copy.shirtId);
  }

  get revealProgress() {
    return Math.min(1, this.shownForMs / REVEAL_MS);
  }

  get isRevealed() {
    return this.revealProgress === 1;
  }

  update(elapsedMs) {
    this.shownForMs += elapsedMs;
  }

  pressDirection() {
    this.choiceIndex = (this.choiceIndex + 1) % this.choices.length;
  }

  /** Ignored during the reveal, so an eager key press can't buy a shirt unseen. */
  pressAction() {
    if (!this.isRevealed) return;
    if (this.choices[this.choiceIndex] === 'Buy') this.#buy();
    else this.#leave();
  }

  pressMenu() {
    if (this.isRevealed) this.#leave();
  }

  #buy() {
    const { game, copy, shirt } = this;
    const shortfall = game.progress.poundsShortFor(copy);
    if (shortfall > 0) {
      game.say([`You're £${shortfall} short. Gutting.`]);
      return;
    }
    const isNew = game.progress.copiesOf(shirt.id).length === 0;
    game.progress.buy(copy);
    game.save();
    game.returnToTown();
    game.say([isNew ? `${shirt.club} is in the Kit Bag! Press X to admire it.` : `Another ${shirt.club}! You can sell the spare from the Kit Bag.`]);
  }

  #leave() {
    this.game.returnToTown();
    this.game.say(['You put it back on the rail.']);
  }
}
