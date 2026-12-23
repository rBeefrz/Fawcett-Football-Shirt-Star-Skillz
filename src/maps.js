/** Tiles marked B are covered by the map's buildings. */
const TOWN_ROWS = [
  'TTTTTTTTTTTTTTTTTTTT',
  'T..................T',
  'T..BBBBB....BBBBBB.T',
  'T..BBBBB....BBBBBB.T',
  'T..BBBBB....BBBBBB.T',
  'T..BBBBB....BBBBBB.T',
  'T....,..f..s...,...T',
  'T....,,,,,,,,,,,...T',
  'T.f......,,.....f..T',
  'T........,,........T',
  'T..~~~~..,,.npppp..T',
  'T..~~~~..,,.npppp..T',
  'T..~~~~..,,.npppp..T',
  'T........,,..f.....T',
  'T.f......,,........T',
  'T........,,........T',
  'T.......s,,........T',
  'TTTTTTTTTbbTTTTTTTTT',
];

const CHARITY_SHOP_ROWS = [
  '##########',
  '#hhhh_kkk#',
  '#____c___#',
  '#____cccc#',
  '#_hh_____#',
  '#_hh_____#',
  '#________#',
  '#________#',
  '####m#####',
];

export const START = { mapId: 'nutmegTown', x: 5, y: 6, facing: 'down' };

export const MAPS = {
  nutmegTown: {
    rows: TOWN_ROWS,
    buildings: [
      { name: 'home', x: 3, y: 2 },
      { name: 'charityShop', x: 12, y: 2 },
    ],
    traderSpots: [
      { x: 3, y: 8 }, { x: 17, y: 9 }, { x: 4, y: 14 }, { x: 17, y: 15 }, { x: 6, y: 15 }, { x: 10, y: 3 },
    ],
    people: [
      {
        x: 8, y: 9, facing: 'right', look: 'elder',
        speech: [
          'GAFFER: Welcome to Nutmeg Town! So you want to be a shirt hunter?',
          'Shops sell the modern stuff. The rare gems hide in charity shops and car boots.',
        ],
      },
      {
        x: 14, y: 13, facing: 'up', look: 'kid',
        speech: [
          'KID: I met a street trader once. Had a real World Cup shirt!',
          "You can't buy those in any shop. You have to trade. They never stay long!",
        ],
      },
      { x: 11, y: 14, facing: 'left', look: 'rival', rivalId: 'tarquin', speech: [] },
    ],
    notices: [
      { x: 11, y: 6, text: ['SECOND HALF CHARITY SHOP. Pre-loved shirts, extra time guaranteed.'] },
      { x: 8, y: 16, text: ['NUTMEG TOWN. Straight through the legs of the countryside.'] },
      { x: 5, y: 5, text: ["Home. Mum's just mopped. Best stay out until the floor dries."] },
      { x: 9, y: 17, text: ['ROAD CLOSED. Pitch inspection in progress.'] },
      { x: 10, y: 17, text: ['ROAD CLOSED. Pitch inspection in progress.'] },
    ],
    warps: [
      { x: 15, y: 5, destination: { mapId: 'charityShop', x: 4, y: 7, facing: 'up' } },
    ],
  },
  charityShop: {
    rows: CHARITY_SHOP_ROWS,
    buildings: [],
    traderSpots: [],
    people: [
      {
        x: 7, y: 2, facing: 'down', look: 'shopkeeper',
        speech: [
          'VOLUNTEER: Hello love! Welcome to Second Half.',
          'Have a good rummage through the rails. We restock every couple of minutes.',
          'Got two the same? Sell your spare from the Kit Bag. Press X to open it.',
        ],
      },
    ],
    notices: [],
    warps: [
      { x: 4, y: 8, destination: { mapId: 'nutmegTown', x: 15, y: 6, facing: 'down' } },
    ],
  },
};
