import { state } from './state.js';
import { INITIAL_FISH_COUNT, INITIAL_PLANT_COUNT } from './config.js';
import { Fish } from './fish.js';
import { Plant } from './plant.js';
import { bindInput } from './input.js';
import { bindShop, getPrices, refreshToyPicker } from './shop.js';
import { bindUI, updateHUD, setToyPickerRefresh } from './ui.js';
import { startLoop } from './render.js';

const canvas = document.getElementById('tank');
const ctx = canvas.getContext('2d');

function resize() {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.scale(dpr, dpr);
  state.canvas.W = rect.width;
  state.canvas.H = rect.height;
}

window.addEventListener('resize', resize);
resize();

bindUI(getPrices);

for (let i = 0; i < INITIAL_FISH_COUNT; i++) state.fishes.push(new Fish(1));
const { W } = state.canvas;
for (let i = 0; i < INITIAL_PLANT_COUNT; i++) {
  state.plants.push(new Plant(W * (0.2 + 0.5 * i)));
}

bindInput(canvas);
bindShop();
setToyPickerRefresh(refreshToyPicker);
updateHUD();

startLoop(ctx);
