# TIDEBREAK — hold the dry ground

A turn-based tactics game about a five-diver salvage crew fighting
Bloom-infested machines inside a flooding arcology. The tide is the
clock **and** the weapon: it rises a row at a time and eats the board,
but every valve wheel lets you flood or drain the tiles around it —
build a shallow pool, then let Sable's shock prod conduct through it;
drain your firing lane; drown a drifter where it stands.

![TIDEBREAK cover](screenshots/1-cover.jpg)

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Zulfikar555/tidebreak/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/Zulfikar555/tidebreak/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

Built for the [make.fun turn-based tactics bounty](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600).


## How it plays

- **12×9 grid, three maps, one campaign** — the Pump House, the
  Causeway (extract 3 divers or clear it), and Bellmouth, where the
  Regulator dredges the tide itself.
- **Five classes, five silhouettes** — Mara the Anchor plants a beacon
  that stops drift and shoves; Odo the Crab slams foes back and floods
  their tile; Iris the Flare paints a mark lane (+2 damage, no cover);
  Juno the Pylon jacks tiles into dry platforms; Sable the Bell heals
  with sonar and shocks whole shallow pools.
- **Terrain that changes the plan** — shallow water slows and conducts,
  deep water sweeps the unanchored, silt blocks sight, crates give
  cover, gantries and platforms grant +1 range.
- **Readable combat** — hovering a foe raises a damage preview naming
  every hit-chance modifier; a miss tells you why ("the crate cover
  ate the shot"). Turn order, tide meter and combat log are always on
  screen.
- **Enemy AI with tells** — drifters rush the nearest diver, drones
  hold high ground and pick the weakest target, tide-callers flood
  your densest cluster, the Regulator vents shock through wet tiles.

## Run it

Static files, no build step, no network: serve `game/` with any static
server (or open `game/index.html`) in a desktop browser. Mouse and
keyboard: click a diver, blue tiles move, red tiles are attack range;
`1–5` select, `A` attack, `Q` ability, `W` wait, `Enter` end turn,
`M` mute. Append `?selftest=1` for the headless rules test (23 checks,
including whole-map simulations that must end).

## Layout

`game/src/` is split one job per file: `config` (balance + palette),
`maps`, `state` (tide clock), `path` (movement + sight), `combat`
(preview, conduction, abilities, valves), `ai`, `render`, `units`
(silhouettes), `ui`, `screens`, `input`, `audio` (WebAudio synth),
`shots` (staged screenshot scenes), `selftest`, `main`.

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` via `vendor/makefun-game.ts`.

MIT licensed. Original idea, art, names and sounds.
