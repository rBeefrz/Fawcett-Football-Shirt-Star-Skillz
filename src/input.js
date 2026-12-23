const DIRECTION_BY_KEY = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
};
const ACTION_KEYS = new Set(['KeyZ', 'Space', 'Enter']);
const MENU_KEYS = new Set(['KeyX', 'Escape']);

export class Keyboard {
  #heldKeys = [];
  #handlers;

  constructor(eventSource, { onAction, onMenu, onDirection }) {
    this.#handlers = { onAction, onMenu, onDirection };
    eventSource.addEventListener('keydown', (event) => this.#press(event));
    eventSource.addEventListener('keyup', (event) => this.#release(event.code));
    eventSource.addEventListener('blur', () => { this.#heldKeys = []; });
  }

  get heldDirections() {
    return this.#heldKeys.map((key) => DIRECTION_BY_KEY[key]);
  }

  #press(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const isAction = ACTION_KEYS.has(event.code);
    const isMenu = MENU_KEYS.has(event.code);
    const isDirection = event.code in DIRECTION_BY_KEY;
    if (isAction || isMenu || isDirection) event.preventDefault();
    if (event.repeat) return;
    if (isAction) this.#handlers.onAction();
    if (isMenu) this.#handlers.onMenu();
    if (isDirection) this.#pressDirection(event.code);
  }

  #pressDirection(code) {
    this.#heldKeys = [code, ...this.#heldKeys];
    this.#handlers.onDirection(DIRECTION_BY_KEY[code]);
  }

  #release(code) {
    this.#heldKeys = this.#heldKeys.filter((key) => key !== code);
  }
}
