// SUNSPIRE DECK boot: canvas fit, run creation, the frame loop.
// ?seed= fixes the run; ?shot=cover|combat|victory|defeat freezes a preset.

import { W, H } from './config.js';
import { newRun, score } from './state.js';
import { render } from './render.js';
import { makeInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261212;

let G = newRun(seed);
const shot = params.get('shot');
if (shot) applyShot(G, shot);

let input = makeInput(G, restart);
function restart() {
  const nextSeed = G.frozen ? seed : (seed + Math.floor(Math.random() * 100000)) >>> 0;
  G = newRun(nextSeed);
  G.screen = 'map';
  input = makeInput(G, restart);
}

function fit() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(W * scale * devicePixelRatio);
  canvas.height = Math.round(H * scale * devicePixelRatio);
  canvas.style.width = Math.round(W * scale) + 'px';
  canvas.style.height = Math.round(H * scale) + 'px';
}
addEventListener('resize', fit);
fit();

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  return [
    ((ev.clientX - rect.left) / rect.width) * W,
    ((ev.clientY - rect.top) / rect.height) * H,
  ];
}
canvas.addEventListener('pointerdown', (ev) => {
  const [x, y] = toGame(ev);
  input.click(x, y);
});
addEventListener('keydown', (ev) => {
  if (ev.key === ' ') ev.preventDefault();
  input.key(ev.key);
});

const boot = performance.now();
let lastStatus = '';
function frame(now) {
  const t = G.frozen ? 10 : (now - boot) / 1000;
  G.now = t;
  G.shake = Math.max(0, G.shake - 0.03);
  G.heroFlash = Math.max(0, G.heroFlash - 0.06);
  G.enemyFlash = Math.max(0, G.enemyFlash - 0.06);
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  const buttons = render(ctx, G, t);
  input.setButtons(buttons);
  const line = 'Sunspire Deck: ' + G.screen + ', floor ' + G.floor
    + ', HP ' + G.hp + '/' + G.maxHp + ', deck ' + G.deck.length
    + ' cards, score ' + score(G) + '. ' + G.message;
  if (line !== lastStatus) { status.textContent = line; lastStatus = line; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
