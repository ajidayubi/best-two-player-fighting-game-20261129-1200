# Senja Clash — Two-Player Fighting Game

[![make.fun](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ajidayubi/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ajidayubi/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

Sari the Ember Fist versus Bima the Stone Guard on a sunset rooftop. Two fighters
on one screen, health bars, a 60-second round, and a K.O. — played with keyboard
and mouse, offline, in a desktop browser from static files. No network requests,
no libraries, all art drawn in code.

## How to play

Open `game/index.html` from any static server (or `node serve.ts` in the kit) and
press Enter or click to fight.

- **Player 1 (Sari):** A/D move · W jump · S block · F punch · G kick
- **Player 2 (Bima):** ←/→ move · ↑ jump · ↓ block · K punch · L kick
- **R** rematch after a round ends.

Punches are fast with short reach, kicks are slower with longer reach and more
damage. Blocking stops most damage (1 chip). Hits freeze the action for a frame
and throw sparks; the first fighter whose health bar empties loses the round.

## Files

- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored make.fun library.
- `game/` — the playable game as static files (`index.html` + ES modules).
- `screenshots/` — real renders of the game's own code (title, mid-fight, K.O.).

Built for the [make.fun bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
License: MIT.
