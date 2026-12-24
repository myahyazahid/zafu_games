# G07 · The Final Escape

## Target card before implementation

A third-person player races the broken causeway with Lyra and the wolf, dodges or fights Pursuing Shadows, pulls her up once and returns to the ridge. Guardian V01 establishes warm metal against cool stone, colored weapon trails, layered arches, grounded motion and legible floor space. Preserve those relationships with an original collapsing bridge. Gothic dark fantasy controls the sanctuary architecture. Cinematic nature controls the dawn vista. The warm lane should lead past the darkness, the hand contact should remain framed, the broken bell should read against the valley, and one violet eye should interrupt the quiet.

Scope is a standalone English 5D review with the G06 controls, 250 HP and chapter-specific persistence. Aim for Guardian's 88.75 editorial score with the same six weights and a minimum of 3 per dimension. Baseline plus up to four repairs. Required checks are playable fight and bypass, safe retry, one rescue, completion before the film, both credits paths, no unrequested restart and Intel UHD 720p above 30 FPS with p95 at most 42 ms. Target smooth 60 FPS where feasible.

Record real Chrome D3D11 camera transform, seed 904, 51 degree vertical lens, exposure 1, native 1280 by 720. Fix the first playable causeway view and an oblique shadow attack with a gap visible. Include moving frames, hands and ending shots. Use editorial review for distinct scenes with moving actors and no stable cross-scene pixel anchor. Compare playthrough timing with the intended 140 seconds of play and 40 seconds of CS05 separately. RTX and new-player timings require separate testing.


## Review build

[Play offline](../../output/builds/the-escape-v01.html) · [22 frames including ending spoilers](../../output/previews/the-escape-v01.html)

Open the 9,984,302-byte HTML in Chrome or Edge. Click Run the span. Use WASD, hold C and press Space at the gold lip. Dodge with Shift. J or left click attacks, K or right click parries. Q binds, E sends the wolf, R activates Eclipse. Move close to Lyra after the third gap and press F once. Continue to the ridge. Enter skips the 40-second ending. Escape pauses play. M toggles sound.

This standalone chapter leaves the campaign and G06 intact. It uses the private combat sound pack from AMVs and the existing village audio. Keep private pending audio clearance. English captions carry the new dialogue. The chapter has no new dialogue recordings. The credits list the source packs. Measure the combined campaign separately against 60 MB.

## Gameplay and continuity

- Follow a 506-unit route. Ground breaks behind the furthest advance, so the player can fight without an independent death timer. Three full gaps and two missing lanes interrupt the run. Twelve ambush triggers alternate sides with up to two active enemies. Players can bypass every kill.
- Reuse Spirit Blade, the rigged wolf and the existing animation clips. Zafu starts and retries with 250 HP. The seven starts run from Broken Altar through Together. A fall returns to the latest arch. The protected 3.56-second pull hands off to Together. The grip uses paired anchors on the hand and forearm rigs, with an estimated palm for Lyra. Anchor alignment cannot guarantee collision-free fingers.
- The ridge writes complete once to zafu.chapter.v5.escape.1 before CS05. Checkpoints are local to this browser and build. The film follows the trio home, holds on the broken bell and finishes on Lyra’s eye. Watch through credits or skip, return to title, then view credits or confirm a restart.
- Scripted combat reached the ridge in 99.1 seconds with 115 HP, 139.1 including the ending. Sprint bypass took 75.1 plus 40. Both are faster than the 180-second plan. Measure human first-run pacing before lengthening the route.

## Review and performance

Redscale Graphic 2.2 editorial scores used the 20/15/15/15/15/20 weights. The integer gate was 89. This is a self-review of playability and art direction. It does not measure similarity to another game or establish player preference.

| Pass | Score | Evidence |
|---|---:|---|
| 0 | 57.5 | Knee obscured the grip. The eye mark landed on the shoulder. |
| 1 | 71.25 | Corrected skinned eye coordinates. Hair still covered the hand. |
| 2 | 80 | Grip clear through the pull. Dark pursuer at the edge. |
| 3 | 85 | Spectral fringe, ribbed arches, cottage beams. One rescue run fell to 11.8 FPS and a repeat reached 79.3. Cause unresolved. |
| 4 | 92.5 | Extended supports, separated ally and sword, held static shadows and culled the distant village during the pull. Grades 4/3/3/4/4/4. Repeating posts, simple trees and flat cut edges remain visible. |

Intel UHD Graphics 0x468B, Chrome ANGLE D3D11, 1280 × 720. Each run samples 180 rendered frame intervals per view after warmup. Bounded geometry batches, two enemy slots and a lower resolution fallback limit sustained cost.

| View | FPS, two runs | Worst p95 ms | Draw calls |
|---|---|---:|---:|
| Approach | 66.1 / 66.6 | 21 | 64 |
| Pursuit | 66.6 / 66.0 | 21 | 66 |
| Pull | 98.6 / 94.6 | 14.1 | 50 |
| Ridge | 95.3 / 100.5 | 14 | 41 |

The two final samples cleared the laptop gate. Longer thermal runs, RTX and human combat review remain open. Guardian duel was faster at 79.3 FPS on the prior benchmark. The visual target and frame-rate comparison are separate.

## Reproduce from repository root

Use the existing prototype Node dependencies, Chrome, Python and Pillow. Preserve local runtime assets, the wolf poses in tmp/5b1, village packs in tmp/5d and the private AMVs inputs. Run the checks sequentially as they share one test HTML.

```text
node story/test-sanctuary.mjs
node story/test-escape-route.mjs
node story/check-the-escape.cjs 4
node story/bench-the-escape.cjs 4
node story/play-the-escape.cjs 4
node story/build-the-escape.cjs
python story/preview-the-escape.py
```

The gallery also uses the original pass 0 primary and stress captures in tmp/5d/escape-0. The review JSON and numbered evidence sets are local in tmp/5d. Camera positions were (1.170,3.080,511.004) and (-0.820,3.118,409.951) at two seconds. The continuous test covered 56 paired grip samples, repeated F, one completion, reload, credits and cancel restart. Browser checks included 72 camera angles, retry, audio readiness and offline production controls. The production smoke seeded Together for the final sprint. The separate instrumented run traversed the entire route.
