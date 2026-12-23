import { loadImages } from './images.js';

export const SHIRTS_PER_SHOWDOWN = 3;

export const RIVALS = {
  tarquin: {
    name: 'TARQUIN',
    portraitPath: 'assets/portraits/rival.png',
    firstWinPrize: 15,
    rematchPrize: 5,
    defeatCost: 5,
    team: [
      { shirtId: 'newcastle-brownies', condition: 'Good' },
      { shirtId: 'borussia-teeth', condition: 'Good' },
      { shirtId: 'real-madrizzle', condition: 'Good' },
    ],
    lines: {
      tooFewShirts: [
        'TARQUIN: You call that a collection? Daddy buys mine new.',
        "Come back with three different shirts and I'll destroy you.",
      ],
      challenge: ["TARQUIN: Three shirts? Adorable. Shirt Showdown. Now!"],
      playerWon: ['TARQUIN: This is so unfair! Those were limited edition!'],
      playerLost: ['TARQUIN: Ha! Straight back to the bargain bin.'],
    },
  },
};

export function rivalWithId(rivalId) {
  if (!(rivalId in RIVALS)) throw new Error(`Unknown rival "${rivalId}"`);
  return { id: rivalId, ...RIVALS[rivalId] };
}

export function loadPortraits() {
  return loadImages(Object.fromEntries(Object.entries(RIVALS).map(([id, { portraitPath }]) => [id, portraitPath])));
}
