// Game loop: title screen, one 60-second round, K.O. banner, rematch on R.
// With ?shot=start|play|end in the URL it stages that scene once and draws one
// frame, so screenshots are real renders of the game's own code.
import { STEP, VIEW } from './config.js';
import { createInput } from './input.js';
import { aiInput, createWorld, resetWorld, stepWorld } from './world.js';
import { drawWorld, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 1) || 1;
const world = createWorld(seed);
const input = createInput();
let screen = SCREEN_TITLE;
let last = performance.now();
let acc = 0;

function status(text) {
  const el = document.getElementById('status');
  if (el) el.textContent = text;
}

if (shotName) {
  const staged = stageShot(shotName, world, seed);
  screen = staged.screen;
  drawWorld(ctx, world, screen);
  status(`Senja Clash screenshot scene: ${shotName}`);
} else {
  status('Senja Clash: Sari versus Bima on a sunset rooftop. Press Enter to fight.');
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    acc += dt;
    if (screen === SCREEN_TITLE) {
      if (input.consumeStart()) {
        resetWorld(world, (Math.random() * 1e9) | 0);
        screen = SCREEN_PLAY;
        status('Round 1: Sari versus Bima. Fight!');
      }
    } else if (screen === SCREEN_PLAY) {
      while (acc >= STEP) {
        acc -= STEP;
        stepWorld(world, input.p1(), input.p2());
        if (world.phase === 'over') {
          screen = SCREEN_OVER;
          status(world.draw ? 'Draw.' : `${world.winner.name} wins the round. Press R for a rematch.`);
        }
      }
      if (input.consumeRematch() && world.phase === 'over') {
        resetWorld(world, (Math.random() * 1e9) | 0);
        screen = SCREEN_PLAY;
      }
    } else if (input.consumeRematch()) {
      resetWorld(world, (Math.random() * 1e9) | 0);
      screen = SCREEN_PLAY;
    }
    drawWorld(ctx, world, screen);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
