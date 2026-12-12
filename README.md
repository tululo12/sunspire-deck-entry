# SUNSPIRE DECK

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tululo12/sunspire-deck-entry/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/tululo12/sunspire-deck-entry/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

**Climb the spire. Build the deck. Slay Cinderwyrm.**

A bright, living roguelike deckbuilder in one static page — no libraries, no
network, just canvas. You are the Sun Knight, and the dragon Cinderwyrm holds
the crown of the sun spire, nine floors up.

## How to play

- **Choose your path.** The spire map branches every floor: FIGHT for cards
  and gold, ELITE for a relic, REST to heal or upgrade, SHOP to spend gold.
  Click a pulsing node to climb.
- **Fight with cards.** Each turn you draw 5 and get 3 energy. Click a card
  (or press 1–5) to play it; E or Enter ends the turn. The enemy's next move
  is always shown — ATTACK, DEFEND or BUFF — so block exactly when it matters.
- **Build the deck.** After every victory, draft 1 of 3 new cards. Your deck
  starts at 10 and grows every floor: SUNFALL, EMBER, AEGIS, BLOODSUN and
  more, some already upgraded.
- **Earn relics.** Elites drop passives: SUNSTONE (+1 energy), THORNS
  (attackers take 3), DAWN IDOL (heal after fights).
- **Win or fall.** Beat Cinderwyrm on floor 9 for THE SPIRE IS YOURS, or hit
  0 HP and THE DECK FALLS. Score counts gold, HP left, deck size, floors
  climbed and relics held.

## Systems

- Seeded runs: `?seed=` fixes the map, shuffles, rewards and shop stock.
- Screenshot presets: `?shot=cover|combat|victory|defeat` freeze exact
  mid-run states (act-2 elite golem fight, final deck, fallen knight).
- Enemies scale per floor and telegraph intents; block, strength, thorns,
  draw/discard reshuffle and hand limits all follow deckbuilder rules.
- The whole run logic (`game/src/state.js`, `game/src/combat.js`) is DOM-free
  and bot-playtested in node: full runs win, idle runs die, no softlocks.

## Run it

Open `game/index.html` in a browser, or serve the folder statically.
`node main.ts` packages the entry dossier exactly as the grader does.

MIT licensed. Built for the make.fun best roguelike deckbuilder bounty.
