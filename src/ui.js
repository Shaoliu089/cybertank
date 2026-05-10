import { state } from './state.js';
import { MAX_LEVEL, GACHA_PRICE } from './config.js';

const els = {};
let priceProvider = () => ({ fish: 0, upgrade: 0, plant: 0 });

export function bindUI(getPrices) {
  if (getPrices) priceProvider = getPrices;
  els.coins = document.getElementById('coins');
  els.level = document.getElementById('level');
  els.fishCount = document.getElementById('fishCount');
  els.priceFish = document.getElementById('priceFish');
  els.priceUpgrade = document.getElementById('priceUpgrade');
  els.pricePlant = document.getElementById('pricePlant');
  els.btnFish = document.getElementById('btnFish');
  els.btnUpgrade = document.getElementById('btnUpgrade');
  els.btnPlant = document.getElementById('btnPlant');
  els.btnGacha = document.getElementById('btnGacha');
  els.toast = document.getElementById('toast');
  els.gachaOverlay = document.getElementById('gachaOverlay');
  els.gachaIcon = document.getElementById('gachaIcon');
  els.gachaRarity = document.getElementById('gachaRarity');
  els.gachaName = document.getElementById('gachaName');
  els.gachaDetail = document.getElementById('gachaDetail');

  els.gachaOverlay.addEventListener('click', hideGachaReveal);
}

export function updateHUD() {
  const p = priceProvider();
  els.coins.textContent = Math.floor(state.coins);
  els.level.textContent = state.level;
  els.fishCount.textContent = state.fishes.length;
  els.priceFish.textContent = '● ' + p.fish;
  els.priceUpgrade.textContent = state.level >= MAX_LEVEL ? 'MAX' : '● ' + p.upgrade;
  els.pricePlant.textContent = '● ' + p.plant;
  els.btnFish.disabled = state.coins < p.fish;
  els.btnUpgrade.disabled = state.level >= MAX_LEVEL || state.coins < p.upgrade;
  els.btnPlant.disabled = state.coins < p.plant;
  if (els.btnGacha) els.btnGacha.disabled = state.coins < GACHA_PRICE;

  if (els.toyPickerEl && els.toyPickerEl.classList.contains('show') && refreshToyPickerFn) {
    refreshToyPickerFn();
  }
}

let revealTimer = null;
export function showGachaReveal(prize, detail) {
  els.gachaIcon.textContent = prize.icon;
  els.gachaRarity.textContent = prize.rarity.toUpperCase();
  els.gachaRarity.className = 'gacha-rarity ' + prize.rarity;
  els.gachaName.textContent = prize.name;
  els.gachaDetail.textContent = detail;
  els.gachaOverlay.classList.add('show');
  if (revealTimer) clearTimeout(revealTimer);
  revealTimer = setTimeout(hideGachaReveal, 3500);
}

export function hideGachaReveal() {
  els.gachaOverlay.classList.remove('show');
  if (revealTimer) { clearTimeout(revealTimer); revealTimer = null; }
}

let refreshToyPickerFn = null;
export function setToyPickerRefresh(fn) {
  refreshToyPickerFn = fn;
  els.toyPickerEl = document.getElementById('toyPicker');
}

let toastTimer = null;
export function toast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('show'), 1400);
}
