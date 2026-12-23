export const DIRECTIONS = {
  up: { dx: 0, dy: -1, opposite: 'down' },
  down: { dx: 0, dy: 1, opposite: 'up' },
  left: { dx: -1, dy: 0, opposite: 'right' },
  right: { dx: 1, dy: 0, opposite: 'left' },
};

export function neighbourOf({ x, y }, direction) {
  const { dx, dy } = DIRECTIONS[direction];
  return { x: x + dx, y: y + dy };
}
