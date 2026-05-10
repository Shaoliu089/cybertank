import { INITIAL_COINS } from './config.js';

export const state = {
  coins: INITIAL_COINS,
  level: 1,
  fishes: [],
  foods: [],
  plants: [],
  toys: [],
  bubbles: [],
  coinPops: [],
  mouse: { x: -9999, y: -9999, active: false },
  canvas: { W: 0, H: 0 },
};

export function canAfford(amount) {
  return state.coins >= amount;
}

export function spend(amount) {
  if (!canAfford(amount)) return false;
  state.coins -= amount;
  return true;
}

export function addCoins(amount) {
  state.coins += amount;
}
