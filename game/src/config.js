// SUNSPIRE DECK — card, enemy, relic and map data.
// Every number the run balances on lives here so the bot playtest and the
// browser game read exactly the same rules.

export const W = 1024;
export const H = 640;

export const CARDS = {
  strike:  { name: 'STRIKE',   cost: 1, dmg: 9,  icon: 'sword',  color: '#ff5a45', text: 'Deal 9' },
  guard:   { name: 'GUARD',    cost: 1, block: 8, icon: 'shield', color: '#29a7ff', text: 'Block +8' },
  ember:   { name: 'EMBER',    cost: 1, dmg: 6, hits: 2, icon: 'flame', color: '#ff9e1b', text: 'Deal 6 x2' },
  mend:    { name: 'MEND',     cost: 1, heal: 7, icon: 'leaf',   color: '#3ddc68', text: 'Heal 7' },
  insight: { name: 'INSIGHT',  cost: 0, draw: 2, icon: 'eye',    color: '#b78bff', text: 'Draw 2' },
  lance:   { name: 'LANCE',    cost: 1, dmg: 7, draw: 1, icon: 'lance', color: '#ff7eb6', text: 'Deal 7, Draw 1' },
  rally:   { name: 'RALLY',    cost: 1, block: 5, draw: 1, icon: 'flag', color: '#2ee6c8', text: 'Block +5, Draw 1' },
  sunfall: { name: 'SUNFALL',  cost: 2, dmg: 19, icon: 'sun',   color: '#ffc400', text: 'Deal 19' },
  flare:   { name: 'FLARE',    cost: 2, dmg: 12, block: 6, icon: 'burst', color: '#ff7a45', text: 'Deal 12, Block +6' },
  bloodsun:{ name: 'BLOODSUN', cost: 1, strength: 2, icon: 'drop', color: '#ff4d6d', text: '+2 Strength' },
  aegis:   { name: 'AEGIS',    cost: 2, block: 16, icon: 'tower', color: '#5b8cff', text: 'Block +16' },
  harvest: { name: 'HARVEST',  cost: 1, dmg: 5, heal: 5, icon: 'wheat', color: '#a6e22e', text: 'Deal 5, Heal 5' },
};

export const START_DECK = [
  'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard',
  'ember', 'mend', 'insight',
];

export const REWARD_POOL = [
  'sunfall', 'ember', 'lance', 'rally', 'flare', 'bloodsun',
  'aegis', 'harvest', 'mend', 'insight', 'strike', 'guard',
];

// Upgraded copies hit harder / guard more; the "+" is shown on the card face.
export function cardStats(inst) {
  const base = CARDS[inst.id];
  const s = { ...base, hits: base.hits || 1 };
  if (inst.up) {
    if (s.dmg) s.dmg += 4;
    if (s.block) s.block += 4;
    if (s.heal) s.heal += 4;
    if (s.strength) s.strength += 1;
    s.name = base.name + '+';
    s.text = describe(s);
  }
  return s;
}

export function describe(s) {
  const parts = [];
  if (s.dmg) parts.push('Deal ' + s.dmg + (s.hits > 1 ? ' x' + s.hits : ''));
  if (s.block) parts.push('Block +' + s.block);
  if (s.heal) parts.push('Heal ' + s.heal);
  if (s.draw) parts.push('Draw ' + s.draw);
  if (s.strength) parts.push('+' + s.strength + ' Strength');
  return parts.join(', ');
}

export const ENEMIES = {
  slime:  { name: 'SUN SLIME',  hp: 26, atk: 7,  kind: 'slime' },
  goblin: { name: 'GOBLIN',     hp: 32, atk: 9,  kind: 'goblin' },
  bat:    { name: 'EMBER BAT',  hp: 28, atk: 10, kind: 'bat' },
  golem:  { name: 'SPIRE GOLEM', hp: 52, atk: 12, kind: 'golem' },
  dragon: { name: 'CINDERWYRM', hp: 92, atk: 15, kind: 'dragon' },
};

export const RELICS = {
  sunstone: { name: 'SUNSTONE', text: '+1 Energy', color: '#ffc400', icon: 'sun' },
  thorns:   { name: 'THORNS',   text: 'Attackers take 3', color: '#3ddc68', icon: 'leaf' },
  dawn:     { name: 'DAWN IDOL', text: 'Heal 4 after fights', color: '#ff7eb6', icon: 'eye' },
};

// The spire: nine floors in three acts. Each row offers a real choice —
// fight for cards, rest to heal, shop with gold, or gamble on an elite relic.
export const MAP_ROWS = [
  ['combat', 'combat'],
  ['combat', 'rest'],
  ['elite', 'combat'],
  ['shop', 'combat'],
  ['combat', 'elite'],
  ['rest', 'shop'],
  ['elite', 'combat'],
  ['rest', 'combat'],
  ['boss'],
];

export const NODE_STYLE = {
  combat: { label: 'FIGHT', color: '#ff5a45', glyph: 'X' },
  elite:  { label: 'ELITE', color: '#b78bff', glyph: 'E' },
  rest:   { label: 'REST',  color: '#3ddc68', glyph: 'R' },
  shop:   { label: 'SHOP',  color: '#ffc400', glyph: '$' },
  boss:   { label: 'BOSS',  color: '#ff4d6d', glyph: 'B' },
};

export const HERO_MAX_HP = 60;
export const BASE_ENERGY = 3;
export const HAND_SIZE = 5;
