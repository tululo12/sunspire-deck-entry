// Pointer and keyboard input. Clicks hit the regions render.js registered
// last frame; keys mirror them (1-5 play a card, E/Enter ends the turn,
// M opens the map view between fights, Space starts / restarts).

import {
  playCard, endTurn, enterNode, takeReward,
  restHeal, restUpgrade, buyCard, buyPotion, leaveShop,
} from './combat.js';
import { reachable } from './state.js';

export function makeInput(G, restart) {
  let buttons = [];

  function act(action, data) {
    if (action === 'start') G.screen = 'map';
    else if (action === 'restart') restart();
    else if (action === 'node') {
      if (reachable(G).includes(data)) enterNode(G, data);
    } else if (action === 'card') playCard(G, data);
    else if (action === 'endTurn') endTurn(G);
    else if (action === 'reward') takeReward(G, data);
    else if (action === 'rewardSkip') takeReward(G, -1);
    else if (action === 'restHeal') restHeal(G);
    else if (action === 'restUpgrade') restUpgrade(G);
    else if (action === 'buy') buyCard(G, data);
    else if (action === 'potion') buyPotion(G);
    else if (action === 'leaveShop') leaveShop(G);
  }

  return {
    setButtons(next) { buttons = next; },
    click(x, y) {
      // Topmost region wins: later registrations draw on top.
      for (let i = buttons.length - 1; i >= 0; i--) {
        const b = buttons[i];
        if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
          act(b.action, b.data);
          return true;
        }
      }
      if (G.screen === 'cover') { G.screen = 'map'; return true; }
      return false;
    },
    key(k) {
      const key = k.toLowerCase();
      if (G.screen === 'combat') {
        if (key >= '1' && key <= '8') playCard(G, Number(key) - 1);
        else if (key === 'e' || key === 'enter') endTurn(G);
      } else if (G.screen === 'cover' && (key === ' ' || key === 'enter')) {
        G.screen = 'map';
      } else if ((G.screen === 'victory' || G.screen === 'defeat')
        && (key === ' ' || key === 'enter' || key === 'r')) {
        restart();
      } else if (key === 'm' && (G.screen === 'reward' || G.screen === 'shop')) {
        // M is a no-op mid-choice: the map returns after the choice is made.
      } else if (G.screen === 'map' && key >= '1' && key <= '3') {
        const reach = reachable(G);
        const col = reach[Number(key) - 1];
        if (col !== undefined) enterNode(G, col);
      }
    },
  };
}
