"use strict";

const byId = id => document.getElementById(id);
const canvas = ctx.canvas;
const setup = byId('setup'), guide = byId('guide');
const keys = new Set();
const sounds = Array.from({length: 6}, () => new Audio('res/Collide.wav'));
let soundIndex = 0, sound = true;
let game = new Game(), names = playerNames();
let tracking = false, paused = false, sensitivity = .5, replayRate = 1;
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
  game.resetStroke();
  dirty = true;
}

function pause(on) {
  paused = on;
  resetInput();
  if (on) document.exitPointerLock?.();
  if (playback) playback.tick = performance.now();
  byId('pause').textContent = paused ? 'Resume F3' : 'Pause F3';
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
  let state = game.lastShot ? 'Aim' : 'Break';
  if (game.spotted.length) state += game.spotted.length === 1 ? ' · Return: Q' : ' · Returns: Q/W';
  if (tracking) state += ` · Power ${Math.round(game.speed)}`;
  if (playback) state = playback.replay ? 'Replay' : 'Playing';
  state += ` · ${playback ? playback.rate : replayRate}× ${playback ? '' : 'replay'}`;
  byId('status').textContent = paused ? 'Paused' : message || state;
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
  if (!paused && !document.pointerLockElement) canvas.requestPointerLock?.()?.catch(() => {});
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
      replayRate = clamp(replayRate * (key === 'Comma' ? .5 : 2), .125, 1);
      if (playback) playback.rate = replayRate;
      dirty = true;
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
requestAnimationFrame(frame);
