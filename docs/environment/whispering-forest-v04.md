# Whispering Forest V04 · The Cursed Hunt

[Play chapter 2](../../output/builds/whispering-forest-v04.html) · [Every area and story beat](../../output/previews/whispering-forest-v04.jpg) · [Design](../storyboard/gerhana/whispering-forest-v01/index.html) · [Assets and licences](../../assets/environment/README.md)

Stage 5F.2. Private review. The build embeds AMVs audio and must stay private. V01 stays as it is.

## What the player meets

| Area | What happens |
| --- | --- |
| A · Mountain Pass | Boot tracks, claw marks on a tree, birds that fly up. "Something's following me." |
| B · Split Cedar | Two trails. High: a watchtower and a view over the camp. Root: under a fallen giant. One guard on each. Once, a gray shape looks down from a ridge |
| C · Eclipse Camp | Lyra's blue medicine on a table, an empty bent cage. A shadow passes over the tents, then one attacker drops from the branches behind Zafu. The Crossbow Huntress and an Eclipse hunter follow, two alive at most |
| D · Hunter's Crossing | A marksman aims from a ledge. The gray wolf throws the shot aside, lands on the bridge between them and only looks. The player keeps control |
| E · Forgotten Shrine | Wolf statues, a maiden, an altar. He waits there with black smoke on his back. The golem wakes only for someone who comes close |
| F · Moon Basin | The duel. Smoke closes both ways while he fights. Three moods: pounces, faster claws, then a trembling leg and long pauses |
| F · The curse breaks | The last blow never kills. He bows, the smoke leaves, he puts his brow in Zafu's palm, light runs into the blade, and he walks into the mist |
| G · Misty Canyon | One guard to try Spectral Fang on, a stream, and the way to the Ruined Kingdom. Zafu leaves alone |

- **E is Spectral Fang** and starts after the farewell: a wolf's head of light on the target. Without a target nothing happens and nothing is spent. No whistle and no companion.
- **Nothing takes the controls away.** Walking off, or striking at the wolf after the duel, ends in the same place.
- **Checkpoints.** Split Cedar, Moon Basin, Shrine Echo. Solo save `zafu.chapter.v6.forest.1`.
- **HP** can be handed in and out: `host.hp` at the start, `hp` in `view()`. A checkpoint gives 250.
- **Six lines** from P17 to P20, made with Kokoro, listed in [film-lines.json](../../story/film-lines.json).

## Choices to review

- The wolf keeps the approved model. His fur is gray, dulled while the curse holds him.
- All approved guests of this chapter stay: the Crossbow Huntress in the camp and as the marksman, the golem at the shrine.
- Tree trunks, rocks, plants, tents, cage, altar, columns, statue and props are scans or models from Sketchfab and Poly Haven. Built in code: the ground, water, leaves, banners, smoke, basin rim, ropes and posts of the bridge, the watchtower from scanned poles.
- The scripted player needs 1:09 to 1:30, because it never looks around and fights without a mistake. The design asks for 5:00. A first run by a person has not been timed.

## Source

- [forest-route.mjs](../../story/forest-route.mjs): trails, floors, obstacles, checkpoints and the whole story clock. [forest-ground.mjs](../../story/forest-ground.mjs): the shape of the land. Neither needs a renderer.
- [forest-kit.js](../../story/forest-kit.js) loads the models and draws everything of one material in one call per 24 metres. [forest-grove.js](../../story/forest-grove.js): ground, trees, plants and light. [forest-water.js](../../story/forest-water.js), [forest-camp.js](../../story/forest-camp.js), [forest-shrine.js](../../story/forest-shrine.js), [forest-bond.js](../../story/forest-bond.js) for the hand and the light.
- Shared files with an optional addition: `stance` and `recognize` in [blade-hunt.mjs](../../story/blade-hunt.mjs), the gray coat in [blade-wolf.js](../../story/blade-wolf.js), the bow in [wolf-motion.js](../../story/wolf-motion.js), the wolf head in [spectral-fang.js](../../story/spectral-fang.js). Other chapters do not use them.
- [build.mjs](../../scripts/forest-assets/build.mjs) turns the downloads into `forest-v01.glb` and the six textures.

## Checks

```
node story/test-forest-route.mjs
node story/play-whispering-forest.cjs v04
node story/check-whispering-forest.cjs v04
node story/bench-whispering-forest.cjs
```

| Check, software rendering in a cloud container | Result |
| --- | --- |
| `test-forest-route.mjs` | Passed. Both trails walking and sprinting, running past everyone, every checkpoint, one enormous blow, walking away and striking during the farewell, the closed basin, E without a target, at a cliff and hammered, the way back. At most two enemies alive |
| `play-whispering-forest.cjs` | Passed. Both trails to the end with fifteen story pictures each, reload at every checkpoint, death and retry, all six captions without sound |
| `check-whispering-forest.cjs` | Passed. 19,824 camera views: none inside an object, 2 closer than 0.8 m. Eighteen pictures |

### Frame times on the laptop

Intel UHD, 1280x720, two runs of `bench-whispering-forest.cjs`, median / p95 in milliseconds. Target: median under 33, p95 up to 42. All scenes pass.

| Scene | Run 1 | Run 2 |
| --- | ---: | ---: |
| pass | 21 / 27.7 | 21.2 / 28 |
| cedar | 19.1 / 35.9 | 19.4 / 35.5 |
| high | 20.2 / 21.7 | 20.3 / 21.7 |
| root | 19.5 / 21.2 | 19.8 / 21.4 |
| camp | 19.6 / 23 | 20.8 / 23.3 |
| bend | 17.7 / 35.1 | 18.6 / 36.3 |
| bridge | 18.9 / 36 | 20.9 / 22.6 |
| shrine | 17.2 / 18.1 | 17.2 / 18.1 |
| duel | 19.3 / 35.7 | 18.9 / 36.5 |
| canyon | 19.4 / 35.9 | 19.7 / 21.7 |
| exit | 17.8 / 35.3 | 18.2 / 36.1 |

The three other checks also passed on the laptop. After these runs only the position of the treetops and the width of the upper trunks changed, with the same number of models.

## Open

- One frame of 74 ms in the camp in both runs. Its cause was not traced.
- Length, difficulty and the six voices have not been judged by a person.
- The campaign grows by 4.2 MB with this chapter. The joined build is made together with chapter 1.
- Chapter 3 is still the V09 version and shows the wolf as a companion until it is remade.
