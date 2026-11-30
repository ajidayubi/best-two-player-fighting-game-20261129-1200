// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, both fighters steered by
// the autopilot, so the frame is what a real match looks like and the same seed
// always gives the same frame.
import { STEP } from './config.js';
import { aiInput, createWorld, stepWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 3;
const PLAY_SECONDS = 9;
const END_LIMIT_SECONDS = 90;

function runFor(world, seconds, aggression) {
  const steps = Math.floor(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const [a, b] = world.fighters;
    stepWorld(world, aiInput(world, a, b, aggression), aiInput(world, b, a, aggression));
    if (world.phase === 'over') break;
  }
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it.
 */
export function stageShot(name, world, seed = 1) {
  const fresh = createWorld(seed);
  Object.assign(world, fresh);
  if (name !== 'play' && name !== 'end') {
    runFor(world, START_SECONDS, 0);
    world.phase = 'intro';
    world.phaseT = 0.4;
    return { screen: SCREEN_TITLE };
  }
  if (name === 'play') {
    runFor(world, PLAY_SECONDS, 0.45);
    return { screen: world.phase === 'over' ? SCREEN_OVER : SCREEN_PLAY };
  }
  runFor(world, END_LIMIT_SECONDS, 0.9);
  return { screen: SCREEN_OVER };
}
