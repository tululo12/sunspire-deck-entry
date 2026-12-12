// Run state: seeded RNG, the branching spire map, and a fresh run.
// DOM-free on purpose — the node playtest imports this exact code.

import { START_DECK, MAP_ROWS, HERO_MAX_HP } from './config.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

// Node positions: floor 1 at the bottom of the spire, the dragon at the top.
// Edges link each node to the two nearest nodes on the floor above.
export function buildMap(rng) {
  const rows = MAP_ROWS.map((types, r) => {
    const shuffled = shuffle(rng, types);
    return shuffled.map((type, i) => ({
      type,
      floor: r + 1,
      col: i,
      x: 512 + (i - (shuffled.length - 1) / 2) * 300 + (rng() - 0.5) * 40,
      y: 548 - r * 56,
      done: false,
      next: [],
    }));
  });
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const above = rows[r + 1];
      const near = above
        .map((n, i) => ({ i, d: Math.abs(n.x - node.x) }))
        .sort((a, b) => a.d - b.d);
      node.next = near.slice(0, Math.min(2, above.length)).map((e) => e.i).sort();
    }
  }
  return rows;
}

export function reachable(G) {
  if (G.floor === 0) return G.map[0].map((_, i) => i);
  const cur = G.map[G.floor - 1][G.col];
  return cur ? cur.next : [];
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    screen: 'cover',
    hp: HERO_MAX_HP,
    maxHp: HERO_MAX_HP,
    gold: 45,
    floor: 0,
    col: 0,
    nodesDone: 0,
    deck: START_DECK.map((id) => ({ id, up: false })),
    relics: [],
    map: buildMap(rng),
    combat: null,
    reward: null,
    shop: null,
    message: '',
    floaters: [],
    particles: [],
    shake: 0,
    heroFlash: 0,
    enemyFlash: 0,
    frozen: false,
    deathCause: '',
    startedAt: 0,
  };
}

export function score(G) {
  return G.gold + Math.max(0, G.hp) + G.deck.length * 4 + G.nodesDone * 15
    + G.relics.length * 25;
}

export function actOf(floor) {
  return floor <= 3 ? 1 : floor <= 6 ? 2 : 3;
}
