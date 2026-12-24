# G04 · The Prisoner

[Chapter](../../output/builds/the-prisoner-v01.html) · [Gallery](../../output/previews/the-prisoner-v01.html)

Laptop player target. Carry the G03 shoulder camera, responsive blade rhythm, white wolf and one crescent into a cold prison with iron galleries. Medieval architecture supplies supporting piers and layered gates. Stylized fantasy supplies amber fire, moonlit grilles and the dark sleeve mark. Preserve separation of axe and wolf, a visible clasp between both actors, the transfer from Zafu to Lyra and a blind turn to reflective stone. Assume a standalone playable chapter and real-time CS02 blocking using existing models. No lever, escort meter or rope task.

Self-review against the G03 captures. Lock 1280 × 720 full quality, 51° vertical, pitch .24, default exposure, seed 904, HUD. First playable and up to four corrections. Primary (0,0,108) yaw 0 and stress (-2,0,43) yaw .28, t=1.25 seconds. Include film, F and route evidence. Target 93/100 (runner accepts integer targets), no grade under 3. Require offline movement and retry, combat, a single visible release, skip and watch parity, corridor recovery, stable camera and Intel UHD 720p ≥30 FPS with p95 ≤42 ms.

## Playable slice

One sentry, a staggered pair, then a 610 HP Executioner. Use J or left click to strike, K or right click to parry, Shift to dodge and E to close with Wolf Dash. Punish axe recovery. The wolf can interrupt and follow up a stagger. Approach Lyra after the fight and press F once. The clasp snaps at 1.56 seconds of a 2.8 second release. CS02 runs for 25 seconds. Recognition leads to the crescent handoff at 12.6 seconds, the sleeve mark at 17.2 and the warning before the turn. Enter skips the reunion. Follow the wolf through two turns to the mirror. Checkpoints are Cell Block, Axe Hall, Lyra and Ancient Corridor.

## Evidence

Self-assessed Redscale Graphic 2.2. Scores reflect the whole scene set including supplemental frames. The two locked cameras alone do not show the corridor change. See the gallery for staged and live frames.

| Pass | Score | Decision |
| --- | ---: | --- |
| First playable | 66.25 | Reject. Two guards at 12 FPS and wolf obscuring the release. |
| Chain and shadow budget | 75 | Lighter links, shorter draw range and 1024 shadow map. |
| Light bars | 83.75 | Clasp reads, distant glare and hunched recognition need correction. |
| Stands and posture | 92.5 | Fire follows fog and Zafu straightens. Flat final panels. |
| Mirror | 96.25 | Pass. Read, form, surface, light, space and intent graded 4/4/3/4/4/4. Repeated metalwork remains visible. |

Intel UHD, Chrome offline, ANGLE D3D11 at 1280 x 720. 180 measured animation frames per staged view after warmup. FPS is an average for each test, not a guaranteed minimum. Final corridor sample at z=-17 faces the active 384 x 216 reflection. Earlier corridor sweeps were farther away.

| View | FPS | p95 ms |
| --- | ---: | ---: |
| Pair | 78.3 | 14.2 |
| Axe | 73.0 | 20.8 |
| Release | 74.3 | 20.8 |
| Reunion | 69.3 | 20.8 |
| Corridor | 82.6 | 14.0 |

Run from the project root with local G03 build inputs and Lyra installed. Run browser checks sequentially as they share a test file.

```
node story/test-prison-route.mjs
node story/check-the-prisoner.cjs 4
node story/bench-the-prisoner.cjs 4
node story/play-the-prisoner.cjs 4
node story/build-the-prisoner.cjs
```

Browser route reached Mirror Hall in 75.18 simulated seconds with combat and full CS02. First-player duration remains unmeasured. Death, retry, early and repeated F, skip at multiple times, full watch, restored pendant and 72 camera angles passed. Offline production smoke used a seeded Lyra save, W, F, pause, resume, Enter, reload and Continue. Blade, guard, hunt, forest and ruins simulation checks also passed.

The standalone file is 12,220,945 bytes. Private review only pending combat sample clearance. Executioner reuses an armored fighter with an axe. Lyra uses the existing 11-bone model. Hand and sleeve contacts are approximate. English captions carry the real-time reunion pending final performance and voice work in 5E. Campaign integration and the next chapter are separate.
