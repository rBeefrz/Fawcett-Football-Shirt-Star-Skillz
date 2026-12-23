import { CLUB_SHIRTS, CONDITIONS, RARITIES, shirtWithId } from './shirts.js';

const VINTAGE_CUTOFF_YEAR = 2000;
const VINTAGE_POINTS_PER_YEAR = 5;

const fromShirt = (measure) => ({ shirtId }) => measure(shirtWithId(shirtId));

/** What shirts are compared on. For every stat, higher is better. */
export const STATS = [
  { name: 'Prestige', valueOf: fromShirt(({ prestige }) => prestige) },
  { name: 'Vintage', valueOf: fromShirt(({ year }) => Math.max(0, VINTAGE_CUTOFF_YEAR - year) * VINTAGE_POINTS_PER_YEAR) },
  { name: 'Titles', valueOf: fromShirt(({ titles }) => titles) },
  { name: 'Rarity', valueOf: fromShirt(({ rarity }) => RARITIES[rarity].points) },
  { name: 'Condition', valueOf: ({ condition }) => CONDITIONS[condition].points },
  { name: 'Loudness', valueOf: fromShirt(({ loudness }) => loudness) },
];

const EVERY_CLUB_COPY = CLUB_SHIRTS.flatMap(({ id }) => (
  Object.keys(CONDITIONS).map((condition) => ({ shirtId: id, condition }))
));

/** The fraction of all possible club shirts that this one beats on a stat. */
export function strengthOf(copy, stat) {
  const value = stat.valueOf(copy);
  return EVERY_CLUB_COPY.filter((other) => stat.valueOf(other) < value).length / EVERY_CLUB_COPY.length;
}
