/**
 * Places to rummage. Each table entry's likelihood is relative to the others in its table.
 * `priceMultiplier` applies to a shirt's usual price.
 */
const CHARITY_RAIL = {
  outcomes: { shirt: { likelihood: 60 }, junk: { likelihood: 28 }, coins: { likelihood: 12 } },
  rarities: { common: { likelihood: 60 }, uncommon: { likelihood: 28 }, rare: { likelihood: 12 } },
  conditions: {
    'Curry stain': { likelihood: 25 }, Bobbled: { likelihood: 35 }, Good: { likelihood: 30 }, Mint: { likelihood: 10 },
  },
  priceMultiplier: 1,
  canHaggle: false,
  junk: [
    'A tea towel of the Isle of Wight. Not a shirt.',
    'One shin pad. Left leg. Slightly warm.',
    'A signed photo of a referee. Nobody wants this.',
    'A scarf that says HALF AND HALF. You put it back quickly.',
    'A replica shirt! No, wait. A pillowcase.',
  ],
};

const CAR_BOOT = {
  outcomes: { shirt: { likelihood: 45 }, junk: { likelihood: 50 }, coins: { likelihood: 5 } },
  rarities: { common: { likelihood: 40 }, uncommon: { likelihood: 35 }, rare: { likelihood: 25 } },
  conditions: {
    'Curry stain': { likelihood: 45 }, Bobbled: { likelihood: 35 }, Good: { likelihood: 17 }, Mint: { likelihood: 3 },
  },
  priceMultiplier: 0.75,
  canHaggle: false,
  junk: [
    'A fondue set. Unused since 1978.',
    'A box of VHS tapes: Own Goals and Gaffes, volumes 2 to 9.',
    'A bread maker. Everyone is selling a bread maker.',
    'A football! Flat. Bitten by a dog.',
    'Somebody else\'s sunglasses. They want them back.',
  ],
};

const MARKET_STALL = {
  outcomes: { shirt: { likelihood: 80 }, junk: { likelihood: 20 } },
  rarities: { common: { likelihood: 45 }, uncommon: { likelihood: 42 }, rare: { likelihood: 13 } },
  conditions: { Bobbled: { likelihood: 25 }, Good: { likelihood: 50 }, Mint: { likelihood: 25 } },
  priceMultiplier: 1.4,
  canHaggle: true,
  junk: [
    'Three pairs of socks for a fiver. Tempting, but no.',
    'A phone case for a phone nobody has any more.',
    'A shirt with the badge upside down. Even you have standards.',
  ],
};

export const SOURCES = { charityRail: CHARITY_RAIL, carBoot: CAR_BOOT, marketStall: MARKET_STALL };
