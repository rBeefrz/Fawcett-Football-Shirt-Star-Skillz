import { COLLECTIONS, resaleValueOf } from './shirts.js';

export const KIT_BAG_COLUMNS = 2;

const ROW_STEPS = { up: -KIT_BAG_COLUMNS, down: KIT_BAG_COLUMNS };
const COLUMN_STEPS = { left: -1, right: 1 };

/** The collections, a page each, with gaps for shirts not found yet. */
export class KitBagScreen {
  kind = 'kitBag';
  page = 0;
  cursor = 0;

  constructor(game) {
    this.game = game;
  }

  get collection() {
    return COLLECTIONS[this.page];
  }

  get selectedShirt() {
    return this.collection.shirts[this.cursor];
  }

  update() {}

  pressDirection(direction) {
    if (direction in ROW_STEPS) this.#moveBy(ROW_STEPS[direction]);
    else this.#moveSideways(COLUMN_STEPS[direction]);
  }

  pressAction() {
    const { game, selectedShirt } = this;
    if (!game.progress.hasSpare(selectedShirt.id)) return;
    const value = resaleValueOf(game.progress.copiesOf(selectedShirt.id)[0]);
    game.progress.sellSpare(selectedShirt.id);
    game.save();
    game.say([`Sold your scruffiest ${selectedShirt.name} for £${value}.`]);
  }

  pressMenu() {
    this.game.returnToTown();
  }

  #moveBy(step) {
    const target = this.cursor + step;
    if (target >= 0 && target < this.collection.shirts.length) this.cursor = target;
  }

  /** Moving off the side of the grid turns the page. */
  #moveSideways(step) {
    const column = this.cursor % KIT_BAG_COLUMNS;
    const isLeavingGrid = column + step < 0 || column + step >= KIT_BAG_COLUMNS;
    if (isLeavingGrid) this.#turnPage(step);
    else this.#moveBy(step);
  }

  #turnPage(step) {
    if (!(this.page + step in COLLECTIONS)) return;
    this.page += step;
    this.cursor = step > 0 ? 0 : KIT_BAG_COLUMNS - 1;
  }
}
