import { Dialogue } from './dialogue.js';
import { DIRECTIONS } from './directions.js';
import { Player } from './player.js';
import { World } from './world.js';

export class Game {
  constructor(maps, start) {
    this.worlds = Object.fromEntries(
      Object.entries(maps).map(([mapId, map]) => [mapId, new World(map)]),
    );
    this.world = this.worlds[start.mapId];
    this.player = new Player(start);
    this.dialogue = new Dialogue();
  }

  /** @param {string[]} heldDirections most recently pressed first */
  update(elapsedMs, heldDirections) {
    if (this.dialogue.isOpen) return;
    if (this.player.isWalking) this.#continueWalking(elapsedMs);
    if (!this.player.isWalking && heldDirections.length > 0) {
      this.player.tryStep(heldDirections[0], this.world);
    }
  }

  pressAction() {
    if (this.dialogue.isOpen) this.dialogue.advance();
    else if (!this.player.isWalking) this.#interact();
  }

  #continueWalking(elapsedMs) {
    this.player.continueStep(elapsedMs);
    if (this.player.isWalking) return;
    for (const { destination } of this.world.warpsAt(this.player)) this.#travelTo(destination);
  }

  #travelTo(destination) {
    this.world = this.worlds[destination.mapId];
    this.player.placeAt(destination);
  }

  #interact() {
    const target = this.world.interactionTarget(this.player, this.player.facing);
    for (const person of this.world.peopleAt(target)) this.#talkTo(person);
    for (const notice of this.world.noticesAt(target)) this.dialogue.open(notice.text);
  }

  #talkTo(person) {
    person.facing = DIRECTIONS[this.player.facing].opposite;
    this.dialogue.open(person.speech);
  }
}
