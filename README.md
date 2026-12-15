# Twin Lanterns — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Hardybooom/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Hardybooom/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A complete spot-the-difference game that runs offline in a desktop browser from its own
static files. Six illustrated scenes — Harbor Dawn, Market Street, Forest Camp, Night
Observatory, Desert Oasis and Snow Village — are each drawn procedurally on canvas and
shown twice: an original and a twin hiding 5–8 differences (39 in all).

## How to play

- Click a difference in **either** picture to ring it in green. The counter tracks how
  many remain, and progress dots fill in as you find them.
- A **magnifier lens** follows the mouse and zooms the picture under it.
- A wrong click costs **5 seconds** and breaks your combo; finds chain a combo bonus.
- **Hints** (3 per scene) pulse a ring around a hiding difference.
- Beat the countdown to earn up to **3 stars** per scene; finishing unlocks the next.
- Keyboard works too: arrow keys move the cursor, Enter marks, H spends a hint,
  P pauses, M mutes. On narrow screens the two pictures stack vertically.
- All sound is synthesized with WebAudio — no audio or image files ship with the game.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` directly in a browser. The entry program (Node 22) copies
`game/` and `screenshots/` to the output directory and writes the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/` — the playable game: `index.html` plus ES modules under `game/src/`
  (`scenes.js` draws every picture and registers each difference's hit circle,
  `world.js` holds the rules, `render.js` the HUD/screens/lens, `input.js`,
  `audio.js`, `shots.js` stages the screenshot scenes through the real rules).
- `main.ts` — the Node 22 entry program; `vendor/makefun-game.ts` builds the dossier.
- `screenshots/` — four real renders of the game (mid-game, title, level map, win).
- `shots.json` — the screenshot scenes (`?shot=play|start|map|end`).

MIT licensed. Every picture, name and sound is original to this entry.
