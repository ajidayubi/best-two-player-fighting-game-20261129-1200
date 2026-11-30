// Senja Clash — a two-player fighting game on a sunset rooftop.
// Config: canvas size, physics, fighter stats, controls, palette.
export const VIEW = { width: 1280, height: 720 };
export const STEP = 1 / 60;
export const GROUND_Y = 620;
export const ROUND_SECONDS = 60;
export const GRAVITY = 2200;
export const WALK_PUSH = 60;

// One clear job per fighter: Sari is fast and light, Bima is slow and heavy.
export const FIGHTERS = {
  sari: {
    name: 'SARI', title: 'Ember Fist', color: '#ff5a3c', dark: '#b32a16',
    accent: '#ffb347', skin: '#f2c19b', hp: 100, speed: 360,
    punchDamage: 6, punchRange: 82, punchStartup: 5, punchActive: 3, punchRecover: 9,
    kickDamage: 10, kickRange: 122, kickStartup: 11, kickActive: 4, kickRecover: 17,
    jumpSpeed: 820, width: 56, height: 168,
  },
  bima: {
    name: 'BIMA', title: 'Stone Guard', color: '#2ec4b6', dark: '#0f6f66',
    accent: '#9bf6ff', skin: '#e8b98a', hp: 100, speed: 285,
    punchDamage: 9, punchRange: 86, punchStartup: 7, punchActive: 3, punchRecover: 12,
    kickDamage: 13, kickRange: 116, kickStartup: 13, kickActive: 4, kickRecover: 20,
    jumpSpeed: 760, width: 64, height: 178,
  },
};

export const KEYS_P1 = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW',
  block: 'KeyS', punch: 'KeyF', kick: 'KeyG',
};
export const KEYS_P2 = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp',
  block: 'ArrowDown', punch: 'KeyK', kick: 'KeyL',
};
