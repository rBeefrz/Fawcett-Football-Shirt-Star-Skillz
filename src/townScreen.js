import { DIRECTIONS } from './directions.js';
import { KitBagScreen } from './kitBagScreen.js';
import { OfferScreen } from './offerScreen.js';
import { Player } from './player.js';
import { rivalWithId, SHIRTS_PER_SHOWDOWN } from './rivals.js';
import { rummage } from './rummage.js';
import { priceOf } from './shirts.js';
import { ShowdownScreen } from './showdownScreen.js';
import { SOURCES } from './sources.js';
import { TradeScreen } from './tradeScreen.js';
import { StreetTrader } from './streetTrader.js';
import { World } from './world.js';

export class TownScreen {
  kind = 'town';

  #reactions = {
    shirt: ({ offer }) => this.game.show(new OfferScreen(this.game, offer)),
    junk: ({ description }) => this.game.say([description]),
    coins: ({ pounds }) => {
      this.game.progress.earn(pounds);
      this.game.say([`You found £${pounds} in a pocket! Finders keepers.`]);
    },
  };

  constructor(game, maps, start) {
    this.game = game;
    this.worlds = Object.fromEntries(
      Object.entries(maps).map(([mapId, map]) => [mapId, new World(mapId, map)]),
    );
    this.world = this.worlds[start.mapId];
    this.player = new Player(start);
    this.trader = new StreetTrader(this.worlds.nutmegTown, game);
  }

  update(elapsedMs, heldDirections) {
    this.trader.update(this.player);
    if (this.player.isWalking) this.#continueWalking(elapsedMs);
    if (!this.player.isWalking && heldDirections.length > 0) {
      this.player.tryStep(heldDirections[0], this.world);
    }
  }

  /** Walking follows held keys in update(), so single presses do nothing here. */
  pressDirection() {}

  pressAction() {
    if (!this.player.isWalking) this.#interact();
  }

  pressMenu() {
    if (!this.player.isWalking) this.game.show(new KitBagScreen(this.game));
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
    for (const notice of this.world.noticesAt(target)) this.game.say(notice.text);
    for (const place of this.world.rummagePlacesAt(target)) this.#rummageAt(place);
    for (const { shirtId } of this.world.displaysAt(target)) this.#offerNew(shirtId);
  }

  #talkTo(person) {
    person.facing = DIRECTIONS[this.player.facing].opposite;
    if (person === this.trader.person) this.game.show(new TradeScreen(this.game, this.trader));
    else if (person.rivalId) this.#challenge(rivalWithId(person.rivalId));
    else this.game.say(person.speech);
  }

  #challenge(rival) {
    if (this.game.progress.distinctShirtCount < SHIRTS_PER_SHOWDOWN) {
      this.game.say(rival.lines.tooFewShirts);
      return;
    }
    this.game.show(new ShowdownScreen(this.game, rival));
    this.game.say(rival.lines.challenge);
  }

  #rummageAt({ id, sourceName }) {
    const { progress, random, now } = this.game;
    if (!progress.isStocked(id, now())) {
      this.game.say(["You've been through this one. Give them time to restock."]);
      return;
    }
    progress.markSearched(id, now());
    const outcome = rummage(SOURCES[sourceName], random);
    this.#reactions[outcome.kind](outcome);
    this.game.save();
  }

  #offerNew(shirtId) {
    const copy = { shirtId, condition: 'Mint' };
    this.game.show(new OfferScreen(this.game, { copy, price: priceOf(copy), canHaggle: false }));
  }
}
