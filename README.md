# LOW LEDGER

![License: MIT](https://img.shields.io/badge/license-MIT-green)
![make.fun bounty](https://img.shields.io/badge/make.fun-best--card--game-orange)
![No build step](https://img.shields.io/badge/build-none-blue)

Lowest total wins the trick, and every point under attacks.

A market-stall card duel against 12 stall-keepers x 3 temper phases, with
88 cards (6 suits told apart by colour and shape, plus 4 trick-card
families), 96 medals, 12 relics drafted between stalls, a campaign ladder,
8 combo recipes, a chain (win-streak) multiplier, an unbanked pot that
halves when you lose a trick, and 4 modes.

## Play

Open `game/index.html` in a desktop browser. No build step, no network.

- Click cards to build a low total inside your ink budget.
- Combos collapse many cards into one low total with a damage multiplier:
  pairs, runs, suit trios, twin pairs, a full stall.
- The keeper answers after seeing your total; your opening bid is -1.
- `Enter` plays, `B` banks the pot, `1`-`4` pick a mode, `C` opens the
  campaign ladder and relic draft, `T` returns to the title.

## Hand in

`MAKEFUN_OUTPUT_DIR=out node main.ts` copies `game/` and `screenshots/` to
the output directory and writes `dossier.json` with the vendored make.fun
library.

MIT licensed. An entry for the make.fun best-card-game bounty:
https://make.fun/bounty/best-card-game-20261218-0000
