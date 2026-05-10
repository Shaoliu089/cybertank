import { state, spend } from './state.js';
import { PRICES, MAX_LEVEL, TOYS } from './config.js';
import { Fish } from './fish.js';
import { Plant } from './plant.js';
import { createToy } from './toys.js';
import { updateHUD, toast } from './ui.js';
import { triggerLevelUpFlash } from './effects.js';
import { drawGacha } from './gacha.js';

export function getPrices() {
  return {
    fish: PRICES.fishBase + state.fishes.length * PRICES.fishStep,
    upgrade: PRICES.upgradeBase * state.level,
    plant: PRICES.plantBase + state.plants.length * PRICES.plantStep,
  };
}

export function getToyPrice(kind) {
  return TOYS[kind].price + state.toys.length * PRICES.toyStep;
}

function buyFish() {
  const p = getPrices();
  if (!spend(p.fish)) return;
  state.fishes.push(new Fish(state.level));
  toast('🐟 New fish joined!');
  updateHUD();
}

function buyUpgrade() {
  const p = getPrices();
  if (state.level >= MAX_LEVEL) return;
  if (!spend(p.upgrade)) return;
  state.level++;
  for (const f of state.fishes) f.upgradeTo(state.level);
  triggerLevelUpFlash();
  toast('★ Tank upgraded to Lv.' + state.level + '!');
  updateHUD();
}

function buyPlant() {
  const p = getPrices();
  if (!spend(p.plant)) return;
  const { W } = state.canvas;
  state.plants.push(new Plant(Math.random() * (W - 100) + 50));
  toast('🌿 Plant added!');
  updateHUD();
}

function buyToy(kind) {
  const cfg = TOYS[kind];
  if (!cfg) return;
  const price = getToyPrice(kind);
  if (!spend(price)) return;
  const toy = createToy(kind);
  if (toy) state.toys.push(toy);
  toast(cfg.icon + ' ' + cfg.name + ' added!');
  updateHUD();
}

function toggleToyPicker(force) {
  const picker = document.getElementById('toyPicker');
  const show = typeof force === 'boolean' ? force : !picker.classList.contains('show');
  picker.classList.toggle('show', show);
  if (show) refreshToyPicker();
}

function refreshToyPicker() {
  const picker = document.getElementById('toyPicker');
  for (const card of picker.querySelectorAll('.toy-card')) {
    const kind = card.dataset.kind;
    const price = getToyPrice(kind);
    card.querySelector('.toy-price').textContent = '● ' + price;
    card.classList.toggle('disabled', state.coins < price);
  }
}

export function bindShop() {
  document.getElementById('btnFish').addEventListener('click', buyFish);
  document.getElementById('btnUpgrade').addEventListener('click', buyUpgrade);
  document.getElementById('btnPlant').addEventListener('click', buyPlant);
  document.getElementById('btnToy').addEventListener('click', () => toggleToyPicker());
  document.getElementById('btnGacha').addEventListener('click', drawGacha);

  const picker = document.getElementById('toyPicker');
  picker.addEventListener('click', (e) => {
    const card = e.target.closest('.toy-card');
    if (!card || card.classList.contains('disabled')) return;
    buyToy(card.dataset.kind);
    refreshToyPicker();
  });

  // Close picker when clicking outside
  document.addEventListener('click', (e) => {
    if (!picker.classList.contains('show')) return;
    if (e.target.closest('#toyPicker') || e.target.closest('#btnToy')) return;
    toggleToyPicker(false);
  });
}

export { refreshToyPicker };
