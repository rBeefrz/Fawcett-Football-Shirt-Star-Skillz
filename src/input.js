const DIRECTION_BY_KEY = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
};
const ACTION_KEYS = new Set(['KeyZ', 'Space', 'Enter']);

export class Keyboard {
  #heldKeys = [];

  constructor(eventSource, onAction) {
    eventSource.addEventListener('keydown', (event) => this.#press(event, onAction));
    eventSource.addEventListener('keyup', (event) => this.#release(event.code));
    eventSource.addEventListener('blur', () => { this.#heldKeys = []; });
  }

  get heldDirections() {
    return this.#heldKeys.map((key) => DIRECTION_BY_KEY[key]);
  }

  #press(event, onAction) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const isAction = ACTION_KEYS.has(event.code);
    const isDirection = event.code in DIRECTION_BY_KEY;
    if (isAction || isDirection) event.preventDefault();
    if (event.repeat) return;
    if (isAction) onAction();
    if (isDirection) this.#heldKeys = [event.code, ...this.#heldKeys];
  }

  #release(code) {
    this.#heldKeys = this.#heldKeys.filter((key) => key !== code);
  }
}
