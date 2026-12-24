# ZAFU · Wild Odyssey — Stage 4G

**5F.1 / Silent Village V15 and Campaign V11** - [Play chapter 1](../output/builds/silent-village-v15.html) / [Play the campaign](../output/builds/campaign-v11.html) / [Every area](../output/previews/silent-village-v15.jpg) / [Changes, checks and open points](../docs/environment/silent-village-v15.md). Duskhollow with a new 110-second opening, two ways through the market and the witness. V11 joins the new chapters 1, 2 and 4. Private review.

**5F.2 / Whispering Forest V04** - [Play chapter 2](../output/builds/whispering-forest-v04.html) / [Every area](../output/previews/whispering-forest-v04.jpg) / [Changes, checks and open points](../docs/environment/whispering-forest-v04.md). The Cursed Hunt: two trails, the hunters' camp, the rescue on the bridge, the wolf duel and Spectral Fang. Private review.

**5F.4 / The Prisoner V04 and Campaign V10** - [Play chapter 4](../output/builds/the-prisoner-v04.html) / [Play the campaign](../output/builds/campaign-v10.html) / [Every area](../output/previews/the-prisoner-v04.jpg) / [Changes, checks and open points](../docs/environment/the-prisoner-v04.md). New vertical prison, the Executioner, the release and a 45-second Reunion. Chapters 5 to 7 unchanged from V09. Private review.

**Mirror Hall V04** - [Play](../output/builds/mirror-hall-v04.html) / [Mask release](../output/previews/mirror-hall-v04.html). Fixed gauntlet contact. Run `node story/test-mirror-grip.cjs` for the six-second mesh regression. V03 cast and private audio restrictions remain in effect.

**Mirror Hall V03** - [Play](../output/builds/mirror-hall-v03.html) / [Compare](../output/previews/mirror-hall-v03.html) / [Sources and build](../docs/environment/mirror-hall-v03.md). Armored King, Vermilune, animated memory wolf, cage, timber door, side mirrors and Lyra UAL motion. Private review.

**Mirror Hall V02** - [Play](../output/builds/mirror-hall-v02.html) / [Animation comparison](../output/previews/mirror-hall-v02.html) / [Asset shortlist](../docs/environment/mirror-hall-v02.md). Private review. Existing cast, revised Lyra movement, memory and mask.

**5D G05** - [The Betrayal](../output/builds/mirror-hall-v01.html) / [Gallery](../output/previews/mirror-hall-v01.html) / [Audit](../docs/environment/mirror-hall-v01.md). Standalone to Sanctuary. Temporary Captain, real-time CS03, private review only.

**5D G04** - [The Prisoner](../output/builds/the-prisoner-v01.html) / [Gallery](../output/previews/the-prisoner-v01.html) / [Audit](../docs/environment/the-prisoner-v01.md). Standalone through the Mirror Hall threshold. Private review only. First-player pacing and final CS02 voice and acting remain open.

**5D G03** - [The Forbidden Ruins](../output/builds/forbidden-ruins-v01.html) / [Gallery](../output/previews/forbidden-ruins-v01.html) / [Audit](../docs/environment/forbidden-ruins-v01.md). Standalone through Temple Stairway. Private review only. First-player pacing remains open.

Use the G02 build prerequisites, G01 soldier, and KayKit warrior motion bank, rogue, quiver, crossbow and arrow from the Ash Guard runtime folder. Run from the root. Browser checks require Chrome. Use a new suffix for each run to retain comparison frames under `tmp/5d/ruins-<suffix>`.

```sh
node story/build-forbidden-ruins.cjs
node story/test-ruin-route.mjs
node story/check-forbidden-ruins.cjs review
node story/play-forbidden-ruins.cjs review
node story/bench-forbidden-ruins.cjs review
```

The camera check stages seven views. The play check runs the route with one missed crossing. The benchmark uses its own fixed simulation steps and 180 measured display intervals per scene. The separate production HTML omits the test API.

**5D · G02** — [Whispering Forest](../output/builds/whispering-forest-v01.html) · [Gallery](../output/previews/whispering-forest-v01.html) · [Audit](../docs/environment/whispering-forest-v01.md). Standalone through Misty Canyon. Private review only. First-player pacing remains open.

From the repository root, use the G01 audio inputs described below, the [wolf motion cache](#wolf-motion) at `tmp/5b1/poses.bin`, and the existing V11 cast and sword assets. Requires the prototype Node dependencies and Chrome for browser tests. The release HTML itself works offline.

```sh
node story/build-whispering-forest.cjs
node story/test-forest-route.mjs
node story/check-whispering-forest.cjs review
node story/play-whispering-forest.cjs review
node story/bench-whispering-forest.cjs review
```

Use a fresh suffix instead of review to keep earlier evidence under `tmp/5d/forest-<suffix>`. The camera and performance checks use staged states. The play test traverses with scripted inputs. The production build excludes the test API. Use Tab for manual targeting, Shift to dodge, Q to bind and E for Wolf Dash after recognition.

**G01 V10** - [The Silent Village](../output/builds/silent-village-v10.html). Walking and sprinting are silent. V9 combat, voices, music and ambience are preserved. Private review only.

**G01 V9** - [The Silent Village](../output/builds/silent-village-v09.html) / [Combat mix](../output/previews/village-cast-v06.mp4) / [Ambience study](../output/previews/village-ambience-v01.mp3). Offline, private review. The 40-second study uses an accelerated route and +6 dB monitoring gain.

In addition to V8 inputs, save [Ominous by Kevin MacLeod](https://www.incompetech.com/music/royalty-free/index.html?isrc=USUAN1100562) from [the artist's MP3](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Ominous.mp3) to `tmp/5d/music/Ominous.mp3`. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), crossfaded, level matched, compressed and looped. [Nox Sound Essentials](https://nox-sound-design.itch.io/essentials-series-sfx-nox-sound) supplies Wind Calm, Fire Big, Wind Forest and Cave Dark (CC0) from the V8 archive. Run `python -I story/prepare-village-music.py`, then `node story/build-silent-village.cjs`. Use `node story/check-village-music.cjs` to test offline decoding, mute and the transition to the pass. The stereo music bed lowers near active threats and fades out at the pass. A synthesized double pulse tracks nearby threats. The preview audio is rendered in mono. Keep V8 voice and AMVs restrictions in mind.


**G01 V8** - [The Silent Village](../output/builds/silent-village-v08.html) / [Gameplay with voices](../output/previews/village-cast-v05.mp4) / [27 selected takes](../output/previews/sound-room-v04.html). Private review only. Keep AMVs and third-party voices local.

V8 uses [the cast list](village-voices.json) with the four local ZIPs listed under Sound Room V3. Run `python -I story/prepare-village-voices.py` (NumPy and FFmpeg), then `node story/build-silent-village.cjs`. Run `python -I story/build-voice-room.py --cast` for the shortlist. The browser audition uses source pitch. Gameplay trims silence, filters rumble, matches levels, resamples to 24 kHz mono and changes pitch per character. The menu credits all four sources. Run `node story/check-village-audio.cjs` for voice rotation and attack mapping, then the chapter check and benchmark scripts.


**G01 V7** - [The Silent Village](../output/builds/silent-village-v07.html) / [Metal combo preview](../output/previews/village-combat-sfx-v03.mp3). Red knight contacts 02 and 62, parry 01. Private AMVs review only. No synthesized sword layers. Run `node story/check-village-audio.cjs` to verify the 16 samples and combo order.

**G01 V6** - [The Silent Village](../output/builds/silent-village-v06.html) / [Spirit Blade comparison](../output/previews/spirit-blade-ab-v01.mp3) / [Full mix](../output/previews/village-combat-sfx-v02.mp3). V5 starts at 0 s and V6 at 6 s in the comparison. Private AMVs review only. The seven sword moves use cached air and contact layers from `spirit-blade-audio.js` alongside the V5 samples. Keep contact offsets aligned with `blade-combat.mjs`. Run `node story/check-village-audio.cjs` for the 19-second mix.

**G01 V5** - [The Silent Village](../output/builds/silent-village-v05.html) / [Combat video](../output/previews/village-cast-v04.mp4) / [19-second audio test](../output/previews/village-combat-sfx-v01.mp3). Private AMVs review build. Confirm audio rights before publication.

Use `node story/build-silent-village.cjs` with the [review ZIP](../output/packages/amvs-sfx-v01.zip). Run `node story/check-village-audio.cjs` for a scripted audition of all 19 cues in tmp/5d/amvs-test.f32 (mono float, 48 kHz). The four-cut gameplay capture uses the same mixer. IDs match [Sound Room V2](../output/previews/sound-room-v02.html).

| Action | Motion | Contact |
|---|---|---|
| Zafu combination 1-4 | 22, 53, 22, 53 | 02, 03, 05, 14 |
| Combo end or airborne slam | 53 | 23 |
| Counter | 22 | 62 |
| Charged release | 41 | 42 |
| Soldier sweep, cleave, bash | 53, 22, 40 | 05, 07, 21 |
| Elite crush, chop | 53, 53 | 18, 07 |
| Villager punch, scratch | 22, 53 | 21 |
| Drop | 19 | 35 on landing, 21 on damage |
| Guard, parry | 26 | 01 |
| Dodge, perfect dodge | 19 | 40 |
| Lethal strike | Attack motion | 31 replaces regular impact |
| Power, bind | 41, 42 | - |


**G01 V4** - [The Silent Village](../output/builds/silent-village-v04.html) / [Combat and sound preview](../output/previews/village-cast-v03.mp4). Camera orbit regression covers 72 angles. The preview script generates JPEG frames and mono 48 kHz float PCM in tmp/5d/combat.f32 for the 30 fps edit. The preview uses the same synthesized cues as the game. No sample packs included.

**G01 V3** - [The Silent Village](../output/builds/silent-village-v03.html) / [Combat preview](../output/previews/village-cast-v02.mp4) / [Animation sources](../assets/characters/village-cast/README.md#v3-motion). Encounters trigger once per run at street Z 49, 43, 36 and 30. Airborne attackers commit to a landing spot for 0.73 seconds. The player can escape either way without kills.

[The Silent Village V2](../output/builds/silent-village-v02.html) · [Motion](../output/previews/village-cast-v01.mp4) · [Character sources and preparation](../assets/characters/village-cast/README.md). V1 below is preserved for comparison.

## 5D · The Silent Village · G01

[Play offline](../output/builds/silent-village-v01.html) · [Review gameplay frames](../output/previews/silent-village-v01.html) · [Target and audit](../docs/environment/silent-village-v01.md)

The review build ends at the pine line. The 4G campaign, combat lab and 5C route remain separate. Start with WASD and mouse or arrow keys, C sprint, Space jump, Shift evade, J or left click for blade, hold and release for a ranged cut, K or right click to parry, Q bind, Tab target, M mute and Esc pause. Take the open gate or go left past the bakery and turn right. Follow the arrow through the switchback. A direct run requires no kill. Blows against villagers only stagger them. The window reaction and whistle play during movement. Dialogue uses English captions. Film, spoken takes and final mix belong to 5E.

Run from the repository root with the existing prototype dependencies, Node and Chrome.

```sh
node story/build-silent-village.cjs
node story/check-silent-village.cjs retest
node story/bench-silent-village.cjs
```

The first command exports the self-contained HTML. The second uses a separate instrumented build, records seven views under `tmp/5d/`, samples synchronous pixel readback and simulates escapes, death, reset, blade contact and a fighting route at 120 simulation steps/s. The last command opens the actual export offline, sprints down the street with keyboard input, samples frame intervals, reloads the Mountain Pass checkpoint and pauses. Progress is isolated under `zafu.chapter.v5.village.1`. No existing save is imported. Recheck G01 in the combined game.

[Play the English story build](release/index.html) · [Download the HTML5 ZIP](../output/Zafu-v04.zip) · [Size report](size-report.json) · [Roadmap](../docs/TAHAPAN.md)

Open release/index.html in a WebGL 2 desktop browser. Keep the chapters and shared directories beside it. The old story/index.html path forwards to this entry. Extract the ZIP before playing locally. No runtime service, voice API or network access is needed. Always use the same browser and origin for resume tests.


## 5C · The Crossing

[Play the offline route](../output/builds/journey-v01.html) · [Six passages and both contacts](../output/previews/journey-v01.jpg) · [5D backlog](../docs/TAHAPAN.md#5d--convert-the-campaign-in-order)

This playable blockout tests travel, streaming, saves and two physical actions. Keep the combat lab and 4G release separate. Chapter conversion in 5D must replace position triggers for the companion, two revelations and ritual break with encounter results. The prototype has no opponents or cutscenes. Its progress is private to this build.

Use WASD, C to sprint, arrows or mouse to turn, Space to jump and left Shift to dodge on the ground or once in the air. Follow the gold arrow. F frees Lyra in prison and pulls her up on the span. Esc pauses or retries from the last checkpoint. Press R after a passage preparation failure. A blocked storage warning means progress lasts only until the page closes.

Run from the repository root with the existing prototype dependencies and installed Chrome.

```sh
node story/build-journey.cjs
node story/test-journey.mjs
node story/check-journey.cjs
node story/bench-journey.cjs
```

- M01. The 35 m rooms have left, center and right lanes at x = −11, 0 and 11. A pair of 5 m necks and a middle leg offset by 15 or 20 m block direct sightlines. Center-to-center horizontal distances are 115, 105, 115, 115, 105 and 115 m. Entry to far room edge is 30.5 m from the first spawn and 31.5 m from later entry anchors, plus 80 or 70 m to the next room edge. The corresponding first and last village markers in 4G were 22 m apart and the mirror markers 8 m apart. These are geometric comparisons, not first-run timings. Measure encounter pacing again in 5D.
- Only the current package renders. It includes both flanking passages. A single neighbor is prepared behind the bend, released on retreat, and swapped on grounded crossing. A failed preparation preserves the old floor and checkpoint. Test captures under `tmp/5c/` include both directions, jump apex and air dodge. In three loops the final renderer counters held at ten geometries, ten textures and one resident package. These counters do not measure browser heap usage.
- G10. `zafu.journey.5c.v1` stores an ordered milestone index and the current chapter. Reconstruct abilities from that prefix and restore a fixed grounded anchor. The offline test exercises seven chapter reloads, cancellation, corrupt data, denied storage and legacy keys. Retry clears held input and transient movement.
- I01. The 2.68 s actions align feet, solve arm contacts, release and blend out. Commit once at 1.80 s for the clasp and 1.96 s for the lift. Reload before that point returns to the prior stable checkpoint. The test samples rig endpoints during the hold, checks a 2.5 cm ceiling, repeats F and pauses during contact. This does not certify individual finger placement.
- Performance sample on Intel UHD D3D11, headless Chrome offline at 1280 × 720. Village, forest, sanctuary and rescue yielded 139–144 animation callbacks/s over 3.2 s each, with p95 intervals up to 7.3 ms. The benchmark reads one pixel per frame. This is a short blockout measurement. Repeat G12 on the integrated game with full lighting, enemies and effects.
## Stage 5B.2 — Ash Sentinels

[Play V7](../output/builds/spirit-blade-v07.html) · [Scripted gameplay](../output/previews/ash-sentinels-v07.mp4) · [Asset sources](../assets/characters/ash-guard/README.md)

Pick Ash Sentinels to fight the trio. Avoid the axe leap, parry the sword thrust and close on the marksman during reload. Tab is optional. The hunt now includes the new guards. The Captain template is a separate Blender file awaiting the character mesh.

Build with the wolf cache below and `node story/build-blade.cjs`. Run `node story/test-guard.mjs`, `node story/check-guard.cjs` and `node story/check-sockets.cjs` for attack scheduling, muted visual checks and contact positions. Run `node story/check-blade.cjs` for timing and grip checks. Run `node story/review-guard.cjs` to record a 30 FPS sequence under `tmp/5b2/guard-motion/`.

## Stage 5B.1 — Wolf combat

[Play V6](../output/builds/spirit-blade-v06.html) · [Watch V6](../output/previews/wolf-combat-v06.mp4) · [Results](../docs/TAHAPAN.md#5b1--wolf-rig-and-combat)

### Wolf motion

The trial uses the original Tripo mesh and a separate 22-bone rig. The animation sources are authored skeletal clips. Their capture method is unverified. Run the following from the project root with prototype dependencies, FFmpeg, Python, NumPy and SciPy installed.

1. Keep local inputs in `tmp/5b1/`. Get the CC0 [Quaternius Ultimate Animated Animals](https://quaternius.com/packs/ultimateanimatedanimals.html) wolf tracks from the [per-clip export](https://github.com/marginsystems/the-lost-storm/tree/main/public/models/animations/wolf) documented in its [source list](https://github.com/marginsystems/the-lost-storm/blob/main/ASSETS.md). Save Idle, Walk, Gallop, Gallop_Jump, Idle_HitReact1 and Idle_HitReact2 as six GLBs with those names. Run `node story/unpack-wolf.mjs`.
2. Extract [Soresa Free Stylized Creatures](https://soresa-assets.itch.io/free-stylized-creatures) v1.0 under the same directory. Keep `StylizedCreatures_FreeSampler/catalog.json` and `GLB/creature_dire_wolf.glb` inside its original folder layout. The package license allows game use and modification. Keep originals and derived animation data local and distribute only the game.
3. Run `node story/rig-wolf.cjs` to build the skin, `python story/bake-wolf.py` to generate the local `poses.bin`, then `node story/build-blade.cjs`. The compact tracks take 23,790 bytes. The in-place bite uses catalog contact frame 21. Runtime foot placement solves for Tripo limb lengths.
4. Run `node story/smoke-blade.cjs` and the hunt checks below. The packaged HTML contains all required runtime data. Recreate the local animation cache if cleared.

## Stage 5B — The Cursed Hunt

[Play V5](../output/builds/spirit-blade-v05.html) · [Watch the full encounter](../output/previews/wolf-combat-v05.mp4)

Choose The Cursed Hunt. Sprint to close on the caster and step across the cyan line. Dodge the pounce, parry the double rake and leave the charge lane. Strike during exhaustion. After the whistles, use Q to stagger the last Stalker and E to rush with the wolf. E recharges in 2.6 seconds. The partner flanks automatically. Retry restarts the ambush.

Run `node story/test-hunt.mjs` for G02 boundary cases, then `node story/check-hunt.cjs perf` for muted screens and timings in `tmp/5b1/`. Run `node story/review-hunt.cjs` for a 30 FPS JPEG sequence under `tmp/5b1/wolf-motion/`. V6 reads `assets/characters/wolf/runtime/wolf-rig-v02.glb`. Campaign conversion follows in 5D.

## Stage 5A — Spirit Blade

[Play the offline trial](../output/builds/spirit-blade-v07.html) · [Test record](../docs/TAHAPAN.md#5a--spirit-blade-prototype)

Choose Hollow Guardian for the two-phase eclipse duel or Ash Sentinels for pressure from several directions. This standalone sandbox uses the player and Guardian GLBs. V7 uses independent KayKit rigs for the ordinary enemies. [Sword credits](../assets/environment/spirit-blade/README.md). Recreate the runtime assets with `python story/rig-guardian.py` and `python story/prepare-blades.py` before rebuilding. The rig scripts require Pillow and NumPy. The trial never reads or writes campaign saves.

Face and run in the WASD direction. Hold C to sprint. A strike aims at a nearby enemy until the attack ends. Tab manually cycles camera targets. Sprint away or turn the camera with the mouse or arrow keys to release the lock. Tap J or left click in rhythm. After the rising fourth strike, finish with another tap to plunge. To cast Crescent Blade, hold through the opening cut and release after the cue. Jump over a sweep with Space. Shift dodges on the ground or once in the air. Right click or K just before a hit, then attack to counter. Q spends spirit on Root Bind. R spends a full Eclipse meter. Esc pauses, M toggles sound, V reduces motion and L cycles Auto, Economy and Full.

[Watch V3 and V4](../output/previews/spirit-blade-motion-v04.mp4) · [Watch V2 and V3 side by side](../output/previews/spirit-blade-motion-v03.mp4). Run `node story/check-blade-motion.cjs` to verify grip and excursion. Run `node story/review-blade.cjs` to render a seven-second 60 FPS sequence to `tmp/5a/v05/`.

Run from the repository root with the dependencies in prototype installed and Chrome available.

- `node story/build-blade.cjs` bundles the standalone HTML without touching the 4G build.
- `node story/test-blade.mjs` replays the deterministic combat checks at 30 and 60 FPS.
- `node story/smoke-blade.cjs` rebuilds and exercises the offline file with real browser inputs.
- `node story/check-blade.cjs` benchmarks both encounters and saves screenshots and results under `tmp/5a/`. Test controls exist only in the temporary page.

### Animation sources

V4 reads two baked files under `assets/characters/<character>/animations/`. Rebuilding the HTML requires only the runtime files. To regenerate the poses from local originals, run from the project root.

1. Place the in-place Unreal-Godot GLBs from Quaternius [Universal Animation Library](https://quaternius.itch.io/universal-animation-library) and [Library 2](https://quaternius.itch.io/universal-animation-library-2) Standard (CC0) in `tmp/5a1/` as `ual1.glb` and `ual2.glb`. These supply Zafu's sword poses and both actors' reactions, plus Guardian movement and sweep.
2. From [Mixamo](https://www.mixamo.com/), use Y Bot with Great Sword Slash and Great Sword Jump Attack, FBX Binary without skin, 30 FPS, no key reduction. Keep the original FBX files local. These clips drive the Guardian's two cleaves. Keep the derived Guardian data inside the game when sharing builds.
3. Put both FBX files in `tmp/5a1/`. With Blender 5.2 on PATH, run `blender -b --factory-startup --python-exit-code 1 --python story/convert-blade.py -- "tmp/5a1/Great Sword Slash.fbx" "tmp/5a1/Great Sword Jump Attack.fbx"`.
4. With NumPy and SciPy installed, run `python story/bake-blade.py` then `node story/build-blade.cjs`. Rerun the tests above after rig or timing changes.

## The Final Escape · 4G

[Compare both approaches and view the ending](../output/previews/escape-v04.html) · [Test notes](../docs/TAHAPAN.md#stage-4g--the-final-escape)

Sprint forward with W and C through the first arch. Press Space at the gold arrows and keep moving until the far ledge. Falling restores both siblings at the arch. Approach the marked edge and press F to pull Lyra up. Lead her through the sunlit exit. On the ridge walk toward the village and press F to sit. The game saves completion before the closing scenes. Hold Space to skip a scene. Esc or Back leaves credits. New Story requires confirmation on a completed save.

Run node build.cjs and node check-route.cjs from story. For a visual check run node check-escape.cjs with a fresh run name. HEADED=1 selects visible Chrome. WIDTH=1920, ADAPT=1 and TIMING_ONLY=1 select Auto timing. The review generator uses the archived p0 and p4 captures under tmp/4g. The gallery stays outside the game package.

| Take | Character | Voice | Length | Cue |
| --- | --- | --- | --- | --- |
| P22-1 | Zafu | am_michael | [2.48 s](voice/P22-1.ogg) | CS12 at 2 s |
| P23-1 | Zafu | am_michael | [2.93 s](voice/P23-1.ogg) | CS13 at 6 s |
| P23-2 | Lyra | af_heart | [1.95 s](voice/P23-2.ogg) | CS13 at 11 s |

## The Hollow Guardian · 4F

[Compare both distances and review CS10–11](../output/previews/guardian-v04.html) · [Guardian master and runtime](../assets/characters/guardian/README.md) · [G06](../docs/karakter/guardian.md)

Move toward either hand. Stay clear of the red circle, approach within five metres after impact, and press Q. Charge J for at least 1.2 seconds and release on the exposed crystal. Repeat after cooldown. Attacking the body can extend the opening. Press E and use Shift through the gold gap when the wave arrives. Return to human form with E and repeat on the remaining hand. After CS11 hold E through both gold pulses, then aim up and release a charged lance at the eclipse.

Run node build.cjs, then node check-route.cjs for G06. For captures run node check-guardian.cjs with a fresh run name. Set HEADED=1 for visible Chrome and WIDTH=1920, ADAPT=1 and TIMING_ONLY=1 for the Auto sweep. The review generator reads p0 and p4 under tmp/4f. Keep the original p0 captures for the comparison.

| Take | Character | Voice | Length | Cue |
| --- | --- | --- | --- | --- |
| P17-1 | Lyra | af_heart | [2.08 s](voice/P17-1.ogg) | CS10 at 5 s |
| P18-1 | Zafu | am_michael | [2.70 s](voice/P18-1.ogg) | First bind |
| P20-1 | Lyra | af_heart | [3.00 s](voice/P20-1.ogg) | CS11 at 2 s |
| P21-1 | Lyra | af_heart | [1.93 s](voice/P21-1.ogg) | Ring impact |

## The Betrayal · 4E

[Compare the mirror hall and duel](../output/previews/mirror-v04.html) · [Stage results](../docs/TAHAPAN.md#stage-4e--the-betrayal) · [Captain design](../docs/karakter/captain.md)

Shift with E and follow the gold trail to the crescent. Return to human form. F reveals the red thread in the claw marks. Cross to the broken tower and press F to join both memories. The same truth enters the journal after the full flashback or a skip. Press F to return. Bait the heavy swing on the stairs, dodge the red lane with Shift and bind the lodged sword arm with Q. Aim at the violet hilt, hold J and release at full charge. A missed bind leaves another opening. A missed lance leaves the arm bound.

Run `$env:HEADED=1; node check-mirror.cjs trial` from story after building. Use a fresh name for each run. WIDTH=1920, ADAPT=1 and TIMING_ONLY=1 test Auto. Run check-route.cjs for G05. The offline gallery generator review-mirror.cjs reads tmp/4e/p0 and tmp/4e/final. The Captain is generated from geometry by mirror.js. The mirrors use animated surface highlights and staged translucent doubles. The two CS09 panels are sourced from sheet 3. The four Captain takes use a lower pitch derived from am_michael via a slower playback rate before encoding.

## The Prisoner · 4D

[Compare gameplay and inspect the two scenes](../output/previews/prison-v04.html) · [Stage results](../docs/TAHAPAN.md#stage-4d--the-prisoner) · [Lyra runtime model](../assets/characters/lyra/README.md)

Slip under the arch in spirit form. Press E to return to human form and F at the lever. Return the pendant with F. Follow the blue chalk and bind the two guards with Q. Cross east to the wheel. After Lyra takes cover, aim at the gold lashing and click or press J. A miss leaves the binding intact. A failed escort restarts at the service passage.

Build first. Run `$env:HEADED=1; node check-prison.cjs trial` in story for two 720p frame samples and the live scenes. Set WIDTH=1920, ADAPT=1 and TIMING_ONLY=1 for Auto. Use a fresh trial name for each test. Run check-route.cjs to test recovery and shot gating. The gallery uses tmp/4d/p0 and tmp/4d/final. The skin ships in the prison pack. No model download or generator is required to play.

## The Forbidden Ruins · 4C

[Compare the sanctuary and crossing](../output/previews/ruins-v04.html) · [Stage results](../docs/TAHAPAN.md#stage-4c--the-forbidden-ruins)

Press F at the cage to examine the drawing. R nearby reads the optional lab record. Align the moon, claw and eye with F in that order. The 12-second live transformation unlocks Spirit Shift (E) and Root Bind (Q). Follow the golden scent in spirit form, turn east and press Space on the gold paw print.

Run `$env:HEADED=1; node check-ruins.cjs trial` after building in story. Set WIDTH to 1920 and ADAPT to 1 to measure Auto. Use a different trial name to preserve each capture. The gallery generator reads p0 and p4 from tmp/4c. It does not ship with the game.

## The Hunted · 4B

[Compare forest views and inspect the live scenes](../output/previews/forest-v04.html) · [Stage results](../docs/TAHAPAN.md#stage-4b--the-hunted)

Follow the blue cloth and inspect the paired prints with F. The wolf leads west. Dodge the red pounce lane, use rocks for cover and shoot each of the three tethered knots from a clear angle. At the altar, press F to receive the pendant and hear Lyra. Use F at the crescent seal. The pendant stays with Zafu. The powers remain locked until CS05.

Run the following from story in PowerShell after building. Use a fresh name to retain prior evidence. The gallery generator reads the archived p0 and final captures under tmp/4b and writes an offline review page outside the ZIP.

```powershell
$env:HEADED='1'
$env:ZAFU_GPU='1'
node check-woods.cjs retest
node check-forest.cjs
node check-route.cjs
node review-forest.cjs
```

## The Silent Village · 4A.3

The main game reuses Cinematic V2's procedural trees, shop and tower details, and a separate single-pass village lens. The damaged street has broken timbers, drifting sparks, flickering lights and articulated villagers. Auto graphics can drop the extra render passes on slow devices. For a visual comparison, start a new story in a separate browser profile to preserve existing progress. Follow the hinge marker, check the kitchen, shoot the hanging knot and head to the gate.

The story build compresses the player and tower with raw DEFLATE and resizes the bark map at build time. Keep the sibling cinematic-v2 sources when rebuilding. The exported ZIP runs independently.

### Performance and review

[Compare gameplay views](../output/Zafu-4A3-Comparison.html) · [Results and remaining limits](../docs/TAHAPAN.md#stage-4a3--village-performance-and-art-review)

The wet road approximates fixed lanterns and a sky opening using the normal map. It does not mirror moving actors. Village structures cache their sun shadows, while moving actors use contact shadows. Auto caps recognized Intel UHD devices at 921,600 3D pixels while retaining native text. Two slow windows can reduce shadows and then resolution to 518,400 pixels. High overrides automatic reductions. The 1080p High setting is expensive on UHD.

Run from story after building. The probe uses local Chrome and creates a temporary instrumented story under tmp/4a3. Choose a new run name for each capture. Leave ADAPT and HEADED unset to collect fixed-resolution headless diagnostics. Set REPEAT to 1 for a second pair. Run tests consecutively.

```powershell
$env:ZAFU_GPU = '1'
$env:WIDTH = '1920'
$env:ADAPT = '1'
$env:HEADED = '1'
node check-village-perf.cjs desktop-retest
node check-startup.cjs
```

The entrance stays visible from both sides. The route check captures reverse, reverse-far, threshold, inside-wall and outside-wall views to detect missing walls and camera clipping.

### Village objects

The gate key, swinging bell, lock plate, hinges and cart binding are built in relics.js. The metal shader keeps its patina in object space. The lock is parented to a moving door leaf. The bell and clapper start moving on unlock and remain at rest when restoring a completed gate checkpoint.

Run `node check-route.cjs` followed by `node review-relics.cjs` to rebuild the [inspection gallery](../output/Zafu-Village-Objects.html). The close-ups use a test camera. The adjacent gameplay frames use the player camera.

## Playthrough

Choose **Start New Story → Enter**. The first three seconds show the intact village in real time. The opening uses two synthesized English lines, comic art, embers, heartbeat, subtitles and a handoff to the 3D camera. Hold Space for 0.65 s to skip a scene. Esc pauses and opens the journal. Use R if a chapter fails to load. CS02 uses live cameras on the hinges and the neighbor's shutter. CS03 and CS04 use live forest cameras. CS05 uses a live transformation. CS06 stages the reunion in 3D and CS07 uses live comic panels. CS08 stages the Captain in 3D. CS09 uses two moving comic panels with timed dialogue. CS10 reveals the Guardian in 3D. CS11 moves from Lyra to panel 20. CS12 uses the collapsing bridge in 3D. CS13 moves from the village to panel 23. CS14 uses a timed iris mask over panel 24 before the title. The 90-second replacement for CS01 is in production.

Use WASD, C to sprint, Shift to roll or dash, Space to jump and F at gold markers. Mouse or arrow keys rotate the camera. Tap J or left click for Spirit Bloom. Charge for at least 1.2 s before releasing for Solar Lance. H opens the controls.

| Chapter | How to advance in this build |
| --- | --- |
| The Silent Village | Use F at the broken door. Take the brass key from the table to the left. Approach the alley from the right of the cart. Roll with Shift to evade the villagers. Aim at the hanging knot until the reticle turns gold and tap J or left click. Let the cart stop, then press F at the gate. |
| The Hunted | Inspect the tracks and head west. Right click to lock on, Tab to change knots. Shoot the three purple knots from clear angles. Dodge the red path. Pick up the pendant near the altar. |
| The Forbidden Ruins | Inspect the cage and align the marked symbols in sequence. Follow paw prints north, turn east and jump from the gold mark as a spirit. |
| The Prisoner | Cross the gap as a wolf. Press E to shift back, open the cell, return the pendant, use Q and shoot the rope. |
| The Betrayal | Follow scent as a wolf. Shift back to read both clues. Bind with Q and release a charged shot near the sword hilt. |
| The Hollow Guardian | Bind and shoot each wrist. Shift and dash through the wave between wrists. Return to human form. Hold E through both pulses and fire a charged shot at the ring. |
| Escape | Follow the last arch, rescue Lyra and sit on the ridge. Both closing scenes lead to credits. |

**Scope.** This is a playable campaign skeleton. The forest has an active wolf fight. The prison escort uses a scripted route and timed pursuit. The Captain uses telegraphed strikes and a projectile collision check. The Guardian accepts either wrist first. The escape uses a timed jump, a scripted rescue and a return to the ridge. The target 27-minute run has not been validated.

## Structure and recovery

- [chapters.js](chapters.js) defines the ordered route. The current step is the next unfinished action. Only its matching trigger advances. A canonical prefix determines abilities, clues, rescue state, owner of the pendant and safe anchor. A reload during a scene returns to that scene. Credit completion is terminal.
- [en.json](en.json) contains the English copy. [scenes.json](scenes.json) maps 14 slots to chapter packs. [cinema.js](cinema.js) handles play, captions, skipped scenes, voice playback, ducking and pause. Later chapters load their own art on demand.
- Saves use zafu.story.v3. The game leaves v1/v2 untouched and explains incompatible saves when they are visible on the same origin. Damaged data requires confirmation before replacement. Preferences use zafu.preferences.v1. Session metrics are local to zafu.playtest.v3, capped at 400 events. No debug controls are shipped.

## Build and checks

Run from the repository root with Node, prototype dependencies, Python 3 and FFmpeg with WebP support. Build after changing code or art. The release directory is generated. The packager refuses unexpected files. The voice model is not needed for a normal build.

```powershell
node story/build.cjs
node story/check.cjs
node story/check-route.cjs
node story/check-forest.cjs
node story/check-landscape.cjs
node story/check-startup.cjs
```

The browser checks use Playwright Core with local Chromium or Chrome. Set BROWSER_EXE to override the executable. The route, forest and landscape tests add instrumentation only to temporary files. Startup uses a loopback server restricted to the release manifest. It measures a cold visit including an automated opening skip at 20 Mbps. Headless timings are not hardware FPS evidence.

## Opening audio and source ledger

The [English recording list](../docs/storyboard/gerhana/voice.csv) supplies P01-1, P01-2, P04-1, P06-1, P07-1, P08-1, the five lines of P10–11, P12-1 and the seven takes for P13–16. [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) and the [ONNX distribution](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) identify Apache-2.0 licensing. Use of the original stock voice vectors and local inference requires no hosted generation service. Only rendered Ogg clips ship. Review performance, pronunciation and release rights again during casting.

| Take | Speaker | Vector | Local output | Cue time |
| --- | --- | --- | --- | --- |
| P01-1 | Lyra | af_heart | [1.95 s](voice/P01-1.ogg) | 3.00 s |
| P01-2 | Zafu | am_michael | [2.30 s](voice/P01-2.ogg) | 14.00 s |
| P04-1 | Zafu | am_michael | [2.50 s](voice/P04-1.ogg) | CS03 2.50 s |
| P06-1 | Lyra | af_heart | [2.98 s](voice/P06-1.ogg) | CS04 7.80 s |
| P07-1 | Zafu | am_michael | [2.28 s](voice/P07-1.ogg) | Cage inspection |
| P08-1 | Zafu | am_michael | [2.33 s](voice/P08-1.ogg) | CS05 8.00 s |
| P10-1 | Lyra | af_heart | [1.55 s](voice/P10-1.ogg) | CS06 1.60 s |
| P10-2 | Zafu | am_michael | [2.48 s](voice/P10-2.ogg) | CS06 5.40 s |
| P10-3 | Lyra | af_heart | [1.83 s](voice/P10-3.ogg) | CS06 10.25 s |
| P11-1 | Zafu | am_michael | [2.05 s](voice/P11-1.ogg) | CS07 0.32 s |
| P11-2 | Lyra | af_heart | [3.53 s](voice/P11-2.ogg) | CS07 3.22 s |
| P12-1 | Lyra | af_heart | [1.68 s](voice/P12-1.ogg) | Safe at the winch |
| P13-1 | Captain | am_michael, lowered | [2.76 s](voice/P13-1.ogg) | CS08 8.90 s |
| P13-2 | Lyra | af_heart | [2.30 s](voice/P13-2.ogg) | CS08 14.80 s |
| P14-1 | Captain | am_michael, lowered | [4.41 s](voice/P14-1.ogg) | CS09 2.00 s |
| P14-2 | Zafu | am_michael | [2.43 s](voice/P14-2.ogg) | CS09 10.00 s |
| P15-1 | Lyra | af_heart | [2.53 s](voice/P15-1.ogg) | CS09 18.00 s |
| P15-2 | Captain | am_michael, lowered | [2.57 s](voice/P15-2.ogg) | CS09 26.00 s |
| P16-1 | Captain | am_michael, lowered | [6.45 s](voice/P16-1.ogg) | Hilt impact |

For optional regeneration, place tokenizer.json, onnx/model_quantized.onnx and voices/{af_heart,am_michael}.bin from the ONNX distribution directly in tmp/kokoro using just the filenames. Run `python story/render-opening.py` with NumPy, ONNX Runtime and FFmpeg. The [recipe](render-opening.py) records pronunciations, speed, normalization and encoding. These are first takes for review.

- Quantized model SHA-256 — FBAE9257E1E05FFC727E951EF9B9C98418E6D79F1C9B6B13BD59F5C9028A1478
- af_heart — D583CCFF3CDCA2F7FAE535CB998AC07E9FCB90F09737B9A41FA2734EC44A8F0B
- am_michael — 1D1F21DD8DA39C30705CD4C75D039D265E9BC4A2A93ED09BC9E1B1225EB95BA1

The [archived build](../output/story-v03/index.html) and [Git snapshot](../output/story-v03/status.txt) preserve the earlier story. The pre-jam baseline includes the practice character, movement, spell clips and practice audio. Earlier jam work supplies the [Tripo wolf rig](../assets/characters/wolf/wolf-rig.glb), [environment kits](../assets/environment/README.md), bridge and encounter. Stage 3.7 reuses the [English storyboard art](../docs/storyboard/gerhana/index.html) and adds the campaign, delivery pipeline, timed opening, AI takes and integration tests. Reconcile the final ledger against the original pre-jam record before publishing.


**5E / Campaign V09** - [Play](../output/builds/campaign-v09.html) / [Frames from the films](../output/previews/campaign-v09.jpg) / [Changes and checks](../docs/environment/campaign-v09.md). The five films remade with recorded motion and real assets, and full screen. Private review.

**5D / Campaign V08** - [Play](../output/builds/campaign-v08.html) / [Health bars](../output/previews/campaign-v08.jpg) / [Changes and checks](../docs/environment/campaign-v08.md). A health bar above every enemy. Private review.

**5D / Campaign V07** - [Play](../output/builds/campaign-v07.html) / [Six places between the chapters](../output/previews/campaign-v07.jpg) / [Changes and checks](../docs/environment/campaign-v07.md). No stop between chapters, a walk into the arena. Private review.

**5D / Campaign V06** - [Play](../output/builds/campaign-v06.html) / [Eleven new enemies](../output/previews/campaign-v06.jpg) / [Changes and checks](../docs/environment/campaign-v06.md). At most two monsters alive at once. Private review.

**5E / Campaign V05** - [Play](../output/builds/campaign-v05.html) / [Film frames, spoilers](../output/previews/campaign-v05.jpg) / [Films, voices and checks](../docs/environment/campaign-v05.md). Five films, 190 seconds, and 23 English lines. Private review.

**5D / Campaign V04** - [Play](../output/builds/campaign-v04.html) / [Six passages](../output/previews/campaign-v04.jpg) / [Changes and checks](../docs/environment/campaign-v04.md). Connected maps, no black screen between chapters. Private review.

**5D / Campaign V02** - [Play](../output/builds/campaign-v02.html) / [Mountain Pass](../output/previews/campaign-v02.jpg) / [Changes and checks](../docs/environment/campaign-v02.md). Wider pass, solid walls. Private review.

**5D / Campaign V01** - [Play](../output/builds/campaign-v01.html) / [Frames with spoilers](../output/previews/campaign-v01.jpg) / [Tests and build](../docs/environment/campaign-v01.md). G01-G07 as one story with 250 HP and one save. Private review. First-player pacing open.

**5D / G07 - The Final Escape V01** - [Play](../output/builds/the-escape-v01.html) / [Frames with spoilers](../output/previews/the-escape-v01.html) / [Tests and build](../docs/environment/the-escape-v01.md). Standalone private review, 250 HP.

**5D / G06 · The Hollow Guardian V01** — [Play](../output/builds/hollow-guardian-v01.html) / [Frames](../output/previews/hollow-guardian-v01.html) / [Tests and build](../docs/environment/hollow-guardian-v01.md). Guardian V2, optional wrist stagger, two calls and the ring finisher. Zafu has 250 HP. Private standalone review. First-run pacing remains open.

**Mirror Hall V05** - [Play](../output/builds/mirror-hall-v05.html) / [Review](../output/previews/mirror-hall-v05.html) / [Rig, credits and performance](../docs/environment/mirror-hall-v05.md). Caged wolf with five retargeted Soresa clips. Private review.

**G01 V11** - [The Silent Village](../output/builds/silent-village-v11.html) · [Staged 10-second preview](../output/previews/village-release-v01.mp4). Each cursed villager has 42 HP. At zero, smoke rises and the villager collapses, breathes and stays down until reset. Both can still be bypassed. A [Quaternius civilian](../assets/characters/village-cast/README.md) watches from the shutter. Walking and sprinting remain silent. Private review only while combat audio rights are unresolved.
## Sound Room V3

Run `python -I story/build-voice-room.py` with FFmpeg available. Keep the four vendor ZIPs locally as `tmp/5d/voice-1.zip` through `voice-4.zip`, in this order.

1. [Nox Sound](https://nox-sound-design.itch.io/essentials-series-sfx-nox-sound) - Voices Essentials only, CC0.
2. [N0sSyndrome](https://n0ssyndrome.itch.io/rpg-voice-pack) - RPG Voice Pack, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), re-recorded and legacy takes.
3. [John](https://johncarroll.itch.io/warrior-voice-pack) - Warrior Voice Pack.
4. [Marti Topmade](https://topmademarti.itch.io/female-combat-voice-pack-free-version) - Female Combat Voice Pack free sample. Credit Marti Topmade. Do not redistribute recordings.

The private player embeds mono MP3 previews, categorized from source filenames. Never publish the player or source packs. A shared take retains one ID across suggested roles. Save favorites on a character tab for role-specific picks, then copy them to text. Browser storage availability varies on local files.
