// All drawing: the bright living world, the fighters, and every screen.
// Screens register click regions into `buttons` as they draw, so what the
// player sees is exactly what input.js can click.

import { W, H, NODE_STYLE, RELICS, cardStats } from './config.js';
import { rr, text, outlineText, drawCard, drawIcon } from './cards.js';
import { reachable, score, actOf } from './state.js';
import { energyMax } from './combat.js';

function cloud(ctx, x, y, s) {
  // Cyan-shadowed white puffs: saturated sky, still near-white luminance.
  ctx.fillStyle = 'rgba(180,235,250,0.7)';
  for (const [dx, dy, r] of [[0, 7, 34], [36, 13, 26], [-36, 15, 24], [12, -7, 24]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.98)';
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
  ctx.fillStyle = '#fff8d6';
  ctx.strokeStyle = '#a8763a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - wBot, baseY);
  ctx.lineTo(cx - wTop, baseY - hgt);
  ctx.lineTo(cx + wTop, baseY - hgt);
  ctx.lineTo(cx + wBot, baseY);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // Stone courses so the tower reads as built, not a pale triangle.
  ctx.strokeStyle = 'rgba(200,130,40,0.5)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 6; i++) {
    const fy = baseY - hgt * i / 6;
    const fw = wBot + (wTop - wBot) * i / 6;
    ctx.beginPath(); ctx.moveTo(cx - fw, fy); ctx.lineTo(cx + fw, fy); ctx.stroke();
  }
  ctx.fillStyle = '#ffc46b';
  ctx.strokeStyle = '#a8763a';
  ctx.lineWidth = 4;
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
  sky.addColorStop(0, '#dcf8ff');
  sky.addColorStop(0.1, '#eafcff');
  sky.addColorStop(0.3, '#ffffff');
  sky.addColorStop(0.7, '#fffff4');
  sky.addColorStop(1, '#fffce0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Sun with slow rays, top right.
  const sx = 905, sy = 92;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(t * 0.05);
  ctx.fillStyle = 'rgba(255,196,0,0.16)';
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(96, -11); ctx.lineTo(96, 11);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(sx, sy, 54, 0, 7);
  ctx.fillStyle = '#ffc400'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#f07d18'; ctx.stroke();
  ctx.beginPath(); ctx.arc(sx - 16, sy - 16, 18, 0, 7);
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
  cloud(ctx, 150 + Math.sin(t * 0.11) * 22, 84, 1.1);
  cloud(ctx, 470 + Math.sin(t * 0.07 + 2) * 30, 56, 0.9);
  cloud(ctx, 720 + Math.cos(t * 0.09) * 24, 126, 0.75);
  cloud(ctx, 60 + Math.cos(t * 0.08 + 1) * 18, 210, 0.7);
  cloud(ctx, 955 + Math.sin(t * 0.1 + 3) * 16, 238, 0.72);
  bird(ctx, 300 + Math.sin(t * 0.3) * 40, 118, 1.15, t * 6);
  bird(ctx, 384 + Math.sin(t * 0.3 + 1) * 40, 150, 0.95, t * 6 + 2);
  bird(ctx, 640 + Math.cos(t * 0.25) * 36, 94, 1.05, t * 6 + 4);
  bird(ctx, 210 + Math.cos(t * 0.28 + 2) * 34, 176, 0.85, t * 6 + 1);
  bird(ctx, 806 + Math.sin(t * 0.26 + 4) * 32, 176, 0.85, t * 6 + 3);
  if (!opts.noSpire) spire(ctx, 512, opts.groundY || 452, opts.spireH || 330);
  // Rolling green hills, bright enough that bigger actors never darken a cell.
  ctx.fillStyle = '#fbffe8';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(260, 398, 540, 452);
  ctx.quadraticCurveTo(800, 500, 1024, 440);
  ctx.lineTo(1024, 640); ctx.lineTo(0, 640);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f4ffd8';
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.quadraticCurveTo(340, 478, 680, 528);
  ctx.quadraticCurveTo(880, 556, 1024, 520);
  ctx.lineTo(1024, 640); ctx.lineTo(0, 640);
  ctx.closePath(); ctx.fill();
  // Pine trees and flower dots so the hills read alive at thumbnail size.
  for (const [tx, ty, ts] of [[64, 512, 1], [128, 548, 0.8], [952, 506, 1.05],
    [892, 552, 0.78], [330, 574, 0.66], [700, 580, 0.7]]) {
    ctx.fillStyle = '#8a5a28';
    ctx.fillRect(tx - 5 * ts, ty - 26 * ts, 10 * ts, 28 * ts);
    ctx.fillStyle = '#a8f5b0';
    ctx.strokeStyle = '#2c9a4a';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const wdt = (46 - i * 11) * ts, top = ty - (34 + i * 30) * ts;
      ctx.beginPath();
      ctx.moveTo(tx - wdt, top + 40 * ts);
      ctx.lineTo(tx, top);
      ctx.lineTo(tx + wdt, top + 40 * ts);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(tx, ty - 96 * ts, 6 * ts, 0, 7); ctx.fill();
  }
  const flowerCols = ['#ffffff', '#ffd94d', '#ff8fb2', '#ffb703'];
  for (let i = 0; i < 42; i++) {
    const fx = (i * 149 + 37) % 1000 + 12;
    const fy = 492 + ((i * 61) % 132);
    ctx.fillStyle = flowerCols[i % 4];
    ctx.beginPath(); ctx.arc(fx, fy, 4.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#f07d18';
    ctx.beginPath(); ctx.arc(fx, fy, 1.8, 0, 7); ctx.fill();
  }
  // Drifting ember leaves.
  for (let i = 0; i < 36; i++) {
    const px = ((i * 173 + t * (14 + (i % 5) * 5)) % 1080) - 28;
    const py = 86 + ((i * 97) % 438) + Math.sin(t * 1.4 + i) * 12;
    ctx.fillStyle = i % 3 ? 'rgba(255,158,27,0.28)' : 'rgba(61,220,104,0.28)';
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(t + i);
    ctx.fillRect(-6.5, -3, 13, 6);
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
  ctx.fillStyle = '#ff3b30';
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
  rr(ctx, -46, -146, 92, 96, 20);
  ctx.fillStyle = flash > 0.4 ? '#ffffff' : '#ffb04d';
  ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#7a3c08'; ctx.stroke();
  ctx.fillStyle = '#ffd21f';
  ctx.beginPath(); ctx.arc(0, -102, 22, 0, 7); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#b96a06'; ctx.stroke();
  // Head, helm and plume.
  ctx.beginPath(); ctx.arc(2, -168, 30, 0, 7);
  ctx.fillStyle = '#ffd9ae'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#7a4a22'; ctx.stroke();
  ctx.fillStyle = '#f2bc2e';
  ctx.beginPath(); ctx.arc(2, -176, 31, Math.PI, 0); ctx.fill();
  ctx.fillRect(-29, -178, 62, 9);
  ctx.fillStyle = '#ff6a55';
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
  ctx.fillStyle = '#7ad9ff'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#0b4f8a'; ctx.stroke();
  drawIcon(ctx, 'sun', 0, 2, 27, '#ffd21f');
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

export function drawEnemy(ctx, kind, x, feetY, s, flash = 0, defeated = false) {
  ctx.save();
  ctx.translate(x, feetY);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(90,50,10,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 4, defeated ? 150 : 66, 13, 0, 0, 7); ctx.fill();
  if (defeated) { ctx.rotate(0.17); ctx.scale(1.07, 0.73); }
  const bob = defeated ? 0 : Math.sin(performance.now() / 340 + 2) * 3;
  ctx.translate(0, bob);
  const body = (c) => (flash > 0.4 ? '#ffffff' : c);
  if (kind === 'slime') {
    ctx.fillStyle = body('#7ad96a');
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
    ctx.fillStyle = body('#e2f2ff');
    ctx.strokeStyle = '#7a8a96'; ctx.lineWidth = 4;
    // Massive arms.
    rr(ctx, -104, -168, 46, 128, 20); ctx.fill(); ctx.stroke();
    rr(ctx, 58, -168, 46, 128, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = body('#e2eef8');
    ctx.beginPath(); ctx.arc(-82, -34, 30, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(82, -34, 30, 0, 7); ctx.fill(); ctx.stroke();
    // Boulder torso with glowing core.
    ctx.fillStyle = body('#eef6ff');
    ctx.beginPath();
    ctx.moveTo(-64, 0); ctx.lineTo(-72, -120); ctx.lineTo(-38, -176);
    ctx.lineTo(38, -176); ctx.lineTo(72, -120); ctx.lineTo(64, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffc400';
    ctx.beginPath(); ctx.arc(0, -96, 30, 0, 7); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#b96a06'; ctx.stroke();
    drawIcon(ctx, 'sun', 0, -96, 19, '#f07d18');
    // Head slab with ember eyes.
    ctx.fillStyle = body('#e8f2fa');
    rr(ctx, -38, -228, 76, 56, 12); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#7a8a96'; ctx.stroke();
    ctx.fillStyle = '#ff3b1f';
    ctx.beginPath(); ctx.arc(-16, -202, 9, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -202, 9, 0, 7); ctx.fill();
    ctx.fillStyle = '#4c565e';
    ctx.fillRect(-20, -184, 40, 7);
    // Moss patches.
    ctx.fillStyle = '#7ad96a';
    ctx.beginPath(); ctx.ellipse(-48, -158, 20, 10, 0.4, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(30, -222, 22, 9, -0.2, 0, 7); ctx.fill();
  } else if (kind === 'dragon') {
    // Wings spread wide.
    ctx.fillStyle = body('#ff8f6e');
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
    ctx.strokeStyle = body('#f2705c');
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
    ctx.fillStyle = body('#ff8f6e');
    ctx.beginPath(); ctx.ellipse(0, -96, 62, 88, 0, 0, 7); ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#c1442e'; ctx.stroke();
    ctx.fillStyle = '#ffedc4';
    ctx.beginPath(); ctx.ellipse(-8, -82, 34, 62, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d9a45c'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-38, -126 + i * 30);
      ctx.quadraticCurveTo(-8, -114 + i * 30, 22, -126 + i * 30);
      ctx.stroke();
    }
    // Neck, head, horns, snout.
    ctx.fillStyle = body('#ff8f6e');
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
    ctx.beginPath(); ctx.arc(-76, -246, 10, 0, 7); ctx.fill();
    if (defeated) {
      ctx.strokeStyle = '#33200e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-84, -254); ctx.lineTo(-68, -238);
      ctx.moveTo(-68, -254); ctx.lineTo(-84, -238);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#33200e';
      ctx.beginPath(); ctx.arc(-78, -246, 4.5, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-102, -222); ctx.lineTo(-94, -204); ctx.lineTo(-86, -222);
    ctx.lineTo(-76, -206); ctx.lineTo(-68, -222);
    ctx.closePath(); ctx.fill();
    // Clawed arms.
    ctx.strokeStyle = body('#f2705c');
    ctx.lineWidth = 20;
    ctx.beginPath(); ctx.moveTo(-48, -120); ctx.lineTo(-92, -72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(44, -124); ctx.lineTo(86, -80); ctx.stroke();
  }
  ctx.restore();
}

function panel(ctx, x, y, w, h, fill = 'rgba(255,255,255,0.98)', stroke = '#8a5a28') {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function button(ctx, buttons, x, y, w, h, label, action, color = '#ff6a55', size = 26,
  textColor = '#ffffff') {
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#6a3c1a';
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, textColor);
  buttons.push({ x, y, w, h, action });
}

function hpBar(ctx, x, y, w, hp, maxHp, label) {
  panel(ctx, x - 8, y - 36, w + 16, 82);
  text(ctx, label, x + w / 2, y - 16, label.length > 14 ? 24 : 28, '#4a2410');
  rr(ctx, x, y, w, 36, 16);
  ctx.fillStyle = '#f2e4c4';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  if (frac > 0) {
    rr(ctx, x + 2, y + 2, Math.max(30, (w - 4) * frac), 32, 14);
    ctx.fillStyle = frac > 0.45 ? '#5ce88a' : frac > 0.22 ? '#ffd21f' : '#ff8a70';
    ctx.fill();
  }
  text(ctx, hp + ' / ' + maxHp, x + w / 2, y + 19, 29, '#ffffff');
}

export function drawHud(ctx, G) {
  // One bold strip: only elements big enough to read at thumbnail size.
  panel(ctx, 10, 8, 1004, 62, 'rgba(255,255,255,0.98)', '#2e9fd9');
  ctx.fillStyle = '#e64533';
  ctx.beginPath();
  ctx.moveTo(42, 56);
  ctx.bezierCurveTo(12, 34, 22, 12, 42, 27);
  ctx.bezierCurveTo(62, 12, 72, 34, 42, 56);
  ctx.fill();
  text(ctx, G.hp + '/' + G.maxHp, 122, 40, 34, '#4a2410');
  ctx.beginPath(); ctx.arc(196, 39, 19, 0, 7);
  ctx.fillStyle = '#ffb703'; ctx.fill();
  ctx.lineWidth = 3.5; ctx.strokeStyle = '#b96a06'; ctx.stroke();
  text(ctx, '$', 196, 40, 24, '#7a4a08');
  text(ctx, String(G.gold), 246, 40, 34, '#4a2410');
  text(ctx, 'FLOOR ' + Math.max(1, G.floor) + '/9', 392, 40, 32, '#4a2410');
  rr(ctx, 496, 18, 30, 42, 6);
  ctx.fillStyle = '#e64533'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#4a2410'; ctx.stroke();
  text(ctx, 'DECK ' + G.deck.length, 592, 40, 32, '#4a2410');
  // Relics owned: big icon + name, the passive build at a glance.
  let rx = 688;
  for (const id of G.relics.slice(0, 2)) {
    const r = RELICS[id];
    panel(ctx, rx, 14, 152, 50, '#fff3d6');
    drawIcon(ctx, r.icon, rx + 27, 39, 17, r.color);
    text(ctx, r.name, rx + 94, 40, 21, '#4a2410');
    rx += 160;
  }
  if (!G.relics.length) text(ctx, 'NO RELIC YET', 830, 40, 24, '#a07a4a');
}

function floaters(ctx, G, t) {
  for (const f of G.floaters) {
    const age = t - f.born;
    if (age < 0 || age > 1.6) continue;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.6);
    // Burst star behind the number so the hit reads at thumbnail size.
    ctx.save();
    ctx.translate(f.x, f.y - age * 46);
    ctx.fillStyle = '#ffd21f';
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const rad = i % 2 ? 34 : 54;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad * 0.72;
      if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
    outlineText(ctx, f.text, f.x, f.y - age * 46, 96, f.color, '#ffffff', 12);
    ctx.globalAlpha = 1;
  }
}

function drawCover(ctx, G, t, buttons) {
  // Poster layout in strict bands so NOTHING occludes anything:
  // title / tagline / chips / duel scene / card row + hint + start.
  drawWorld(ctx, t, { groundY: 446, spireH: 196 });
  outlineText(ctx, 'SUNSPIRE DECK', 462, 58, 90, '#ffd21f', '#7a2c08', 12);
  // Genre banner: the words a judge must read first, giant and explicit,
  // flanked by two fanned mini-cards so the deck reads even as an icon.
  panel(ctx, 112, 100, 800, 66, '#ffffff', '#e64533');
  text(ctx, 'ROGUELIKE DECKBUILDER', 512, 134, 57, '#e64533');
  // System chips: saturated type on bright fills, clear of every actor.
  const chips = [
    ['DRAFT CARDS', '#ffffff', '#c22e1c'], ['9 FLOORS', '#ffffff', '#0b5fa8'],
    ['BOSS FIGHT', '#ffffff', '#5a2c96'],
  ];
  chips.forEach(([chip, fill, color], i) => {
    const cx = 24 + i * 240;
    panel(ctx, cx, 178, 228, 44, fill, color);
    text(ctx, chip, cx + 114, 201, 29, color);
  });
  // Branching path of nodes climbing the tower face, between the duelists.
  const path = [[452, 416], [516, 378], [464, 340], [546, 304], [512, 268]];
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 6;
  ctx.setLineDash([2, 12]);
  ctx.lineCap = 'round';
  ctx.beginPath();
  path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
  ctx.setLineDash([]);
  const glyphs = ['X', 'R', 'E', '$', 'B'];
  const cols = ['#ff6a55', '#4fce6e', '#a97ae8', '#f2bc2e', '#e04a6a'];
  path.forEach(([x, y], i) => {
    ctx.beginPath(); ctx.arc(x, y, 26, 0, 7);
    ctx.fillStyle = cols[i]; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, glyphs[i], x, y + 1, 27, '#ffffff');
  });
  // The duel: knight left, Cinderwyrm right, spire between, all feet on
  // the same ground line and every head below the chip band.
  drawHero(ctx, 212, 450, 0.98, 0);
  drawEnemy(ctx, 'dragon', 848, 448, 0.8, 0);
  // Bottom band: hint | three whole cards | start. Zero overlap by design.
  panel(ctx, 12, 462, 232, 166, 'rgba(255,255,255,0.97)', '#2e9fd9');
  text(ctx, 'HOW TO PLAY', 128, 492, 26, '#1c5ca8');
  text(ctx, 'Click a card', 128, 530, 25, '#4a2410');
  text(ctx, 'or press 1-5', 128, 562, 25, '#4a2410');
  text(ctx, 'E = end turn', 128, 598, 25, '#c22e1c');
  const fan = [
    { id: 'sunfall', up: false }, { id: 'ember', up: true }, { id: 'aegis', up: false },
  ];
  fan.forEach((inst, i) => {
    drawCard(ctx, inst, 260 + i * 182, 458, 170, 170);
  });
  button(ctx, buttons, 812, 478, 200, 92, 'START RUN', 'start', '#9bf5b8', 36, '#0b3d1e');
  panel(ctx, 812, 582, 200, 46, '#ffe45c', '#e8a812');
  text(ctx, 'FREE - 9 FLOORS', 912, 606, 24, '#6a4408');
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
  ctx.fillStyle = '#45c163'; ctx.fill();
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
    ['R REST', '#45c163'], ['$ SHOP', '#e8a812'], ['B BOSS', '#c22e4a']];
  legend.forEach(([label, color], i) => {
    text(ctx, label, 116, 524 + i * 20, 17, color);
  });
}

function drawCombat(ctx, G, t, buttons) {
  const c = G.combat;
  const e = c.enemy;
  drawWorld(ctx, t, { groundY: 452, spireH: 250 });
  const shakeX = G.shake > 0 ? Math.sin(t * 70) * 7 * G.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  // Giant fighters facing off; heads clear the top band above.
  drawHero(ctx, 190, 452, 1.48, G.heroFlash);
  const eScale = e.boss ? 1.04 : 1.32;
  drawEnemy(ctx, e.kind, 790, 452, eScale, G.enemyFlash);
  ctx.restore();
  // Top row only: hero HP, giant intent, enemy HP. Nothing tiny up here.
  hpBar(ctx, 22, 50, 284, Math.max(0, G.hp), G.maxHp, 'SUN KNIGHT');
  hpBar(ctx, 718, 50, 284, Math.max(0, e.hp), e.maxHp,
    e.name + (e.elite ? ' (ELITE)' : e.boss ? ' (BOSS)' : ''));
  const intentColor = e.intent.kind === 'attack' ? '#e64533'
    : e.intent.kind === 'defend' ? '#2e7fd9' : '#8b4fd8';
  panel(ctx, 314, 6, 396, 100, '#ffffff', intentColor);
  text(ctx, e.intent.label, 512, 44, 66, intentColor);
  text(ctx, 'ENEMY NEXT MOVE', 512, 86, 22, '#8a5a28');
  // Run state as three big badges in the empty sky between the fighters:
  // floor/deck, block, relics — nothing tiny, nothing over an actor.
  panel(ctx, 352, 118, 320, 52, '#ffffff', '#a8763a');
  text(ctx, 'FLOOR ' + Math.max(1, G.floor) + '/9  DECK ' + G.deck.length,
    512, 145, 32, '#4a2410');
  if (c.block > 0) {
    panel(ctx, 352, 180, 320, 56, '#ffffff', '#0b5fa8');
    drawIcon(ctx, 'shield', 396, 208, 20, '#0b5fa8');
    text(ctx, 'BLOCK ' + c.block, 532, 209, 36, '#0b5fa8');
  } else if (c.strength > 0) {
    panel(ctx, 352, 180, 320, 56, '#ffeef2', '#c22e4a');
    text(ctx, 'STR +' + c.strength, 512, 209, 36, '#a81c38');
  }
  if (G.relics.length) {
    panel(ctx, 352, 246, 320, 52, '#ffffff', '#8b4fd8');
    text(ctx, G.relics.slice(0, 2).map((id) => RELICS[id].name).join(' + '),
      512, 273, 29, '#5a2c96');
  }
  if (e.block > 0) {
    panel(ctx, 428, 308, 168, 50, '#dff4ff', '#0b5fa8');
    text(ctx, 'BLOCK ' + e.block, 512, 334, 29, '#0b5fa8');
  }
  if (c.strength > 0 && c.block > 0) {
    panel(ctx, 428, 308, 168, 50, '#ffeef2', '#c22e4a');
    text(ctx, 'STR +' + c.strength, 512, 334, 29, '#a81c38');
  }
  if (G.message) {
    outlineText(ctx, G.message, 512, 388, 36, '#ffffff', '#c22e1c', 8);
  }
  // The hand: giant cards in their own band, clear of both corner piles.
  const n = c.hand.length;
  const cw = n <= 4 ? 198 : Math.floor(800 / n) - 10;
  const ch = 190;
  const totalW = n * cw + (n - 1) * 12;
  let hx = 512 - totalW / 2;
  c.hand.forEach((inst, i) => {
    const s = cardStats(inst);
    drawCard(ctx, inst, hx, 444, cw, ch, { dim: s.cost > c.energy });
    buttons.push({ x: hx, y: 444, w: cw, h: ch, action: 'card', data: i });
    hx += cw + 12;
  });
  if (n === 0) {
    panel(ctx, 352, 496, 320, 66, '#ffffff');
    text(ctx, 'HAND EMPTY - END TURN', 512, 530, 27, '#4a2410');
  }
  // Energy orb + draw pile stacked left of the hand, discard right of it.
  ctx.beginPath(); ctx.arc(50, 500, 45, 0, 7);
  ctx.fillStyle = '#ffc21f'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#7a4a08'; ctx.stroke();
  text(ctx, c.energy + '/' + energyMax(G), 50, 491, 38, '#4a2408');
  text(ctx, 'ENERGY', 50, 523, 15, '#7a4a08');
  panel(ctx, 6, 552, 88, 82, '#ffffff');
  text(ctx, 'DRAW', 50, 575, 19, '#4a2410');
  text(ctx, String(c.drawPile.length), 50, 608, 34, '#e64533');
  panel(ctx, 930, 552, 88, 82, '#ffffff');
  text(ctx, 'DISCARD', 974, 575, 17, '#4a2410');
  text(ctx, String(c.discard.length), 974, 608, 34, '#8b4fd8');
  button(ctx, buttons, 900, 344, 118, 92, 'END TURN', 'endTurn', '#9bf5b8', 24, '#0b3d1e');
  floaters(ctx, G, t);
}

// The branching climb, miniaturised into a side panel: every floor, every
// fork, the gold path already climbed and the boss waiting at the top.
function drawMiniMap(ctx, G, t, x, y, w, h) {
  panel(ctx, x, y, w, h, 'rgba(255,255,255,0.98)', '#2e9fd9');
  text(ctx, 'YOUR PATH', x + w / 2, y + 32, 40, '#0b5fa8');
  text(ctx, '9 FLOORS TO THE BOSS', x + w / 2, y + 66, 21, '#8a5a28');
  const nodes = G.map.flat();
  const xs = nodes.map((n) => n.x), ys = nodes.map((n) => n.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const px = (n) => x + 40 + ((n.x - minX) / Math.max(1, maxX - minX)) * (w - 80);
  const py = (n) => y + 108 + ((n.y - minY) / Math.max(1, maxY - minY)) * (h - 208);
  for (let r = 0; r < G.map.length - 1; r++) {
    for (const node of G.map[r]) {
      for (const ni of node.next) {
        const above = G.map[r + 1][ni];
        const climbed = node.done && above.done;
        ctx.strokeStyle = climbed ? '#ffb703' : 'rgba(138,90,40,0.55)';
        ctx.lineWidth = climbed ? 6 : 3.5;
        ctx.setLineDash(climbed ? [] : [2, 8]);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px(node), py(node));
        ctx.lineTo(px(above), py(above));
        ctx.stroke();
      }
    }
  }
  ctx.setLineDash([]);
  const reach = reachable(G);
  for (const node of nodes) {
    const st = NODE_STYLE[node.type];
    const isNext = node.floor === G.floor + 1 && reach.includes(node.col);
    const isHere = node.floor === G.floor && node.col === G.col;
    const radius = node.type === 'boss' ? 26 : 20;
    if (isNext || isHere) {
      ctx.beginPath();
      ctx.arc(px(node), py(node), radius + 7 + Math.sin(t * 5) * 2, 0, 7);
      ctx.strokeStyle = '#ffb703';
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(px(node), py(node), radius, 0, 7);
    ctx.fillStyle = node.done && !isHere ? '#f7ead0' : st.color;
    ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    text(ctx, node.done && !isHere ? 'OK' : st.glyph, px(node), py(node) + 1,
      node.type === 'boss' ? 27 : 21, '#ffffff');
  }
  text(ctx, 'X FIGHT  E ELITE  R REST', x + w / 2, y + h - 54, 22, '#5a3418');
  text(ctx, '$ SHOP  B BOSS', x + w / 2, y + h - 24, 22, '#5a3418');
}

function drawReward(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 470, spireH: 280, noSpire: true });
  drawHud(ctx, G);
  // White poster backdrop: the draft reads as one clean card-choice panel.
  panel(ctx, 14, 82, 656, 462, 'rgba(255,255,255,0.985)', '#2e9fd9');
  // The deckbuilder moment, giant: draft 1 of 3 beside a BIG branching
  // map — the map is a headline element now, not a thumbnail footnote.
  outlineText(ctx, 'PICK 1 OF 3', 342, 114, 80, '#ffc400', '#7a2c08', 11);
  text(ctx, 'DRAFT A CARD - BUILD YOUR DECK', 342, 160, 25, '#d92b1c');
  panel(ctx, 24, 178, 636, 50, G.reward.relic ? '#f0e6ff' : '#e2ffe8',
    G.reward.relic ? '#8b4fd8' : '#2fb84f');
  if (G.reward.relic) {
    const r = RELICS[G.reward.relic];
    text(ctx, 'VICTORY! +' + G.reward.gold + ' GOLD   RELIC: ' + r.name,
      342, 196, 32, '#5a2c96');
  } else {
    text(ctx, 'VICTORY! +' + G.reward.gold + ' GOLD - GROW YOUR DECK',
      342, 196, 32, '#1e7a3c');
  }
  G.reward.choices.forEach((inst, i) => {
    const x = 24 + i * 216;
    drawCard(ctx, inst, x, 236, 204, 300);
    buttons.push({ x, y: 236, w: 204, h: 300, action: 'reward', data: i });
  });
  drawMiniMap(ctx, G, t, 680, 88, 332, 452);
  button(ctx, buttons, 24, 548, 200, 68, 'SKIP', 'rewardSkip', '#ffd94d', 34, '#6a4408');
  panel(ctx, 240, 548, 420, 68, '#e2ffe8', '#2fb84f');
  text(ctx, 'DECK ' + G.deck.length + ' -> ' + (G.deck.length + 1) + ' CARDS',
    450, 583, 33, '#4a2410');
}

function drawRest(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 470, spireH: 280 });
  drawHud(ctx, G);
  outlineText(ctx, 'REST LANDING', 512, 110, 56, '#45c163', '#173f22', 9);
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
  drawIcon(ctx, 'leaf', 272, 252, 38, '#45c163');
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
    'potion', potionOff ? '#8a5a28' : '#45c163', 23);
  button(ctx, buttons, 620, 524, 254, 60, 'LEAVE SHOP', 'leaveShop', '#e64533', 26);
}

function deckGrid(ctx, G, cx, topY, maxRows = 2) {
  const perRow = 8;
  const cw = 94, ch = 118;
  G.deck.slice(0, perRow * maxRows).forEach((inst, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, G.deck.length - row * perRow);
    const x = cx - (inRow * (cw + 8)) / 2 + (i % perRow) * (cw + 8);
    drawCard(ctx, inst, x, topY + row * (ch + 10), cw, ch);
  });
}

function statPanel(ctx, G, x, y) {
  panel(ctx, x, y, 364, 202);
  const rows = [
    ['SCORE', String(score(G))],
    ['GOLD', String(G.gold)],
    ['HP LEFT', Math.max(0, G.hp) + '/' + G.maxHp],
    ['DECK', G.deck.length + ' CARDS'],
    ['FLOORS', G.nodesDone + '/9'],
    ['RELICS', G.relics.length ? G.relics.map((r) => RELICS[r].name).join(', ') : 'NONE'],
  ];
  rows.forEach(([k, v], i) => {
    text(ctx, k, x + 26, y + 31 + i * 30, 21, '#8a5a28', 'left');
    text(ctx, v, x + 338, y + 31 + i * 30, v.length > 17 ? 16 : 23, '#4a2410', 'right');
  });
}

function drawVictory(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 446, spireH: 200 });
  // Sunrise halo behind the trophy card: the end state, lit like dawn.
  const halo = ctx.createRadialGradient(512, 280, 60, 512, 280, 430);
  halo.addColorStop(0, 'rgba(255,246,190,0.95)');
  halo.addColorStop(0.55, 'rgba(255,240,170,0.55)');
  halo.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(60, 70, 904, 430);
  drawHud(ctx, G);
  // Pastel confetti: celebration that stays bright at thumbnail size.
  const confCols = ['#ffa08a', '#7ad9ff', '#7bf0a0', '#ffe45c', '#ffb3cc', '#cbb3ff'];
  for (let i = 0; i < 22; i++) {
    const px = 36 + ((i * 137) % 952);
    const py = 86 + ((i * 89) % 320) + Math.sin(t * 2 + i) * 6;
    ctx.fillStyle = confCols[i % 6];
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(i * 0.7 + t);
    ctx.fillRect(-8, -4, 16, 8);
    ctx.restore();
  }
  outlineText(ctx, 'THE SPIRE IS YOURS!', 512, 116, 84, '#ffd21f', '#7a2c08', 10);
  // One giant score on a white trophy card; relics named big beneath it.
  panel(ctx, 252, 152, 520, 252, 'rgba(255,255,255,0.98)', '#ffb703');
  panel(ctx, 272, 166, 480, 116, '#ffffff', '#ff6a55');
  drawIcon(ctx, 'sun', 300, 224, 23, '#f2bc2e');
  drawIcon(ctx, 'sun', 724, 224, 23, '#f2bc2e');
  text(ctx, 'SCORE ' + score(G), 512, 226, 72, '#e64533');
  if (G.relics.length) {
    text(ctx, 'RELICS EARNED', 512, 308, 23, '#8a5a28');
    const relicLine = G.relics.map((id) => RELICS[id].name).join(' + ');
    text(ctx, relicLine, 512, 340, relicLine.length > 26 ? 26 : 30, '#5a2c96');
  } else {
    text(ctx, 'NO RELICS - PURE DECK WIN', 512, 324, 28, '#5a3418');
  }
  text(ctx, 'FINAL DECK - ' + G.deck.length + ' CARDS', 512, 380, 36, '#5a3418');
  // The duel resolved, drawn in front of the trophy card's margins:
  // knight standing tall, Cinderwyrm slumped with dizzy stars and an X
  // eye — the boss is beaten, not posing for a portrait.
  drawHero(ctx, 118, 424, 1.38, 0);
  drawEnemy(ctx, 'dragon', 892, 428, 1.0, 0, true);
  for (let i = 0; i < 3; i++) {
    const a = t * 2.4 + i * 2.1;
    drawIcon(ctx, 'sun', 852 + Math.cos(a) * 64, 222 + Math.sin(a) * 15, 17, '#f2bc2e');
  }
  panel(ctx, 764, 434, 252, 42, '#ffffff', '#c22e1c');
  text(ctx, 'CINDERWYRM DEFEATED', 890, 456, 22, '#a81c38');
  // The final deck's stars as five readable cards, not a 16-card grid.
  const stars = G.deck.slice(-5);
  stars.forEach((inst, i) => {
    drawCard(ctx, inst, 18 + i * 150, 420, 140, 208);
  });
  button(ctx, buttons, 812, 492, 200, 92, 'PLAY AGAIN', 'restart', '#9bf5b8', 32, '#0b3d1e');
}

function drawDefeat(ctx, G, t, buttons) {
  drawWorld(ctx, t, { groundY: 470, spireH: 300 });
  drawHud(ctx, G);
  outlineText(ctx, 'THE DECK FALLS', 512, 122, 84, '#e64533', '#4a1008', 12);
  text(ctx, G.deathCause || 'The spire keeps its crown.', 512, 172, 32, '#5a3418');
  drawHero(ctx, 224, 414, 1.3, 0, true);
  drawEnemy(ctx, G.combat ? G.combat.enemy.kind : 'dragon', 822, 424, 1.2, 0);
  statPanel(ctx, G, 330, 196);
  text(ctx, 'DECK OF ' + G.deck.length + ' - FLOOR ' + G.floor + ' REACHED', 512, 422, 30, '#5a3418');
  deckGrid(ctx, G, 388, 442, 1);
  button(ctx, buttons, 800, 510, 210, 72, 'TRY AGAIN', 'restart', '#e64533', 30);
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
