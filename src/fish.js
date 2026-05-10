import { state, addCoins } from './state.js';
import { pickFishColors, REWARDS, PASSIVE_INCOME_PER_FISH, SPECIES, randomSpecies } from './config.js';

export class Fish {
  constructor(level = 1, speciesKey = null) {
    const { W, H } = state.canvas;
    this.x = Math.random() * W;
    this.y = Math.random() * H * 0.7 + H * 0.15;
    this.vx = (Math.random() - 0.5) * 1.5;
    this.vy = (Math.random() - 0.5) * 0.5;
    this.speciesKey = speciesKey || randomSpecies();
    this.species = SPECIES[this.speciesKey];
    const baseSize = 14 + Math.random() * 6 + level * 2;
    this.size = baseSize * this.species.sizeMul;
    this.tier = level;
    this.colors = pickFishColors(level);
    this.tail = 0;
    this.target = null;
    this.idleSparkle = 60 + Math.random() * 240;
    this.hiddenIn = null;
    this.hiddenTimer = 0;
    this.toyCooldown = 0;
    this.limited = false;
    this.mermaid = false;
    this.trail = [];
    this.hairHue = 320 + Math.random() * 40;
  }

  becomeMermaid() {
    this.mermaid = true;
    this.size = 38;
    this.colors = ['#7873f5', '#ff6ec4'];
    this.hairPhase = Math.random() * Math.PI * 2;
  }

  becomeLimited() {
    this.limited = true;
    this.colors = ['#fffacd', '#ffd700'];
    this.size += 4;
    this.tier = Math.max(this.tier, 3);
  }

  update() {
    const { W, H } = state.canvas;

    // Hidden inside a toy: count down then re-emerge from a different entry
    if (this.hiddenIn) {
      this.hiddenTimer--;
      if (this.hiddenTimer <= 0) {
        const entries = this.hiddenIn.getEntries();
        const exitIdx = (this.hiddenInEntryIdx + 1 + Math.floor(Math.random() * (entries.length - 1))) % entries.length;
        const exit = entries[exitIdx];
        this.x = exit.x;
        this.y = exit.y;
        const ang = Math.random() * Math.PI * 2;
        this.vx = Math.cos(ang) * 2;
        this.vy = Math.sin(ang) * 1.5;
        this.toyCooldown = 240;
        this.hiddenIn = null;
      }
      return;
    }

    if (this.toyCooldown > 0) this.toyCooldown--;

    // Maybe enter a toy
    if (this.toyCooldown <= 0 && !this.target && state.toys.length > 0 && Math.random() < 0.02) {
      for (const toy of state.toys) {
        const entries = toy.getEntries();
        for (let ei = 0; ei < entries.length; ei++) {
          const e = entries[ei];
          const d = Math.hypot(e.x - this.x, e.y - this.y);
          if (d < 30) {
            this.hiddenIn = toy;
            this.hiddenInEntryIdx = ei;
            this.hiddenTimer = 30 + Math.floor(Math.random() * 60);
            return;
          }
        }
      }
    }

    // Refresh food target
    if (!this.target || !state.foods.includes(this.target)) {
      let nearest = null, nd = 200;
      for (const f of state.foods) {
        const d = Math.hypot(f.x - this.x, f.y - this.y);
        if (d < nd) { nd = d; nearest = f; }
      }
      this.target = nearest;
    }

    if (this.target) {
      const dx = this.target.x - this.x;
      const dy = this.target.y - this.y;
      const d = Math.hypot(dx, dy) || 1;
      this.vx += (dx / d) * 0.15;
      this.vy += (dy / d) * 0.15;

      if (d < this.size) {
        const idx = state.foods.indexOf(this.target);
        if (idx >= 0) {
          state.foods.splice(idx, 1);
          const reward = REWARDS.base + this.tier * REWARDS.perTier;
          addCoins(reward);
          state.coinPops.push({ x: this.x, y: this.y, val: reward, life: 60 });
        }
        this.target = null;
      }
    } else {
      // Random wander
      if (Math.random() < 0.02) {
        this.vx += (Math.random() - 0.5) * 0.5;
        this.vy += (Math.random() - 0.5) * 0.3;
      }
      // Mouse fear
      if (state.mouse.active) {
        const dx = this.x - state.mouse.x;
        const dy = this.y - state.mouse.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < 100) {
          this.vx += (dx / d) * 0.4;
          this.vy += (dy / d) * 0.4;
        }
      }
    }

    // Damping + speed cap
    this.vx *= 0.96;
    this.vy *= 0.96;
    const speed = Math.hypot(this.vx, this.vy);
    const max = (2.5 + this.tier * 0.3) * (this.species ? this.species.speedMul : 1);
    if (speed > max) {
      this.vx = (this.vx / speed) * max;
      this.vy = (this.vy / speed) * max;
    }
    if (speed < 0.5 && !this.target) {
      this.vx += (Math.random() - 0.5) * 0.1;
    }

    this.x += this.vx;
    this.y += this.vy;

    // Boundaries
    if (this.x < this.size) { this.x = this.size; this.vx = Math.abs(this.vx); }
    if (this.x > W - this.size) { this.x = W - this.size; this.vx = -Math.abs(this.vx); }
    if (this.y < this.size + 10) { this.y = this.size + 10; this.vy = Math.abs(this.vy); }
    if (this.y > H - this.size - 10) { this.y = H - this.size - 10; this.vy = -Math.abs(this.vy); }

    this.tail += 0.3 + speed * 0.1;

    if (this.limited) {
      this.trail.push({ x: this.x, y: this.y, life: 1 });
      if (this.trail.length > 18) this.trail.shift();
      for (const tp of this.trail) tp.life *= 0.93;
    }

    // Passive income easter egg: happy fish occasionally drops a coin
    this.idleSparkle--;
    if (this.idleSparkle <= 0) {
      const reward = Math.max(1, Math.round((1 + this.tier) * PASSIVE_INCOME_PER_FISH * 20));
      addCoins(reward);
      state.coinPops.push({ x: this.x, y: this.y - this.size, val: reward, life: 60 });
      this.idleSparkle = 180 + Math.random() * 360;
    }
  }

  draw(ctx) {
    if (this.hiddenIn) return;

    // Limited-edition trail
    if (this.limited && this.trail.length > 1) {
      ctx.save();
      for (let i = 0; i < this.trail.length - 1; i++) {
        const p = this.trail[i];
        ctx.fillStyle = `rgba(255, 215, 0, ${p.life * 0.5})`;
        ctx.shadowColor = '#fff8a0';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3 + p.life * 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    const dir = Math.atan2(this.vy, this.vx);
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(dir);
    const flip = Math.cos(dir) < 0 ? -1 : 1;
    ctx.scale(1, flip);

    if (this.tier >= 2 || this.limited || this.mermaid) {
      ctx.shadowColor = this.colors[0];
      ctx.shadowBlur = 15 + this.tier * 5 + (this.limited ? 10 : 0);
    }

    const sp = this.species;
    const aspect = sp.bodyAspect;
    const tailWag = Math.sin(this.tail) * this.size * 0.4;

    // ----- Tail -----
    ctx.fillStyle = this.colors[1];
    this._drawTail(ctx, sp.tailStyle, tailWag, aspect);

    // ----- Body (aspect-aware) -----
    const grad = ctx.createLinearGradient(-this.size, 0, this.size, 0);
    grad.addColorStop(0, this.colors[1]);
    grad.addColorStop(1, this.colors[0]);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, this.size, this.size * aspect, 0, 0, Math.PI * 2);
    ctx.fill();

    // ----- Pattern stripes/spots -----
    this._drawPattern(ctx, sp.stripe, aspect);

    // ----- Top dorsal fin -----
    this._drawDorsal(ctx, sp.finStyle, aspect);

    // ----- Bottom fin -----
    this._drawBottomFin(ctx, sp.finStyle, aspect);

    ctx.shadowBlur = 0;

    // Eye (skip for mermaid — she has a human head instead)
    if (!this.mermaid) {
      const eyeR = this.size * 0.18 * Math.min(1, aspect / 0.55);
      const eyeY = -this.size * aspect * 0.3;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(this.size * 0.5, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(this.size * 0.55, eyeY, eyeR * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Mermaid overlay drawn in world space (no rotate/flip) so the human upper
    // half stays upright regardless of swim direction.
    if (this.mermaid) this._drawMermaidOverlay(ctx);
  }

  _drawTail(ctx, style, wag, aspect) {
    const s = this.size;
    const h = s * aspect;
    switch (style) {
      case 'fan': {
        // Tall narrow fan — guppy
        ctx.beginPath();
        ctx.moveTo(-s * 0.7, 0);
        ctx.lineTo(-s * 1.5, -h * 1.3 + wag);
        ctx.lineTo(-s * 1.3, 0);
        ctx.lineTo(-s * 1.5, h * 1.3 + wag);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'twin': {
        // Two pointed tail tips — angelfish
        ctx.beginPath();
        ctx.moveTo(-s * 0.6, 0);
        ctx.quadraticCurveTo(-s * 1.4, -h * 1.4 + wag, -s * 1.7, -h * 0.4 + wag * 0.6);
        ctx.quadraticCurveTo(-s * 1.1, 0, -s * 1.7, h * 0.4 + wag * 0.6);
        ctx.quadraticCurveTo(-s * 1.4, h * 1.4 + wag, -s * 0.6, 0);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'pointed': {
        // Long pointed — eel
        ctx.beginPath();
        ctx.moveTo(-s * 0.8, 0);
        ctx.quadraticCurveTo(-s * 1.6, h * 0.3 + wag * 0.5, -s * 2.0, wag * 0.3);
        ctx.quadraticCurveTo(-s * 1.6, -h * 0.3 + wag * 0.5, -s * 0.8, 0);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'fluke': {
        // Horizontal whale fluke — viewed from side, so two big lobes
        ctx.beginPath();
        ctx.moveTo(-s * 0.7, 0);
        ctx.quadraticCurveTo(-s * 1.4, -h * 0.9 + wag, -s * 1.8, -h * 0.6 + wag);
        ctx.quadraticCurveTo(-s * 1.3, -h * 0.1, -s * 1.4, 0);
        ctx.quadraticCurveTo(-s * 1.3, h * 0.1, -s * 1.8, h * 0.6 + wag);
        ctx.quadraticCurveTo(-s * 1.4, h * 0.9 + wag, -s * 0.7, 0);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'tiny': {
        // Tiny puffer tail
        ctx.beginPath();
        ctx.moveTo(-s * 0.85, 0);
        ctx.quadraticCurveTo(-s * 1.1, -h * 0.5 + wag, -s * 1.2, -h * 0.3 + wag * 0.5);
        ctx.quadraticCurveTo(-s * 1.0, 0, -s * 1.2, h * 0.3 + wag * 0.5);
        ctx.quadraticCurveTo(-s * 1.1, h * 0.5 + wag, -s * 0.85, 0);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'flowing':
      case 'normal':
      default: {
        ctx.beginPath();
        ctx.moveTo(-s * 0.7, 0);
        ctx.quadraticCurveTo(-s * 1.4, wag, -s * 1.6, wag * 0.6);
        ctx.quadraticCurveTo(-s * 1.2, 0, -s * 1.6, -wag * 0.6);
        ctx.quadraticCurveTo(-s * 1.4, -wag, -s * 0.7, 0);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  _drawDorsal(ctx, style, aspect) {
    const s = this.size;
    const h = s * aspect;
    ctx.fillStyle = this.colors[1];
    if (style === 'tall') {
      // Tall sail — angelfish
      ctx.beginPath();
      ctx.moveTo(-s * 0.2, -h * 0.95);
      ctx.quadraticCurveTo(-s * 0.4, -h * 2.2, -s * 0.8, -h * 1.5);
      ctx.quadraticCurveTo(-s * 0.5, -h * 0.9, -s * 0.2, -h * 0.95);
      ctx.fill();
    } else if (style === 'big') {
      // Big triangular dorsal — orca
      ctx.beginPath();
      ctx.moveTo(-s * 0.1, -h);
      ctx.lineTo(-s * 0.05, -h * 1.7);
      ctx.lineTo(-s * 0.5, -h * 1.0);
      ctx.closePath();
      ctx.fill();
    } else if (style === 'ridge') {
      // Long ridge — eel
      ctx.beginPath();
      ctx.moveTo(-s * 0.6, -h);
      ctx.quadraticCurveTo(0, -h * 1.4, s * 0.4, -h);
      ctx.lineTo(s * 0.4, -h * 0.9);
      ctx.lineTo(-s * 0.6, -h * 0.9);
      ctx.closePath();
      ctx.fill();
    } else if (style === 'small') {
      ctx.beginPath();
      ctx.moveTo(-s * 0.1, -h * 0.95);
      ctx.quadraticCurveTo(-s * 0.3, -h * 1.4, -s * 0.5, -h * 0.95);
      ctx.fill();
    } else {
      // normal triangle
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.95);
      ctx.lineTo(-s * 0.15, -h * 1.4);
      ctx.lineTo(-s * 0.4, -h * 0.9);
      ctx.closePath();
      ctx.fill();
    }
  }

  _drawBottomFin(ctx, style, aspect) {
    const s = this.size;
    const h = s * aspect;
    ctx.fillStyle = this.colors[1];
    if (style === 'tall') {
      ctx.beginPath();
      ctx.moveTo(0, h * 0.9);
      ctx.quadraticCurveTo(-s * 0.4, h * 1.8, -s * 0.6, h * 0.9);
      ctx.fill();
      return;
    }
    if (style === 'big') {
      ctx.beginPath();
      ctx.moveTo(s * 0.1, h * 0.9);
      ctx.quadraticCurveTo(0, h * 1.5, -s * 0.4, h * 0.9);
      ctx.fill();
      return;
    }
    if (style === 'ridge') {
      ctx.beginPath();
      ctx.moveTo(-s * 0.5, h * 0.9);
      ctx.quadraticCurveTo(0, h * 1.2, s * 0.3, h * 0.9);
      ctx.fill();
      return;
    }
    // small / normal
    ctx.beginPath();
    ctx.moveTo(0, h * 0.7);
    ctx.quadraticCurveTo(-s * 0.3, h * 1.4, -s * 0.5, h * 0.7);
    ctx.fill();
  }

  _drawPattern(ctx, kind, aspect) {
    if (!kind) return;
    const s = this.size;
    const h = s * aspect;

    ctx.save();
    // clip to body so patterns don't leak
    ctx.beginPath();
    ctx.ellipse(0, 0, s, h, 0, 0, Math.PI * 2);
    ctx.clip();

    if (kind === 'bands') {
      // 3 vertical white bands — clownfish
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (const xf of [-0.4, 0, 0.4]) {
        ctx.fillRect(s * xf - s * 0.06, -h, s * 0.12, h * 2);
      }
      // black outline on each band
      ctx.strokeStyle = 'rgba(0,0,0,0.4)';
      ctx.lineWidth = 1;
      for (const xf of [-0.4, 0, 0.4]) {
        ctx.strokeRect(s * xf - s * 0.06, -h, s * 0.12, h * 2);
      }
    } else if (kind === 'vertical') {
      // angelfish vertical stripes (darker)
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      for (const xf of [-0.5, -0.15, 0.2, 0.55]) {
        ctx.fillRect(s * xf - s * 0.04, -h, s * 0.08, h * 2);
      }
    } else if (kind === 'spots') {
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      const seed = this.x | 0;
      for (let i = 0; i < 8; i++) {
        const a = ((seed + i * 47) % 100) / 100;
        const b = ((seed + i * 71) % 100) / 100;
        ctx.beginPath();
        ctx.arc(s * (a * 1.4 - 0.7), h * (b * 1.4 - 0.7), s * 0.06, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (kind === 'bicolor') {
      // orca: top half darker
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(-s, -h, s * 2, h);
      // white belly highlight
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.fillRect(-s, h * 0.3, s * 2, h);
    } else if (kind === 'glow') {
      // neon glow stripe through middle
      const grad = ctx.createLinearGradient(-s, 0, s, 0);
      grad.addColorStop(0, 'rgba(0, 234, 255, 0)');
      grad.addColorStop(0.5, 'rgba(0, 234, 255, 0.8)');
      grad.addColorStop(1, 'rgba(0, 234, 255, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(-s, -h * 0.15, s * 2, h * 0.3);
    }

    ctx.restore();
  }

  _drawMermaidOverlay(ctx) {
    const s = this.size;
    const swimLeft = this.vx < 0;
    const facing = swimLeft ? -1 : 1;
    const headX = this.x + facing * s * 0.55;
    const headY = this.y - s * 0.55;
    const hairFlow = Math.sin(this.tail * 0.5 + this.hairPhase) * 0.3;

    ctx.save();

    // ---- Long flowing hair (behind everything) ----
    ctx.fillStyle = `hsl(${this.hairHue}, 85%, 62%)`;
    ctx.shadowColor = `hsl(${this.hairHue}, 100%, 70%)`;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    // top of head
    ctx.moveTo(headX, headY - s * 0.38);
    // hair sweep going BACKWARD (opposite of facing)
    const back = -facing;
    ctx.quadraticCurveTo(
      headX + back * s * 0.4, headY - s * 0.55,
      headX + back * s * 0.9, headY - s * 0.1 + hairFlow * s
    );
    ctx.quadraticCurveTo(
      headX + back * s * 1.3, headY + s * 0.6 + hairFlow * s,
      headX + back * s * 0.7, headY + s * 1.0 + hairFlow * s * 0.5
    );
    ctx.quadraticCurveTo(
      headX + back * s * 0.2, headY + s * 0.6,
      headX, headY + s * 0.1
    );
    // close back over the head
    ctx.quadraticCurveTo(headX - facing * s * 0.1, headY - s * 0.3, headX, headY - s * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;

    // ---- Torso (skin) connects head to fish body ----
    const torsoTopX = headX;
    const torsoTopY = headY + s * 0.25;
    const torsoBotX = this.x + facing * s * 0.2;
    const torsoBotY = this.y - s * 0.05;
    ctx.fillStyle = '#ffd9b8';
    ctx.beginPath();
    ctx.moveTo(torsoTopX - s * 0.22, torsoTopY);
    ctx.quadraticCurveTo(torsoTopX - s * 0.3, torsoTopY + s * 0.4, torsoBotX - s * 0.25, torsoBotY);
    ctx.lineTo(torsoBotX + s * 0.25, torsoBotY);
    ctx.quadraticCurveTo(torsoTopX + s * 0.3, torsoTopY + s * 0.4, torsoTopX + s * 0.22, torsoTopY);
    ctx.closePath();
    ctx.fill();

    // ---- Arm (one visible arm, slightly waving) ----
    const armSwing = Math.sin(this.tail * 0.4) * 0.15;
    ctx.strokeStyle = '#ffd9b8';
    ctx.lineWidth = s * 0.18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(torsoTopX + facing * s * 0.18, torsoTopY + s * 0.05);
    ctx.quadraticCurveTo(
      torsoTopX + facing * s * 0.55, torsoTopY + s * 0.25 + armSwing * s,
      torsoTopX + facing * s * 0.7, torsoTopY + s * 0.55 + armSwing * s
    );
    ctx.stroke();

    // ---- Head (skin) ----
    ctx.fillStyle = '#ffd9b8';
    ctx.beginPath();
    ctx.arc(headX, headY, s * 0.38, 0, Math.PI * 2);
    ctx.fill();

    // ---- Hair fringe / front bangs ----
    ctx.fillStyle = `hsl(${this.hairHue}, 85%, 62%)`;
    ctx.beginPath();
    ctx.arc(headX, headY - s * 0.05, s * 0.4, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();

    // ---- Face: eye (looking forward, depending on facing) ----
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(headX + facing * s * 0.13, headY + s * 0.02, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a4a';
    ctx.beginPath();
    ctx.arc(headX + facing * s * 0.15, headY + s * 0.03, s * 0.045, 0, Math.PI * 2);
    ctx.fill();

    // eyelashes
    ctx.strokeStyle = '#1a1a4a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(headX + facing * s * 0.08, headY - s * 0.08);
    ctx.lineTo(headX + facing * s * 0.04, headY - s * 0.16);
    ctx.moveTo(headX + facing * s * 0.18, headY - s * 0.08);
    ctx.lineTo(headX + facing * s * 0.20, headY - s * 0.18);
    ctx.stroke();

    // smile
    ctx.strokeStyle = '#d04060';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(headX + facing * s * 0.18, headY + s * 0.18, s * 0.08, 0.1, Math.PI - 0.1);
    ctx.stroke();

    // ---- Shell bra (two pink/purple shells) ----
    const braY = torsoTopY + s * 0.18;
    const braL = torsoTopX - s * 0.13;
    const braR = torsoTopX + s * 0.13;
    for (const [bx, sign] of [[braL, -1], [braR, 1]]) {
      // shell base
      const shellGrad = ctx.createRadialGradient(bx, braY - s * 0.04, s * 0.02, bx, braY, s * 0.18);
      shellGrad.addColorStop(0, '#ffe0f0');
      shellGrad.addColorStop(0.6, '#ff7eb6');
      shellGrad.addColorStop(1, '#c44a8c');
      ctx.fillStyle = shellGrad;
      ctx.shadowColor = '#ff7eb6';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(bx, braY, s * 0.16, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      // shell ridges
      ctx.strokeStyle = 'rgba(150, 30, 80, 0.5)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        const a = Math.PI + (i / 4) * Math.PI;
        ctx.beginPath();
        ctx.moveTo(bx, braY);
        ctx.lineTo(bx + Math.cos(a) * s * 0.16, braY + Math.sin(a) * s * 0.16);
        ctx.stroke();
      }
    }
    // strap connecting the two shells
    ctx.strokeStyle = '#c44a8c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(braL + s * 0.13, braY - s * 0.02);
    ctx.lineTo(braR - s * 0.13, braY - s * 0.02);
    ctx.stroke();
    // straps over shoulders
    ctx.beginPath();
    ctx.moveTo(braL, braY - s * 0.05);
    ctx.lineTo(braL - s * 0.05, headY + s * 0.3);
    ctx.moveTo(braR, braY - s * 0.05);
    ctx.lineTo(braR + s * 0.05, headY + s * 0.3);
    ctx.stroke();

    ctx.restore();
  }

  upgradeTo(level) {
    this.tier = Math.max(this.tier, level);
    this.colors = pickFishColors(level);
    this.size += 2;
  }
}
