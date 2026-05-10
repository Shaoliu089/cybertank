import { state } from './state.js';
import { TANK_TINTS } from './config.js';

export function drawBackground(ctx, t) {
  const { W, H } = state.canvas;
  const tint = TANK_TINTS[Math.min(state.level - 1, TANK_TINTS.length - 1)];

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, tint[0]);
  grad.addColorStop(0.5, tint[1]);
  grad.addColorStop(1, tint[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Light rays from above
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) {
    const x = W * (i / 4) + Math.sin(t * 0.0003 + i) * 50;
    const grd = ctx.createLinearGradient(x, 0, x + 60, H);
    grd.addColorStop(0, 'rgba(150, 220, 255, 0.08)');
    grd.addColorStop(1, 'rgba(150, 220, 255, 0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.moveTo(x - 30, 0);
    ctx.lineTo(x + 80, 0);
    ctx.lineTo(x + 200, H);
    ctx.lineTo(x + 50, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Sand floor shadow
  const sandGrad = ctx.createLinearGradient(0, H - 30, 0, H);
  sandGrad.addColorStop(0, 'rgba(40, 60, 80, 0)');
  sandGrad.addColorStop(1, 'rgba(80, 100, 120, 0.5)');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, H - 30, W, 30);
}
