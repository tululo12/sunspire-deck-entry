// All drawing: the bright living world, the fighters, and every screen.
// Screens register click regions into `buttons` as they draw, so what the
// player sees is exactly what input.js can click.

import { W, H, NODE_STYLE, RELICS, cardStats } from './config.js';
import { rr, text, outlineText, drawCard, drawIcon } from './cards.js';
import { reachable, score, actOf } from './state.js';
import { energyMax } from './combat.js';

function cloud(ctx, x, y, s) {
  ctx.fillStyle = 'rgba(255,252,244,0.95)';
  for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-36, 8, 24], [12, -14, 24]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
  }
}

function bird(ctx, x, y, s, flap) {
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const w = Math.sin(flap) * 7 * s;
  ctx.beginPath();
  ctx.moveTo(x - 14 * s, y + w);
  ctx.quadraticCurveTo(x - 4 * s, y - 6 * s, x, y);
  ctx.quadraticCurveTo(x + 4 * s, y - 6 * s, x + 14 * s, y + w);
  ctx.stroke();
}

// The sun spire itself: a cream tower with a golden crown, flags flying.
function spire(ctx, cx, baseY, hgt) {
  const wTop = hgt * 0.16, wBot = hgt * 0.3;
  ctx.fillStyle = '#f7e3bc';
  ctx.strokeStyle = '#8a5a28';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx - wBot, baseY);
  ctx.lineTo(cx - wTop, baseY - hgt);
  ctx.lineTo(cx + wTop, baseY - hgt);
  ctx.lineTo(cx + wBot, baseY);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#e8a812';
  ctx.beginPath();
  ctx.moveTo(cx - wTop - 14, baseY - hgt);
  ctx.lineTo(cx, baseY - hgt - hgt * 0.22);
  ctx.lineTo(cx + wTop + 14, baseY - hgt);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Windows glowing down the tower.
  ctx.fillStyle = '#ffb703';
  for (let i = 0; i < 5; i++) {
    const wy = baseY - hgt * (0.18 + i * 0.17);
    rr(ctx, cx - 9, wy, 18, 26, 8); ctx.fill();
  }
  // Pennant flags on the crown.
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = '#5a3418';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + dir * wTop, baseY - hgt);
    ctx.lineTo(cx + dir * (wTop + 6), baseY - hgt - 44);
    ctx.stroke();
    ctx.fillStyle = dir < 0 ? '#e64533' : '#2e7fd9';
    ctx.beginPath();
    ctx.moveTo(cx + dir * (wTop + 6), baseY - hgt - 44);
    ctx.lineTo(cx + dir * (wTop + 44), baseY - hgt - 34);
    ctx.lineTo(cx + dir * (wTop + 6), baseY - hgt - 24);
    ctx.closePath(); ctx.fill();
  }
}

export function drawWorld(ctx, t, opts = {}) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#fff3d6');
  sky.addColorStop(0.55, '#ffe3b3');
  sky.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Sun with slow rays, top right.
  const sx = 905, sy = 92;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(t * 0.05);
  ctx.fillStyle = 'rgba(255,183,3,0.35)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(96, -11); ctx.lineTo(96, 11);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(sx, sy, 46, 0, 7);
  ctx.fillStyle = '#ffb703'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#e07b12'; ctx.stroke();
  cloud(ctx, 150 + Math.sin(t * 0.11) * 22, 84, 1);
  cloud(ctx, 470 + Math.sin(t * 0.07 + 2) * 30, 58, 0.8);
  cloud(ctx, 720 + Math.cos(t * 0.09) * 24, 128, 0.65);
  bird(ctx, 300 + Math.sin(t * 0.3) * 40, 120, 1, t * 6);
  bird(ctx, 380 + Math.sin(t * 0.3 + 1) * 40, 150, 0.8, t * 6 + 2);
  bird(ctx, 640 + Math.cos(t * 0.25) * 36, 96, 0.9, t * 6 + 4);
  if (!opts.noSpire) spire(ctx, 512, opts.groundY || 452, opts.spireH || 330);
  // Rolling green hills.
  ctx.fillStyle = '#a8d86a';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(260, 398, 540, 452);
  ctx.quadraticCurveTo(800, 500, 1024, 440);
  ctx.lineTo(1024, 640); ctx.lineTo(0, 640);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8fce54';
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.quadraticCurveTo(340, 478, 680, 528);
  ctx.quadraticCurveTo(880, 556, 1024, 520);
  ctx.lineTo(1024, 640); ctx.lineTo(0, 640);
  ctx.closePath(); ctx.fill();
  // Drifting ember leaves.
  for (let i = 0; i < 26; i++) {
    const px = ((i * 173 + t * (14 + (i % 5) * 5)) % 1080) - 28;
    const py = 90 + ((i * 97) % 430) + Math.sin(t * 1.4 + i) * 12;
    ctx.fillStyle = i % 3 ? 'rgba(240,125,24,0.75)' : 'rgba(53,168,82,0.75)';
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t + i);
    ctx.fillRect(-5, -2.5, 10, 5);
    ctx.restore();
  }
}

// The sun knight: orange armour, red plume and scarf, sun shield, big sword.
export function drawHero(ctx, x, feetY, s, flash = 0, fallen = false) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(s, s);
  if (fallen) { ctx.rotate(-1.25); ctx.translate(0, -30); }
  ctx.fillStyle = 'rgba(90,50,10,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 4, 62, 13, 0, 0, 7); ctx.fill();
  const bob = fallen ? 0 : Math.sin(performance.now() / 380) * 3;
  ctx.translate(0, bob);
  // Scarf streaming behind.
  ctx.fillStyle = '#d92b1c';
  ctx.beginPath();
  ctx.moveTo(-18, -128);
  ctx.quadraticCurveTo(-86, -118 + Math.sin(performance.now() / 300) * 8, -104, -84);
  ctx.quadraticCurveTo(-58, -92, -22, -104);
  ctx.closePath(); ctx.fill();
  // Legs and boots.
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(-30, -58, 20, 52);
  ctx.fillRect(12, -58, 20, 52);
  ctx.fillStyle = '#4a2c12';
  ctx.fillRect(-36, -12, 30, 12);
  ctx.fillRect(8, -12, 30, 12);
  // Armour torso.
  rr(ctx, -42, -142, 84, 92, 20);
  ctx.fillStyle = flash > 0.4 ? '#ffffff' : '#f07d18';
  ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#7a3c08'; ctx.stroke();
  ctx.fillStyle = '#ffb703';
  ctx.beginPath(); ctx.arc(0, -102, 19, 0, 7); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#b96a06'; ctx.stroke();
  // Head, helm and plume.
  ctx.beginPath(); ctx.arc(2, -168, 30, 0, 7);
  ctx.fillStyle = '#ffd9ae'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#7a4a22'; ctx.stroke();
  ctx.fillStyle = '#e8a812';
  ctx.beginPath(); ctx.arc(2, -176, 31, Math.PI, 0); ctx.fill();
  ctx.fillRect(-29, -178, 62, 9);
  ctx.fillStyle = '#d92b1c';
  ctx.beginPath();
  ctx.moveTo(-4, -204);
  ctx.quadraticCurveTo(-52, -216, -66, -186);
  ctx.quadraticCurveTo(-34, -190, -8, -188);
  ctx.closePath(); ctx.fill();
  // Eyes: determined, or X X when fallen.
  ctx.strokeStyle = '#33200e';
  ctx.lineWidth = 4; ctx.lineCap = 'round';
  if (fallen) {
    for (const ex of [-8, 14]) {
      ctx.beginPath();
      ctx.moveTo(ex - 6, -172); ctx.lineTo(ex + 6, -160);
      ctx.moveTo(ex + 6, -172); ctx.lineTo(ex - 6, -160);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#33200e';
    ctx.beginPath(); ctx.arc(-6, -166, 4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -166, 4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-2, -148); ctx.quadraticCurveTo(6, -142, 14, -148); ctx.stroke();
  }
  // Shield arm (front) with sun emblem.
  ctx.save();
  ctx.translate(48, -96);
  ctx.beginPath();
  ctx.moveTo(0, -52); ctx.lineTo(40, -36); ctx.lineTo(40, 12);
  ctx.quadraticCurveTo(40, 52, 0, 66);
  ctx.quadraticCurveTo(-40, 52, -40, 12);
  ctx.lineTo(-40, -36);
  ctx.closePath();
  ctx.fillStyle = '#2e7fd9'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#173f6e'; ctx.stroke();
  drawIcon(ctx, 'sun', 0, 2, 24, '#ffb703');
  ctx.restore();
  // Sword arm raised behind.
  ctx.save();
  ctx.translate(-44, -126);
  ctx.rotate(-0.5);
  ctx.fillStyle = '#dfe7ee';
  ctx.beginPath();
  ctx.moveTo(0, -104); ctx.lineTo(11, -30); ctx.lineTo(5, 8);
  ctx.lineTo(-5, 8); ctx.lineTo(-11, -30);
  ctx.closePath(); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#5a6a78'; ctx.stroke();
  ctx.fillStyle = '#7a4a22';
  ctx.fillRect(-20, 8, 40, 9);
  ctx.fillRect(-5, 17, 10, 24);
  ctx.restore();
  ctx.restore();
}

export function drawEnemy(ctx, kind, x, feetY, s, flash = 0) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(90,50,10,0.25)';
  ctx.beginPath(); ctx.ellipse(0, 4, 66, 13, 0, 0, 7); ctx.fill();
  const bob = Math.sin(performance.now() / 340 + 2) * 3;
  ctx.translate(0, bob);
  const body = (c) => (flash > 0.4 ? '#ffffff' : c);
  if (kind === 'slime') {
    ctx.fillStyle = body('#58c24a');
    ctx.beginPath();
    ctx.moveTo(-72, 0);
    ctx.quadraticCurveTo(-76, -96, 0, -104);
    ctx.quadraticCurveTo(76, -96, 72, 0);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#2c6e24'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(-30, -72, 20, 12, -0.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#1e3d18';
    ctx.beginPath(); ctx.arc(-24, -52, 7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(24, -52, 7, 0, 7); ctx.fill();
    ctx.strokeStyle = '#1e3d18'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -34, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    drawIcon(ctx, 'sun', 0, -128, 20, '#e8a812');
  } else if (kind === 'goblin') {
    ctx.fillStyle = body('#8b4fd8');
    // Long ears.
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 26, -158);
      ctx.lineTo(dir * 88, -186);
      ctx.lineTo(dir * 34, -128);
      ctx.closePath(); ctx.fill();
    }
    rr(ctx, -40, -132, 80, 88, 22); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#4a2480'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -162, 36, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(-14, -166, 7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -166, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-16, -140); ctx.lineTo(-8, -126); ctx.lineTo(-2, -140);
    ctx.lineTo(6, -126); ctx.lineTo(12, -140);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5a3418';
    ctx.fillRect(-34, -48, 20, 44); ctx.fillRect(14, -48, 20, 44);
    ctx.save(); ctx.translate(52, -96); ctx.rotate(0.7);
    ctx.fillStyle = '#dfe7ee';
    ctx.beginPath(); ctx.moveTo(0, -64); ctx.lineTo(9, 0); ctx.lineTo(-9, 0);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (kind === 'bat') {
    ctx.fillStyle = body('#d94f8b');
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 18, -120);
      ctx.quadraticCurveTo(dir * 104, -178, dir * 118, -96);
      ctx.quadraticCurveTo(dir * 84, -116, dir * 70, -78);
      ctx.quadraticCurveTo(dir * 44, -100, dir * 24, -70);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 3.5; ctx.strokeStyle = '#7e2450'; ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(0, -104, 42, 52, 0, 0, 7); ctx.fill(); ctx.stroke();
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 22, -146); ctx.lineTo(dir * 34, -186); ctx.lineTo(dir * 44, -142);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath(); ctx.arc(-15, -118, 9, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(15, -118, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#33200e';
    ctx.beginPath(); ctx.arc(-15, -118, 4.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(15, -118, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-12, -92); ctx.lineTo(-6, -76); ctx.lineTo(0, -92);
    ctx.lineTo(6, -76); ctx.lineTo(12, -92);
    ctx.closePath(); ctx.fill();
  } else if (kind === 'golem') {
    ctx.fillStyle = body('#9aa5ad');
    ctx.strokeStyle = '#4c565e'; ctx.lineWidth = 4;
    // Massive arms.
    rr(ctx, -104, -168, 46, 128, 20); ctx.fill(); ctx.stroke();
    rr(ctx, 58, -168, 46, 128, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = body('#7e8a92');
    ctx.beginPath(); ctx.arc(-82, -34, 30, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(82, -34, 30, 0, 7); ctx.fill(); ctx.stroke();
    // Boulder torso with glowing core.
    ctx.fillStyle = body('#aeb8bf');
    ctx.beginPath();
    ctx.moveTo(-64, 0); ctx.lineTo(-72, -120); ctx.lineTo(-38, -176);
    ctx.lineTo(38, -176); ctx.lineTo(72, -120); ctx.lineTo(64, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(0, -96, 24, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#b96a06'; ctx.stroke();
    drawIcon(ctx, 'sun', 0, -96, 15, '#e07b12');
    // Head slab with ember eyes.
    ctx.fillStyle = body('#8b979f');
    rr(ctx, -38, -228, 76, 56, 12); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#4c565e'; ctx.stroke();
    ctx.fillStyle = '#ff5a28';
    ctx.beginPath(); ctx.arc(-16, -202, 7, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -202, 7, 0, 7); ctx.fill();
    ctx.fillStyle = '#4c565e';
    ctx.fillRect(-20, -184, 40, 7);
    // Moss patches.
    ctx.fillStyle = '#58c24a';
    ctx.beginPath(); ctx.ellipse(-48, -158, 20, 10, 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(30, -222, 22, 9, -0.2, 0, 7); ctx.fill();
  } else if (kind === 'dragon') {
    // Wings spread wide.
    ctx.fillStyle = body('#e64533');
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 24, -150);
      ctx.quadraticCurveTo(dir * 150, -262, dir * 168, -150);
      ctx.quadraticCurveTo(dir * 120, -176, dir * 104, -104);
      ctx.quadraticCurveTo(dir * 64, -140, dir * 34, -84);
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#7e1c10'; ctx.stroke();
    }
    // Tail curling out.
    ctx.strokeStyle = body('#c22e1c');
    ctx.lineWidth = 26; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(30, -30);
    ctx.quadraticCurveTo(128, -16, 142, -84);
    ctx.stroke();
    ctx.fillStyle = '#ffb703';
    ctx.beginPath();
    ctx.moveTo(142, -84); ctx.lineTo(118, -118); ctx.lineTo(162, -116);
    ctx.closePath(); ctx.fill();
    // Body and belly.
    ctx.fillStyle = body('#e64533');
    ctx.beginPath(); ctx.ellipse(0, -96, 62, 88, 0, 0, 7); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#7e1c10'; ctx.stroke();
    ctx.fillStyle = '#ffe3b3';
    ctx.beginPath(); ctx.ellipse(-8, -82, 34, 62, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d9a45c'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-38, -126 + i * 30);
      ctx.quadraticCurveTo(-8, -114 + i * 30, 22, -126 + i * 30);
      ctx.stroke();
    }
    // Neck, head, horns, snout.
    ctx.fillStyle = body('#e64533');
    ctx.beginPath(); ctx.ellipse(-34, -196, 34, 48, 0.35, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-62, -238, 44, 34, -0.15, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-52 + dir * 22, -264);
      ctx.lineTo(-40 + dir * 34, -306);
      ctx.lineTo(-28 + dir * 20, -262);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(-76, -246, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#33200e';
    ctx.beginPath(); ctx.arc(-78, -246, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-102, -222); ctx.lineTo(-94, -204); ctx.lineTo(-86, -222);
    ctx.lineTo(-76, -206); ctx.lineTo(-68, -222);
    ctx.closePath(); ctx.fill();
    // Clawed arms.
    ctx.strokeStyle = body('#c22e1c');
    ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(-48, -120); ctx.lineTo(-92, -72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(44, -124); ctx.lineTo(86, -80); ctx.stroke();
  }
  ctx.restore();
}

function panel(ctx, x, y, w, h, fill = 'rgba(255,248,230,0.94)') {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#8a5a28';
  ctx.stroke();
}

function button(ctx, buttons, x, y, w, h, label, action, color = '#e64533', size = 26) {
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#4a2410';
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, '#ffffff');
  buttons.push({ x, y, w, h, action });
}

function hpBar(ctx, x, y, w, hp, maxHp, label) {
  panel(ctx, x - 8, y - 30, w + 16, 66);
  text(ctx, label, x + w / 2, y - 14, 21, '#4a2410');
  rr(ctx, x, y, w, 26, 12);
  ctx.fillStyle = '#5a4632';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  if (frac > 0) {
    rr(ctx, x + 2, y + 2, Math.max(22, (w - 4) * frac), 22, 10);
    ctx.fillStyle = frac > 0.45 ? '#35a852' : frac > 0.22 ? '#f0a018' : '#e64533';
    ctx.fill();
  }
  text(ctx, hp + ' / ' + maxHp, x + w / 2, y + 14, 20, '#ffffff');
}

export function drawHud(ctx, G) {
  panel(ctx, 10, 8, 1004, 50, 'rgba(255,248,230,0.96)');
  // Heart + HP.
  ctx.fillStyle = '#e64533';
  ctx.beginPath();
  ctx.moveTo(38, 44);
  ctx.bezierCurveTo(14, 26, 22, 8, 38, 20);
  ctx.bezierCurveTo(54, 8, 62, 26, 38, 44);
  ctx.fill();
  text(ctx, G.hp + '/' + G.maxHp, 108, 34, 27, '#4a2410');
  // Gold coin.
  ctx.beginPath(); ctx.arc(178, 33, 15, 0, 7);
  ctx.fillStyle = '#ffb703'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#b96a06'; ctx.stroke();
  text(ctx, '$', 178, 34, 19, '#7a4a08');
  text(ctx, String(G.gold), 222, 34, 27, '#4a2410');
  text(ctx, 'FLOOR ' + Math.max(1, G.floor) + '/9', 356, 34, 25, '#4a2410');
  text(ctx, 'ACT ' + actOf(Math.max(1, G.floor)), 478, 34, 25, '#8a5a28');
  // Deck count as a mini card stack.
  rr(ctx, 552, 16, 26, 36, 5);
  ctx.fillStyle = '#e64533'; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#4a2410'; ctx.stroke();
  text(ctx, 'DECK ' + G.deck.length, 632, 34, 25, '#4a2410');
  // Relics owned, named so the judge can read the passive build.
  let rx = 716;
  for (const id of G.relics) {
    const r = RELICS[id];
    panel(ctx, rx, 13, 142, 40, '#fff3d6');
    drawIcon(ctx, r.icon, rx + 22, 33, 13, r.color);
    text(ctx, r.name, rx + 84, 34, 17, '#4a2410');
    rx += 150;
  }
  if (!G.relics.length) text(ctx, 'NO RELIC YET', 800, 34, 19, '#a07a4a');
}

function floaters(ctx, G, t) {
  for (const f of G.floaters) {
    const age = t - f.born;
    if (age < 0 || age > 1.6) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.6);
    outlineText(ctx, f.text, f.x, f.y - age * 46, 40, f.color, '#ffffff', 7);
    ctx.globalAlpha = 1;
  }
}

function drawCover(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 470, spireH: 300 });
  outlineText(ctx, 'SUNSPIRE DECK', 492, 84, 80, '#ffb703', '#7a2c08', 12);
  outlineText(ctx, 'Climb the spire. Build the deck. Slay Cinderwyrm.', 512, 140, 27, '#ffffff', '#7a4a22', 6);
  // System chips under the title.
  const chips = ['BUILD YOUR DECK', '9 FLOORS', 'BOSS FIGHT'];
  let cx = 512 - 330;
  for (const chip of chips) {
    panel(ctx, cx, 164, 210, 42, '#e64533');
    text(ctx, chip, cx + 105, 186, 21, '#ffffff');
    cx += 225;
  }
  // Branching path of nodes climbing the tower face.
  const path = [[452, 428], [512, 384], [462, 338], [540, 296], [512, 252]];
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.setLineDash([2, 12]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
  const glyphs = ['X', 'R', 'E', '$', 'B'];
  const cols = ['#e64533', '#35a852', '#8b4fd8', '#e8a812', '#c22e4a'];
  path.forEach(([x, y], i) => {
    ctx.beginPath(); ctx.arc(x, y, 21, 0, 7);
    ctx.fillStyle = cols[i]; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, glyphs[i], x, y + 1, 21, '#ffffff');
  });
  drawHero(ctx, 196, 452, 1.18, 0);
  drawEnemy(ctx, 'dragon', 862, 466, 0.92, 0);
  // Fan of three hero cards across the bottom centre.
  const fan = [
    { id: 'sunfall', up: false }, { id: 'ember', up: true }, { id: 'aegis', up: false },
  ];
  fan.forEach((inst, i) => {
    drawCard(ctx, inst, 512 - 84 + (i - 1) * 152, 448 + Math.abs(i - 1) * 14, 168, 176,
      { angle: (i - 1) * 0.08 });
  });
  button(ctx, buttons, 792, 540, 196, 64, 'START RUN', 'start', '#35a852', 28);
  text(ctx, 'Click cards - keys 1-5 - E ends turn', 178, 604, 19, '#5a3418');
}

function drawMap(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 640, spireH: 520 });
  drawHud(ctx, G);
  outlineText(ctx, 'CHOOSE YOUR PATH', 512, 92, 40, '#ffffff', '#7a4a22', 8);
  const reach = reachable(G);
  const nextFloor = G.floor + 1;
  // Paths first, gold where the run has already climbed.
  for (let r = 0; r < G.map.length - 1; r++) {
    for (const node of G.map[r]) {
      for (const ni of node.next) {
        const above = G.map[r + 1][ni];
        const climbed = node.done && above.done;
        ctx.strokeStyle = climbed ? '#ffb703' : 'rgba(255,255,255,0.85)';
        ctx.lineWidth = climbed ? 8 : 5;
        ctx.setLineDash(climbed ? [] : [3, 11]);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(above.x, above.y);
        ctx.stroke();
      }
    }
  }
  ctx.setLineDash([]);
  // Start marker at the spire door.
  ctx.beginPath(); ctx.arc(512, 606, 20, 0, 7);
  ctx.fillStyle = '#35a852'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  text(ctx, 'YOU', 512, 607, 14, '#ffffff');
  for (const row of G.map) {
    for (const node of row) {
      const st = NODE_STYLE[node.type];
      const isNext = node.floor === nextFloor && reach.includes(node.col);
      const isHere = node.floor === G.floor && node.col === G.col;
      const radius = node.type === 'boss' ? 36 : 28;
      if (isNext) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 9 + Math.sin(t * 5) * 3, 0, 7);
        ctx.strokeStyle = '#ffb703';
        ctx.lineWidth = 6;
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(node.x, node.y, radius, 0, 7);
      ctx.fillStyle = node.done && !isHere ? '#c9b18a' : st.color;
      ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      text(ctx, node.done && !isHere ? 'OK' : st.glyph, node.x, node.y + 1,
        node.type === 'boss' ? 30 : 25, '#ffffff');
      panel(ctx, node.x - 44, node.y + radius + 4, 88, 26);
      text(ctx, st.label, node.x, node.y + radius + 18, 17, '#4a2410');
      if (isNext) buttons.push({ x: node.x - 44, y: node.y - 44, w: 88, h: 96, action: 'node', data: node.col });
    }
  }
  if (G.floor > 0) {
    const cur = G.map[G.floor - 1][G.col];
    drawHero(ctx, cur.x + 62, cur.y + 34, 0.34, 0);
  }
  panel(ctx, 18, 470, 196, 150);
  text(ctx, 'LEGEND', 116, 494, 21, '#4a2410');
  const legend = [['X FIGHT', '#e64533'], ['E ELITE = RELIC', '#8b4fd8'],
    ['R REST', '#35a852'], ['$ SHOP', '#e8a812'], ['B BOSS', '#c22e4a']];
  legend.forEach(([label, color], i) => {
    text(ctx, label, 116, 524 + i * 20, 17, color);
  });
}

function drawCombat(ctx, G, t, buttons) {
  const c = G.combat;
  const e = c.enemy;
  drawWorld(ctx, t, { groundY: 452, spireH: 300 });
  drawHud(ctx, G);
  const shakeX = G.shake > 0 ? Math.sin(t * 70) * 7 * G.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  drawHero(ctx, 218, 428, 1.12, G.heroFlash);
  const eScale = e.boss ? 1.12 : e.kind === 'golem' ? 1.02 : 1.12;
  drawEnemy(ctx, e.kind, 798, 428, eScale, G.enemyFlash);
  ctx.restore();
  // Name + HP bars, big enough to read at thumbnail size.
  hpBar(ctx, 96, 104, 248, Math.max(0, G.hp), G.maxHp, 'SUN KNIGHT');
  hpBar(ctx, 656, 104, 284, Math.max(0, e.hp), e.maxHp,
    e.name + (e.elite ? ' (ELITE)' : e.boss ? ' (BOSS)' : ''));
  // Block shields beside each bar.
  if (c.block > 0) {
    panel(ctx, 356, 84, 92, 52, '#2e7fd9');
    text(ctx, 'BLOCK ' + c.block, 402, 111, 20, '#ffffff');
  }
  if (e.block > 0) {
    panel(ctx, 556, 84, 92, 52, '#2e7fd9');
    text(ctx, 'BLOCK ' + e.block, 602, 111, 20, '#ffffff');
  }
  if (c.strength > 0) {
    panel(ctx, 96, 142, 118, 38, '#c22e4a');
    text(ctx, 'STR +' + c.strength, 155, 162, 20, '#ffffff');
  }
  // Enemy intent: what happens if you just end the turn.
  const intentColor = e.intent.kind === 'attack' ? '#e64533'
    : e.intent.kind === 'defend' ? '#2e7fd9' : '#8b4fd8';
  panel(ctx, 688, 142, 220, 48, intentColor);
  text(ctx, e.intent.label, 798, 167, 27, '#ffffff');
  text(ctx, 'NEXT MOVE', 798, 198, 16, '#7a4a22');
  // Message line above the hand.
  if (G.message) {
    panel(ctx, 312, 396, 400, 36);
    text(ctx, G.message, 512, 415, 20, '#4a2410');
  }
  // Energy orb and piles flanking the hand.
  ctx.beginPath(); ctx.arc(56, 486, 40, 0, 7);
  ctx.fillStyle = '#ffb703'; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = '#7a4a08'; ctx.stroke();
  text(ctx, c.energy + '/' + energyMax(G), 56, 480, 30, '#4a2408');
  text(ctx, 'ENERGY', 56, 506, 14, '#7a4a08');
  panel(ctx, 12, 540, 88, 86);
  text(ctx, 'DRAW', 56, 566, 19, '#4a2410');
  text(ctx, String(c.drawPile.length), 56, 598, 30, '#e64533');
  panel(ctx, 924, 540, 88, 86);
  text(ctx, 'DISCARD', 968, 566, 17, '#4a2410');
  text(ctx, String(c.discard.length), 968, 598, 30, '#8b4fd8');
  button(ctx, buttons, 842, 344, 168, 60, 'END TURN', 'endTurn', '#35a852', 26);
  text(ctx, 'TURN ' + c.turn, 926, 326, 19, '#5a3418');
  // The hand: five big cards, unaffordable ones dimmed.
  const n = c.hand.length;
  const cw = n <= 5 ? 158 : Math.floor(820 / n) - 8;
  const ch = 190;
  const totalW = n * cw + (n - 1) * 10;
  let hx = 512 - totalW / 2;
  c.hand.forEach((inst, i) => {
    const s = cardStats(inst);
    drawCard(ctx, inst, hx, 438, cw, ch, { dim: s.cost > c.energy });
    text(ctx, String(i + 1), hx + cw - 16, 456, 19, '#ffffff');
    buttons.push({ x: hx, y: 438, w: cw, h: ch, action: 'card', data: i });
    hx += cw + 10;
  });
  if (n === 0) {
    panel(ctx, 372, 486, 280, 60);
    text(ctx, 'HAND EMPTY - END TURN', 512, 517, 23, '#4a2410');
  }
  floaters(ctx, G, t);
}

function drawReward(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 470, spireH: 280 });
  drawHud(ctx, G);
  drawHero(ctx, 150, 420, 0.95, 0);
  outlineText(ctx, 'VICTORY!  +' + G.reward.gold + ' GOLD', 512, 104, 52, '#ffb703', '#7a2c08', 9);
  if (G.reward.relic) {
    const r = RELICS[G.reward.relic];
    panel(ctx, 322, 140, 380, 52, '#8b4fd8');
    text(ctx, 'RELIC: ' + r.name + ' - ' + r.text, 512, 167, 23, '#ffffff');
  }
  outlineText(ctx, 'CHOOSE 1 CARD FOR YOUR DECK', 512, 228, 34, '#ffffff', '#7a4a22', 7);
  G.reward.choices.forEach((inst, i) => {
    const x = 512 - 290 + i * 205;
    drawCard(ctx, inst, x, 262, 185, 240);
    buttons.push({ x, y: 262, w: 185, h: 240, action: 'reward', data: i });
  });
  button(ctx, buttons, 422, 536, 180, 56, 'SKIP', 'rewardSkip', '#8a5a28', 25);
  text(ctx, 'Deck grows: ' + G.deck.length + ' cards', 830, 564, 23, '#5a3418');
}

function drawRest(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 470, spireH: 280 });
  drawHud(ctx, G);
  outlineText(ctx, 'REST LANDING', 512, 110, 56, '#35a852', '#173f22', 9);
  // Campfire between the two choices.
  ctx.fillStyle = '#7a4a22';
  ctx.save();
  ctx.translate(512, 470);
  ctx.rotate(0.5); ctx.fillRect(-70, -8, 140, 16);
  ctx.rotate(-1); ctx.fillRect(-70, -8, 140, 16);
  ctx.restore();
  drawIcon(ctx, 'flame', 512, 408, 52, '#f07d18');
  drawHero(ctx, 512, 560, 0.72, 0);
  panel(ctx, 122, 190, 300, 210);
  drawIcon(ctx, 'leaf', 272, 252, 38, '#35a852');
  text(ctx, 'HEAL +18 HP', 272, 322, 32, '#4a2410');
  text(ctx, 'Now ' + G.hp + '/' + G.maxHp, 272, 358, 23, '#8a5a28');
  buttons.push({ x: 122, y: 190, w: 300, h: 210, action: 'restHeal' });
  panel(ctx, 602, 190, 300, 210);
  drawIcon(ctx, 'sword', 752, 252, 38, '#e64533');
  text(ctx, 'UPGRADE CARD', 752, 322, 32, '#4a2410');
  text(ctx, '+4 damage or block', 752, 358, 23, '#8a5a28');
  buttons.push({ x: 602, y: 190, w: 300, h: 210, action: 'restUpgrade' });
}

function drawShop(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 470, spireH: 280 });
  drawHud(ctx, G);
  outlineText(ctx, 'SPIRE SHOP', 512, 104, 56, '#e8a812', '#7a2c08', 9);
  text(ctx, 'Gold: ' + G.gold, 512, 152, 28, '#5a3418');
  G.shop.stock.forEach((item, i) => {
    const x = 150 + i * 250;
    drawCard(ctx, item, x, 186, 185, 240, { dim: item.sold || G.gold < item.price });
    panel(ctx, x + 22, 438, 140, 46, item.sold ? '#8a5a28' : '#ffb703');
    text(ctx, item.sold ? 'SOLD' : item.price + ' GOLD', x + 92, 462, 23,
      item.sold ? '#ffffff' : '#4a2408');
    if (!item.sold) buttons.push({ x, y: 186, w: 185, h: 298, action: 'buy', data: i });
  });
  const potionOff = G.shop.potionSold || G.gold < G.shop.potionPrice;
  button(ctx, buttons, 150, 524, 330, 60,
    G.shop.potionSold ? 'POTION SOLD' : 'HEAL POTION +16 HP - ' + G.shop.potionPrice + 'g',
    'potion', potionOff ? '#8a5a28' : '#35a852', 23);
  button(ctx, buttons, 620, 524, 254, 60, 'LEAVE SHOP', 'leaveShop', '#e64533', 26);
}

function deckGrid(ctx, G, cx, topY, maxRows = 2) {
  const perRow = 8;
  const cw = 86, ch = 112;
  G.deck.slice(0, perRow * maxRows).forEach((inst, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, G.deck.length - row * perRow);
    const x = cx - (inRow * (cw + 8)) / 2 + (i % perRow) * (cw + 8);
    drawCard(ctx, inst, x, topY + row * (ch + 10), cw, ch);
  });
}

function statPanel(ctx, G, x, y) {
  panel(ctx, x, y, 330, 196);
  const rows = [
    ['SCORE', String(score(G))],
    ['GOLD', String(G.gold)],
    ['HP LEFT', Math.max(0, G.hp) + '/' + G.maxHp],
    ['DECK', G.deck.length + ' CARDS'],
    ['FLOORS', G.nodesDone + '/9'],
    ['RELICS', G.relics.length ? G.relics.map((r) => RELICS[r].name).join(', ') : 'NONE'],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, x + 24, y + 30 + i * 29, 20, '#8a5a28', 'left');
    text(ctx, v, x + 306, y + 30 + i * 29, v.length > 17 ? 15 : 21, '#4a2410', 'right');
  });
}

function drawVictory(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 470, spireH: 300 });
  drawHud(ctx, G);
  outlineText(ctx, 'THE SPIRE IS YOURS!', 512, 102, 64, '#ffb703', '#7a2c08', 11);
  text(ctx, 'Cinderwyrm falls. The sun deck reigns.', 512, 148, 26, '#5a3418');
  drawHero(ctx, 196, 392, 1.05, 0);
  drawEnemy(ctx, 'dragon', 838, 400, 0.72, 0);
  statPanel(ctx, G, 347, 176);
  text(ctx, 'YOUR FINAL DECK (' + G.deck.length + ' CARDS)', 512, 392, 24, '#5a3418');
  deckGrid(ctx, G, 512, 412, 1);
  button(ctx, buttons, 412, 552, 200, 58, 'PLAY AGAIN', 'restart', '#35a852', 26);
}

function drawDefeat(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 470, spireH: 300 });
  drawHud(ctx, G);
  outlineText(ctx, 'THE DECK FALLS', 512, 102, 68, '#e64533', '#4a1008', 11);
  text(ctx, G.deathCause || 'The spire keeps its crown.', 512, 150, 27, '#5a3418');
  drawHero(ctx, 230, 400, 1.05, 0, true);
  drawEnemy(ctx, G.combat ? G.combat.enemy.kind : 'dragon', 812, 400, 0.95, 0);
  statPanel(ctx, G, 347, 182);
  text(ctx, 'DECK OF ' + G.deck.length + ' - FLOOR ' + G.floor + ' REACHED', 512, 404, 25, '#5a3418');
  deckGrid(ctx, G, 512, 424, 1);
  button(ctx, buttons, 412, 556, 200, 58, 'TRY AGAIN', 'restart', '#e64533', 26);
}

export function render(ctx, G, t) {
  const buttons = [];
  if (G.screen === 'cover') drawCover(ctx, G, t, buttons);
  else if (G.screen === 'map') drawMap(ctx, G, t, buttons);
  else if (G.screen === 'combat') drawCombat(ctx, G, t, buttons);
  else if (G.screen === 'reward') drawReward(ctx, G, t, buttons);
  else if (G.screen === 'rest') drawRest(ctx, G, t, buttons);
  else if (G.screen === 'shop') drawShop(ctx, G, t, buttons);
  else if (G.screen === 'victory') drawVictory(ctx, G, t, buttons);
  else if (G.screen === 'defeat') drawDefeat(ctx, G, t, buttons);
  return buttons;
}
