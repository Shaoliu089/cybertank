import { state } from './state.js';

export function spawnBubbleIfNeeded() {
  if (Math.random() < 0.15) {
    const { W, H } = state.canvas;
    state.bubbles.push({
      x: Math.random() * W,
      y: H + 10,
      r: 2 + Math.random() * 4,
      vy: 0.5 + Math.random() * 1,
      drift: Math.random() * Math.PI * 2,
    });
  }
}

export function updateAndDrawBubbles(ctx, t) {
  for (let i = state.bubbles.length - 1; i >= 0; i--) {
    const b = state.bubbles[i];
    b.y -= b.vy;
    b.x += Math.sin(t * 0.002 + b.drift) * 0.3;

    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(200, 240, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if (b.y < -10) state.bubbles.splice(i, 1);
  }
}
