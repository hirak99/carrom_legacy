"use strict";

const byId = id => document.getElementById(id);
const canvas = ctx.canvas;
const setup = byId('setup'), guide = byId('guide');
const keys = new Set();
// Add ?touch to the URL to try the phone layout with a mouse.
const touch = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
const sounds = Array.from({length: 6}, () => new Audio('res/Collide.wav'));
let soundIndex = 0, sound = true;
let game = new Game(), names = playerNames();
let drag = null, rackMode = false, fine = false;
let tracking = touch, paused = false, sensitivity = .5, replayRate = 1;
let playback = null, preview = null, message = '', changedAt = 0, dirty = true;
let showFPS = false, frames = 0, lastCount = 0, lastTime = 0, fps = 0;

function playerNames() {
  return Array.from(setup.querySelectorAll('input'), (input, i) => input.value.trim() || `Player ${i+1}`);
}

function invalidate() {
  preview = null;
  changedAt = performance.now();
  message = '';
  dirty = true;
}

function pressed(id, on) {
  byId(id).setAttribute('aria-pressed', String(on));
}

function resetInput() {
  keys.clear();
  drag = null;
  game.resetStroke();
  dirty = true;
}

function pause(on) {
  paused = on;
  resetInput();
  if (on) document.exitPointerLock?.();
  if (playback) playback.tick = performance.now();
  byId('pause').firstChild.data = paused ? 'Resume ' : 'Pause ';
}

function openDialog(dialog) {
  const wasPaused = paused;
  pause(true);
  dialog.returnValue = '';
  dialog.onclose = () => {
    if (dialog === setup && dialog.returnValue === 'start') {
      game = new Game();
      names = playerNames();
      playback = null;
      sensitivity = .5;
      rackMode = false;
      invalidate();
      pause(false);
    } else pause(wasPaused);
  };
  dialog.showModal();
}

function play(shot, replay, rate) {
  playback = {shot, replay, rate, tick: performance.now(), time: 0, next: 1};
  resetInput();
  invalidate();
}

function shoot() {
  try {
    play(game.generateShot(), false, 1);
    rackMode = false;
  } catch (error) {
    message = error.message;
    dirty = true;
  }
}

function replay() {
  if (paused) return;
  if (playback) play(playback.shot, playback.replay, replayRate);
  else if (game.lastShot) play(game.lastShot, true, replayRate);
}

function setRate(rate) {
  replayRate = rate;
  if (playback) playback.rate = rate;
  dirty = true;
}

function finishPlayback() {
  if (!playback.replay) game.finish(playback.shot);
  playback = null;
  invalidate();
}

function advance(now) {
  const p = playback;
  p.time += Math.max(0, now - p.tick) * p.rate / 1000;
  p.tick = now;
  let hit = false;
  while (p.next < p.shot.frames.length && p.shot.frames[p.next].time <= p.time) {
    if (p.shot.frames[p.next++].event) hit = true;
  }
  if (sound && hit) {
    const audio = sounds[soundIndex++ % sounds.length];
    audio.currentTime = 0;
    audio.play().catch(() => {}); // A browser may block audio until a user gesture.
  }
  if (p.time >= p.shot.duration) finishPlayback();
}

function frame(now) {
  requestAnimationFrame(frame);
  if (playback && !paused) advance(now);
  // As in DrawBoard, show just five impacts while the mouse is moving.
  if (!playback && tracking && !message && (!preview ||
      (preview.partial && now - changedAt >= 100))) {
    const partial = now - changedAt < 100;
    try {
      preview = game.generateShot(partial ? 5 : Infinity);
      preview.partial = partial;
    } catch (error) { message = error.message; }
    dirty = true;
  }
  if (!dirty && (paused || (!playback && !showFPS))) return;
  dirty = false;
  if (now - lastTime >= 1000) {
    fps = Math.round((frames - lastCount) * 1000 / (now - lastTime));
    lastTime = now;
    lastCount = frames;
  }
  frames++;
  const pegs = playback ? playback.shot.at(playback.time) : game.pegs;
  draw(pegs, playback ? null : game, preview, showFPS ? `Frame: ${frames}, Rate: ${fps}` : '');
  byId('turn').textContent = `${names[game.player]} · ${game.color}`;
  if (touch) return updateTouch();
  let state = game.lastShot ? 'Aim' : 'Break';
  if (game.spotted.length) state += game.spotted.length === 1 ? ' · Return: Q' : ' · Returns: Q/W';
  if (tracking) state += ` · Power ${Math.round(game.speed)}`;
  if (playback) state = playback.replay ? 'Replay' : 'Playing';
  state += ` · ${playback ? playback.rate : replayRate}× ${playback ? '' : 'replay'}`;
  byId('status').textContent = paused ? 'Paused' : message || state;
}

function updateTouch() {
  const breaking = !playback && !game.lastShot;
  let state = breaking ? 'Break' : 'Aim';
  if (rackMode) state = 'Drag sideways to rotate';
  else if (!playback && game.spotted.length) state += ' · Drag returned piece to move';
  if (playback) state = playback.replay ? 'Replay' : 'Playing';
  byId('status').textContent = paused ? 'Paused · Tap board to resume' : message || state;
  byId('action').textContent = playback ? 'Restart' : breaking ? 'Rotate rack' : 'Replay';
  pressed('action', rackMode);
  byId('rate').textContent = {1: '1×', .5: '½×', .25: '¼×', .125: '⅛×'}[playback ? playback.rate : replayRate];
  byId('power').value = game.speed;
  byId('powerValue').textContent = Math.round(game.speed);
  byId('action').disabled = paused;
  byId('skip').disabled = paused || !playback;
  byId('shoot').disabled = byId('power').disabled = paused || !!playback;
}

function setupTouch() {
  document.documentElement.classList.add('touch');
  pressed('track', tracking);
  snap = x => x;
  // Show only the 400-pixel board, at the screen's own resolution.
  new ResizeObserver(() => {
    const size = Math.round(canvas.clientWidth * devicePixelRatio);
    if (!size) return;
    canvas.width = canvas.height = size;
    const scale = size / 400;
    ctx.setTransform(scale, 0, 0, scale, -100 * scale, -40 * scale);
    dirty = true;
  }).observe(canvas);

  const place = byId('place');
  function grab(e) {
    if (e.currentTarget === place) return 'striker';
    if (rackMode) return 'rack';
    const box = canvas.getBoundingClientRect(), scale = 400 / box.width;
    const x = (e.clientX - box.left) * scale, y = (e.clientY - box.top) * scale;
    const distance = p => Math.hypot(p.x - x, p.y - y);
    const piece = [...game.spotted].sort((p, q) => distance(p) - distance(q))[0];
    if (piece && distance(piece) < 22) return piece;
    return distance(game.pegs[STRIKER]) < 20 ? 'striker' : 'aim';
  }
  function down(e) {
    if (paused && e.currentTarget === canvas) return pause(false);
    if (paused || playback || drag) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag = {id: e.pointerId, target: grab(e), x: e.clientX, y: e.clientY};
  }
  function move(e) {
    if (!drag || drag.id !== e.pointerId) return;
    const slow = fine ? .2 : 1, scale = slow * 400 / canvas.clientWidth;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!dx && !dy) return;
    drag.x = e.clientX;
    drag.y = e.clientY;
    // Pieces follow the finger; angles turn a quarter or half degree per pixel.
    if (drag.target === 'striker') moveStriker(game.pegs[STRIKER], dx * scale, 0);
    else if (drag.target === 'rack') arrange(game.pegs, game.rackAngle += radians(dx * slow / 2));
    else if (drag.target === 'aim') game.aim(dx * slow / 4, dy * slow / 4);
    else moveSpotted(drag.target, dx * scale, dy * scale);
    invalidate();
  }
  function up(e) {
    if (drag?.id === e.pointerId) drag = null;
  }
  for (const element of [canvas, place]) {
    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', up);
    element.addEventListener('contextmenu', e => e.preventDefault());
  }
  byId('power').oninput = e => {
    game.speed = Number(e.target.value);
    invalidate();
  };
  byId('fine').onclick = () => pressed('fine', fine = !fine);
  byId('shoot').onclick = () => { if (!paused && !playback) shoot(); };
  byId('skip').onclick = () => { if (!paused && playback) finishPlayback(); };
  byId('rate').onclick = () => {
    const rate = playback ? playback.rate : replayRate;
    setRate(rate > .125 ? rate / 2 : 1);
  };
  byId('action').onclick = () => {
    if (playback || game.lastShot) return replay();
    rackMode = !rackMode;
    drag = null;
    dirty = true;
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
}

byId('start').onclick = () => openDialog(setup);
byId('help').onclick = () => openDialog(guide);
byId('pause').onclick = () => pause(!paused);
byId('replay').onclick = replay;
byId('track').onclick = () => {
  pressed('track', tracking = !tracking);
  invalidate();
};
byId('sound').onclick = () => pressed('sound', sound = !sound);
byId('fps').onclick = () => {
  pressed('fps', showFPS = !showFPS);
  dirty = true;
};
byId('full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.querySelector('main').requestFullscreen();
  } catch {
    message = 'Full screen unavailable';
    dirty = true;
  }
};
canvas.onclick = () => {
  if (!touch && !paused && !document.pointerLockElement) canvas.requestPointerLock?.()?.catch(() => {});
};
window.addEventListener('blur', () => pause(true));
document.addEventListener('pointerlockchange', resetInput);
window.addEventListener('keyup', e => {
  keys.delete(e.code);
  if (e.code === 'KeyD') {
    game.resetStroke();
    dirty = true;
  }
});
window.addEventListener('keydown', e => {
  if (setup.open || guide.open || e.ctrlKey || e.metaKey) return;
  const key = e.code;
  if (e.altKey && key !== 'Enter') return;
  if (['F2', 'F3', 'Space', 'Backspace'].includes(key) || (e.altKey && key === 'Enter')) e.preventDefault();
  if (e.repeat) return;
  if (key === 'F2') return openDialog(setup);
  if (key === 'F3') return pause(!paused);
  if (e.altKey && key === 'Enter') return byId('full').click();
  if (paused) return;
  keys.add(key);
  switch (key) {
    case 'Space': if (!playback && tracking) shoot(); break;
    case 'KeyT': byId('track').click(); break;
    case 'KeyZ': if (playback) finishPlayback(); break;
    case 'KeyR': replay(); break;
    case 'Comma': case 'Period':
      setRate(clamp(replayRate * (key === 'Comma' ? .5 : 2), .125, 1));
      break;
    case 'Backspace': sensitivity = .5; break;
    default:
      if (/^Digit\d$/.test(key)) sensitivity = .5 / 2 ** (Number(key.at(-1)) || 10);
  }
});
window.addEventListener('mousemove', e => {
  if (paused || playback || (!e.movementX && !e.movementY)) return;
  const dx = e.movementX * sensitivity, dy = e.movementY * sensitivity;
  if (keys.has('KeyS')) moveStriker(game.pegs[STRIKER], dx, dy);
  else if (keys.has('KeyA')) game.aim(dx, dy);
  else if (keys.has('KeyD')) {
    if (game.stroke(e.movementY / 2, performance.now())) shoot();
    dirty = true;
    return;
  } else if (tracking && keys.has('KeyV')) game.speed = clamp(game.speed - dy, 50, 1000);
  else if (!game.lastShot && keys.has('KeyR')) arrange(game.pegs, game.rackAngle += radians(dx));
  else if (keys.has('KeyQ') && game.spotted[0]) moveSpotted(game.spotted[0], dx, dy);
  else if (keys.has('KeyW') && game.spotted[1]) moveSpotted(game.spotted[1], dx, dy);
  else return;
  invalidate();
});
if (touch) setupTouch();
requestAnimationFrame(frame);
