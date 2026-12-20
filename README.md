# solar-viper-flight-game

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/tululo12/solar-viper-flight-game/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/tululo12/solar-viper-flight-game/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**SOLAR VIPER — Sky Ring Rescue.** A chase-view flight game drawn entirely with
canvas paths: pilot the giant crimson Solar Viper over the Emerald Coast,
thread twelve golden sky rings, barrel-roll through the storm gate, and guide
a lost sky-whale calf home. Floating islands with waterfalls, a harbour town
with a sweeping lighthouse, hot-air balloons, a converging runway, and a full
HUD (altitude, speed, heading, compass, rings, score, hull) fill every frame.

Controls: arrow keys / WASD steer, Shift boosts the afterburners, Space
barrel-rolls, the mouse steers too, P pauses, M mutes. Clear all 12 rings
before the 90-second timer runs out to complete the rescue.

## Run it

```sh
python3 -m http.server 8000
# then open http://localhost:8000/game/
```

The grader entrypoint copies `game/` and `screenshots/` to the output
directory and writes the make.fun dossier:

```sh
node main.ts
```

Screenshots are real renders of the game's own code (`game/?shot=cover`,
`?shot=play`, `?shot=storm`, `?shot=victory` — see `shots.json`).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
