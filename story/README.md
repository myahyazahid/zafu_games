# ZAFU · Wild Odyssey — Stage 4G

[Play the English story build](release/index.html) · [Download the HTML5 ZIP](../output/Zafu-v04.zip) · [Size report](size-report.json) · [Roadmap](../docs/TAHAPAN.md)

Open release/index.html in a WebGL 2 desktop browser. Keep the chapters and shared directories beside it. The old story/index.html path forwards to this entry. Extract the ZIP before playing locally. No runtime service, voice API or network access is needed. Always use the same browser and origin for resume tests.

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
