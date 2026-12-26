"use strict";

class Game {
  constructor() {
    this.pegs = makeBoard();
    this.player = 0;
    this.rackAngle = 0;
    this.speed = 495 + Math.floor(Math.random() * 11);
    this.spotted = [];
    this.lastShot = null;
    this.resetAim();
  }

  get color() { return this.player % 2 ? 'black' : 'white'; }

  resetAim() {
    this.angle = radians(-60 - Math.floor(Math.random() * 61));
    this.pull = 0;
    this.samples = [];
  }

  aim(dx, dy) {
    this.angle += radians(Math.cos(Math.atan2(-dx, dy) - this.angle) * Math.hypot(dx, dy));
  }

  // D + mouse: sample the final 100 ms of the stroke, up to five positions.
  stroke(dy, now) {
    const position = this.pull + dy;
    this.samples = this.samples.filter(s => now - s.time <= 100);
    const first = this.samples[0];
    if (position < 0 && first && now > first.time) {
      this.speed = clamp(1000 * (first.position - position) / (now - first.time), 50, 1000);
      this.resetStroke();
      return true;
    }
    this.pull = clamp(position, 0, 55);
    this.samples.push({time: now, position: this.pull});
    if (this.samples.length > 5) this.samples.shift();
    return false;
  }

  resetStroke() {
    this.pull = 0;
    this.samples = [];
  }

  generateShot(limit) {
    const pegs = copyPegs(this.pegs);
    pegs[STRIKER].vx = this.speed * Math.cos(this.angle);
    pegs[STRIKER].vy = this.speed * Math.sin(this.angle);
    return new Shot(pegs, limit);
  }

  // CRule1: the original game uses four local seats, alternating colours.
  finish(shot) {
    this.lastShot = shot;
    this.pegs = shot.at(shot.duration);
    const before = shot.frames[0].pegs;
    const dropped = this.pegs.filter((p, i) => p.pocket && !before[i].pocket);
    const own = dropped.some(p => p.type === this.color);
    const red = this.pegs[RED];
    const tookRed = dropped.includes(red);
    if (tookRed) this.redOwner = this.color;
    this.spotted = [];
    if (this.pegs[STRIKER].pocket) {
      this.fine(tookRed ? red : null);
      if (own) this.fine();
    }
    if (!own && !tookRed) {
      for (const p of this.pegs) {
        if (!p.pocket) [p.x, p.y] = [400 - p.y, p.x];
      }
      this.player = (this.player + 1) % 4;
    }
    putStriker(this.pegs);
    this.resetAim();
  }

  fine(piece) {
    piece ??= this.pegs.find(p => p.pocket && p.type === this.color);
    if (!piece && this.redOwner === this.color && this.pegs[RED].pocket) piece = this.pegs[RED];
    if (!piece) return;
    spot(this.pegs, piece);
    this.spotted.push(piece);
  }
}
