# The Hollow Guardian · G06

## Target card before the first build

Player in third person faces the two-handed threat of the legged Guardian V2. Mirror Hall V07 sets the visible benchmark for the hero, layered stone arches, contact shadows, small brass accents, cool wet paving, amber fire and clear combat tells. Gothic dark fantasy owns space and lighting. Use the existing stylized actors and motion timing. A ruptured eclipse over a sunken rotunda replaces the mirrors. Keep the cyan blade clear against iron, separate orange hot wrists from gold release pulses, preserve open floor between the player and fists, and frame the whole vault and landing. Avoid flat warning decals.

Standalone 5D chapter, English, private review, no changes to the campaign release. Keep 250 HP, normal attack victory with either or no wrist, muted recovery after missed pulses or last strike, no damage in CS04. Assumption for the old fist concept with an armed Guardian: alternate the free fist and the hook hand. Keep the existing 5A.1 source motions.

Lock the first playable pass at 1280 × 720, Three.js 51° vertical, exposure 1, native internal resolution, seed 904. Compare the first engagement and a close oblique enraged sweep with the HUD. Record transforms and time from the harness. Also inspect CS04, impact, pulses, vault and breach. Free movement and cuts preclude pixel similarity to Mirror Hall. Use editorial self-review with the six standard weights, 85 minimum and 3 per dimension, at most four corrections. Required checks: clear attack and route, G06 recovery, stable offline play, Intel UHD at least 30 FPS and p95 at most 42 ms. Aim toward Mirror Hall's 60 FPS. RTX 3050 1080p requires separate hardware. Time a scripted run separately from first-time player pacing.

## Delivery

[Play the standalone review](../../output/builds/hollow-guardian-v01.html) · [Compare actual frames](../../output/previews/hollow-guardian-v01.html) · [Storyboard](../storyboard/gerhana/alur.md) · [Legacy character notes](../karakter/guardian.md)

Chapter 6 opens on the sanctuary side of the G05 handoff. Enter skips the 20-second awakening. The duel starts at 250 HP with a safe opening. The armed giant uses a left fist, hook cleave, interruptible windups, low sweeps, an enraged return and a fracture lane. Jump a low sweep, parry a strike or move sideways across the cracks. After impact, approach the lit flank in melee range for bonus stagger. This checks side, window and distance, not mesh collisions. Body hits work throughout the fight. E orders a companion rush and R spends a full meter. Release J or LMB for both gold pulses. Movement stays available. Attack once on the opening to plunge through the ring. Follow Lyra across the broken altar to The Escape. The next chapter is outside this review build.

Checkpoint names are Guardian, Eclipse and Broken Altar. Existing campaign and Mirror Hall saves use other keys. The G06 key is zafu.chapter.v5.guardian.1. Boss HP is 6200, enraged threshold 3100. Continue restores Zafu to 250 HP. No projectile or crystal lock. Labels, captions and controls use English. The Lyra lines are subtitles. The two calls reuse the Silent Village signal timing per cue.

## Evidence and open questions

Self-review under Redscale Graphic 2.2. Same player-camera transforms per pass, recorded in tmp/5d/guardian-N/views.json. Primary eye (0.55, 3.329, 11.042) at 1 s, stress eye (-1.337, 3.329, 5.884) at 4 s. The stress pose is staged. The live series is a separate renderer-only capture from an input simulation. Images in the gallery are compressed for review. Local runner input is tmp/5d/guardian-review.json. No blind review or pixel similarity claim.

| Pass | Read / form / surface / light / space / intent | Score | Observation |
| --- | --- | ---: | --- |
| 0 | 3 / 2 / 3 / 3 / 2 / 3 | 67.5 | Missing Lyra hand socket corrected before first successful render. Void in the flank wall and floating cuffs. |
| 1 | 3 / 3 / 3 / 3 / 3 / 3 | 75 | Closed wall, seated cuffs, reframed tether, spaced companion. High bracer missed the pin. |
| 2 | 3 / 4 / 3 / 3 / 3 / 4 | 83.75 | Guided the free arm, moved ring toward plunge, kept landing in frame. Reverse blade overlapped torch. |
| 3 | 4 / 4 / 3 / 3 / 3 / 4 | 88.75 | PASS. Hot edge and particles travel with reverse sword. Lyra runs on release. Some shimmer on thin floor lines, dark horn tips and occasional cropped companion during fast turns. |

| Scene | FPS | p95 ms | Draw calls |
| --- | ---: | ---: | ---: |
| Awakening | 91.6 | 14.0 | 112 |
| Duel | 79.3 | 14.1 | 116 |
| Eclipse | 79.8 | 14.1 | 117 |
| Breach | 87.9 | 14.1 | 86 |

Chrome offline, Intel UHD D3D11, 1280 × 720. Short samples of 180 frame intervals after warmup, no laptop thermal soak or RTX test. The game caps internal size at 1280 × 720 and can reduce scale under sustained load. V07 Captain measured 60.4 FPS in its separate test. The encounters differ. The automated full run reached The Escape in 134.33 simulation seconds including CS04. Human first-run target of five minutes remains unverified.

G06 passed body only, left only and right only, separate missed pulses, missed finisher, movement, attack lanes, muted simulation, safe playback and skip, death and retry. Browser tests covered the complete route, 72 yaw samples, offline production pause, skip, reload, movement and attack. Regression suites for Spirit Blade and Mirror Hall passed.

## Rebuild and provenance

The source uses the [Guardian rig](../../assets/characters/guardian/README.md), existing 5A.1 retargeted sword motion, [spirit blades and village textures](../../assets/environment/README.md), Lyra with Quaternius UAL, and the white companion with Quaternius and Soresa animation. Keep the game credits and original license records. The same private review restrictions as [Mirror Hall](mirror-hall-v03.md) apply to existing AMVs-derived samples. Do not publish the bundle or distribute standalone motion data.

Use the existing prototype dependencies, local Chrome, Python with Pillow, and the previously prepared tmp/5b1/poses.bin, tmp/5d village beds, voices and AMVs inputs. Run from the repository root. Browser tests share a temporary HTML and must run sequentially. Preserve pass 0 and 3 captures for the gallery. Use a new index for subsequent audits.

```powershell
node story/build-hollow-guardian.cjs
node story/test-sanctuary.mjs
node story/check-hollow-guardian.cjs 3
node story/bench-hollow-guardian.cjs 3
node story/play-hollow-guardian.cjs 3
python story/preview-hollow-guardian.py
```

Standalone review HTML, 13,473,955 bytes. SHA-256 A8D1F6E6FC48D3A76928EC02BCE57FC88BFB74738EF3AC85B346F86917764FC6.
