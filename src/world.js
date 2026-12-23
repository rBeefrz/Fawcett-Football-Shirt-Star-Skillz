import { neighbourOf } from './directions.js';

const WALKABLE_TILES = new Set(['.', ',', 'f', 'p', '_', 'm']);
const COUNTER_TILE = 'c';
const SHIRT_RAIL_TILE = 'h';

const isAt = (position) => (thing) => thing.x === position.x && thing.y === position.y;

export class World {
  constructor(id, { rows, buildings, traderSpots, people, notices, warps }) {
    this.id = id;
    this.rows = rows;
    this.width = rows[0].length;
    this.height = rows.length;
    this.buildings = buildings;
    this.traderSpots = traderSpots;
    this.people = people.map((person) => ({ ...person }));
    this.notices = notices;
    this.warps = warps;
  }

  contains({ x, y }) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }

  tileAt(position) {
    if (!this.contains(position)) {
      throw new RangeError(`No tile at (${position.x}, ${position.y})`);
    }
    return this.rows[position.y][position.x];
  }

  /** A name for one tile that is unique across every map. */
  idOf({ x, y }) {
    return `${this.id}:${x},${y}`;
  }

  isShirtRail(position) {
    return this.contains(position) && this.tileAt(position) === SHIRT_RAIL_TILE;
  }

  isWalkable(position) {
    if (!this.contains(position) || this.people.some(isAt(position))) return false;
    return WALKABLE_TILES.has(this.tileAt(position)) || this.warps.some(isAt(position));
  }

  addPerson(person) {
    this.people = [...this.people, person];
  }

  removePerson(person) {
    this.people = this.people.filter((other) => other !== person);
  }

  warpsAt(position) {
    return this.warps.filter(isAt(position));
  }

  peopleAt(position) {
    return this.people.filter(isAt(position));
  }

  noticesAt(position) {
    return this.notices.filter(isAt(position));
  }

  /** Conversations reach across shop counters. */
  interactionTarget(position, facing) {
    const adjacent = neighbourOf(position, facing);
    const facesCounter = this.contains(adjacent) && this.tileAt(adjacent) === COUNTER_TILE;
    return facesCounter ? neighbourOf(adjacent, facing) : adjacent;
  }
}
