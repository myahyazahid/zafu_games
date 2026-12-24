# Campaign V06, eleven guest enemies

[Play offline](../../output/builds/campaign-v06.html) · [All eleven in game](../../output/previews/campaign-v06.jpg) · [Films and voices, V05](campaign-v05.md)

Private review. V01, V02, V04 and V05 stay available. Same save, so progress carries over. The build embeds AMVs audio and must stay private.

## What changed

- Eleven new enemies, each with its own entrance and attacks.
- At most two monsters are alive at once. The others wait in a queue and enter one by one when a place is free. An arena opens only when its queue is empty.
- At most two new enemy types per chapter. Chapter 6 keeps its boss duel without additions.
- The old cast also varies: wolves run in, raiders step out of dark mist. The drop from above is used once in chapter 1 and once in chapter 2.
- An enemy that is still entering cannot attack or be hit.

| Chapter | Guest | Entrance | Attacks |
| --- | --- | --- | --- |
| 1 | [Orc Berserk Warrior](../../assets/characters/orc-berserk/README.md) | Charges down the street | Two-swing combo, overhead chop, leap |
| 1 | [Fantasy Stylized Troll](../../assets/characters/troll/README.md) | Sleeps beside the road and gets up | Claw swipe, ground pound that can be jumped |
| 2 | [Crossbow Lady](../../assets/characters/crossbow-lady/README.md) | Steps out from behind a tree | Aimed bolt, three-bolt fan, keeps her distance |
| 2 | [Stylized Golem Project (Only The Lonely)](../../assets/characters/wild-golem/README.md) | A mossy mound that stands up | Swipe, pound, root wave along the ground that can be jumped |
| 3 | [Stelae Knight](../../assets/characters/stelae-knight/README.md) | A stone statue that cracks open | Long thrust, wide sweep, overhead chop |
| 3 | [Dragonkin Warrior Holding Two Khopeshes](../../assets/characters/dragonkin/README.md) | Ambush from behind a column | Three-cut flurry, leap |
| 4 | [Armored Knight Character](../../assets/characters/armored-knight/README.md) | An empty suit of armour that moves | Shoulder break into a sweep, heavy cut, two-swing combo |
| 4 | [Minotaur Berserker](../../assets/characters/minotaur/README.md) | Charges in from the far gate | Line charge that stuns itself on stone, punch into pound |
| 5 | [knight](../../assets/characters/bronze-knight/README.md) | Walks out of a mirror | Shoulder break into a sweep, delayed chop, two-swing combo |
| 7 | [Infernal Magma Hound](../../assets/characters/magma-hound/README.md) | Breaks out of the bridge | The shadow wolf patterns: bite, pounce, charge |
| 7 | [Dark Winged Demon Grim Reaper](../../assets/characters/winged-reaper/README.md) | Flies down through a red ring in the sky | Wide scythe sweeps, vanishes and cuts from behind |

The Executioner, the Captain, the Guardian and the wolf duel are unchanged.

## Source

- [foes.mjs](../../story/foes.mjs): attacks, entrances, the queue and the limit of two (`cap`).
- [foe-cast.js](../../story/foe-cast.js): models, motion, and the stone and dissolve effect. [foe-stage.js](../../story/foe-stage.js): dirt, mist, mirror and portal, bolts and the root wave.
- Encounters: `silent-district.js` for chapter 1 and each chapter's `*-route.mjs`.
- [scripts/foe-cast](../../scripts/foe-cast/README.md) prepares the models. Each character folder has its source and author. All eleven are CC BY 4.0 and appear in the Credits of their chapter.

## Checks

Run in a cloud container with software rendering:

- `test-foes.mjs`: two alive at most in every chapter, every guest enters, fights and dies, one guest winds up at a time.
- The route tests of chapters 2, 3, 4, 5 and 7.
- `play-campaign.cjs`: New Game to the credits by both village routes, no page errors.
- `check-campaign.cjs`: screens, storage, haste, resume and memory. `check-passages.cjs`: all six crossings.
- `check-films.cjs`: all five films. CS05 failed once in four runs, on the save read right after a reload. The save code is the same as in V05. The cause is not confirmed.

Laptop, Intel UHD, 1280 x 720, headless Chrome:

| Chapter | FPS | p95 ms |
| --- | --- | --- |
| 1 | 44.1 | 27.8 |
| 2 | 81.8 | 14.2 |
| 3 | 91.5 | 14.4 |
| 4 | 92.3 | 14.1 |
| 5 | 97.4 | 14.1 |
| 6 | 72.7 | 20.8 |
| 7 | 93.8 | 14.1 |

While the guests enter and fight, the lowest average was 61.5 FPS (Dragonkin), and p95 ranged from 14 to 27.8 ms.

Open: nobody has judged the difficulty by hand yet. Chapter 7 is the hardest for the scripted player, which ends it with 71 of 250 HP. The seven standalone chapters build but were not released.
