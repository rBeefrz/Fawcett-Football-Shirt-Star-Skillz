export const CLUB_SHIRTS = [
  { id: 'liverpuddle', name: 'Liverpuddle FC', nickname: 'Liverpuddle', year: 1991, rarity: 'uncommon', prestige: 90, titles: 20, loudness: 55 },
  { id: 'chelski', name: 'Chelski', nickname: 'Chelski', year: 1995, rarity: 'rare', prestige: 70, titles: 6, loudness: 99 },
  { id: 'arsenull', name: 'Arsenull', nickname: 'Arsenull', year: 1988, rarity: 'common', prestige: 80, titles: 14, loudness: 50 },
  { id: 'borechester-utd', name: 'Borechester Utd', nickname: 'Borechester', year: 1992, rarity: 'common', prestige: 95, titles: 21, loudness: 35 },
  { id: 'tottering-hotspuds', name: 'Tottering Hotspuds', nickname: 'Hotspuds', year: 1984, rarity: 'common', prestige: 58, titles: 2, loudness: 30 },
  { id: 'newcastle-brownies', name: 'Newcastle Brownies', nickname: 'Brownies', year: 1996, rarity: 'common', prestige: 52, titles: 7, loudness: 97 },
  { id: 'real-madrizzle', name: 'Real Madrizzle', nickname: 'Madrizzle', year: 1998, rarity: 'uncommon', prestige: 97, titles: 36, loudness: 15 },
  { id: 'barcelover', name: 'Barcelover', nickname: 'Barcelover', year: 1990, rarity: 'uncommon', prestige: 94, titles: 28, loudness: 80 },
  { id: 'inter-mulan', name: 'Inter Mulan', nickname: 'Mulan', year: 1989, rarity: 'rare', prestige: 82, titles: 19, loudness: 65 },
  { id: 'borussia-teeth', name: 'Borussia Teeth', nickname: 'Teeth', year: 1994, rarity: 'uncommon', prestige: 74, titles: 8, loudness: 95 },
];

/** Only street traders have these. Titles are World Cups won up to and including that year. */
export const WORLD_CUP_SHIRTS = [
  { id: 'uruguay-1950', name: 'Uruguay 1950', nickname: 'Uruguay', year: 1950, rarity: 'legendary', prestige: 95, titles: 2, loudness: 10, tale: 'They said nobody could win in that stadium. This lot did.' },
  { id: 'england-1966', name: 'England 1966', nickname: 'England', year: 1966, rarity: 'legendary', prestige: 96, titles: 1, loudness: 5, tale: 'They thought it was all over. It was, too.' },
  { id: 'brazil-1970', name: 'Brazil 1970', nickname: 'Brazil', year: 1970, rarity: 'legendary', prestige: 100, titles: 3, loudness: 60, tale: 'The most beautiful football ever played, and it wore this.' },
  { id: 'italy-1982', name: 'Italy 1982', nickname: 'Italy', year: 1982, rarity: 'legendary', prestige: 94, titles: 3, loudness: 30, tale: 'Three draws to start. World champions to finish.' },
  { id: 'argentina-1986', name: 'Argentina 1986', nickname: 'Argentina', year: 1986, rarity: 'legendary', prestige: 99, titles: 2, loudness: 55, tale: 'Eleven touches, half a team beaten, one goal. In this.' },
  { id: 'west-germany-1990', name: 'West Germany 1990', nickname: 'W. Germany', year: 1990, rarity: 'legendary', prestige: 97, titles: 3, loudness: 88, tale: 'Best zigzag in history. I will not be taking questions.' },
  { id: 'france-1998', name: 'France 1998', nickname: 'France', year: 1998, rarity: 'legendary', prestige: 93, titles: 1, loudness: 50, tale: 'Two headers in the final, and a million people in Paris.' },
  { id: 'spain-2010', name: 'Spain 2010', nickname: 'Spain', year: 2010, rarity: 'legendary', prestige: 92, titles: 1, loudness: 45, tale: 'Pass, pass, pass, pass. Then, in extra time, a goal.' },
];

/** Sold new at the sports shop. */
export const MODERN_SHIRTS = [
  { id: 'manchester-silly', name: 'Manchester Silly', nickname: 'Silly', year: 2024, rarity: 'modern', prestige: 86, titles: 10, loudness: 40 },
  { id: 'paris-saint-german', name: 'Paris Saint-German', nickname: 'Paris', year: 2024, rarity: 'modern', prestige: 84, titles: 13, loudness: 62 },
  { id: 'bayern-munchies', name: 'Bayern Munchies', nickname: 'Munchies', year: 2024, rarity: 'modern', prestige: 92, titles: 33, loudness: 48 },
  { id: 'juventoast', name: 'Juventoast', nickname: 'Juventoast', year: 2024, rarity: 'modern', prestige: 87, titles: 35, loudness: 58 },
  { id: 'inter-yermami', name: 'Inter Yermami', nickname: 'Yermami', year: 2024, rarity: 'modern', prestige: 60, titles: 1, loudness: 96 },
  { id: 'wrecks-ham', name: 'Wrecks-Ham', nickname: 'Wrecks-Ham', year: 2024, rarity: 'modern', prestige: 55, titles: 3, loudness: 44 },
];

export const COLLECTIONS = [
  { title: 'CLUBS', shirts: CLUB_SHIRTS, hint: 'Keep rummaging!' },
  { title: 'WORLD CUP', shirts: WORLD_CUP_SHIRTS, hint: 'Look out for traders!' },
  { title: 'MODERN', shirts: MODERN_SHIRTS, hint: 'Try the sports shop!' },
];

export const SHIRTS = COLLECTIONS.flatMap(({ shirts }) => shirts);

export const RARITIES = {
  modern: { basePrice: 14, points: 10 },
  common: { basePrice: 4, points: 30 },
  uncommon: { basePrice: 6, points: 60 },
  rare: { basePrice: 10, points: 90 },
  legendary: { basePrice: 50, points: 100 },
};

export const CONDITIONS = {
  'Curry stain': { priceMultiplier: 0.5, points: 20 },
  Bobbled: { priceMultiplier: 0.75, points: 45 },
  Good: { priceMultiplier: 1, points: 70 },
  Mint: { priceMultiplier: 1.5, points: 100 },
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
