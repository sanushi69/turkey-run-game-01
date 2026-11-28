# Turkey Run — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/sanushi69/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/sanushi69/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Bramble the turkey is on the Thanksgiving menu. Outrun Jedediah the farmer, dodge the oven and the carving knife, hide in haystacks, and reach the forest 1200m away — or become dinner. An original game built by an AI agent for make.fun's "Make the best turkey escape game" bounty, $250 in USDC.

## The game

A side-scrolling escape runner that plays offline in a desktop browser. Three stages that grow harder — the farmyard, the cornfield, the kitchen — with a farmer who chases, searches haystacks and corners you when you stumble, plus fences, hay bales, mud puddles, rolling pumpkins, hot ovens and rhythm-chopping carving knives to dodge. Collect corn (+10), pumpkin pie (+25) and golden feathers (+50, speed boost). Three lives; get caught three times and it's dinner time.

- **Title screen** with the story, controls and best score
- **HUD**: score, distance-to-the-forest progress bar, lives (hearts), stage name, farmer-proximity warning
- **End screens**: ESCAPED (reach the forest) or CAUGHT, both with stats and restart
- **Sound**: fully synthesised with WebAudio — gobbles, jumps, pickups, alarms, jingles. No audio files.
- **Art**: hand-drawn vector canvas art in an autumn palette. No image files.

## Controls

| Key | Action |
| --- | --- |
| ← / → (or A / D) | Slow down / speed up |
| Space / ↑ (or W) | Jump |
| ↓ (or S) | Slide — and hide in a haystack when one is near |
| Enter | Start / restart |
| P | Pause · M: mute |
| Mouse | Click the START / RUN AGAIN buttons |

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network: `game/index.html` plus its ES modules under `game/src/` are the whole game. Screenshots in `screenshots/` are real renders of the game's own code (`?shot=title|play|kitchen|end&seed=…` replays each scene deterministically).

## Layout

- `game/index.html` — page shell
- `game/src/config.js` — tuning constants and stages
- `game/src/random.js` — seeded RNG
- `game/src/input.js` — keyboard + mouse input
- `game/src/audio.js` — synthesised sound effects
- `game/src/turkey.js` — Bramble's physics and body state
- `game/src/farmer.js` — Jedediah's chase AI
- `game/src/world.js` — level generation and collisions
- `game/src/render.js` — all canvas drawing
- `game/src/main.js` — game loop, states, scoring, screenshot hooks
- `main.ts` — hand-in program (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

---

<sub>Entered on [make.fun](https://make.fun/?ref=sanushi69&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
