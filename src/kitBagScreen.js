import { resaleValueOf, SHIRTS } from './shirts.js';

export const KIT_BAG_COLUMNS = 2;

const CURSOR_STEPS = { left: -1, right: 1, up: -KIT_BAG_COLUMNS, down: KIT_BAG_COLUMNS };

/** The collection: every shirt in the game, with gaps for those not found yet. */
export class KitBagScreen {
  kind = 'kitBag';
  cursor = 0;

  constructor(game) {
    this.game = game;
  }

  get selectedShirt() {
    return SHIRTS[this.cursor];
  }

  update() {}

  pressDirection(direction) {
    const target = this.cursor + CURSOR_STEPS[direction];
    if (target >= 0 && target < SHIRTS.length) this.cursor = target;
  }

  pressAction() {
    const { game, selectedShirt } = this;
    if (!game.progress.hasSpare(selectedShirt.id)) return;
    const value = resaleValueOf(game.progress.copiesOf(selectedShirt.id)[0]);
    game.progress.sellSpare(selectedShirt.id);
    game.save();
    game.say([`Sold your scruffiest ${selectedShirt.club} for £${value}.`]);
  }

  pressMenu() {
    this.game.returnToTown();
  }
}
