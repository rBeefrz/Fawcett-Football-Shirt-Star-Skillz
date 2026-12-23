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
  'TTTTTTTTT,,TTTTTTTTT',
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

const STOPPAGE_ROWS = [
  'TTTTTTTTT,,TTTTTTTTT',
  'T........,,........T',
  'T.BBBBBB.,,.BB.BB..T',
  'T.BBBBBB.,,.BB.BB..T',
  'T.BBBBBB.,,........T',
  'T.BBBBBB.,,.BB.BB..T',
  'T....,...,,.BB.BB..T',
  'T....,,,,,,...s....T',
  'T..s.....,,........T',
  'T.BBB.BBB,,.BBB.f..T',
  'T.BBB.BBB,,.BBB....T',
  'T........,,........T',
  'T.f......,,......f.T',
  ',,,,,,,,,,,,,,,,,,,,',
  ',,,,,,,,,,,,,,,,,,,,',
  '~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~',
  '~~~~~~~~~~~~~~~~~~~~',
];

const SPORTS_SHOP_ROWS = [
  '##########',
  '#MMM__MMM#',
  '#________#',
  '#________#',
  '#____cccc#',
  '#____c___#',
  '#____cccc#',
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
    displays: [],
    traderSpots: [
      { x: 3, y: 8 }, { x: 17, y: 9 }, { x: 4, y: 14 }, { x: 17, y: 15 }, { x: 6, y: 15 }, { x: 10, y: 3 },
    ],
    people: [
      {
        x: 8, y: 9, facing: 'right', look: 'elder',
        speech: [
          'GAFFER: Welcome to Nutmeg Town! So you want to be a shirt hunter?',
          'Shops sell the modern stuff. For rare gems, try charity shops, or the car boot sale down south.',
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
      { x: 8, y: 16, text: ['NUTMEG TOWN. South for Stoppage-on-Sea: car boots, market and beach.'] },
      { x: 5, y: 5, text: ["Home. Mum's just mopped. Best stay out until the floor dries."] },
    ],
    warps: [
      { x: 15, y: 5, destination: { mapId: 'charityShop', x: 4, y: 7, facing: 'up' } },
      { x: 9, y: 17, destination: { mapId: 'stoppageOnSea', x: 9, y: 1, facing: 'down' } },
      { x: 10, y: 17, destination: { mapId: 'stoppageOnSea', x: 10, y: 1, facing: 'down' } },
    ],
  },
  stoppageOnSea: {
    rows: STOPPAGE_ROWS,
    buildings: [
      { name: 'sportsShop', x: 2, y: 2 },
      { name: 'carBoot', x: 12, y: 2 },
      { name: 'carBoot', x: 15, y: 2 },
      { name: 'carBoot', x: 12, y: 5 },
      { name: 'carBoot', x: 15, y: 5 },
      { name: 'marketStall', x: 2, y: 9 },
      { name: 'marketStall', x: 6, y: 9 },
      { name: 'marketStall', x: 12, y: 9 },
    ],
    displays: [],
    traderSpots: [],
    people: [
      {
        x: 14, y: 4, facing: 'left', look: 'elder',
        speech: ['BOOT SALE BRIAN: Mostly junk, I admit. But the odd rare shirt slips through, if you can live with the stains.'],
      },
      {
        x: 5, y: 11, facing: 'up', look: 'shopkeeper',
        speech: [
          'MARKET MAUREEN: Our shirts are nicer than the car boot, love. Priced to match.',
          "Try haggling! Some of us enjoy it. Some of us don't.",
        ],
      },
      { x: 14, y: 13, facing: 'down', look: 'kid', speech: ['KID: I kicked my ball in the sea. It was a cross. For the ferry.'] },
    ],
    notices: [
      { x: 14, y: 7, text: ['CAR BOOT SALE. No early birds. No refunds. No bread makers.'] },
      { x: 3, y: 8, text: ['STOPPAGE-ON-SEA MARKET. Haggling at your own risk.'] },
    ],
    warps: [
      { x: 9, y: 0, destination: { mapId: 'nutmegTown', x: 9, y: 16, facing: 'up' } },
      { x: 10, y: 0, destination: { mapId: 'nutmegTown', x: 10, y: 16, facing: 'up' } },
      { x: 5, y: 5, destination: { mapId: 'sportsShop', x: 4, y: 7, facing: 'up' } },
    ],
  },
  sportsShop: {
    rows: SPORTS_SHOP_ROWS,
    buildings: [],
    displays: [
      { x: 1, y: 1, shirtId: 'manchester-silly' },
      { x: 2, y: 1, shirtId: 'paris-saint-german' },
      { x: 3, y: 1, shirtId: 'bayern-munchies' },
      { x: 6, y: 1, shirtId: 'juventoast' },
      { x: 7, y: 1, shirtId: 'inter-yermami' },
      { x: 8, y: 1, shirtId: 'wrecks-ham' },
    ],
    traderSpots: [],
    people: [
      {
        x: 7, y: 5, facing: 'up', look: 'clerk',
        speech: ["ASSISTANT: Welcome to Sport-ish. Everything's this season, everything's mint, and no, I can't do you a discount."],
      },
    ],
    notices: [],
    warps: [
      { x: 4, y: 8, destination: { mapId: 'stoppageOnSea', x: 5, y: 6, facing: 'down' } },
    ],
  },
  charityShop: {
    rows: CHARITY_SHOP_ROWS,
    buildings: [],
    displays: [],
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
