export const INITIAL_COINS = 300;

export const PASSIVE_INCOME_PER_FISH = 0.05;
export const MAX_LEVEL = 3;

export const INITIAL_FISH_COUNT = 3;
export const INITIAL_PLANT_COUNT = 2;

export const PRICES = {
  fishBase: 50,
  fishStep: 25,
  upgradeBase: 200,
  plantBase: 80,
  plantStep: 40,
  toyStep: 60,
};

export const TOYS = {
  castle:    { name: 'Castle',     icon: '🏰', price: 250 },
  shipwreck: { name: 'Shipwreck',  icon: '🚢', price: 350 },
  arch:      { name: 'Neon Arch',  icon: '🌈', price: 180 },
};

export const GACHA_PRICE = 150;

export const GACHA_PRIZES = [
  { id: 'toy',      name: 'Cool Decoration',    icon: '✨', weight: 50, rarity: 'common' },
  { id: 'fish3',    name: 'Limited Fish ×3',    icon: '🐠', weight: 30, rarity: 'rare' },
  { id: 'voucher',  name: 'Free Upgrade Voucher', icon: '🎟️', weight: 10, rarity: 'epic' },
  { id: 'mermaid',  name: 'Mermaid Potion',     icon: '🧜‍♀️', weight: 10, rarity: 'legendary' },
];

export const REWARDS = {
  base: 5,
  perTier: 3,
};

export const FISH_PALETTES = [
  ['#ff7e5f', '#feb47b'],
  ['#36d1dc', '#5b86e5'],
  ['#fcb045', '#fd1d1d'],
  ['#a8edea', '#fed6e3'],
  ['#d4fc79', '#96e6a1'],
];

export const RARE_FISH_PALETTES = [
  ['#ff6ec4', '#7873f5'],
  ['#ffd700', '#ff8c00'],
];

export const TANK_TINTS = [
  ['#0d2847', '#1a4d7a', '#0a3050'],
  ['#1a1a4a', '#2d3a8c', '#0f1a4a'],
  ['#2d0a4a', '#5b2d8c', '#1a0a3a'],
];

export function pickFishColors(level) {
  if (level >= 3 && Math.random() < 0.6) {
    return RARE_FISH_PALETTES[Math.floor(Math.random() * RARE_FISH_PALETTES.length)];
  }
  return FISH_PALETTES[Math.floor(Math.random() * FISH_PALETTES.length)];
}

// Each species defines body proportions, tail shape, fin style and motion.
// sizeMul scales the base size; speedMul scales max speed and animation.
export const SPECIES = {
  // Small zippy schooling fish — small, fast, tall thin tail
  guppy: {
    name: 'Neon Tetra',
    sizeMul: 0.65,
    speedMul: 1.4,
    bodyAspect: 0.45,    // body height / length
    tailStyle: 'fan',
    finStyle: 'small',
    stripe: 'glow',
  },
  // Default oval fish — medium
  goldfish: {
    name: 'Goldfish',
    sizeMul: 1.0,
    speedMul: 1.0,
    bodyAspect: 0.55,
    tailStyle: 'flowing',
    finStyle: 'normal',
    stripe: null,
  },
  // Wide round body, slow — angelfish-like
  angel: {
    name: 'Angelfish',
    sizeMul: 1.15,
    speedMul: 0.8,
    bodyAspect: 0.85,
    tailStyle: 'twin',
    finStyle: 'tall',
    stripe: 'vertical',
  },
  // Long thin body — eel-ish
  eel: {
    name: 'Electric Eel',
    sizeMul: 1.3,
    speedMul: 1.1,
    bodyAspect: 0.28,
    tailStyle: 'pointed',
    finStyle: 'ridge',
    stripe: 'spots',
  },
  // Big chunky boss — slow
  whale: {
    name: 'Orca',
    sizeMul: 1.8,
    speedMul: 0.65,
    bodyAspect: 0.5,
    tailStyle: 'fluke',
    finStyle: 'big',
    stripe: 'bicolor',
  },
  // Puffer — round ball
  puffer: {
    name: 'Pufferfish',
    sizeMul: 0.9,
    speedMul: 0.7,
    bodyAspect: 0.95,
    tailStyle: 'tiny',
    finStyle: 'small',
    stripe: 'spots',
  },
  // Tropical striped — medium
  clown: {
    name: 'Clownfish',
    sizeMul: 0.95,
    speedMul: 1.1,
    bodyAspect: 0.6,
    tailStyle: 'normal',
    finStyle: 'normal',
    stripe: 'bands',
  },
};

const SPECIES_KEYS = Object.keys(SPECIES);

export function randomSpecies() {
  return SPECIES_KEYS[Math.floor(Math.random() * SPECIES_KEYS.length)];
}
