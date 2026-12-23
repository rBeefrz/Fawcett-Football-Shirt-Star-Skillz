import { CLUB_SHIRTS, priceOf } from './shirts.js';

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
  shirt({ rarities, conditions, priceMultiplier, canHaggle }, random) {
    const rarity = pickWeighted(rarities, random);
    const { id } = pickFrom(CLUB_SHIRTS.filter((shirt) => shirt.rarity === rarity), random);
    const copy = { shirtId: id, condition: pickWeighted(conditions, random) };
    return { offer: { copy, price: Math.max(1, Math.round(priceOf(copy) * priceMultiplier)), canHaggle } };
  },
  junk: ({ junk }, random) => ({ description: pickFrom(junk, random) }),
  coins: (source, random) => ({ pounds: 1 + Math.floor(random() * LARGEST_COIN_FIND) }),
};

export function rummage(source, random) {
  const kind = pickWeighted(source.outcomes, random);
  return { kind, ...FINDERS[kind](source, random) };
}
