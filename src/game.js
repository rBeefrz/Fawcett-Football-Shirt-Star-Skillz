import { Dialogue } from './dialogue.js';
import { TownScreen } from './townScreen.js';

/** Routes time and key presses to the open dialogue or the current screen. */
export class Game {
  /** @param services `progress`, `save(progress)`, `random()` and `now()` */
  constructor(maps, start, { progress, save, random, now }) {
    this.progress = progress;
    this.random = random;
    this.now = now;
    this.save = () => save(progress);
    this.dialogue = new Dialogue();
    this.town = new TownScreen(this, maps, start);
    this.screen = this.town;
  }

  show(screen) {
    this.screen = screen;
  }

  returnToTown() {
    this.screen = this.town;
  }

  say(passages) {
    this.dialogue.open(passages);
  }

  /** @param {string[]} heldDirections most recently pressed first */
  update(elapsedMs, heldDirections) {
    if (!this.dialogue.isOpen) this.screen.update(elapsedMs, heldDirections);
  }

  pressAction() {
    if (this.dialogue.isOpen) this.dialogue.advance();
    else this.screen.pressAction();
  }

  pressDirection(direction) {
    if (!this.dialogue.isOpen) this.screen.pressDirection(direction);
  }

  pressMenu() {
    if (!this.dialogue.isOpen) this.screen.pressMenu();
  }
}
