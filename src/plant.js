import { state } from './state.js';

export class Plant {
  constructor(x) {
    this.x = x;
    this.height = 60 + Math.random() * 80 + state.level * 15;
    this.segments = 8;
    this.phase = Math.random() * Math.PI * 2;
    this.tier = state.level;
    this.hue = this.tier >= 2 ? 140 + Math.random() * 60 : 90 + Math.random() * 40;
  }

  draw(ctx, t) {
    const { H } = state.canvas;
    const baseY = H - 8;

    ctx.save();
    ctx.lineCap = 'round';

    for (let i = 0; i < this.segments; i++) {
      const f = i / this.segments;
      const sway = Math.sin(t * 0.001 + this.phase + f * 2) * (8 + f * 12);
      const prevSway = Math.sin(t * 0.001 + this.phase + ((i - 1) / this.segments) * 2) * (8 + (f - 0.1) * 12);

      const x1 = this.x + prevSway;
      const y1 = baseY - (i / this.segments) * this.height;
      const x2 = this.x + sway;
      const y2 = baseY - ((i + 1) / this.segments) * this.height;

      const light = 25 + f * 20 + (this.tier >= 2 ? 10 : 0);
      ctx.strokeStyle = `hsl(${this.hue}, 70%, ${light}%)`;

      if (this.tier >= 2) {
        ctx.shadowColor = `hsl(${this.hue}, 90%, 60%)`;
        ctx.shadowBlur = 8;
      }

      ctx.lineWidth = 7 - f * 4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    ctx.restore();
  }
}
