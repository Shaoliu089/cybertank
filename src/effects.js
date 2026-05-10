import { state } from './state.js';

const effects = {
  flash: 0,
  shockwaves: [],
};

export function triggerLevelUpFlash() {
  effects.flash = 1;
  effects.shockwaves.push({
    x: state.canvas.W / 2,
    y: state.canvas.H / 2,
    r: 0,
    life: 1,
  });
}

export function drawEffects(ctx) {
  const { W, H } = state.canvas;

  if (effects.flash > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${effects.flash * 0.6})`;
    ctx.fillRect(0, 0, W, H);
    effects.flash = Math.max(0, effects.flash - 0.04);
  }

  for (let i = effects.shockwaves.length - 1; i >= 0; i--) {
    const w = effects.shockwaves[i];
    w.r += 18;
    w.life -= 0.02;
    ctx.save();
    ctx.strokeStyle = `rgba(0, 234, 255, ${w.life})`;
    ctx.lineWidth = 4;
    ctx.shadowColor = '#00eaff';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    if (w.life <= 0) effects.shockwaves.splice(i, 1);
  }
}
