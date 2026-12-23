export const SHIRTS = [
  { id: 'liverpuddle', club: 'Liverpuddle FC', nickname: 'Liverpuddle', year: 1991, rarity: 'uncommon', prestige: 90, titles: 20, loudness: 55 },
  { id: 'chelski', club: 'Chelski', nickname: 'Chelski', year: 1995, rarity: 'rare', prestige: 70, titles: 6, loudness: 99 },
  { id: 'arsenull', club: 'Arsenull', nickname: 'Arsenull', year: 1988, rarity: 'common', prestige: 80, titles: 14, loudness: 50 },
  { id: 'borechester-utd', club: 'Borechester Utd', nickname: 'Borechester', year: 1992, rarity: 'common', prestige: 95, titles: 21, loudness: 35 },
  { id: 'tottering-hotspuds', club: 'Tottering Hotspuds', nickname: 'Hotspuds', year: 1984, rarity: 'common', prestige: 58, titles: 2, loudness: 30 },
  { id: 'newcastle-brownies', club: 'Newcastle Brownies', nickname: 'Brownies', year: 1996, rarity: 'common', prestige: 52, titles: 7, loudness: 97 },
  { id: 'real-madrizzle', club: 'Real Madrizzle', nickname: 'Madrizzle', year: 1998, rarity: 'uncommon', prestige: 97, titles: 36, loudness: 15 },
  { id: 'barcelover', club: 'Barcelover', nickname: 'Barcelover', year: 1990, rarity: 'uncommon', prestige: 94, titles: 28, loudness: 80 },
  { id: 'inter-mulan', club: 'Inter Mulan', nickname: 'Mulan', year: 1989, rarity: 'rare', prestige: 82, titles: 19, loudness: 65 },
  { id: 'borussia-teeth', club: 'Borussia Teeth', nickname: 'Teeth', year: 1994, rarity: 'uncommon', prestige: 74, titles: 8, loudness: 95 },
];

export const RARITIES = {
  common: { likelihood: 60, basePrice: 4, points: 30 },
  uncommon: { likelihood: 28, basePrice: 6, points: 60 },
  rare: { likelihood: 12, basePrice: 10, points: 90 },
};

export const CONDITIONS = {
  'Curry stain': { likelihood: 25, priceMultiplier: 0.5, points: 20 },
  Bobbled: { likelihood: 35, priceMultiplier: 0.75, points: 45 },
  Good: { likelihood: 30, priceMultiplier: 1, points: 70 },
  Mint: { likelihood: 10, priceMultiplier: 1.5, points: 100 },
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
