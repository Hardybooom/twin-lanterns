// Twin Lanterns — spot the difference. Entry point: canvas setup, the game
// loop, screen flow, sound hooks and the ?shot= staging used for screenshots.
import { STEP } from './config.js';
import { World, SCREEN_TITLE, SCREEN_MAP, SCREEN_PLAY, EVENT_FOUND, EVENT_WRONG, EVENT_WIN, EVENT_TIMEUP } from './world.js';
import { render, computeLayout } from './render.js';
import { makePointer, makeCursor, updatePointer, buttonAt, moveCursor } from './input.js';
import { stageShot } from './shots.js';
import { unlockAudio, setMuted, isMuted, sfxFound, sfxWrong, sfxHint, sfxClick, sfxWin, sfxLose, sfxTick } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const world = new World();
const pointer = makePointer();
const cursor = makeCursor();
let layout = computeLayout(window.innerWidth, window.innerHeight);
let lastTickSecond = -1;

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  layout = computeLayout(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resize);
resize();

function announce() {
  status.textContent = world.screen === SCREEN_PLAY
    ? `${world.level.name}: ${world.foundCount} of ${world.level.diffs.length} differences found, ${world.remaining} to go.`
    : 'Twin Lanterns, a spot the difference game.';
}

function act(id) {
  unlockAudio();
  if (!id) return;
  if (id === 'play') { world.startLevel(Math.min(world.unlocked - 1, world.levelIndex)); sfxClick(); }
  else if (id === 'map') { world.screen = SCREEN_MAP; sfxClick(); }
  else if (id === 'title') { world.screen = SCREEN_TITLE; sfxClick(); }
  else if (id === 'pause') { world.togglePause(); sfxClick(); }
  else if (id === 'restart') { world.startLevel(world.levelIndex); sfxClick(); }
  else if (id === 'next') { world.startLevel(world.levelIndex + 1); sfxClick(); }
  else if (id === 'hint') { if (world.useHint()) sfxHint(); }
  else if (id === 'mute') { setMuted(!isMuted()); }
  else if (id.startsWith('level:')) { world.startLevel(Number(id.slice(6))); sfxClick(); }
  announce();
}

function markAt(px, py) {
  unlockAudio();
  const ev = world.mark(px, py);
  if (ev & EVENT_WIN) sfxWin();
  else if (ev & EVENT_TIMEUP) sfxLose();
  else if (ev & EVENT_FOUND) sfxFound(world.combo);
  else if (ev & EVENT_WRONG) sfxWrong();
  announce();
}

canvas.addEventListener('pointermove', (e) => {
  updatePointer(pointer, layout, e.clientX, e.clientY);
  if (pointer.inside) cursor.visible = false;
});
canvas.addEventListener('pointerdown', (e) => {
  updatePointer(pointer, layout, e.clientX, e.clientY);
  const id = buttonAt(e.clientX, e.clientY);
  if (id) { act(id); return; }
  if (pointer.inside && world.screen === SCREEN_PLAY && !world.paused) markAt(pointer.px, pointer.py);
});
canvas.addEventListener('pointerleave', () => { pointer.inside = false; });

window.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 26 : 12;
  if (e.key === 'ArrowLeft') { moveCursor(cursor, -step, 0); e.preventDefault(); }
  else if (e.key === 'ArrowRight') { moveCursor(cursor, step, 0); e.preventDefault(); }
  else if (e.key === 'ArrowUp') { moveCursor(cursor, 0, -step); e.preventDefault(); }
  else if (e.key === 'ArrowDown') { moveCursor(cursor, 0, step); e.preventDefault(); }
  else if (e.key === 'Tab') { cursor.panel = cursor.panel === 0 ? 1 : 0; cursor.visible = true; e.preventDefault(); }
  else if (e.key === 'Enter' || e.key === ' ') {
    if (world.screen === SCREEN_PLAY && !world.paused) markAt(cursor.x, cursor.y);
    else if (world.screen === SCREEN_TITLE) act('play');
    e.preventDefault();
  }
  else if (e.key === 'h' || e.key === 'H') act('hint');
  else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') act('pause');
  else if (e.key === 'm' || e.key === 'M') act('mute');
});

// ?shot= staging for screenshots: drive the real rules into the named frame.
const params = new URLSearchParams(window.location.search);
if (params.has('debug')) window.__twinLanterns = { world, layout: () => layout, pointer };
const shot = params.get('shot');
if (shot) {
  const staged = stageShot(shot, world);
  if (staged.pointerAt) {
    const rect = layout.panels[staged.pointerPanel];
    updatePointer(pointer, layout, rect.x + staged.pointerAt.x * rect.scale, rect.y + staged.pointerAt.y * rect.scale);
  }
}
announce();

let last = performance.now();
let acc = 0;
function frame(nowMs) {
  const now = nowMs / 1000;
  acc += Math.min(0.25, nowMs / 1000 - last / 1000);
  last = nowMs;
  while (acc >= STEP) {
    const ev = world.step(STEP);
    if (ev & EVENT_TIMEUP) { sfxLose(); announce(); }
    acc -= STEP;
  }
  if (world.screen === SCREEN_PLAY && !world.paused && world.timeLeft <= 10) {
    const sec = Math.ceil(world.timeLeft);
    if (sec !== lastTickSecond) { lastTickSecond = sec; sfxTick(); }
  }
  layout = render(ctx, world, window.innerWidth, window.innerHeight, pointer, cursor, now, isMuted());
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
