"use strict";

// Board.cpp: positions in the original 400-pixel square, time in seconds.
const STRIKER = 19, RED = 18, RESTITUTION = 0.95;
const radians = degrees => degrees * Math.PI / 180;
const clamp = (x, low, high) => Math.max(low, Math.min(x, high));
const copyPegs = pegs => pegs.map(p => ({...p}));

function makeBoard() {
  const pegs = Array.from({length: 20}, (_, i) => ({
    type: i < 9 ? 'black' : i < RED ? 'white' : i === RED ? 'red' : 'striker',
    radius: i === STRIKER ? 8 : 6, mass: i === STRIKER ? 1.6 : 1,
    drag: i === STRIKER ? 100 : 150,
    x: 200, y: 200, vx: 0, vy: 0, pocket: 0
  }));
  arrange(pegs, 0);
  putStriker(pegs);
  return pegs;
}

function arrange(pegs, angle) {
  function place(index, distance, theta) {
    pegs[index].x = 200 + Math.cos(theta) * distance * 1.05;
    pegs[index].y = 200 + Math.sin(theta) * distance * 1.05;
  }
  for (let i = 0; i < 6; i++) {
    const theta = angle + Math.PI * i / 3;
    place(i % 2 ? (i - 1) / 2 : 9 + i / 2, 12, theta);
    place(3 + i, 12 * Math.sqrt(3), theta + Math.PI + Math.PI / 6);
    place(12 + i, 24, theta);
  }
}

function putStriker(pegs) {
  Object.assign(pegs[STRIKER], {x: 195 + Math.floor(Math.random() * 11), y: 345,
    vx: 0, vy: 0, pocket: 0});
}

function moveStriker(p, dx, dy) {
  p.x = clamp(p.x + dx, 64, 337);
  const diagonal = 8 * Math.SQRT2;
  const minY = Math.max(341, Math.floor(p.x + diagonal), Math.floor(400 - p.x + diagonal) + 1);
  p.y = clamp(p.y + dy, minY, 348);
}

function moveSpotted(p, dx, dy) {
  const x = p.x - 200 + dx, y = p.y - 200 + dy;
  const scale = Math.max(1, Math.hypot(x, y) / 25);
  p.x = 200 + x / scale;
  p.y = 200 + y / scale;
}

function spot(pegs, p) {
  p.pocket = p.vx = p.vy = 0;
  for (let r = 0; r < 170; r++) {
    for (let a = 0; a < 2 * Math.PI; a += r ? 0.16 / r : 1024) {
      p.x = 200 + Math.cos(a) * r;
      p.y = 200 + Math.sin(a) * r;
      if (pegs.every(q => p === q || q.pocket ||
          (p.x - q.x) ** 2 + (p.y - q.y) ** 2 >= (p.radius + q.radius) ** 2)) return;
    }
  }
  throw new Error('No space to return a piece');
}

function timeLapse(pegs, dt) {
  for (const p of pegs) {
    if (p.pocket || (!p.vx && !p.vy)) continue;
    const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
    const stop = speed / p.drag;
    const t = Math.min(dt, stop);
    const factor = t * (1 - t / (2 * stop));
    p.x += p.vx * factor;
    p.y += p.vy * factor;
    const remaining = 1 - t / stop;
    p.vx *= remaining;
    p.vy *= remaining;
  }
}

function collision(pegs) {
  for (let i = 0; i < pegs.length; i++) {
    const p = pegs[i];
    if (p.pocket) continue;
    const dx = Math.min(p.x - 20, 380 - p.x), dy = Math.min(p.y - 20, 380 - p.y);
    if (dx * dx + dy * dy < 400) {
      return {i, pocket: 1 + Number(p.x < 200) + 2 * Number(p.y < 200)};
    }
    if (Math.min(dx, dy) < p.radius) return {i, wall: dx < dy ? 'vx' : 'vy'};
    for (let j = i + 1; j < pegs.length; j++) {
      const q = pegs[j];
      if (q.pocket) continue;
      if ((p.x - q.x) ** 2 + (p.y - q.y) ** 2 < (p.radius + q.radius) ** 2 - 1e-8)
        return {i, j};
    }
  }
  return null;
}

function collide(pegs, event) {
  const p = pegs[event.i];
  if (event.pocket) {
    p.pocket = event.pocket;
    p.vx = p.vy = 0;
  } else if (event.wall) {
    p[event.wall] *= -RESTITUTION;
  } else {
    // PHYSICS.TXT: only the velocity component along the line of centres changes.
    const q = pegs[event.j];
    const theta = Math.atan2(q.y - p.y, q.x - p.x);
    const c = Math.cos(theta), s = Math.sin(theta);
    const approach = (p.vx - q.vx) * c + (p.vy - q.vy) * s;
    const impulse = (1 + RESTITUTION) * approach / (p.mass + q.mass);
    p.vx -= impulse * q.mass * c;
    p.vy -= impulse * q.mass * s;
    q.vx += impulse * p.mass * c;
    q.vy += impulse * p.mass * s;
  }
}

class Shot {
  constructor(pegs, limit = Infinity) {
    if (collision(pegs)) throw new Error('Pieces overlap. Move the striker or a returned piece.');
    this.frames = [{time: 0, pegs: copyPegs(pegs)}];
    let state = copyPegs(pegs), time = 0;
    while (this.frames.length <= limit) {
      let fastest = 0;
      for (const p of state) fastest = Math.max(fastest, p.vx ** 2 + p.vy ** 2);
      if (!fastest) break;
      // Walk at most one pixel per step. On penetration, roll back to the
      // last safe time from the checkpoint and halve the step until contact.
      let step = 1 / Math.sqrt(fastest);
      const start = this.frames.at(-1);
      while (state.some(p => p.vx || p.vy)) {
        timeLapse(state, step);
        const event = collision(state);
        if (!event) {
          time += step;
          continue;
        }
        state = copyPegs(start.pegs);
        timeLapse(state, time - start.time);
        if (step > 1e-7) {
          step /= 2;
          continue;
        }
        collide(state, event);
        this.frames.push({time, pegs: copyPegs(state), event});
        if (this.frames.length > 2048) throw new Error('Shot did not settle. Try a different angle.');
        break;
      }
    }
    this.duration = time;
    this.frames.push({time, pegs: state});
  }

  at(time) {
    const frame = this.frames.findLast(f => f.time <= time);
    const pegs = copyPegs(frame.pegs);
    timeLapse(pegs, time - frame.time);
    return pegs;
  }
}
