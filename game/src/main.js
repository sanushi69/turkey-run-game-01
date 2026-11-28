// Turkey Run — the game loop and state machine. One job: own the states
// (title → play → caught/escaped), the score, the lives, the farmer's catch,
// and the deterministic screenshot hooks (?shot=title|play|kitchen|end).

import { GOAL_DISTANCE, HIDE_TIME, SCORES, SLIDE_TIME, START_LIVES, VIEW_H, VIEW_W } from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createTurkey } from './turkey.js';
import { createFarmer } from './farmer.js';
import { createWorld } from './world.js';
import { drawFrame } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const turkey = createTurkey();
const farmer = createFarmer();
const world = createWorld(20261128);

const START_BUTTON = { x: VIEW_W / 2 - 130, y: 392, w: 260, h: 56 };
const AGAIN_BUTTON = { x: VIEW_W / 2 - 130, y: 392, w: 260, h: 56 };

const game = {
  state: 'title', // 'title' | 'play' | 'paused' | 'end'
  score: 0,
  scoreFrac: 0, // fractional distance score, banked until it makes a point
  lives: START_LIVES,
  time: 0, // frames since the run started
  playSeconds: 0,
  stats: { corn: 0, pie: 0, feathers: 0 },
  toast: '',
  toastTimer: 0,
  endInfo: null,
  best: loadBest(),
  hidePrompt: false,
  muted: false,
  seed: 20261128,
  frozen: false, // screenshot staging: render the scene, do not advance it
};

function loadBest() {
  try {
    return Number(window.localStorage.getItem('turkey-run-best') || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest() {
  if (game.score > game.best) {
    game.best = game.score;
    try {
      window.localStorage.setItem('turkey-run-best', String(game.best));
    } catch {
      // Storage may be unavailable offline; the best score is a nicety.
    }
  }
}

function startRun() {
  world.reset(game.seed);
  turkey.reset();
  farmer.reset();
  game.score = 0;
  game.lives = START_LIVES;
  game.time = 0;
  game.playSeconds = 0;
  game.stats = { corn: 0, pie: 0, feathers: 0 };
  game.toast = 'STAGE 1 · THE FARMYARD — RUN!';
  game.toastTimer = 150;
  game.endInfo = null;
  game.state = 'play';
  audio.unlock();
  audio.gobble();
}

function endRun(escaped) {
  game.state = 'end';
  if (escaped) game.score += SCORES.escapeBonus;
  saveBest();
  game.endInfo = {
    escaped,
    score: game.score,
    distance: world.distance,
    time: Math.floor(game.playSeconds),
    ...game.stats,
  };
  if (escaped) audio.win();
  else audio.caught();
}

function onCaught() {
  game.lives -= 1;
  audio.caught();
  if (game.lives <= 0) {
    endRun(false);
    return;
  }
  // Bramble breaks free and sprints ahead: a second chance, not a full reset.
  farmer.reset();
  turkey.reset();
  turkey.invulnerable = 150;
  game.toast = `CAUGHT! ${game.lives} ${game.lives === 1 ? 'life' : 'lives'} left — RUN!`;
  game.toastTimer = 150;
}

function currentSpeed() {
  const stage = world.stage;
  let speed = stage.baseSpeed + world.distance * 0.0012;
  if (turkey.speedBoost > 0) speed += 1.6;
  if (input.held('right')) speed += 0.9;
  if (input.held('left')) speed -= 1.4;
  return Math.max(2.2, Math.min(8.6, speed));
}

function updatePlay() {
  game.time += 1;
  game.playSeconds += 1 / 60;
  if (game.toastTimer > 0) game.toastTimer -= 1;

  // Pause / mute.
  if (input.wasPressed('pause')) {
    game.state = 'paused';
    return;
  }
  if (input.wasPressed('mute')) {
    game.muted = audio.toggleMute();
  }

  const speed = currentSpeed();
  const running = speed >= world.stage.baseSpeed;
  const wasStage = world.stageIndex;

  const wasGrounded = turkey.onGround;
  turkey.update(input, true);
  // Bramble left the ground on a jump (a trip only pops him to vy -6):
  // play the jump boing the audio module defines but nothing called yet.
  if (wasGrounded && !turkey.onGround && turkey.vy < -10) audio.jump();
  world.update(speed);
  const hit = world.collide(turkey);
  const inMud = hit === 'mud';
  farmer.update(turkey, running, inMud);

  // Hide in a haystack when the farmer is closing in.
  const hay = world.haystackNear(turkey.x);
  game.hidePrompt = !!hay && turkey.onGround && farmer.isCornering;
  if (hay && input.wasPressed('down') && turkey.onGround && turkey.hiding <= 0) {
    turkey.hide(HIDE_TIME);
    audio.gobble();
    game.toast = 'Hidden! Jedediah is searching…';
    game.toastTimer = 120;
  }

  if (hit === 'trip' || hit === 'cut') {
    if (turkey.trip()) {
      farmer.stumbleCost();
      audio.thud();
      game.toast = hit === 'cut' ? 'The carving knife got you!' : 'Tripped!';
      game.toastTimer = 90;
    }
  } else if (hit === 'burn') {
    if (turkey.trip()) {
      farmer.stumbleCost();
      audio.burn();
      game.toast = 'The oven! Too hot!';
      game.toastTimer = 90;
    }
  }

  for (const kind of world.collect(turkey)) {
    game.score += SCORES[kind];
    game.stats[kind === 'corn' ? 'corn' : kind === 'pie' ? 'pie' : 'feathers'] += 1;
    if (kind === 'feather') {
      turkey.speedBoost = 240;
      audio.feather();
    } else {
      audio.pickup();
    }
  }

  // Distance score trickles in as Bramble runs (banked fractionally: a whole
  // point is roughly a metre at full speed).
  game.scoreFrac += speed / 38;
  const whole = Math.floor(game.scoreFrac);
  game.score += whole;
  game.scoreFrac -= whole;

  if (world.stageIndex !== wasStage) {
    game.score += SCORES.stageBonus;
    game.toast = `STAGE ${world.stageIndex + 1} · ${world.stage.name.split('· ')[1]} — FASTER!`;
    game.toastTimer = 150;
    audio.alarm();
  }

  if (farmer.caught) {
    onCaught();
    return;
  }
  if (world.distance >= GOAL_DISTANCE) {
    endRun(true);
  }
}

function clickInside(click, button) {
  return (
    click &&
    click.x >= button.x && click.x <= button.x + button.w &&
    click.y >= button.y && click.y <= button.y + button.h
  );
}

function updateTitle() {
  game.time += 1;
  if (input.wasPressed('mute')) game.muted = audio.toggleMute();
  const click = input.click();
  if (input.wasPressed('confirm') || clickInside(click, START_BUTTON)) {
    audio.click();
    startRun();
  }
}

function updateEnd() {
  game.time += 1;
  const click = input.click();
  if (input.wasPressed('confirm') || clickInside(click, AGAIN_BUTTON)) {
    audio.click();
    startRun();
  }
}

function updatePaused() {
  if (input.wasPressed('pause') || input.click()) {
    game.state = 'play';
  }
}

function frame() {
  if (game.frozen) {
    // Screenshot staging: animate the scene's clock but advance nothing,
    // so the staged moment stays exactly as the maker framed it.
    game.time += 1;
  } else if (game.state === 'title') updateTitle();
  else if (game.state === 'play') updatePlay();
  else if (game.state === 'paused') updatePaused();
  else if (game.state === 'end') updateEnd();

  drawFrame(ctx, {
    state: game.state,
    time: game.time,
    turkey,
    farmer,
    world,
    score: game.score,
    lives: game.lives,
    distance: world.distance,
    stage: world.stage,
    toast: game.toast,
    toastTimer: game.toastTimer,
    hidePrompt: game.hidePrompt,
    muted: game.muted,
    best: game.best,
    endInfo: game.endInfo,
  });
  input.endFrame();
  requestAnimationFrame(frame);
}

// --- deterministic screenshot hooks ---------------------------------------
// ?shot=title shows the title screen. ?shot=play drops Bramble mid-run in
// the farmyard. ?shot=kitchen drops him mid-run in the kitchen stage.
// ?shot=end shows the escaped end screen; ?shot=caught the caught one.
// ?seed=N replays the same farm. ?autoplay=1 lets a simple autopilot play
// (used by the maker's playtests).
function applyShotMode() {
  const params = new URLSearchParams(window.location.search);
  const seed = Number(params.get('seed') || 20261128);
  game.seed = seed;
  const shot = params.get('shot');
  if (!shot) return;

  if (shot === 'play' || shot === 'kitchen') {
    startRun();
    world.reset(seed);
    if (shot === 'kitchen') {
      world.distance = 830;
      world.stageIndex = 2;
      world.nextSpawnX = world.scrollX + 700;
    }
    // Fast-forward with a simple autopilot so the shot shows a live chase:
    // jump when a hazard is close, hide when the farmer corners.
    for (let i = 0; i < 900; i++) {
      autopilotStep();
      game.time += 1;
      game.playSeconds += 1 / 60;
      const speed = currentSpeed();
      turkey.update(fakeInput(), true);
      world.update(speed);
      const hit = world.collide(turkey);
      if ((hit === 'trip' || hit === 'cut' || hit === 'burn') && turkey.trip()) farmer.stumbleCost();
      for (const kind of world.collect(turkey)) game.score += SCORES[kind];
      farmer.update(turkey, true, hit === 'mud');
      if (world.distance >= GOAL_DISTANCE) break;
    }
    // Land Bramble before freezing the frame: the fast-forward can leave
    // him mid-jump, and the still should show him on the ground, running.
    // (fakeInput never jumps while airborne, so this only ever lands him.)
    let settle = 0;
    while (!turkey.onGround && settle < 120) {
      turkey.update(fakeInput(), true);
      settle += 1;
    }
    // Stage the chase for the camera: Jedediah clearly visible, mid-run,
    // Bramble in full flight and not blinking from a fresh catch.
    turkey.invulnerable = 0;
    turkey.stumble = 0;
    farmer.gap = 150;
    farmer.mode = 'chase';
    farmer.shout = 0;
    game.toast = shot === 'kitchen' ? 'STAGE 3 · THE KITCHEN — FASTER!' : '';
    game.toastTimer = shot === 'kitchen' ? 150 : 0;
    game.state = 'play';
    game.frozen = true; // hold the scene still: the shot is a still, not a run
  } else if (shot === 'end' || shot === 'caught') {
    startRun();
    game.score = shot === 'end' ? 1840 : 620;
    game.stats = shot === 'end' ? { corn: 21, pie: 6, feathers: 2 } : { corn: 8, pie: 2, feathers: 0 };
    world.distance = shot === 'end' ? GOAL_DISTANCE : 512;
    game.playSeconds = shot === 'end' ? 96 : 58;
    endRun(shot === 'end');
  }
}

// A minimal autopilot used only by the screenshot fast-forward and the
// maker's playtests (?autoplay=1 drives the live game the same way).
function autopilotStep() {
  const ahead = world.obstacles
    .filter((o) => o.x > turkey.x + 20 && o.x < turkey.x + 230)
    .sort((a, b) => a.x - b.x)[0];
  if (ahead && turkey.onGround && ahead.type !== 'puddle') {
    turkey.vy = -14.2;
    turkey.onGround = false;
  }
}

function fakeInput() {
  return {
    held: () => false,
    wasPressed: (action) => {
      if (action !== 'jump') return false;
      const ahead = world.obstacles
        .filter((o) => o.x > turkey.x + 20 && o.x < turkey.x + 210)
        .sort((a, b) => a.x - b.x)[0];
      return !!ahead && turkey.onGround && ahead.type !== 'puddle';
    },
  };
}

// Autopilot for live playtests (?autoplay=1): jump over hazards in time.
if (new URLSearchParams(window.location.search).get('autoplay') === '1') {
  setInterval(() => {
    if (game.state !== 'play') return;
    const ahead = world.obstacles
      .filter((o) => o.x > turkey.x + 20 && o.x < turkey.x + 210)
      .sort((a, b) => a.x - b.x)[0];
    if (ahead && turkey.onGround && ahead.type !== 'puddle') {
      const event = new KeyboardEvent('keydown', { code: 'Space', bubbles: true });
      window.dispatchEvent(event);
      setTimeout(() => window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space', bubbles: true })), 60);
    }
  }, 90);
}

// For playtests and the maker's screenshots: live, inspectable game state.
window.__game = game;
window.__world = world;
window.__turkey = turkey;
window.__farmer = farmer;

applyShotMode();
requestAnimationFrame(frame);
window.__ready = true;
