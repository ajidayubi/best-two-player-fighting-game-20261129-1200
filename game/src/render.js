// Everything the eye sees: a sunset rooftop, two distinct fighters drawn from
// simple shapes, health bars, timer, sparks, shake and round banners.
import { GROUND_Y, ROUND_SECONDS, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

function sky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, '#2b1055');
  g.addColorStop(0.45, '#7597de');
  g.addColorStop(0.62, '#ff7e5f');
  g.addColorStop(0.78, '#feb47b');
  g.addColorStop(1, '#3a1c4d');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Low sun.
  const sun = ctx.createRadialGradient(640, 470, 10, 640, 470, 150);
  sun.addColorStop(0, 'rgba(255,236,180,0.95)');
  sun.addColorStop(0.4, 'rgba(255,170,90,0.55)');
  sun.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(440, 300, 400, 340);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(640, 470, 62, 0, Math.PI * 2);
  ctx.fill();
  // City skyline silhouettes.
  ctx.fillStyle = '#241335';
  const towers = [[0, 420, 90, 200], [90, 470, 70, 150], [160, 400, 110, 220], [270, 460, 80, 160], [900, 430, 100, 190], [1000, 480, 80, 140], [1080, 410, 120, 210], [1200, 470, 80, 150]];
  for (const [x, y, w, h] of towers) ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#ffd23e';
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 173) % 1240 + 20;
    const y = 430 + ((i * 97) % 130);
    if (x < 1280) ctx.fillRect(x, y, 5, 7);
  }
}

function rooftop(ctx) {
  ctx.fillStyle = '#4a2b4d';
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = '#5d3559';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  ctx.fillStyle = '#ff5a3c';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 3);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  for (let x = 60; x < VIEW.width; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 12);
    ctx.lineTo(x - 30, VIEW.height);
    ctx.stroke();
  }
  // Neon sign on the roof edge.
  ctx.fillStyle = '#0f0a1a';
  ctx.fillRect(1060, 560, 180, 44);
  ctx.fillStyle = '#2ec4b6';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SENJA ROOF', 1150, 589);
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// One fighter, drawn facing `dir` from its feet at (x, GROUND_Y).
function fighter(ctx, f) {
  const s = f.state;
  const t = f.t;
  const bob = s === 'idle' ? Math.sin(t * 0.12) * 2 : 0;
  const lean = s === 'hit' ? -0.22 * f.dir : s === 'punch' || s === 'kick' ? 0.14 * f.dir : 0;
  const h = f.height;
  const hipY = f.y - h * 0.52 + bob;
  const shoulderY = f.y - h * 0.82 + bob;
  const headY = f.y - h * 0.94 + bob;
  const ko = s === 'ko';
  ctx.save();
  ctx.translate(f.x, f.y);
  if (ko) {
    // Lying flat on the roof.
    ctx.rotate(-f.dir * Math.PI * 0.48);
    ctx.translate(0, -14);
  } else {
    ctx.rotate(lean);
  }
  ctx.scale(f.dir, 1);
  const legColor = f.dark;
  const torsoColor = f.color;
  // Legs.
  const walkSwing = s === 'walk' ? Math.sin(t * 0.35) * 14 : 0;
  const kickExt = s === 'kick' ? Math.min(1, Math.max(0, (t - 11) / 4)) : 0;
  const jumpTuck = s === 'jump' ? 1 : 0;
  const backFootX = -16 - walkSwing;
  const frontFootX = 16 + walkSwing + kickExt * 62;
  const frontFootY = -kickExt * 46 - jumpTuck * 18;
  limb(ctx, -6, hipY - f.y, backFootX, -jumpTuck * 22, 11, legColor);
  limb(ctx, 6, hipY - f.y, frontFootX, frontFootY, 11, legColor);
  // Torso.
  ctx.fillStyle = torsoColor;
  ctx.beginPath();
  ctx.moveTo(-20, hipY - f.y);
  ctx.lineTo(-24, shoulderY - f.y);
  ctx.lineTo(22, shoulderY - f.y);
  ctx.lineTo(18, hipY - f.y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = f.accent;
  ctx.fillRect(-24, shoulderY - f.y + 8, 46, 5);
  // Arms.
  const punchExt = s === 'punch' ? Math.min(1, Math.max(0, (t - 5) / 3)) : 0;
  const guard = s === 'block' || s === 'idle' || s === 'walk';
  const armY = shoulderY - f.y + 6;
  if (guard) {
    limb(ctx, 0, armY, 26, armY + 16, 9, f.skin);
    limb(ctx, 0, armY + 10, 24, armY + 26, 9, f.skin);
  } else if (s === 'punch') {
    limb(ctx, 0, armY, 24 + punchExt * 52, armY - 4, 9, f.skin);
    limb(ctx, 0, armY + 12, 20, armY + 28, 9, f.skin);
  } else if (s === 'kick') {
    limb(ctx, 0, armY, 24, armY + 14, 9, f.skin);
    limb(ctx, 0, armY + 10, 22, armY + 26, 9, f.skin);
  } else if (s === 'hit') {
    limb(ctx, 0, armY, -14, armY - 12, 9, f.skin);
    limb(ctx, 0, armY + 10, -10, armY + 22, 9, f.skin);
  } else {
    limb(ctx, 0, armY, 22, armY + 20, 9, f.skin);
    limb(ctx, 0, armY + 10, 20, armY + 30, 9, f.skin);
  }
  // Fists.
  ctx.fillStyle = f.skin;
  if (s === 'punch') {
    ctx.beginPath();
    ctx.arc(24 + punchExt * 52, armY - 4, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Head: Sari wears a flowing headband, Bima a crest.
  ctx.fillStyle = f.skin;
  ctx.beginPath();
  ctx.arc(4, headY - f.y, 15, 0, Math.PI * 2);
  ctx.fill();
  if (f.name === 'SARI') {
    ctx.fillStyle = f.accent;
    ctx.fillRect(-12, headY - f.y - 14, 32, 6);
    ctx.beginPath();
    ctx.moveTo(-12, headY - f.y - 11);
    ctx.lineTo(-30 - Math.sin(t * 0.2) * 6, headY - f.y + 4);
    ctx.lineTo(-12, headY - f.y - 4);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = f.accent;
    ctx.beginPath();
    ctx.moveTo(-8, headY - f.y - 12);
    ctx.lineTo(2, headY - f.y - 30);
    ctx.lineTo(12, headY - f.y - 12);
    ctx.closePath();
    ctx.fill();
    // Shoulder pads.
    ctx.fillStyle = f.dark;
    ctx.beginPath();
    ctx.arc(-16, shoulderY - f.y + 2, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function healthBar(ctx, x, y, width, hp, flip, color) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(x - 3, y - 3, width + 6, 26);
  ctx.fillStyle = '#3a0d0d';
  ctx.fillRect(x, y, width, 20);
  const fill = Math.max(0, (hp / 100) * width);
  ctx.fillStyle = hp > 30 ? color : '#ff2e2e';
  if (flip) ctx.fillRect(x + width - fill, y, fill, 20);
  else ctx.fillRect(x, y, fill, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x, y, width, 5);
}

function hud(ctx, world) {
  const [a, b] = world.fighters;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(a.name, 40, 48);
  ctx.fillStyle = a.accent;
  ctx.font = '16px sans-serif';
  ctx.fillText(a.title, 40, 70);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(b.name, 1240, 48);
  ctx.fillStyle = b.accent;
  ctx.font = '16px sans-serif';
  ctx.fillText(b.title, 1240, 70);
  healthBar(ctx, 40, 84, 480, a.hp, false, '#ff5a3c');
  healthBar(ctx, 760, 84, 480, b.hp, true, '#2ec4b6');
  // Timer.
  ctx.fillStyle = '#0f0a1a';
  ctx.beginPath();
  ctx.arc(640, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd23e';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.ceil(Math.max(0, world.timer))), 640, 103);
  // Round wins.
  for (let i = 0; i < 2; i += 1) {
    ctx.fillStyle = i < a.wins ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(56 + i * 26, 122, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < b.wins ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(1224 - i * 26, 122, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // Controls hint.
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '14px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('P1: A/D move · W jump · S block · F punch · G kick', 40, 700);
  ctx.textAlign = 'right';
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · K punch · L kick', 1240, 700);
}

function banner(ctx, big, small) {
  ctx.fillStyle = 'rgba(10,5,20,0.55)';
  ctx.fillRect(0, 250, VIEW.width, 190);
  ctx.fillStyle = '#ffd23e';
  ctx.font = 'bold 92px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(big, 640, 350);
  if (small) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(small, 640, 400);
  }
}

export function drawWorld(ctx, world, screen) {
  ctx.save();
  if (world.shake > 0.5) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  sky(ctx);
  rooftop(ctx);
  for (const f of world.fighters) fighter(ctx, f);
  for (const s of world.sparks) {
    ctx.globalAlpha = Math.max(0, 1 - s.age / s.life);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  hud(ctx, world);
  if (screen === SCREEN_TITLE) {
    ctx.fillStyle = 'rgba(10,5,20,0.45)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 96px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SENJA CLASH', 640, 250);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px sans-serif';
    ctx.fillText('SARI  vs  BIMA', 640, 310);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#ffb347';
    ctx.fillText('Two fighters. One rooftop. First to empty the other health bar wins.', 640, 352);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('Press ENTER or click to fight', 640, 470);
    ctx.font = '18px sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillText('P1  A/D move · W jump · S block · F punch · G kick', 640, 520);
    ctx.fillText('P2  ←/→ move · ↑ jump · ↓ block · K punch · L kick', 640, 550);
  } else if (world.phase === 'intro') {
    banner(ctx, 'ROUND 1', world.phaseT < 0.9 ? 'Get ready…' : 'FIGHT!');
  } else if (world.phase === 'over') {
    if (world.draw) banner(ctx, 'DRAW', 'Nobody takes the roof — press R for a rematch');
    else banner(ctx, 'K.O.!', `${world.winner.name} takes the roof — press R for a rematch`);
  }
  ctx.restore();
}
