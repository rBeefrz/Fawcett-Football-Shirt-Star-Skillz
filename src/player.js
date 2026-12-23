import { DIRECTIONS, neighbourOf } from './directions.js';

export const STEP_DURATION_MS = 220;

export class Player {
  constructor(placement) {
    this.placeAt(placement);
  }

  placeAt({ x, y, facing }) {
    this.x = x;
    this.y = y;
    this.facing = facing;
    this.remainingStepMs = 0;
  }

  get isWalking() {
    return this.remainingStepMs > 0;
  }

  /** Position in tiles, including the fraction of a step still to be walked. */
  get visiblePosition() {
    const { dx, dy } = DIRECTIONS[this.facing];
    const unwalked = this.remainingStepMs / STEP_DURATION_MS;
    return { x: this.x - dx * unwalked, y: this.y - dy * unwalked };
  }

  tryStep(direction, world) {
    this.facing = direction;
    const target = neighbourOf(this, direction);
    if (!world.isWalkable(target)) return;
    this.x = target.x;
    this.y = target.y;
    this.remainingStepMs = STEP_DURATION_MS;
  }

  continueStep(elapsedMs) {
    this.remainingStepMs = Math.max(0, this.remainingStepMs - elapsedMs);
  }
}
