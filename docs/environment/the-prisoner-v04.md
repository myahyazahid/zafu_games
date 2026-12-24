# The Prisoner V04 and Campaign V10

[Play chapter 4](../../output/builds/the-prisoner-v04.html) · [Play the campaign](../../output/builds/campaign-v10.html) · [Every area](../../output/previews/the-prisoner-v04.jpg) · [Executioner fight](../../output/previews/the-prisoner-v04-fight.mp4) · [Reunion](../../output/previews/the-prisoner-v04-reunion.mp4) · [Design](../storyboard/gerhana/the-prisoner-v01/index.html) · [Campaign V09](campaign-v09.md)

Stage 5F.4. Private review. The builds embed AMVs audio and must stay private. V09 and every older build stay as they are. Chapters 5 to 7 keep their story, lengths and wolf from V09.

## What the player meets

| Area | What happens |
| --- | --- |
| A · Temple Stairway | Broken windows, ivy, drops of blue medicine that lead down |
| B · Upper Prison Gallery | A round well, eight metres deep. Lyra stands behind bars below and shouts at the Captain. The camera looks at her once. Moving the mouse takes it back |
| C1 · Guard Quarters | Two guards who answer only to people inside their rooms, then a closed stair |
| C2 · Broken Balcony | One guard, an open stair along the well |
| C · Lower Cell Block | Cells and the jailer (Minotaur). Nobody here has to die |
| D · Blood Extraction Room | Empty chair, three vessels of blood, blue medicine, a divided circle and a channel that runs to the hall |
| E · Axe Chamber | The Executioner. Lyra pulls a cord and the iron counterweight falls once |
| E · Lyra's cell | One press of F. The Spirit Blade splits the bolt of her chain |
| F, G · Ancient Corridor | Mirrors. In the third one somebody stands behind them. The way on is Mirror Hall |

- **Executioner.** Guillotine, Iron Sweep, Chain Pull, Prison Charge, a three-cut Execution Combo and the axe that sticks in the floor. 1,150 HP. No lock and no floor mark. He lets a player who walks away go, and changes to the hook or the charge at a distance.
- **Lyra helps once.** The weight staggers him if he is under it. The fight also ends without that chance, and if he dies first she pulls the same cord afterwards.
- **No whistle, no wolf.** E is Spectral Fang: light in the shape of a bite, on the target.
- **CS02 Reunion, 45 seconds**, thirteen shots, twelve lines from V09-P28. The pendant stays with Lyra. The blue cloth from chapter 1 becomes the wrap on Zafu's hand. Watching, skipping and reloading end in the same state.
- **Checkpoints.** Cell Block, Axe Hall, Lyra, Reunion, Ancient Corridor. The campaign uses a new save, `zafu.campaign.v6.1`. The V09 save (`zafu.campaign.v5.1`) is left alone, so V10 starts a new story.

## Choices to review

- The Executioner is the Armored Knight that was already in the game, with darker rusted iron and a new great axe. No new character model was made or bought. The Minotaur stays as jailer.
- Lyra's cage bars, mirror frames and the King's outline are models from Mirror Hall. The small mirrors use a copy of the frame with a fifth of its triangles.
- Balusters, stairs, vaults, chains, the axe, the hook and the counterweight are built in code. Rust and dressed stone are photographed CC0 textures from Poly Haven, [Rust Coarse 01](https://polyhaven.com/a/rust_coarse_01) and [Rock Face 03](https://polyhaven.com/a/rock_face_03), set to the average light of the generated V01 textures they replace. V01 and [prison-surfaces.py](../../scripts/prison-surfaces.py) stay in the project but are no longer in the build.
- The scripted player needs 1:48 to 1:54, because it runs, never looks around and fights without a mistake. The design asks for 4:00. A first run by a person has not been timed.

## Source

- [prison-route.mjs](../../story/prison-route.mjs): rooms, floors, walls, checkpoints, release and film clock. [executioner.mjs](../../story/executioner.mjs): his strikes and choices.
- [prison-kit.js](../../story/prison-kit.js): instanced stone, iron and wood, lamps in the shader, visibility by zone. [prison-block.js](../../story/prison-block.js): the map.
- [executioner-art.js](../../story/executioner-art.js): recorded clips from the motion bank with hip, foot and hand placement on top. [spectral-fang.js](../../story/spectral-fang.js). [cloth.js](../../story/cloth.js): cloth simulation, wraps and the mark on the hand.
- [prison-rescue.js](../../story/prison-rescue.js): Lyra at the bars, the release and CS02. Voices: fourteen new lines made with Kokoro, listed in [film-lines.json](../../story/film-lines.json).
- `chain()` in [sister.js](../../story/sister.js) now stands its links up along the chain. Only this chapter uses it.

## Checks

```
node story/test-prison-route.mjs
node story/play-the-prisoner.cjs
node story/check-the-prisoner.cjs v04
node story/bench-the-prisoner.cjs
node story/play-campaign.cjs v10 gate
node story/check-passages.cjs v10 2,3
node story/check-films.cjs CS02
```

| Check, software rendering in a cloud container | Result |
| --- | --- |
| `test-prison-route.mjs` | Passed. Both routes, with and without Spectral Fang, every strike, at most two enemies in a fight |
| `play-the-prisoner.cjs` | Passed. Guard Quarters 111.9 s, Broken Balcony 107.7 s. F pressed repeatedly gives one release. Film watched or skipped ends in the same state. Reload at every checkpoint. Death and retry return 250 HP and an unused cord |
| `check-the-prisoner.cjs` | Passed. 23,616 camera views: 4 inside stone, 4 closer than 0.8 m. Thirteen pictures |
| `check-films.cjs CS02` | Passed. 45 seconds, 12 lines, skip, pause, reload and missing audio |
| `play-campaign.cjs` | Passed from the village to the credits, once through each route |
| `check-passages.cjs v10 2,3` | Passed. 3 to 4 to 5 without a stop or a dark screen |
| `check-campaign.cjs` resume, early, memory | Passed. Memory stays level on repeated laps |
| Not run for V10 | `check-campaign.cjs` screens, walk, haste and storage. Passages 1, 4, 5 and 6. Films CS01, CS03, CS04 and CS05 |

| Size in bytes | Before | After |
| --- | ---: | ---: |
| Chapter 4 test build | 16,650,492 | 22,470,432 |
| Campaign | 50,319,360 (V09) | 51,358,887 (V10) |

### Frame times on the laptop

Intel UHD, 1280x720, median / p95 in milliseconds. The after column is one run of the final build with the photographed textures, with no other heavy program running. Target: median under 33, p95 up to 42.

| Before | ms | After, final build | ms |
| --- | ---: | --- | ---: |
| Entry | 13.6 / 14.6 | Stairway | 25.1 / 29.1 |
| | | Upper gallery | 19.1 / 35.6 |
| Pair fight | 14.4 / 15.4 | Guard Quarters | 19.8 / 36.0 |
| | | Cell block | 22.6 / 34.5 |
| | | Blood room | 27.2 / 30.9 |
| Boss | 14.4 / 15.2 | Executioner | 26.7 / 29.6 |
| Release | 13.4 / 14.2 | Release | 24.3 / 28.4 |
| Film | 14.4 / 15.2 | Reunion | 17.6 / 23.2 |
| Corridor | 12.8 / 13.8 | Corridor | 26.9 / 35.4 |
| | | Mirrors | 25.1 / 27.9 |

The same map with the old textures was measured four times. Two runs met the target on a quiet laptop. Two runs missed it while other work was downloading and unpacking files: up to 95.4 / 134.3 in the first, and a p95 of 54.5 in the second.

**Crossing from chapter 3 to 4**, `bench-crossings.cjs 2`, longest frame in milliseconds. The first two rows ran in turn while the other work was still going on. No run held a frame longer than 150 ms at the change or after it, which is what the script checks.

| Build | While the next place is built | At the change | After it |
| --- | --- | --- | --- |
| V10, old textures | 118, 104, 130 | 32, 52, 46 | 60, 33, 90 |
| V09 | 137, 152, 113 | 59, 53, 58 | 81, 118, 42 |
| V10, final build | 112, 112, 127 | 28, 45, 31 | 35, 63, 38 |

### Visual audit

Redscale Graphic V2.2, **self-review by Claude**, nobody else has graded it. Graded before the photographed textures went in. Three passes on the same nine player views: 63.75, 71.25, 85.0 with a target of 85 and no grade under 3. Last pass: read 4, form 3, surface 3, light 3, space 3, intent 4.

- Repaired: missing stair ceiling, near-black Executioner, legs hidden behind the landing, broken channel line, dark spots on the cloth wrap, and after the grading the soft stone relief on the stairs, with photographed textures.
- Still weak: wall ends are plain blocks, the far wall of the hall goes flat in the fog, and the axe face stays dark from some sides.

## Open

- Nobody has judged the difficulty, the length or the new voices by hand and by ear yet.
- With his back to a wall Zafu leaves the picture for a moment, because the camera climbs over his head.
- Two enemies fight at most. Up to three guards stand at their posts on the upper floor, in separate rooms.
- Chapters 1 to 3 are still the V09 versions, so the blue cloth is not found in chapter 1 yet. The film shows it without that setup.
