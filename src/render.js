import { state } from './state.js';
import { drawBackground } from './background.js';
import { spawnBubbleIfNeeded, updateAndDrawBubbles } from './bubbles.js';
import { updateAndDrawFoods } from './food.js';
import { drawToys } from './toys.js';
import { drawEffects } from './effects.js';
import { updateHUD } from './ui.js';

function drawCoinPops(ctx) {
  for (let i = state.coinPops.length - 1; i >= 0; i--) {
    const p = state.coinPops[i];
    p.y -= 0.8;
    p.life--;

    ctx.globalAlpha = Math.max(0, p.life / 60);
    ctx.fillStyle = '#ffd84d';
    ctx.font = 'bold 16px Segoe UI, -apple-system, sans-serif';
    ctx.shadowColor = '#000';
    ctx.shadowBlur = 4;
    ctx.fillText('+' + p.val, p.x, p.y);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    if (p.life <= 0) state.coinPops.splice(i, 1);
  }
}

export function startLoop(ctx) {
  let lastCoins = -1;
  let lastFishCount = -1;

  function loop(t) {
    const { W, H } = state.canvas;
    ctx.clearRect(0, 0, W, H);

    drawBackground(ctx, t);

    for (const p of state.plants) p.draw(ctx, t);
    drawToys(ctx, t);

    spawnBubbleIfNeeded();
    updateAndDrawBubbles(ctx, t);

    updateAndDrawFoods(ctx, t);

    for (const fish of state.fishes) {
      fish.update();
      fish.draw(ctx);
    }

    drawCoinPops(ctx);
    drawEffects(ctx);

    // Refresh HUD only when relevant numbers change
    if (state.coins !== lastCoins || state.fishes.length !== lastFishCount) {
      lastCoins = state.coins;
      lastFishCount = state.fishes.length;
      updateHUD();
    }

    requestAnimationFrame(loop);
  }

  requestAnimationFrame(loop);
}
