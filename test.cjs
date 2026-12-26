// Run with node --test test.cjs. Load the same classic scripts used by file://.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInThisContext} = require('node:vm');
for (const file of ['board.js', 'game.js']) {
  runInThisContext(readFileSync(join(__dirname, file), 'utf8'), {filename: file});
}

function close(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-7, `${actual} != ${expected}`);
}

test('central break: preview, playback and replay agree without moving the live board', () => {
  const g = new Game();
  g.pegs[STRIKER].x = 200;
  g.angle = -Math.PI / 2;
  g.speed = 1000;
  const original = copyPegs(g.pegs);
  const preview = g.generateShot(5), shot = g.generateShot();
  assert.deepEqual(preview.frames.slice(0, 6), shot.frames.slice(0, 6));
  assert.deepEqual(g.generateShot(), shot);
  assert.deepEqual(g.pegs, original);
  assert.ok(shot.frames.length > 20);
  assert.ok(shot.frames.every(f => !collision(f.pegs)));
  assert.ok(shot.at(shot.duration).every(p => !p.vx && !p.vy));
  const last = shot.at(shot.duration);
  g.finish(shot);
  assert.deepEqual(g.lastShot.at(shot.duration), last);
});

test('friction stops without reversing; wall bounce retains 95% of normal speed', () => {
  const p = makeBoard()[0];
  Object.assign(p, {x: 200, y: 200, vx: 150});
  timeLapse([p], 3);
  close(p.x, 275);
  close(p.vx, 0);
  p.vx = 300;
  const hit = new Shot([p]).frames[1];
  assert.equal(hit.event.wall, 'vx');
  close(hit.pegs[0].vx, -.95 * (300 - 150 * hit.time));
});

test('unequal masses conserve momentum and preserve tangential velocity', () => {
  const pegs = makeBoard(), p = pegs[STRIKER], q = pegs[0];
  Object.assign(p, {x: 100, y: 100, vx: 300, vy: 20});
  Object.assign(q, {x: 114, y: 100, vx: -50, vy: -10});
  collide(pegs, {i: STRIKER, j: 0});
  close(1.6 * p.vx + q.vx, 430);
  close(q.vx - p.vx, .95 * 350);
  close(p.vy, 20);
  close(q.vy, -10);
});

test('corner entry pockets a piece before a cushion bounce', () => {
  const p = makeBoard()[0];
  Object.assign(p, {x: 50, y: 50, vx: -100, vy: -100});
  const shot = new Shot([p]);
  assert.equal(shot.frames[1].event.pocket, 4);
  assert.equal(shot.at(shot.duration)[0].pocket, 4);
});

test('a miss rotates the board; own colour retains the turn', () => {
  const g = new Game();
  g.speed = 50;
  const {x, y} = g.pegs[0];
  g.finish(g.generateShot());
  assert.equal(g.player, 1);
  close(g.pegs[0].x, 400 - y);
  close(g.pegs[0].y, x);
  Object.assign(g.pegs[0], {x: 50, y: 50, vx: -100, vy: -100});
  g.finish(g.generateShot());
  assert.equal(g.player, 1);
  assert.equal(g.pegs[0].pocket, 4);
});

test('red, white and striker together: double fine, no turn change', () => {
  const g = new Game();
  for (const [i, x, y] of [[RED, 50, 50], [9, 350, 50], [STRIKER, 350, 350]]) {
    Object.assign(g.pegs[i], {x, y, vx: x - 200, vy: y - 200});
  }
  g.finish(new Shot(g.pegs));
  assert.equal(g.player, 0);
  assert.deepEqual(g.spotted.map(p => p.type), ['red', 'white']);
  assert.ok(g.pegs.every(p => !p.pocket));
  assert.equal(collision(g.pegs), null);
});

test('striker limits, overlap rejection and flick speed', () => {
  const g = new Game(), striker = g.pegs[STRIKER];
  moveStriker(striker, -500, -500);
  assert.deepEqual([striker.x, striker.y], [64, 348]);
  g.pegs[0].x = striker.x;
  g.pegs[0].y = striker.y;
  assert.throws(() => g.generateShot(), /overlap/);
  assert.equal(g.stroke(25, 100), false);
  assert.equal(g.stroke(-40, 150), true);
  close(g.speed, 800);
});
