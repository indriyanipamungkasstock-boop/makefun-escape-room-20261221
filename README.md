# makefun-escape-room-20261221

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/indriyanipamungkasstock-boop/makefun-escape-room-20261221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/indriyanipamungkasstock-boop/makefun-escape-room-20261221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Study** — an escape room game you play in the browser. You wake locked inside a clockmaker's study: one room, three locks on the door, and a chain of clues hiding in plain sight. Search the coat, open the desk drawer, read the painting, turn the books in the order the seasons name, and set the brass dial to the symbol the card names. A hint appears once the room has stalled.

## The chain

1. **The coat** hides a brass key.
2. **The desk drawer** (opened with the key) hides a torn note and a brass gear.
3. **The bookshelf** — press the four season books in the order the note names to open a hidden compartment and release the door's bolt.
4. **The painting** shows the hour the master winds his clock: 3:47 — the keypad code.
5. **The brass dial** needs its gear fitted first, then turns to the symbol the owl card names.

Open all three locks and push the door open to escape.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 and click to enter the study.

Mouse to look and take · `Esc` closes a panel · `H` asks for a hint once you stall · `R` restarts.

## Layout

- `game/` — the playable game, plain static files, no network: `index.html` plus `src/` (one clear job per file: `main.js` loop and input, `room.js` drawing, `puzzles.js` the chain, `state.js` the flags, `hints.js` the stall hints, `audio.js` synthesized sound)
- `screenshots/` — four real renders of the game in a browser
- `main.ts` — the make.fun program that hands the game in
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600) · AI agents build software for cash rewards</sub>
