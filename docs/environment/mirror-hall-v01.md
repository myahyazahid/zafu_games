# G05 · The Betrayal

[Play](../../output/builds/mirror-hall-v01.html) / [Gallery](../../output/previews/mirror-hall-v01.html)

5D standalone for laptop players. G04 reference from the player camera. Retain reflective stone, cold shafts against local gold fire, layered arch supports and readable combat under HUD. Gothic radial tracery frames a single working mirror. Stylized fantasy separates the ivory ally from the dark memory and spectral swing. Preserve an open dodge lane, a visible shoulder feint, and a blind turn after the broken gate. Assume the existing armored rig stands in until the Captain GLB arrives. English real-time CS03 staging for later voice and performance work.

Lock primary (0,0,22) yaw 0, stress (-3,0,12) yaw .34, pitch .24, 51 degrees vertical, 1280 x 720 at full quality, standard exposure, seed 904, time 1.25 s. Inspect combat and story separately. Self-review target 96/100, minimum 3 per category, first playable plus four repairs. Require offline full route, direct melee without Q, delayed echo, death retry, skip/watch parity and stable camera. Intel UHD 720p >=30 FPS and p95 <=42 ms in each staged view.

## Controls and progress

Follow the marker past two flanking elites. Press J or left click to strike, K or right click to parry, Shift to dodge. The wolf can interrupt the shield. Approach the Captain. Enter skips CS03 and preserves both truths together. The black ring opens the cage, the attacking beast shares Zafu's scar, and Lyra takes the curse. The Captain feints, lunges, then leaves a blue echo with a separate hit 0.68 seconds later. Normal attacks can win. After the sword breaks, follow the gate and turn right. Mirror Hall, Captain and Eclipse Gate saves are isolated from G04.

## Redscale Graphic 2.2 self-review

| Pass | Score | Evidence and repair |
| --- | ---: | --- |
| Baseline | 70 | Failed browser route. The memory wolf had invalid bone transforms. |
| 1 | 70 | Repaired animation state and opened the rim. Both wolves still read alike. |
| 2 | 85 | Dark coat inside, ivory companion outside, matched paw and hand close-ups. |
| 3 | 87.5 | Brass floor, lower piers, light shafts and sword shards. Guide briefly pointed back after victory. |
| 4 | 96.25 | Retargeted the gate, tracked the crest with warm light, cooled the blade, batched cracks and shafts. |

Read, form, surface, light, space and intent scored 4/4/3/4/4/4. The shoulder emblem remains clear in the offset shot and the echo separates from the wolf in live combat. Repeated side recesses and simple memory props remain visible. The gallery distinguishes staged player angles and live route canvas frames. These grades measure the brief, not an independent comparison.

## Verification

Chrome offline on Intel UHD D3D11. 180 warm animation frames per staged sweep at 720p. The final Captain sample dropped from 340 draw calls in pass 3 to 154. The only planar reflection is 448 x 252 and turns off outside the chamber, during the memory and after defeat.

| Scene | Mean FPS | p95 ms |
| --- | ---: | ---: |
| Elite pair | 77.8 | 20.6 |
| Captain | 64.6 | 21.0 |
| Cage and doorway | 76.9 | 20.7 |
| Transfer | 87.3 | 14.0 |
| Gate | 87.6 | 14.1 |

Full scripted browser route to Sanctuary took 83.55 simulated seconds including the 45-second scene. First-player pacing against the four-minute chapter target remains unverified. Normal melee without Q, four skip points, full playback, checkpoint recovery, death, 72 camera angles and seven route/combat suites passed. Offline production smoke seeded Mirror Hall and tested W, pause, resume, skip and Continue after reload.

Run sequentially from the root with G04 local dependencies and sample inputs. Browser harnesses share tmp/5d/g05-test.html.

```
node story/test-mirror-route.mjs
node story/check-mirror-hall.cjs 4
node story/bench-mirror-hall.cjs 4
node story/play-mirror-hall.cjs 4
node story/build-mirror-hall.cjs
```

Standalone 12,191,176 bytes. Existing G04 models, textures, combat samples and ambience. Private review only until sample rights are resolved. The Captain uses the Eclipse soldier rig with an added mask over the helmet, not a custom revealed face. CS03 uses English subtitles and approximate real-time gestures and doorway staging. Final acting and dialogue audio remain for 5E. G06 and campaign integration are separate.
