import { state } from './state.js';

let nextId = 1;

class Toy {
  constructor(x, y) {
    this.id = nextId++;
    this.x = x;
    this.y = y;
    this.bobPhase = Math.random() * Math.PI * 2;
  }
  // Subclasses provide:
  //   draw(ctx, t)
  //   getEntries() -> [{x, y}, ...]   (world-space gateway points)
  //   getExit(entryIndex) -> {x, y}   (where fish reappears)
}

// ---------------- Castle ----------------
export class Castle extends Toy {
  constructor(x, y) {
    super(x, y);
    this.w = 120;
    this.h = 110;
    this.color = '#7a8aa6';
  }
  getEntries() {
    return [
      { x: this.x, y: this.y - 10 },                  // front gate
      { x: this.x + this.w * 0.35, y: this.y - this.h * 0.55 }, // right tower
      { x: this.x - this.w * 0.35, y: this.y - this.h * 0.55 }, // left tower
    ];
  }
  getExit(idx) {
    const entries = this.getEntries();
    const next = entries[(idx + 1) % entries.length];
    return next;
  }
  draw(ctx, t) {
    const x = this.x, y = this.y;
    const w = this.w, h = this.h;

    ctx.save();
    // base wall
    ctx.fillStyle = this.color;
    ctx.shadowColor = 'rgba(0,200,255,0.3)';
    ctx.shadowBlur = 10;
    ctx.fillRect(x - w/2, y - h*0.7, w, h*0.7);

    // crenellations on top of wall
    const crenW = w / 7;
    for (let i = 0; i < 7; i += 2) {
      ctx.fillRect(x - w/2 + i*crenW, y - h*0.78, crenW, h*0.08);
    }

    // left tower
    ctx.fillRect(x - w*0.5 - 10, y - h, 30, h);
    // right tower
    ctx.fillRect(x + w*0.5 - 20, y - h, 30, h);
    // tower tops crenellations
    for (const tx of [x - w*0.5 - 10, x + w*0.5 - 20]) {
      ctx.fillRect(tx, y - h - 8, 10, 8);
      ctx.fillRect(tx + 20, y - h - 8, 10, 8);
    }

    ctx.shadowBlur = 0;

    // front gate (dark arch)
    ctx.fillStyle = '#0a1525';
    ctx.beginPath();
    ctx.moveTo(x - 18, y);
    ctx.lineTo(x - 18, y - 30);
    ctx.quadraticCurveTo(x, y - 50, x + 18, y - 30);
    ctx.lineTo(x + 18, y);
    ctx.closePath();
    ctx.fill();

    // tower windows (dark)
    ctx.fillStyle = '#0a1525';
    ctx.fillRect(x - w*0.5 + 2, y - h*0.6, 8, 14);
    ctx.fillRect(x + w*0.5 - 10, y - h*0.6, 8, 14);

    // glowing window highlights at level >= 2
    if (state.level >= 2) {
      const pulse = 0.5 + Math.sin(t * 0.003) * 0.5;
      ctx.fillStyle = `rgba(0, 234, 255, ${0.4 + pulse * 0.4})`;
      ctx.shadowColor = '#00eaff';
      ctx.shadowBlur = 12;
      ctx.fillRect(x - w*0.5 + 2, y - h*0.6, 8, 14);
      ctx.fillRect(x + w*0.5 - 10, y - h*0.6, 8, 14);
      ctx.shadowBlur = 0;
    }

    // flag
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - w*0.5 + 5, y - h);
    ctx.lineTo(x - w*0.5 + 5, y - h - 18);
    ctx.stroke();
    ctx.fillStyle = '#ff6b6b';
    ctx.beginPath();
    ctx.moveTo(x - w*0.5 + 5, y - h - 18);
    ctx.lineTo(x - w*0.5 + 18, y - h - 14);
    ctx.lineTo(x - w*0.5 + 5, y - h - 10);
    ctx.fill();

    ctx.restore();
  }
}

// ---------------- Shipwreck ----------------
export class Shipwreck extends Toy {
  constructor(x, y) {
    super(x, y);
    this.w = 160;
    this.h = 70;
    this.tilt = -0.15;
  }
  getEntries() {
    const cos = Math.cos(this.tilt), sin = Math.sin(this.tilt);
    const local = [
      { x: -this.w * 0.3, y: -this.h * 0.5 }, // hold opening 1
      { x: this.w * 0.25, y: -this.h * 0.5 }, // hold opening 2
    ];
    return local.map(p => ({
      x: this.x + p.x * cos - p.y * sin,
      y: this.y + p.x * sin + p.y * cos,
    }));
  }
  getExit(idx) {
    const entries = this.getEntries();
    return entries[(idx + 1) % entries.length];
  }
  draw(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.tilt);

    // hull
    ctx.fillStyle = '#5a3a25';
    ctx.shadowColor = 'rgba(0,200,255,0.2)';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(-this.w / 2, 0);
    ctx.quadraticCurveTo(-this.w / 2 - 10, this.h * 0.5, -this.w / 2 + 20, this.h * 0.5);
    ctx.lineTo(this.w / 2 - 20, this.h * 0.5);
    ctx.quadraticCurveTo(this.w / 2 + 10, this.h * 0.5, this.w / 2, 0);
    ctx.closePath();
    ctx.fill();

    // wood plank lines
    ctx.strokeStyle = '#3a2515';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-this.w / 2 + 5, this.h * 0.15 + i * 12);
      ctx.lineTo(this.w / 2 - 5, this.h * 0.15 + i * 12);
      ctx.stroke();
    }

    // cargo holds (dark openings)
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#0a1525';
    ctx.beginPath();
    ctx.ellipse(-this.w * 0.3, -this.h * 0.45, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(this.w * 0.25, -this.h * 0.45, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // broken mast
    ctx.strokeStyle = '#4a3020';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -this.h * 0.5);
    ctx.lineTo(15, -this.h * 0.5 - 60);
    ctx.stroke();

    ctx.restore();
  }
}

// ---------------- Neon Arch ----------------
export class Arch extends Toy {
  constructor(x, y) {
    super(x, y);
    this.w = 100;
    this.h = 90;
    this.hue = Math.random() * 360;
  }
  getEntries() {
    return [
      { x: this.x - this.w * 0.5, y: this.y - this.h * 0.3 },
      { x: this.x + this.w * 0.5, y: this.y - this.h * 0.3 },
    ];
  }
  getExit(idx) {
    const entries = this.getEntries();
    return entries[(idx + 1) % entries.length];
  }
  draw(ctx, t) {
    const hue = (this.hue + t * 0.05) % 360;
    ctx.save();
    ctx.strokeStyle = `hsl(${hue}, 90%, 65%)`;
    ctx.shadowColor = `hsl(${hue}, 100%, 60%)`;
    ctx.shadowBlur = 20;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(this.x - this.w / 2, this.y);
    ctx.lineTo(this.x - this.w / 2, this.y - this.h * 0.5);
    ctx.quadraticCurveTo(this.x, this.y - this.h, this.x + this.w / 2, this.y - this.h * 0.5);
    ctx.lineTo(this.x + this.w / 2, this.y);
    ctx.stroke();

    // inner arch
    ctx.strokeStyle = `hsl(${(hue + 180) % 360}, 90%, 75%)`;
    ctx.lineWidth = 3;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(this.x - this.w / 2 + 6, this.y);
    ctx.lineTo(this.x - this.w / 2 + 6, this.y - this.h * 0.5);
    ctx.quadraticCurveTo(this.x, this.y - this.h + 8, this.x + this.w / 2 - 6, this.y - this.h * 0.5);
    ctx.lineTo(this.x + this.w / 2 - 6, this.y);
    ctx.stroke();

    ctx.restore();
  }
}

const TOY_CLASSES = {
  castle: Castle,
  shipwreck: Shipwreck,
  arch: Arch,
};

export function createToy(kind) {
  const Cls = TOY_CLASSES[kind];
  if (!Cls) return null;
  const { W, H } = state.canvas;
  // Place along bottom area, avoid stacking
  const x = 100 + Math.random() * (W - 200);
  const y = H - 30;
  return new Cls(x, y);
}

export function drawToys(ctx, t) {
  for (const toy of state.toys) toy.draw(ctx, t);
}
