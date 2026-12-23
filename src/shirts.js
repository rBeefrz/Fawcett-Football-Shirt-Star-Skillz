export const SHIRTS = [
  { id: 'liverpuddle', club: 'Liverpuddle FC', era: 'Early 90s', type: 'Retro', rarity: 'uncommon' },
  { id: 'chelski', club: 'Chelski', era: 'Mid 90s', type: 'Flashy', rarity: 'rare' },
  { id: 'arsenull', club: 'Arsenull', era: 'Late 80s', type: 'Retro', rarity: 'common' },
  { id: 'borechester-utd', club: 'Borechester Utd', era: 'Early 90s', type: 'Retro', rarity: 'common' },
  { id: 'tottering-hotspuds', club: 'Tottering Hotspuds', era: '80s', type: 'Classy', rarity: 'common' },
  { id: 'newcastle-brownies', club: 'Newcastle Brownies', era: 'Mid 90s', type: 'Stripes', rarity: 'common' },
  { id: 'real-madrizzle', club: 'Real Madrizzle', era: 'Late 90s', type: 'Classy', rarity: 'uncommon' },
  { id: 'barcelover', club: 'Barcelover', era: 'Early 90s', type: 'Stripes', rarity: 'uncommon' },
  { id: 'inter-mulan', club: 'Inter Mulan', era: 'Late 80s', type: 'Stripes', rarity: 'rare' },
  { id: 'borussia-teeth', club: 'Borussia Teeth', era: 'Mid 90s', type: 'Flashy', rarity: 'uncommon' },
];

export const RARITIES = {
  common: { likelihood: 60, basePrice: 4 },
  uncommon: { likelihood: 28, basePrice: 6 },
  rare: { likelihood: 12, basePrice: 10 },
};

export const CONDITIONS = {
  'Curry stain': { likelihood: 25, priceMultiplier: 0.5 },
  Bobbled: { likelihood: 35, priceMultiplier: 0.75 },
  Good: { likelihood: 30, priceMultiplier: 1 },
  Mint: { likelihood: 10, priceMultiplier: 1.5 },
};

const RESALE_FRACTION = 0.5;

export function shirtWithId(shirtId) {
  const shirt = SHIRTS.find(({ id }) => id === shirtId);
  if (!shirt) throw new Error(`Unknown shirt "${shirtId}"`);
  return shirt;
}

export function artworkPathOf({ id }) {
  return `assets/shirts/${id}.webp`;
}

export function priceOf({ shirtId, condition }) {
  const { basePrice } = RARITIES[shirtWithId(shirtId).rarity];
  return Math.round(basePrice * CONDITIONS[condition].priceMultiplier);
}

export function resaleValueOf(copy) {
  return Math.max(1, Math.floor(priceOf(copy) * RESALE_FRACTION));
}
