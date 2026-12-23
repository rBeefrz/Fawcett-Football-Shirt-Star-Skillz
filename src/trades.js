import { pickFrom } from './rummage.js';
import { priceOf, shirtWithId, WORLD_CUP_SHIRTS } from './shirts.js';

const LAST_COPY_PENALTY = 1000;

const ofRarity = (wanted) => ({ shirtId }) => shirtWithId(shirtId).rarity === wanted;
const isMint = ({ condition }) => condition === 'Mint';

/** Each need is filled by a different copy. */
export const REQUESTS = [
  { description: '2 rare shirts', needs: [ofRarity('rare'), ofRarity('rare')] },
  { description: 'a rare and a mint', needs: [ofRarity('rare'), isMint] },
  { description: 'a mint & uncommon', needs: [isMint, ofRarity('uncommon')] },
  { description: '3 uncommon shirts', needs: Array(3).fill(ofRarity('uncommon')) },
];

function waysToFill([need, ...otherNeeds], copies) {
  if (!need) return [[]];
  return copies.filter(need).flatMap((copy) => (
    waysToFill(otherNeeds, copies.filter((other) => other !== copy)).map((rest) => [copy, ...rest])
  ));
}

function sacrificeOf(given, copies) {
  const kept = copies.filter((copy) => !given.includes(copy));
  const lostShirtIds = new Set(given.map(({ shirtId }) => shirtId).filter((id) => !kept.some(({ shirtId }) => shirtId === id)));
  return given.reduce((sum, copy) => sum + priceOf(copy), 0) + lostShirtIds.size * LAST_COPY_PENALTY;
}

/** The copies the player would miss least, preferring spares; empty if the request can't be met. */
export function copiesToGive({ needs }, ownedCopies) {
  const tradeable = ownedCopies.filter((copy) => !ofRarity('legendary')(copy));
  const options = waysToFill(needs, tradeable).map((given) => ({ given, sacrifice: sacrificeOf(given, tradeable) }));
  return options.reduce(
    (best, option) => (option.sacrifice < best.sacrifice ? option : best),
    { given: [], sacrifice: Infinity },
  ).given;
}

export function missingWorldCupShirts(progress) {
  return WORLD_CUP_SHIRTS.filter(({ id }) => !progress.owns(id));
}

export function createTrade(progress, random) {
  const { id } = pickFrom(missingWorldCupShirts(progress), random);
  return { copy: { shirtId: id, condition: 'Mint' }, request: pickFrom(REQUESTS, random) };
}
