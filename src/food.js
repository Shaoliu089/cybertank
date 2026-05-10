import { state } from './state.js';

export function dropFood(x, y, count = 3) {
  for (let i = 0; i < count; i++) {
    state.foods.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 10,
      phase: Math.random() * Math.PI * 2,
    });
  }
}

export function updateAndDrawFoods(ctx, t) {
  const { H } = state.canvas;
  for (let i = state.foods.length - 1; i >= 0; i--) {
    const f = state.foods[i];
    f.y += 0.4;
    f.x += Math.sin(t * 0.003 + f.phase) * 0.3;

    ctx.fillStyle = '#ffb84d';
    ctx.shadowColor = '#ffb84d';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    if (f.y > H - 15) state.foods.splice(i, 1);
  }
}
