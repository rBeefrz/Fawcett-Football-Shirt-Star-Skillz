import { CONDITIONS, RARITIES, SHIRTS } from './shirts.js';

const OUTCOMES = {
  shirt: { likelihood: 60 },
  junk: { likelihood: 28 },
  coins: { likelihood: 12 },
};

const JUNK = [
  'A tea towel of the Isle of Wight. Not a shirt.',
  'One shin pad. Left leg. Slightly warm.',
  'A signed photo of a referee. Nobody wants this.',
  'A scarf that says HALF AND HALF. You put it back quickly.',
  'A replica shirt! No, wait. A pillowcase.',
];

const LARGEST_COIN_FIND = 3;

/** @param {() => number} random returns a number from 0 up to, but not including, 1 */
export function pickFrom(items, random) {
  return items[Math.floor(random() * items.length)];
}

/** Picks a key from a table whose entries each have a `likelihood`. */
export function pickWeighted(table, random) {
  const names = Object.keys(table);
  const total = names.reduce((sum, name) => sum + table[name].likelihood, 0);
  let remaining = random() * total;
  const picked = names.find((name) => {
    remaining -= table[name].likelihood;
    return remaining < 0;
  });
  return picked ?? names[names.length - 1];
}

const FINDERS = {
  shirt(random) {
    const rarity = pickWeighted(RARITIES, random);
    const { id } = pickFrom(SHIRTS.filter((shirt) => shirt.rarity === rarity), random);
    return { copy: { shirtId: id, condition: pickWeighted(CONDITIONS, random) } };
  },
  junk: (random) => ({ description: pickFrom(JUNK, random) }),
  coins: (random) => ({ pounds: 1 + Math.floor(random() * LARGEST_COIN_FIND) }),
};

export function rummage(random) {
  const kind = pickWeighted(OUTCOMES, random);
  return { kind, ...FINDERS[kind](random) };
}
