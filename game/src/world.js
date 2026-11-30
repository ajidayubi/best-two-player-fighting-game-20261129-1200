// The fight itself: two fighters, physics, attacks with startup/active/recovery,
// block and chip damage, hit-stop, knockback, sparks, a 60-second round and a K.O.
import { FIGHTERS, GRAVITY, GROUND_Y, ROUND_SECONDS, STEP, VIEW } from './config.js';
import { mulberry32 } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_KO = 1;
export const EVENT_TIME = 2;

const ST = {
  IDLE: 'idle', WALK: 'walk', JUMP: 'jump', PUNCH: 'punch', KICK: 'kick',
  BLOCK: 'block', HIT: 'hit', KO: 'ko',
};

function makeFighter(def, x, dir) {
  return {
    def, name: def.name, title: def.title, color: def.color, dark: def.dark,
    accent: def.accent, skin: def.skin, width: def.width, height: def.height,
    x, y: GROUND_Y, vx: 0, vy: 0, dir, hp: def.hp, state: ST.IDLE, t: 0,
    attackDone: false, onGround: true, wins: 0, blocking: false,
  };
}

export function createWorld(seed = 1) {
  const rng = mulberry32(seed);
  return {
    rng,
    fighters: [makeFighter(FIGHTERS.sari, 420, 1), makeFighter(FIGHTERS.bima, 860, -1)],
    timer: ROUND_SECONDS,
    phase: 'intro', // intro -> fight -> over
    phaseT: 0,
    winner: null,
    draw: false,
    hitStop: 0,
    shake: 0,
    sparks: [],
    round: 1,
  };
}

export function resetWorld(world, seed = 1) {
  const wins0 = world.fighters ? world.fighters[0].wins : 0;
  const wins1 = world.fighters ? world.fighters[1].wins : 0;
  const fresh = createWorld(seed);
  fresh.fighters[0].wins = wins0;
  fresh.fighters[1].wins = wins1;
  Object.assign(world, fresh);
}

function attackFrames(fighter) {
  const d = fighter.def;
  if (fighter.state === ST.PUNCH) {
    return { startup: d.punchStartup, active: d.punchActive, recover: d.punchRecover, damage: d.punchDamage, range: d.punchRange };
  }
  return { startup: d.kickStartup, active: d.kickActive, recover: d.kickRecover, damage: d.kickDamage, range: d.kickRange };
}

function startAttack(fighter, kind) {
  fighter.state = kind;
  fighter.t = 0;
  fighter.attackDone = false;
  fighter.vx = 0;
}

function applyHit(world, attacker, victim, damage, heavy) {
  const blocked = victim.state === ST.BLOCK && victim.dir === -attacker.dir;
  const dealt = blocked ? 1 : damage;
  victim.hp = Math.max(0, victim.hp - dealt);
  victim.vx = attacker.dir * (blocked ? 60 : heavy ? 320 : 200);
  if (!blocked) {
    victim.state = ST.HIT;
    victim.t = 0;
    victim.hitStun = heavy ? 18 : 12;
  }
  world.hitStop = heavy ? 5 : 3;
  world.shake = heavy ? 10 : 5;
  const sx = victim.x - attacker.dir * (victim.width / 2);
  const sy = victim.y - victim.height * 0.62;
  for (let i = 0; i < (heavy ? 14 : 8); i += 1) {
    world.sparks.push({
      x: sx, y: sy,
      vx: (world.rng() - 0.5) * 520, vy: (world.rng() - 0.7) * 420,
      life: 0.28 + world.rng() * 0.22, age: 0,
      color: heavy ? '#ffd23e' : '#ffffff', size: 3 + world.rng() * 4,
    });
  }
  if (victim.hp <= 0) {
    victim.state = ST.KO;
    victim.t = 0;
    victim.hp = 0;
  }
}

function stepFighter(world, fighter, foe, input) {
  const d = fighter.def;
  fighter.t += 1;
  // Face the foe while free to move.
  if (fighter.state === ST.IDLE || fighter.state === ST.WALK) {
    fighter.dir = foe.x >= fighter.x ? 1 : -1;
  }
  const busy = fighter.state === ST.PUNCH || fighter.state === ST.KICK || fighter.state === ST.HIT || fighter.state === ST.KO;
  fighter.blocking = false;
  if (!busy && fighter.onGround && input.block) {
    fighter.state = ST.BLOCK;
    fighter.t = 0;
    fighter.vx = 0;
    fighter.blocking = true;
  } else if (fighter.state === ST.BLOCK && !input.block) {
    fighter.state = ST.IDLE;
    fighter.t = 0;
  }
  if (!busy && fighter.state !== ST.BLOCK) {
    if (input.jump && fighter.onGround) {
      fighter.vy = -d.jumpSpeed;
      fighter.onGround = false;
      fighter.state = ST.JUMP;
      fighter.t = 0;
    } else if (input.punch && fighter.onGround) {
      startAttack(fighter, ST.PUNCH);
    } else if (input.kick && fighter.onGround) {
      startAttack(fighter, ST.KICK);
    } else if (input.left || input.right) {
      const want = input.left ? -1 : 1;
      fighter.vx = want * d.speed;
      if (fighter.onGround) fighter.state = ST.WALK;
    } else {
      fighter.vx = 0;
      if (fighter.onGround) fighter.state = ST.IDLE;
    }
  }
  // Attack timing: active window lands one hit.
  if (fighter.state === ST.PUNCH || fighter.state === ST.KICK) {
    const a = attackFrames(fighter);
    const total = a.startup + a.active + a.recover;
    if (fighter.t > a.startup && fighter.t <= a.startup + a.active && !fighter.attackDone) {
      const front = fighter.x + fighter.dir * (fighter.width / 2);
      const reach = front + fighter.dir * a.range;
      const foeFront = foe.x - foe.dir * (foe.width / 2);
      const foeBack = foe.x + foe.dir * (foe.width / 2);
      const lo = Math.min(front, reach), hi = Math.max(front, reach);
      const foeLo = Math.min(foeFront, foeBack), foeHi = Math.max(foeFront, foeBack);
      if (foe.state !== ST.KO && hi >= foeLo && lo <= foeHi) {
        fighter.attackDone = true;
        applyHit(world, fighter, foe, a.damage, fighter.state === ST.KICK);
      }
    }
    if (fighter.t >= total) {
      fighter.state = ST.IDLE;
      fighter.t = 0;
    }
  }
  if (fighter.state === ST.HIT && fighter.t >= (fighter.hitStun ?? 12)) {
    fighter.state = ST.IDLE;
    fighter.t = 0;
  }
  // Physics.
  fighter.vy += GRAVITY * STEP;
  fighter.x += fighter.vx * STEP;
  fighter.y += fighter.vy * STEP;
  if (fighter.y >= GROUND_Y) {
    fighter.y = GROUND_Y;
    fighter.vy = 0;
    fighter.onGround = true;
    if (fighter.state === ST.JUMP) {
      fighter.state = ST.IDLE;
      fighter.t = 0;
    }
  } else {
    fighter.onGround = false;
  }
  fighter.x = Math.max(70, Math.min(VIEW.width - 70, fighter.x));
}

function separate(world) {
  const [a, b] = world.fighters;
  const min = (a.width + b.width) / 2 + 6;
  const dx = b.x - a.x;
  if (Math.abs(dx) < min && a.state !== ST.KO && b.state !== ST.KO) {
    const push = (min - Math.abs(dx)) / 2;
    const dir = dx >= 0 ? 1 : -1;
    a.x -= dir * push;
    b.x += dir * push;
  }
}

export function stepWorld(world, input1, input2) {
  if (world.hitStop > 0) {
    world.hitStop -= 1;
    return EVENT_NONE;
  }
  world.phaseT += STEP;
  if (world.phase === 'intro') {
    if (world.phaseT >= 1.6) {
      world.phase = 'fight';
      world.phaseT = 0;
    }
    return EVENT_NONE;
  }
  if (world.phase === 'over') return EVENT_NONE;
  world.timer -= STEP;
  const [a, b] = world.fighters;
  stepFighter(world, a, b, input1);
  stepFighter(world, b, a, input2);
  separate(world);
  for (const s of world.sparks) {
    s.age += STEP;
    s.x += s.vx * STEP;
    s.y += s.vy * STEP;
    s.vy += 900 * STEP;
  }
  world.sparks = world.sparks.filter((s) => s.age < s.life);
  if (world.shake > 0) world.shake *= 0.86;
  if (a.hp <= 0 || b.hp <= 0) {
    world.phase = 'over';
    world.phaseT = 0;
    world.winner = a.hp <= 0 && b.hp <= 0 ? null : a.hp <= 0 ? b : a;
    world.draw = world.winner === null;
    if (world.winner) world.winner.wins += 1;
    return EVENT_KO;
  }
  if (world.timer <= 0) {
    world.timer = 0;
    world.phase = 'over';
    world.phaseT = 0;
    world.winner = a.hp === b.hp ? null : a.hp > b.hp ? a : b;
    world.draw = world.winner === null;
    if (world.winner) world.winner.wins += 1;
    return EVENT_TIME;
  }
  return EVENT_NONE;
}

// A simple deterministic autopilot: close in, strike in range, guard sometimes.
export function aiInput(world, me, foe, aggression = 0.6) {
  const rng = world.rng;
  const dist = Math.abs(foe.x - me.x);
  const toward = foe.x > me.x ? 'right' : 'left';
  const input = { left: false, right: false, jump: false, block: false, punch: false, kick: false };
  if (me.state === 'ko' || me.state === 'hit') return input;
  const foeAttacking = foe.state === 'punch' || foe.state === 'kick';
  if (foeAttacking && dist < 160 && rng() < 0.45) {
    input.block = true;
    return input;
  }
  if (dist > me.def.kickRange + 10) {
    input[toward] = true;
    if (rng() < 0.04) input.jump = true;
    return input;
  }
  if (rng() < aggression) {
    if (dist <= me.def.punchRange && rng() < 0.55) input.punch = true;
    else input.kick = true;
  } else if (rng() < 0.2) {
    input.block = true;
  }
  return input;
}
