import { shirtWithId } from './shirts.js';

export const REVEAL_MS = 700;
export const HAGGLE_SUCCESS_CHANCE = 0.6;
const HAGGLED_PRICE_FRACTION = 0.7;
const OFFENDED_SURCHARGE = 1;

/** A shirt is for sale: buy it, leave it or, at some places, haggle once. */
export class OfferScreen {
  kind = 'offer';
  choiceIndex = 0;
  shownForMs = 0;

  #choiceActions = {
    Buy: () => this.#buy(),
    Haggle: () => this.#haggle(),
    Leave: () => this.#leave(),
  };

  constructor(game, { copy, price, canHaggle }) {
    this.game = game;
    this.copy = copy;
    this.price = price;
    this.canHaggle = canHaggle;
    this.shirt = shirtWithId(copy.shirtId);
  }

  get choices() {
    return this.canHaggle ? ['Buy', 'Haggle', 'Leave'] : ['Buy', 'Leave'];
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

  pressDirection(direction) {
    const step = direction === 'right' || direction === 'down' ? 1 : -1;
    this.choiceIndex = (this.choiceIndex + step + this.choices.length) % this.choices.length;
  }

  /** Ignored during the reveal, so an eager key press can't buy a shirt unseen. */
  pressAction() {
    if (this.isRevealed) this.#choiceActions[this.choices[this.choiceIndex]]();
  }

  pressMenu() {
    if (this.isRevealed) this.#leave();
  }

  #buy() {
    const { game, copy, price, shirt } = this;
    const shortfall = Math.max(0, price - game.progress.pounds);
    if (shortfall > 0) {
      game.say([`You're £${shortfall} short. Gutting.`]);
      return;
    }
    const isNew = !game.progress.owns(shirt.id);
    game.progress.buy(copy, price);
    game.save();
    game.returnToTown();
    game.say([isNew ? `${shirt.name} is in the Kit Bag! Press X to admire it.` : `Another ${shirt.name}! You can sell the spare from the Kit Bag.`]);
  }

  #haggle() {
    this.canHaggle = false;
    this.choiceIndex = 0;
    if (this.game.random() < HAGGLE_SUCCESS_CHANCE) {
      this.price = Math.max(1, Math.floor(this.price * HAGGLED_PRICE_FRACTION));
      this.game.say([`"Go on then, £${this.price}. You're robbing me!"`]);
    } else {
      this.price += OFFENDED_SURCHARGE;
      this.game.say([`"How dare you! It's £${this.price} now."`]);
    }
  }

  #leave() {
    this.game.returnToTown();
    this.game.say(['You leave it for someone else.']);
  }
}
