// Keyboard and mouse input: two key maps on one keyboard, Enter/click to start.
import { KEYS_P1, KEYS_P2 } from './config.js';

export function createInput() {
  const down = new Set();
  let startQueued = false;
  let rematchQueued = false;

  function onKeyDown(event) {
    if (event.repeat) return;
    down.add(event.code);
    if (event.code === 'Enter' || event.code === 'Space') startQueued = true;
    if (event.code === 'KeyR') rematchQueued = true;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
  }
  function onKeyUp(event) {
    down.delete(event.code);
  }
  function onPointerDown() {
    startQueued = true;
    rematchQueued = true;
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown);
  }

  function read(map) {
    return {
      left: down.has(map.left),
      right: down.has(map.right),
      jump: down.has(map.jump),
      block: down.has(map.block),
      punch: down.has(map.punch),
      kick: down.has(map.kick),
    };
  }

  return {
    p1() { return read(KEYS_P1); },
    p2() { return read(KEYS_P2); },
    consumeStart() {
      const value = startQueued;
      startQueued = false;
      return value;
    },
    consumeRematch() {
      const value = rematchQueued;
      rematchQueued = false;
      return value;
    },
  };
}
