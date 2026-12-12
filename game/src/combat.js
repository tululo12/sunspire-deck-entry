// Turn-based combat and every between-fight system: rewards, rest, shop.
// Pure state transitions (no DOM), so a bot can play whole runs in node.

import { CARDS, ENEMIES, REWARD_POOL, RELICS, BASE_ENERGY, HAND_SIZE, cardStats } from './config.js';
import { shuffle, pick } from './state.js';

export function energyMax(G) {
  return BASE_ENERGY + (G.relics.includes('sunstone') ? 1 : 0);
}

function enemyFor(G, type) {
  const f = G.floor;
  let key;
  if (type === 'boss') key = 'dragon';
  else if (type === 'elite') key = 'golem';
  else key = pick(G.rng, f <= 2 ? ['slime', 'goblin'] : ['goblin', 'bat', 'slime']);
  const base = ENEMIES[key];
  const hp = base.hp + (type === 'combat' ? (f - 1) * 6 : type === 'elite' ? (f - 3) * 7 : 14);
  return {
    key, name: base.name, kind: base.kind,
    hp, maxHp: hp,
    atk: base.atk + Math.floor(f / 2) + (type === 'combat' ? 0 : 2),
    block: 0, strength: 0, turn: 0,
    intent: null, elite: type === 'elite', boss: type === 'boss',
  };
}

function rollIntent(G) {
  const e = G.combat.enemy;
  const cycle = e.boss
    ? ['attack', 'attack', 'buff', 'attack', 'defend']
    : ['attack', 'attack', 'defend', 'attack', 'buff'];
  const kind = cycle[e.turn % cycle.length];
  if (kind === 'attack') e.intent = { kind, value: e.atk + e.strength, label: 'ATTACK ' + (e.atk + e.strength) };
  else if (kind === 'defend') e.intent = { kind, value: 10, label: 'DEFEND +10' };
  else e.intent = { kind, value: 2, label: 'BUFF +2 ATK' };
}

export function startCombat(G, type) {
  G.combat = {
    type,
    enemy: enemyFor(G, type),
    drawPile: shuffle(G.rng, G.deck),
    hand: [],
    discard: [],
    energy: energyMax(G),
    block: 0,
    strength: 0,
    turn: 1,
    over: false,
  };
  drawCards(G, HAND_SIZE);
  rollIntent(G);
  G.screen = 'combat';
  G.message = G.combat.enemy.name + ' blocks the stairs!';
}

export function drawCards(G, n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = shuffle(G.rng, c.discard);
      c.discard = [];
    }
    if (c.hand.length < 8) c.hand.push(c.drawPile.pop());
  }
}

function floater(G, x, y, text, color) {
  G.floaters.push({ x, y, text, color, born: G.now || 0 });
}

export function playCard(G, index) {
  const c = G.combat;
  if (!c || c.over || index < 0 || index >= c.hand.length) return false;
  const inst = c.hand[index];
  const s = cardStats(inst);
  if (s.cost > c.energy) { G.message = 'Not enough energy!'; return false; }
  c.energy -= s.cost;
  c.hand.splice(index, 1);
  c.discard.push(inst);
  const e = c.enemy;
  if (s.dmg) {
    for (let h = 0; h < s.hits; h++) {
      const raw = s.dmg + c.strength;
      const through = Math.max(0, raw - e.block);
      e.block = Math.max(0, e.block - raw);
      e.hp -= through;
      floater(G, 790 + (h ? 46 : -10), 210 - h * 34, '-' + through, '#d92b1c');
    }
    G.enemyFlash = 1; G.shake = Math.max(G.shake, 0.5);
  }
  if (s.block) { c.block += s.block; floater(G, 215, 215, 'BLOCK +' + s.block, '#2e7fd9'); }
  if (s.heal) {
    const healed = Math.min(s.heal, G.maxHp - G.hp);
    G.hp += healed;
    floater(G, 215, 180, '+' + healed + ' HP', '#2c9448');
  }
  if (s.strength) { c.strength += s.strength; floater(G, 215, 150, '+' + s.strength + ' STR', '#c22e4a'); }
  if (s.draw) drawCards(G, s.draw);
  G.message = 'Played ' + s.name + '.';
  if (e.hp <= 0) winCombat(G);
  return true;
}

export function endTurn(G) {
  const c = G.combat;
  if (!c || c.over) return;
  c.discard.push(...c.hand);
  c.hand = [];
  const e = c.enemy;
  const intent = e.intent;
  if (intent.kind === 'attack') {
    const through = Math.max(0, intent.value - c.block);
    c.block = Math.max(0, c.block - intent.value);
    G.hp -= through;
    floater(G, 215, 200, '-' + through, '#d92b1c');
    G.heroFlash = 1; G.shake = Math.max(G.shake, 0.6);
    if (G.relics.includes('thorns') && through >= 0) {
      e.hp -= 3;
      floater(G, 790, 250, '-3 THORNS', '#2c9448');
    }
    G.message = e.name + ' hits for ' + intent.value + '.';
  } else if (intent.kind === 'defend') {
    e.block += intent.value;
    G.message = e.name + ' raises a guard.';
  } else {
    e.strength += intent.value;
    G.message = e.name + ' grows stronger!';
  }
  if (G.hp <= 0) {
    G.hp = 0;
    G.deathCause = 'Slain by ' + e.name + ' on floor ' + G.floor;
    G.screen = 'defeat';
    c.over = true;
    return;
  }
  if (e.hp <= 0) { winCombat(G); return; }
  e.turn++;
  c.turn++;
  c.block = 0;
  c.energy = energyMax(G);
  drawCards(G, HAND_SIZE);
  rollIntent(G);
}

function winCombat(G) {
  const c = G.combat;
  c.over = true;
  const gold = c.enemy.boss ? 80 : c.enemy.elite ? 45 : 22 + Math.floor(G.rng() * 14);
  G.gold += gold;
  if (G.relics.includes('dawn')) G.hp = Math.min(G.maxHp, G.hp + 4);
  let relic = null;
  if (c.enemy.elite) {
    const missing = Object.keys(RELICS).filter((r) => !G.relics.includes(r));
    if (missing.length) { relic = pick(G.rng, missing); G.relics.push(relic); }
  }
  if (c.enemy.boss) { G.screen = 'victory'; return; }
  const choices = shuffle(G.rng, REWARD_POOL).slice(0, 3)
    .map((id) => ({ id, up: G.rng() < 0.18 }));
  G.reward = { choices, gold, relic };
  G.screen = 'reward';
}

export function takeReward(G, index) {
  if (index >= 0 && G.reward && G.reward.choices[index]) {
    G.deck.push(G.reward.choices[index]);
  }
  G.reward = null;
  G.screen = 'map';
}

// Entering a node: fights start combat, the rest open their own screens.
export function enterNode(G, col) {
  const floor = G.floor + 1;
  const node = G.map[floor - 1][col];
  if (!node) return;
  G.floor = floor;
  G.col = col;
  node.done = true;
  G.nodesDone++;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(G, node.type);
  } else if (node.type === 'rest') {
    G.screen = 'rest';
    G.message = 'A quiet landing. Breathe.';
  } else if (node.type === 'shop') {
    const stock = shuffle(G.rng, REWARD_POOL).slice(0, 3)
      .map((id) => ({ id, up: G.rng() < 0.25, price: 38 + Math.floor(G.rng() * 34), sold: false }));
    G.shop = { stock, potionPrice: 30, potionSold: false };
    G.screen = 'shop';
    G.message = 'The spire merchant grins.';
  }
}

export function restHeal(G) {
  G.hp = Math.min(G.maxHp, G.hp + 18);
  G.screen = 'map';
}

export function restUpgrade(G) {
  const target = G.deck.find((c) => !c.up && (CARDS[c.id].dmg || CARDS[c.id].block));
  if (target) target.up = true;
  else G.hp = Math.min(G.maxHp, G.hp + 10);
  G.screen = 'map';
}

export function buyCard(G, index) {
  const item = G.shop && G.shop.stock[index];
  if (!item || item.sold || G.gold < item.price) return false;
  G.gold -= item.price;
  item.sold = true;
  G.deck.push({ id: item.id, up: item.up });
  return true;
}

export function buyPotion(G) {
  if (!G.shop || G.shop.potionSold || G.gold < G.shop.potionPrice) return false;
  G.gold -= G.shop.potionPrice;
  G.shop.potionSold = true;
  G.hp = Math.min(G.maxHp, G.hp + 16);
  return true;
}

export function leaveShop(G) {
  G.shop = null;
  G.screen = 'map';
}
