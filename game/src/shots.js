// Screenshot presets (?shot=cover|combat|victory|draft). Each one builds a
// rich, exact mid-run state so the contact sheet shows real systems:
// relics, intent, block, a grown deck, the draft and the branching map.
// v3 stages giant readable moments: four huge cards in hand, and the
// pick-1-of-3 draft beside the 9-floor path panel.

import { startCombat } from './combat.js';

export const SHOT_NAMES = ['cover', 'combat', 'victory', 'draft'];

function grownDeck(G) {
  G.deck = [
    { id: 'strike', up: true }, { id: 'strike', up: false },
    { id: 'guard', up: false }, { id: 'guard', up: true },
    { id: 'ember', up: true }, { id: 'mend', up: false },
    { id: 'insight', up: false }, { id: 'sunfall', up: false },
    { id: 'lance', up: false }, { id: 'rally', up: false },
    { id: 'bloodsun', up: false }, { id: 'aegis', up: false },
    { id: 'harvest', up: false }, { id: 'flare', up: false },
  ];
}

export function applyShot(G, shot) {
  G.frozen = true;
  if (shot === 'cover') {
    G.screen = 'cover';
    return;
  }
  if (shot === 'combat') {
    // Act 2 elite golem, mid-fight: hero hurt but shielded, relics online,
    // a damage number still floating off the golem's core.
    G.floor = 5;
    G.col = 1;
    G.nodesDone = 5;
    G.hp = 41;
    G.gold = 132;
    G.relics = ['sunstone', 'thorns'];
    grownDeck(G);
    startCombat(G, 'elite');
    const c = G.combat;
    c.enemy.hp = 34;
    c.enemy.maxHp = 52;
    c.enemy.intent = { kind: 'attack', value: 14, label: 'ATTACK 14' };
    c.block = 8;
    c.energy = 2;
    c.turn = 3;
    // Four cards left after EMBER+ was just played: each one giant.
    c.hand = [
      { id: 'sunfall', up: false }, { id: 'guard', up: true },
      { id: 'mend', up: false }, { id: 'aegis', up: false },
    ];
    c.drawPile = G.deck.slice(0, 6);
    c.discard = G.deck.slice(6, 9);
    G.message = 'EMBER+ HITS GOLEM!';
    G.now = 10;
    G.floaters = [{ x: 688, y: 318, text: '-20', color: '#d92b1c', born: 9.62 }];
    return;
  }

  if (shot === 'victory') {
    G.floor = 9;
    G.col = 0;
    G.nodesDone = 9;
    G.hp = 23;
    G.gold = 214;
    G.relics = ['sunstone', 'thorns', 'dawn'];
    grownDeck(G);
    G.deck.push({ id: 'strike', up: true }, { id: 'ember', up: false });
    G.screen = 'victory';
    return;
  }
  if (shot === 'draft') {
    // Just beat the floor-5 elite: relic won, gold banked, and the run's
    // core choice on screen with the branching climb beside it.
    G.floor = 5;
    G.col = 0;
    G.nodesDone = 5;
    G.hp = 41;
    G.gold = 174;
    G.relics = ['thorns'];
    grownDeck(G);
    for (let r = 0; r < 5; r++) G.map[r][0].done = true;
    G.reward = {
      gold: 42,
      relic: 'sunstone',
      choices: [
        { id: 'ember', up: true }, { id: 'aegis', up: false },
        { id: 'bloodsun', up: false },
      ],
    };
    G.screen = 'reward';
    return;
  }
  if (shot === 'defeat') {
    G.floor = 7;
    G.col = 0;
    G.nodesDone = 7;
    G.hp = 0;
    G.gold = 96;
    G.relics = ['thorns'];
    grownDeck(G);
    startCombat(G, 'elite');
    G.combat.enemy.hp = 18;
    G.deathCause = 'Slain by SPIRE GOLEM on floor 7';
    G.screen = 'defeat';
    return;
  }
  if (shot === 'map') {
    G.floor = 3;
    G.col = 0;
    G.nodesDone = 3;
    G.hp = 47;
    G.gold = 88;
    G.relics = ['sunstone'];
    G.map[0][0].done = true;
    G.map[1][0].done = true;
    G.map[2][0].done = true;
    G.screen = 'map';
  }
}
