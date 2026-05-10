import { state, addCoins, spend } from './state.js';
import { GACHA_PRICE, GACHA_PRIZES, MAX_LEVEL } from './config.js';
import { Fish } from './fish.js';
import { createToy } from './toys.js';
import { triggerLevelUpFlash } from './effects.js';
import { toast, showGachaReveal, updateHUD } from './ui.js';

function pickPrize() {
  const total = GACHA_PRIZES.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  for (const p of GACHA_PRIZES) {
    if (r < p.weight) return p;
    r -= p.weight;
  }
  return GACHA_PRIZES[0];
}

function applyPrize(prize) {
  switch (prize.id) {
    case 'toy': {
      const kinds = ['arch', 'castle', 'shipwreck'];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      const toy = createToy(kind);
      if (toy) state.toys.push(toy);
      const label = kind === 'arch' ? '🌈 Neon Arch' : kind === 'castle' ? '🏰 Castle' : '🚢 Shipwreck';
      return `Got a decoration: ${label}`;
    }
    case 'fish3': {
      for (let i = 0; i < 3; i++) {
        const f = new Fish(state.level);
        f.becomeLimited();
        state.fishes.push(f);
      }
      return '+3 limited-edition fish (glowing trail)';
    }
    case 'voucher': {
      if (state.level < MAX_LEVEL) {
        state.level++;
        for (const f of state.fishes) f.upgradeTo(state.level);
        triggerLevelUpFlash();
        return `Free upgrade to Lv.${state.level}!`;
      }
      // already maxed: refund 2x as compensation
      addCoins(GACHA_PRICE * 2);
      return `Tank is at max level — refunded ${GACHA_PRICE * 2} coins`;
    }
    case 'mermaid': {
      const candidates = state.fishes.filter(f => !f.mermaid);
      if (candidates.length === 0) {
        const f = new Fish(state.level);
        f.becomeMermaid();
        state.fishes.push(f);
        return 'Summoned a mermaid!';
      }
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      target.becomeMermaid();
      return 'A fish transformed into a mermaid 🧜‍♀️';
    }
  }
  return '';
}

export function drawGacha() {
  if (!spend(GACHA_PRICE)) {
    toast('Not enough coins');
    return;
  }
  const prize = pickPrize();
  const detail = applyPrize(prize);
  showGachaReveal(prize, detail);
  updateHUD();
}
