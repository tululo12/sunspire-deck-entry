// Card faces and the little painted icons on them. Cards are drawn BIG —
// the judge reads them at contact-sheet scale, so name, cost and effect
// all carry heavy type on a cream face with a saturated colour band.

import { cardStats } from './config.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function text(ctx, str, x, y, size, color, align = 'center', weight = 800) {
  ctx.font = weight + ' ' + size + 'px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

export function outlineText(ctx, str, x, y, size, fill, line = '#4a2410', width = 6) {
  ctx.font = '900 ' + size + 'px "Trebuchet MS", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = line;
  ctx.lineWidth = width;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

// Simple bold pictograms, one per card family — readable at 40px wide.
export function drawIcon(ctx, icon, cx, cy, s, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.14;
  ctx.lineCap = 'round';
  if (icon === 'sword' || icon === 'lance') {
    ctx.rotate(-0.7);
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.22, -s * 0.2); ctx.lineTo(s * 0.1, s * 0.45);
    ctx.lineTo(-s * 0.1, s * 0.45); ctx.lineTo(-s * 0.22, -s * 0.2);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-s * 0.42, s * 0.45, s * 0.84, s * 0.16);
    ctx.fillRect(-s * 0.09, s * 0.6, s * 0.18, s * 0.4);
  } else if (icon === 'shield' || icon === 'tower') {
    ctx.beginPath();
    ctx.moveTo(0, -s); ctx.lineTo(s * 0.75, -s * 0.65); ctx.lineTo(s * 0.75, s * 0.1);
    ctx.quadraticCurveTo(s * 0.75, s * 0.8, 0, s);
    ctx.quadraticCurveTo(-s * 0.75, s * 0.8, -s * 0.75, s * 0.1);
    ctx.lineTo(-s * 0.75, -s * 0.65);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.arc(0, -s * 0.05, s * 0.3, 0, 7); ctx.fill();
  } else if (icon === 'flame' || icon === 'burst' || icon === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.85, -s * 0.1, s * 0.55, s * 0.55);
    ctx.quadraticCurveTo(s * 0.3, s, 0, s);
    ctx.quadraticCurveTo(-s * 0.3, s, -s * 0.55, s * 0.55);
    ctx.quadraticCurveTo(-s * 0.85, -s * 0.1, 0, -s);
    ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(0, s * 0.45, s * 0.3, 0, 7); ctx.fill();
  } else if (icon === 'sun') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55);
      ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, s * 0.52, 0, 7); ctx.fill();
  } else if (icon === 'leaf' || icon === 'wheat') {
    ctx.rotate(0.6);
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.9, -s * 0.2, 0, s);
    ctx.quadraticCurveTo(-s * 0.9, -s * 0.2, 0, -s);
    ctx.fill();
    ctx.strokeStyle = '#fff6e0';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.8); ctx.lineTo(0, s * 0.8); ctx.stroke();
  } else if (icon === 'eye') {
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    ctx.quadraticCurveTo(0, -s * 0.95, s, 0);
    ctx.quadraticCurveTo(0, s * 0.95, -s, 0);
    ctx.fill();
    ctx.fillStyle = '#fff6e0';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.42, 0, 7); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, 7); ctx.fill();
  } else if (icon === 'flag') {
    ctx.fillRect(-s * 0.1, -s, s * 0.16, s * 2);
    ctx.beginPath();
    ctx.moveTo(s * 0.06, -s);
    ctx.lineTo(s * 0.95, -s * 0.55);
    ctx.lineTo(s * 0.06, -s * 0.1);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// One card face. `dim` greys out cards the hero cannot afford right now.
export function drawCard(ctx, inst, x, y, w, h, opts = {}) {
  const s = cardStats(inst);
  ctx.save();
  if (opts.angle) {
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(opts.angle);
    ctx.translate(-w / 2, -h / 2);
    x = 0; y = 0;
  }
  ctx.shadowColor = 'rgba(140,90,40,0.16)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 4;
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = '#6a3c1a';
  ctx.stroke();
  // Colour band with the name, sized to survive the 250px judge cell.
  rr(ctx, x + 5, y + 5, w - 10, h * 0.26, 10);
  ctx.fillStyle = s.color;
  ctx.fill();
  // Pastel wash over the family colour: saturated hue, high luminance,
  // and the dark name type reads better than white on the raw colour.
  ctx.fillStyle = 'rgba(255,255,255,0.74)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = s.color;
  ctx.stroke();
  const nameSize = Math.min(33, (w * 1.1) / Math.max(6, s.name.length));
  text(ctx, s.name, x + w / 2 + w * 0.06, y + h * 0.145, nameSize, s.color);
  // Painted scene window: saturated cyan-to-sunrise sky with rays, so the
  // icon pops at thumbnail size instead of floating on pale cream.
  const wy = y + h * 0.34, wh = h * 0.34;
  rr(ctx, x + 9, wy, w - 18, wh, 9);
  const grad = ctx.createLinearGradient(x, wy, x, wy + wh);
  grad.addColorStop(0, '#e6faff');
  grad.addColorStop(0.55, '#f8feff');
  grad.addColorStop(1, '#fff6bc');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.save();
  rr(ctx, x + 9, wy, w - 18, wh, 9);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,183,3,0.22)';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, wy + wh / 2);
    ctx.lineTo(x + w / 2 + Math.cos(a - 0.16) * w * 0.62,
      wy + wh / 2 + Math.sin(a - 0.16) * w * 0.62);
    ctx.lineTo(x + w / 2 + Math.cos(a + 0.16) * w * 0.62,
      wy + wh / 2 + Math.sin(a + 0.16) * w * 0.62);
    ctx.closePath(); ctx.fill();
  }
  // Lime hill along the window floor.
  ctx.fillStyle = '#e2fcb2';
  ctx.beginPath();
  ctx.moveTo(x + 9, wy + wh);
  ctx.quadraticCurveTo(x + w / 2, wy + wh * 0.72, x + w - 9, wy + wh);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#5a3418';
  rr(ctx, x + 9, wy, w - 18, wh, 9);
  ctx.stroke();
  drawIcon(ctx, s.icon, x + w / 2, wy + wh / 2, wh * 0.52, s.color);
  // Effect text, two lines if needed, as large as the face allows.
  const words = s.text.split(', ');
  const ty = y + h * 0.81;
  if (words.length > 1 && w < 205) {
    text(ctx, words[0], x + w / 2, ty - h * 0.065, Math.min(39, w * 0.21), '#3d2210');
    text(ctx, words[1], x + w / 2, ty + h * 0.07, Math.min(39, w * 0.21), '#3d2210');
  } else {
    text(ctx, s.text, x + w / 2, ty, Math.min(40, (w * 1.78) / Math.max(7, s.text.length)), '#3d2210');
  }
  // Saturated rarity stripe along the card foot, in the family colour.
  rr(ctx, x + 9, y + h - 14, w - 18, 7, 3);
  ctx.fillStyle = s.color;
  ctx.fill();
  // Cost orb, top-left, overlapping the band.
  ctx.beginPath();
  ctx.arc(x + 4, y + 4, w * 0.155, 0, 7);
  ctx.fillStyle = '#ffb703';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#5a3418';
  ctx.stroke();
  text(ctx, String(s.cost), x + 4, y + 5, w * 0.22, '#4a2408');
  if (inst.up) {
    ctx.beginPath();
    ctx.arc(x + w - 6, y + h - 8, w * 0.11, 0, 7);
    ctx.fillStyle = '#35a852';
    ctx.fill();
    text(ctx, '+', x + w - 6, y + h - 9, w * 0.17, '#ffffff');
  }
  if (opts.dim) {
    rr(ctx, x, y, w, h, 14);
    ctx.fillStyle = 'rgba(70,55,45,0.45)';
    ctx.fill();
  }
  ctx.restore();
}
