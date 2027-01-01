"use strict";

const ctx = document.querySelector('canvas').getContext('2d');
const colors = {black: '#202020', white: '#fff', red: '#f00', striker: '#ff0'};
let snap = Math.trunc; // The touch layout draws at sub-pixel positions instead.

function line(x, y, u, v, color = '#000') {
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(snap(x) + .5, snap(y) + .5);
  ctx.lineTo(snap(u) + .5, snap(v) + .5);
  ctx.stroke();
}

function circle(x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(snap(x), snap(y), r - .5, 0, 2 * Math.PI);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.strokeStyle = '#000';
  ctx.stroke();
}

function bevel(start, light, dark) {
  const end = 399 - start;
  line(start, start, end, start, light);
  line(start, start, start, end, light);
  line(end, start, end, end, dark);
  line(start, end, end, end, dark);
}

function arrow(p, game) {
  const {angle, pull} = game;
  const x = snap(p.x), y = snap(p.y);
  const u = x + snap(63 * Math.cos(angle)), v = y + snap(63 * Math.sin(angle));
  const a = x + snap((63 - pull) * Math.cos(angle));
  const b = y + snap((63 - pull) * Math.sin(angle));
  for (const theta of [angle - .1, angle + .1]) {
    const i = x + snap(58 * Math.cos(theta)), j = y + snap(58 * Math.sin(theta));
    line(i + a - u, j + b - v, a, b, '#dcdcdc');
    line(i, j, u, v, '#dcdcff');
  }
  line(x, y, u, v, '#dcdcff');
}

function draw(pegs, aiming, preview, fps) {
  ctx.fillStyle = '#282814';
  ctx.fillRect(0, 0, 640, 480);
  if (fps) {
    ctx.fillStyle = 'white';
    ctx.font = '14px sans-serif';
    ctx.fillText(fps, 20, 23);
  }
  ctx.save();
  ctx.translate(100, 40);
  ctx.fillStyle = '#64643c';
  ctx.fillRect(0, 0, 400, 400);
  bevel(0, 'white', 'gray');
  bevel(19, 'gray', 'white');
  ctx.beginPath();
  ctx.rect(20, 20, 360, 360);
  ctx.clip();
  ctx.fillStyle = '#c8c832';
  ctx.fillRect(20, 20, 360, 360);
  for (const x of [20, 380]) for (const y of [20, 380]) {
    circle(x, y, 20, 'black');
    const dx = x === 20 ? 1 : -1, dy = y === 20 ? 1 : -1;
    line(x + dx * 25, y + dy * 25, x + dx * 50, y + dy * 50);
  }
  for (const n of [50, 60]) ctx.strokeRect(n + .5, n + .5, 399 - 2*n, 399 - 2*n);
  for (const r of [8, 29, 31]) circle(200, 200, r);
  circle(200, 200, 6, '#806419');
  pegs.forEach((p, i) => {
    if (p.pocket) return;
    if (i === STRIKER && aiming) arrow(p, aiming);
    circle(p.x, p.y, p.radius, colors[p.type]);
  });
  if (preview) pegs.forEach((p, i) => {
    if (p.pocket) return;
    for (const frame of preview.frames) {
      const q = frame.pegs[i];
      line(p.x, p.y, q.x, q.y, i === STRIKER ? '#ffff64' : colors[p.type]);
      if (q.pocket) break;
      p = q;
    }
  });
  ctx.restore();
}
