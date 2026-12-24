# Archive · v0.5 / 10d7307

Historical production notes. Links to live files follow current revisions. [Active roadmap](TAHAPAN.md).

# ZAFU · Wild Odyssey · Production roadmap

[Requirements](PRD.md) · [Review board](storyboard/gerhana/index.html) · [Action and dialogue](storyboard/gerhana/alur.md) · [Playable status](STATUS.md) · [Previous plan](tahapan-v04.md)

**[5B.2 playable separately](../output/builds/spirit-blade-v07.html).** Stage 4G remains the playable v0.4 baseline. Campaign conversion is pending. Keep the playable package, source artwork, recordings and old save data available for comparison. Test the new combat before converting any chapter.

## 5A — Spirit Blade prototype

- [x] Record frame times, controls and camera behavior on the same laptop, resolution and quality settings used for each comparison. Capture a small group and one large sweeping enemy in an isolated test arena.
- [x] Build advancing cuts, lift, aerial pursuit, one air dodge and plunge. Add parry, counter, dodge cancellation and camera recovery. Compare a hit, a miss and a wall collision at 30 and 60 FPS.
- [x] Add Crescent Blade, Root Bind and Eclipse Awakening. Move targeting to Tab and retire conflicting prompts. Tune the proposed 70/30 sword and magic mix with recorded runs.
- [x] Review C01–C03 and G12. A player must be able to read a sweep, clear it and land a counter under pressure. If the laptop regresses, reduce effects and retest before raising visual detail or rolling out combat.

### Prototype evidence

[Play the trial](../output/builds/spirit-blade-v03.html) · [Controls and reproduction](../story/README.md#stage-5a--spirit-blade)

C01–C03 automated runs sampled input at 30 and 60 FPS against a 120 Hz simulation. The five contacts landed at 108, 383, 717, 1033 and 1442 ms of simulation time excluding impact stops. Tests cover misses, cancellation, target changes, rim contact, single-hit accounting, jumping a sweep, one air dodge, plunge, parry, perfect dodge, cooldowns and resource use. Both encounters were won without Awakening. A scripted mixed opener used eight cuts and three casts. This demonstrates affordability, not player preference.

The Guardian accelerates at half health. A red sky, ember cracks, faster heartbeat and shorter tells announce the phase. The rim camera was widened after clipping the player. Nearby enemies fade between the lens and the actor. The offline smoke test covers launch, pause, resume, reduced motion, sound, quality and arena changes. Trial v03 uses a 20-joint Guardian V2, independent sentinel skeletons and both [licensed weapons](../assets/environment/spirit-blade/README.md). A 100-frame grip test verified all three weapon origins within 0.1 mm of GripR. The build is 9,412,335 bytes. Review the procedural sword poses, perceived difficulty and timing with players before campaign integration.

[V2 and V3 motion comparison](../output/previews/spirit-blade-motion-v03.mp4) · 60 FPS scripted replay and half-speed repeat. V3 uses a hand-mounted sword, two-link arm and leg poses, attack-specific turns, continuous recovery into the next strike and a trail sampled at 120 Hz. The Guardian shifts weight before the swing and follows through with its wrist and torso. In the opening cut, peak hand displacement relative to the pelvis rose from 0.55 to 0.92 m. During the Guardian sweep the corresponding measure rose from 3.18 to 4.34 m. These are motion ranges, not quality scores.

**G12 subset.** Chrome headless, ANGLE D3D11 Intel UHD, 300 measured animation frames per row after 60 warm-up frames, one pixel readback every tenth frame. The effects-off comparison omits motes, sparks and dynamic attack light at the same resolution. Auto switches to Economy after two slow windows. Timings are short browser samples. RTX 3050 Laptop, sustained thermal load and campaign locations remain unverified.

| Resolution | Encounter | Effects | Mean FPS | p95 ms |
| --- | --- | --- | ---: | ---: |
| 1280 | Guardian | Lean | 143.5 | 7.3 |
| 1280 | Guardian | Full | 144 | 7.2 |
| 1280 | Three sentinels | Lean | 144 | 7.3 |
| 1280 | Three sentinels | Full | 143.5 | 7.2 |
| 1920 | Guardian | Lean | 114.3 | 21.1 |
| 1920 | Guardian | Full | 118.4 | 20.9 |
| 1920 | Three sentinels | Lean | 102.1 | 34.7 |
| 1920 | Three sentinels | Full | 101.9 | 34.9 |

## 5A.1 — Quaternius and Mixamo

[Play V4](../output/builds/spirit-blade-v04.html) · [V3 and V4 replay](../output/previews/spirit-blade-motion-v04.mp4) · [Animation sources](../story/README.md#animation-sources)

- [x] Fit sword strikes, guard, counter and hit reactions to the existing skeletons. Retain input buffering and the 120 Hz combat clock. The launch and plunge combine retimed sword actions with jump poses and gameplay movement.
- [x] Give the Guardian a heavy sweep, cleave and second-phase jumping strike. Match the wrist to the attack lane and floor. The lowest sampled tip heights during the two cleaves were 0.219 and 0.200 m. Both dealt 19 damage. Opening hand travel relative to the hips measured 0.95 m for Zafu and 4.28 m for the Guardian sweep.
- [x] Pass 30/60 FPS combat checks and offline input tests. The 9,600,763-byte HTML runs independently of 4G. The silent review shows the same five seconds at normal and half speed followed by a two-second V4 jump.

Chrome headless on Intel UHD, same short test as 5A. An early 720p run dropped to about 21/15 FPS for duel/group. The cause is unknown. Repeated comparisons recovered. The final 1080p group still has uneven frame delivery. Prefer 720p with Auto on this laptop. Extended sessions, campaign scenes and RTX remain untested.

| Resolution | Encounter | Lean FPS / p95 ms | Full FPS / p95 ms |
| --- | --- | ---: | ---: |
| 720p | Guardian | 142.6 / 7.2 | 142.6 / 7.3 |
| 720p | Three sentinels | 120.4 / 14.0 | 132.9 / 7.3 |
| 1080p | Guardian | 120.0 / 20.8 | 122.1 / 20.8 |
| 1080p | Three sentinels | 101.7 / 34.8 | 103.1 / 34.7 |

## 5B — Enemies and the wolf

- [x] Schedule pursuit, flanks, tells and recovery. Test a melee threat plus a ranged threat with sound off. Provide safe recovery after a miss.
- [x] Replace crystal objectives with the direct hunt. Animate pounce, double rake, charge, exhaustion and recognition. Test simultaneous final hits, loss, retry and companion recovery at a blocked doorway.
- [x] Validate one bond, one pendant transfer and one Wolf Dash unlock in G02. Review companion follow-up timing before considering free transformation.

### 5B trial results

[Play The Cursed Hunt](../output/builds/spirit-blade-v05.html) · [Recorded run](../output/previews/wolf-combat-v05.mp4) · [Controls](../story/README.md#stage-5b--the-cursed-hunt)

Standalone arena, 11,072,504 bytes. The Stalker closes from the side while the caster retreats and fires down a fixed lane. Both reuse the Guardian rig. The wolf uses its original skeleton with procedural shoulder, paw and neck poses. At zero curse it survives at one HP. Two whistles, a bow and one crescent transfer lead into the last fight. The companion can stagger or bring a target to one HP. Zafu lands the finisher. Free transformation remains deferred.

The automated runs at 30 and 60 FPS finished with 88 HP in 19.34 and 18.91 simulation seconds. These are scripted timings for an isolated test. Defeat, fresh restart, a simultaneous lethal exchange, missed pounce recovery, a simulated blocked doorway, single pendant ownership, one unlock, synchronized strike and player-only finishing blow passed. The companion commits after 320 ms automatically or 340 ms with E. The final 5D route must supply real doorway collision and campaign persistence.

Visual self-review at 720p against the silent combat brief scored 85/100 after one correction. Initial centered framing hid the wolf during the transfer and a side attack showed a rear warning. The offset view and directional warnings corrected both. Ranged silhouette and bright hit flashes still need polish. The new [wolf replay](../output/previews/wolf-combat-v05.mp4) uses scripted inputs with manual Tab targeting. The previous [floor cue version](../output/previews/cursed-hunt-v05.mp4) is archived. The Hunt now uses shoulder drop, a paw scrape and alternating swipes in place of red ground markers. Lunges commit to a heading, stop on hit and recover longer on misses. The wolf bounds sideways when crowded.

| Full effects · Intel UHD Chrome | 720p FPS / p95 ms | 1080p FPS / p95 ms |
| --- | ---: | ---: |
| Ambush | 144 / 7.3 | 116.5 / 20.9 |
| Wolf | 143.1 / 7.3 | 131.3 / 13.9 |
| Companion | 144 / 7.3 | 120.7 / 20.9 |

300 measured browser frames after 60 warm-up frames per phase. Performance tests replenish health to hold each scene. Use Auto at 720p on this laptop. Sustained load and the full forest are unverified.

## 5B.1 — Wolf rig and combat

[Play V6](../output/builds/spirit-blade-v06.html) · [Combat replay](../output/previews/wolf-combat-v06.mp4) · [Rebuild](../story/README.md#wolf-motion)

- [x] Keep the existing Tripo mesh. Add spine, chest, shoulders and a limited jaw to the separate trial rig. Blend six Quaternius clips and three Soresa clips with runtime paw placement, recoil and alternating swipes.
- [x] Close a widening gap with a lunge, drive forward into close attacks and recover sooner after a hit. Preserve the committed direction, a longer opening on a miss, free retreat and the recognition handoff. Scripted 30 and 60 FPS runs finished with 100 HP in 19.58 and 18.47 simulation seconds.
- [x] Review front and side attacks at 720p. The first jump held the head too high. Lowered the muzzle and shoulders. Corrected a 0.138 m ankle clearance during recovery. With three attack patterns the lowest ankle returned to its standing height and reached 0.585 m above rest during the jump. This measures joints rather than mesh clipping. Closed muzzle geometry still limits jaw opening.
- [x] Test offline controls and repeat the 5B Chrome Intel UHD benchmark with full effects. Short runs only, 300 measured frames per row. No campaign performance claim.

| Encounter | 720p FPS / p95 ms | 1080p FPS / p95 ms |
| --- | ---: | ---: |
| Ambush | 144 / 7.3 | 116.1 / 21.0 |
| Wolf | 144 / 7.3 | 130.6 / 13.9 |
| Companion | 144.1 / 7.4 | 120 / 20.8 |

The single HTML is 11,108,496 bytes. V5 and the 4G campaign remain available. The silent recording uses scripted controls with manual camera lock.

## 5B.2 — Ash Sentinels

[Play V7](../output/builds/spirit-blade-v07.html) · [Scripted replay](../output/previews/ash-sentinels-v07.mp4) · [Guard assets and license](../assets/characters/ash-guard/README.md)

- [x] Replace miniature Guardians in Ash Sentinels and The Cursed Hunt with three KayKit skeletons. Use a sword, shield, axe and crossbow. Schedule a single committed attack while others circle or reload. Keep retreat free and ground warning decals out of these encounters.
- [x] Blend movement, hits and falls, add pushback, tune the camera and check the six attacks. The initial crossbow faced sideways, the sweep passed early and death froze at victory. Corrected the grip axis, contact samples and recovery clock. The first ambush now waits for the collapse before the wolf appears.
- [x] Prepare a [Captain motion template](../assets/characters/captain/README.md) with 65 bones and nine actions. Model fitting and tests of the skinned Captain still require the owner's Tripo GLB. Captain is absent from V7.
- [x] Test 30 and 60 FPS. The three-enemy run ended with 64 HP in 8.13 and 8.11 simulation seconds. The hunt reached the companion finish in 20.62 and 20.57 seconds. These are scripted tests. The silent ten-second replay uses Tab and an initial delay. Old combat, grounded retreat, weapon sockets, offline controls and wolf recovery retested.

Chrome headless on Intel UHD, 300 measured frames after 60 warm-up frames, full effects. Package size 12,046,236 bytes. The group used 31 draws in the last sample. Avoid interpreting averages as sustained rates. The 1080p tail is uneven. Prefer Economy at 720p on this device. Auto stayed at 1080p on a short normal run and dropped to 720p when test frames were deliberately delayed.

| Encounter | 720p FPS / p95 ms | 1080p FPS / p95 ms |
| --- | ---: | ---: |
| Ash Sentinels | 135.4 / 13.8 | 83.4 / 41.7 |
| Guardian | 110.5 / 20.9 | 89.8 / 41.7 |

## 5C — Travel, saves and physical actions

- [x] Block out all six approaches from the PRD. Hide adjoining arenas at walking, jump and aerial camera heights. Measure loading, retreat and memory reclamation in M01 before dressing the routes.
- [x] Isolate saves from v1–v3. Restore safe grounded checkpoints and story flags, test unavailable storage and rehearse interrupted transitions in G10.
- [x] Remove obsolete prompts, quest flags, hints and collision gates together. For both F actions, align the hands, play contact and release, then restore control. Run I01 before recording final cameras.

[Playable 5C blockout](../output/builds/journey-v01.html) · [Captures](../output/previews/journey-v01.jpg) · [M01, I01 and G10 evidence and commands](../story/README.md#5c--the-crossing). Verified in isolation. Repeat with combat and final art in 5D.

## 5D — Convert the campaign in order

[Campaign V09](../output/builds/campaign-v09.html) remakes the five films of 5E and adds full screen. [What changed](environment/campaign-v09.md). [Campaign V08](../output/builds/campaign-v08.html) adds a health bar above every enemy. [What changed](environment/campaign-v08.md). [Campaign V07](../output/builds/campaign-v07.html) joins the chapters without a stop, through six different places, and adds the walk into the arena. [What changed](environment/campaign-v07.md). [Campaign V06](../output/builds/campaign-v06.html) adds eleven guest enemies, at most two alive at once. [Enemies and entrances](environment/campaign-v06.md). [Campaign V05](../output/builds/campaign-v05.html) adds the five films and 23 voiced lines of 5E. [Films and voices](environment/campaign-v05.md). [Campaign V04](../output/builds/campaign-v04.html) joins G01–G07 with one save and 250 HP. [Tests, build and open items](environment/campaign-v01.md). First-player pacing remains open.

Build each chapter with its connecting route. Check its single objective, enemy pressure, recovery and exit before moving on. Time each first run against the [pacing table](PRD.md#first-run-pacing).

| Test | Arena | Playable milestone |
| --- | --- | --- |
| G01 | [Village review build](../output/builds/silent-village-v01.html) · [G01 passed, pacing open](environment/silent-village-v01.md) | Survive the attack and take either exit. Remove the inspection and key chain. Preserve nonlethal routes. |
| G02 | [Whispering Forest](../output/builds/whispering-forest-v01.html) · [Review ready, pacing open](environment/whispering-forest-v01.md) | Let the player track, duel and recognize the wolf in continuous play. |
| G03 | [The Forbidden Ruins](../output/builds/forbidden-ruins-v01.html) / [Review ready, pacing open](environment/forbidden-ruins-v01.md) | Cross under fire with Wolf Dash. Remove the puzzle and record locks. |
| G04 | [Prison](environment/the-prisoner-v01.md) | Fight to Lyra and release her with one animated action. Keep the pendant consistent across the reunion. |
| G05 | [Betrayal](environment/mirror-hall-v01.md) | Reveal both truths and fight the Captain. Allow victory without a mandatory spell. |
| G06 | [Guardian](environment/hollow-guardian-v01.md) | [Standalone review](../output/builds/hollow-guardian-v01.html). Body or either wrist, missed pulses, repeatable finisher and crossing passed. First-run pacing open. |
| G07 | [Escape V01](environment/the-escape-v01.md) (standalone review) | Evade pursuers, pull Lyra up and reach the ridge. Check fall recovery and one completion event. |

## 5E — Cinematic production and English audio

- [ ] Lock an animatic against the 24 [review beats](storyboard/gerhana/index.html). Budget 190 seconds. Use continuous character motion, staged camera moves, synchronized sound and a playable handoff. The paintings are composition references only.
- [ ] Reconcile the [23 proposed takes](storyboard/gerhana/voice-v05.csv) with the old recordings. Record changed lines after timing review. Check caption duration, silent playback, audio levels and speaker identity.
- [ ] Verify G08–G09. Watch, skip, pause, lose focus and reload each film. Restore the same world state and objective in every case.

| v0.4 material | v0.5 edit | Budget |
| --- | --- | ---: |
| 01 | CS01 · Recut the 90-second opening source | 60 s |
| 02–05 | Stage the chase, recognition and route in play | Live |
| 06–07 | CS02 · Reunion | 25 s |
| 08–09 | CS03 · Betrayal | 45 s |
| 10 | CS04 · Awakening | 20 s |
| 11–12 | Keep the climax and escape under player control | Live |
| 13–14 | CS05 · Ending | 40 s |

## 6 — Verification and optimization

- [ ] Repeat C01–C03, M01, I01 and G01–G10 on the integrated build. Log version, device, quality, inputs, expected and observed results and the evidence path.
- [ ] G11–G12. Check ZIP and extracted builds against 60 MB each, initial payload against 15 MB and skipped cold start against 10 seconds at 20 Mbps. Measure frame times on both laptop targets. Record peak transition cost separately.
- [ ] G13. Run five uncoached first plays. Require four unaided finishes and a 20–30 minute median for finishers. Track skips, retries and confusing prompts. Adjust encounters and travel before adding any objective.

## 7 — Release review

- [ ] G14. Verify the current jam requirements, embedding, focus, audio unlock, rights, credits, AI disclosure and changes from the baseline. Retest the exact final package.
- [ ] Attach size, hardware and playtest results to the handoff. Obtain owner approval before publishing.

## Historical evidence

<details>
<summary>v0.4 milestones through 4G. Test IDs and remaining work here refer to the previous design.</summary>

## Stage 3.7 — Campaign and delivery foundation · Complete

The old build is preserved in [story-v03](../output/story-v03/index.html). Its SHA-256 is `D8007EF108BEC6A6BB496D46B812D519C5C328B33047B84534AF587C35A6DF80`.

- [x] Capture Git status, build hash and byte count. Separate pre-jam assets from new work. The original practice HTML measured 4,839,350 bytes with SHA-256 `DF79BEB91696A6BFA37CCA6273285D073C593AF1D6BE6BC3F266C2267E179469`. The later story prototype measured 10,439,514 bytes. Recheck before comparing.
- [x] Replace the seed route with the seven IDs in the PRD. Implement prerequisite flags, companion anchors, checkpoints, journal, local timing and v3 save validation. Show the legacy campaign notice. No debug chapter controls in the release.
- [x] Extract every string into an English catalog. Include title, HTML language, load failures, interaction verbs, tooltips, accessibility labels, prompts, pause, storage warnings and credits. Remove all legacy objective fallbacks.
- [x] Split the bundle into shared assets and chapter packs. Add a reproducible size report by directory, archive, extracted total and first-load requests. Enforce the PRD gates before adding new assets.
- [x] Build one complete opening sample. Combine CS01 comic layers with a 3D camera handoff, a licensed English AI take, timed subtitles, optional captions, ducking, pause and skip. Test the no-audio path.
- [x] Connect placeholder encounters through the final credits. Compare save state after playback and skip, including CS09, CS11 and completion. Confirm no mandatory combat is auto-completed.

### Stage 3.7 evidence · 21 December 2026

| Check | Result on the local foundation build |
| --- | --- |
| Route | Browser simulation traversed all seven chapters to credits twice, including one run without storage or audio. Each checkpoint restored in the test harness. A forged prerequisite set was rejected. |
| G08 sample | All 14 scene slots produced identical saved state on natural finish and skip. Pausing froze their clocks. CS09 recorded both memories, CS11 left the E hold to the player, CS13–14 reached credits. Later slots use previews. |
| G10 sample | Production HTML preserved legacy keys, displayed a legacy notice, kept damaged data on cancel and resumed the saved objective after reload. Forest death, bridge falls and a midair pause were exercised separately. |
| CS01 | Opening playback confirmed both English audio clips, subtitles, pause, resume and a no-audio skip. Two of 29 takes rendered. Final voice quality review remains in Stage 5. |
| G11 sample | [Size report](../story/size-report.json). 4,929,690 ZIP bytes, 8,069,692 extracted bytes, 7,100,570 cold body bytes and 7,101,770 transfer bytes. Four startup requests. One local Chromium run at 20 Mbps and 30 ms latency reached control after 7.74 s including automatic skip. |
| Distribution | Ten files matched the ZIP byte for byte. No test fixture in the package. ZIP SHA-256 `653D8C28AE484595A9DA401A01339B6B9B96208CDFEF424996CCEEC5B9A58AB9`. |
| Remaining | Final mechanics and models, full cinematics, voice review, hardware performance, uncoached playtime and itch.io embedding are unverified. The budget applies again after each content addition. |

**Stage 4A handoff.** Replace village markers with the burned ridge, outward door hinges, kitchen key, physical cart and villagers. Test the route without harming a villager and remeasure startup.

## Stage 3.8 — The Last Ride Home

[Shot viewer](storyboard/gerhana/cs01-refs/index.html) · [Production kit](../output/ZAFU-CS01-References.zip) · [90-second script](storyboard/gerhana/opening-film.md)

- [x] Prepare 18 single-shot reference PNGs, 18 English video prompts, negative prompts, shot timings, a 14-line voice sheet and draft English subtitles. Verify the 90-second timeline at 24 fps.
- [ ] Owner generates CS01-01 through CS01-18. Review the first three clips together before committing to the remaining takes.
- [ ] Assemble the cut, synchronize original English voice recordings and effects, check the final frame against the gameplay camera and measure compressed delivery size.
- [ ] Replace the current 20-second CS01 sample. Retest skip, pause, captions, loading, offline playback and checkpoint parity. Full playback would add 70 seconds to the 27-minute plan. Keep all source references outside the game release.

## Stage 4 — Playable chapters

| Stage | Panels / scenes | Deliverable | Exit |
| --- | --- | --- | --- |
| 4A · Village · Complete | 01–03 / CS01–02 | Burned ridge, outward hinges, key, cart trap, two villagers, whistle cue. | G01 passed. CS01 uses the 20-second sample until Stage 3.8 delivery. |
| 4B · Forest | 04–06 / CS03–04 | Cloth and paired tracks, wolf pursuit, three knots, pendant exchange and crescent door. | G02. Keep both wolf rigs scarf-free. |
| 4C · Ruins | 07–09 / CS05 | Cage clues, rotating rings, spirit scent, unlock and marked leap. | G03. Powers survive reload. |
| 4D · Prison | 10–12 / CS06–07 | Lyra rig, cell lever, sleeve reveal, chalk route, winch and controlled rope shot. | G04. Lyra always reaches the safe anchor. |
| 4E · Mirror | 13–16 / CS08–09 | Captain, mirror selection, two playable clues, flashback, hilt encounter. | G05. The reveal survives a skip and death. |
| 4F · Guardian | 17–21 / CS10–11 | Two wrists, wave, controlled shift, pulse prompt and eclipse ring. | G06. Defeat it with voice and effects muted. |
| 4G · Escape | 22–24 / CS12–14 | Escape arches, rescue, ridge, violet blink, title, credits and restart. | G07. No repeated rescue or reward. |

### Stage 4A evidence · The Silent Village

- [Play the build](../story/release/index.html) · [ZIP](../output/Zafu-v04.zip) · [Size report](../story/size-report.json)
- The live CS02 camera shows the outward hinges and the neighbor closing the shutter. The kitchen key, hanging knot and gate use the existing v3 checkpoint sequence. Villagers can shove Zafu. They take no damage and retreat before the cart closes the side street. The gate plays one bell and two whistles, with a visible cue and a journal entry.
- The offline route test attempts early exits, examines the door, misses the knot, fires with J, resumes after the cart stops and opens the gate. It runs through credits with and without audio and storage. Stage 5 still covers final villager art and voice. Measure uncoached chapter time in G13.
- The [Poly Haven pass](../assets/environment/README.md) adds eight CC0 models and five material sets. The ZIP is 7,334,784 bytes and the extracted build is 12,060,157 bytes. Four cold requests delivered 11,091,035 body bytes and 11,092,235 transfer bytes. Local Chromium at 20 Mbps and 30 ms latency with automatic opening skip reached control in 8.50 seconds. Repeat after the film is integrated.

### Stage 4A.2 · The Silent Village in gameplay

- [Main game](../story/release/index.html) · [Archive](../output/Zafu-v04.zip) · [Manifest](../story/size-report.json)
- The opening starts above the intact village. Zafu returns to the street after the attack. Both states share the procedural trees, detailed shops, bell tower and paving. Fire, ash, broken timbers, darkened windows and the leaning steeple mark the attack. The neighbor and the two-person encounter use articulated villagers.
- Check the hinge from the ridge, the kitchen shelf and the hanging knot from the cart. The route test captures these views under tmp/village-*.jpg. Adaptive graphics can switch to direct rendering under load.
- The archive is 7,483,832 bytes. Extracted files total 11,682,911 bytes. Four cold requests delivered 10,713,789 body bytes. Local Chromium reached the HUD in 9.96 s with automatic skip at 20 Mbps and 30 ms latency. A concurrent browser test pushed this to 14.57 s. Retest on target hardware and after integrating the 90-second opening. The current 20-second opening remains a preview.

### Stage 4A.3 · Village performance and art review

**Candidate on hold.** [Compare the two views](../output/Zafu-4A3-Comparison.html) · [Test procedure](../story/README.md#performance-and-review) · [Play](../story/release/index.html)

- The hinge and hanging knot remain the route cues. Brass lamp frames, paired gable braces, a raised dial, wheel fittings, planted margins, clothing trim and broken sky and lamp highlights were introduced in two visual passes. The separate Cinematic V2 prototype is unchanged.
- Self-review across the entrance and cart views scored 66.25 → 78.75 → **88.75/100**. The final grades out of four were readability 4, form 3, surface 3, light 4, space 3 and intent 4. The dial clears the head and the action prompt clears the boots. Branches and cart surfaces remain angular, some stems look isolated and metal response is limited. Registration failed on the changed lit regions, so these are rubric scores, with no pixel similarity claim. Local evidence is in tmp/4a3, including target.md, rubric.json and p2-rubric.json.
- Hold before a third pass. Overall 90 and individual goals for architecture, materials, plants, reflections, props and UI (90), lighting and atmosphere (92) and villagers (88) remain unapproved. The hooded villager, key, bell and lock also received spot checks in the route captures.
- Chrome 159.0.8154.110, Intel UHD 0x468B, ANGLE D3D11. A visible 1920 × 1080 browser viewport in Auto held 1280 × 720 internally. Each instrumented gameplay camera panned for 6.5 s after 2 s warmup. Entrance and cart respectively averaged 43.0 and 48.2 FPS, with 47.8 and 48.1 median instantaneous FPS and 27.9 and 27.7 ms p95. These are short tests, not certification of sustained play, the forest or RTX 3050.
- Headless diagnostics at 720p started at 18.3 and 19.8 FPS. Optimizing shadow updates and geometry before art reached 44–49 FPS. The first art pass delivered 41–45, the second 41–47. Native 1080p fell to 21–23. One repeat at 720p reached 48.7 ms p95 in the alley. Auto now reacts when over 5% of frames exceed 42 ms across two one-second windows.
- G11 is open. At 20 Mbps and 30 ms latency, two visible Chrome cold starts including skip reached HUD at 12.11 and 12.71 s against 10 s. The menu was available at 4.6–4.7 s and Enter at 7.1–7.2 s. Profile first scene preparation and presentation before increasing detail. Pre-fix ZIP 7,304,901 bytes, extracted 11,459,170 bytes, initial 10,490,048 bytes. All ten files matched the release. ZIP SHA-256 34876DDA51DE9B1BE0744454BFEBAE1D12B27840B5C39C2920AB1DB35FD236D7.
- Route checks cover both storage modes, credits, all checkpoints and all 14 skip comparisons. UI tests cover opening voice, pause and resume, legacy saves, corrupted data and muted playback.

#### Camera and entrance correction

The entrance now remains visible on both sides. The shoulder and camera arm stop at village walls while the central passage stays open. The route test adds five views including two reverse angles, the threshold, inside wall and outside shutter. Both route variants passed. The visible Intel UHD Auto retest at 1920 × 1080 used 1280 × 720 internally and lowered shadow resolution. Entrance 34.9 FPS with 41.3 ms p95, alley 41.5 FPS with 28.3 ms p95. One entrance frame exceeded 50 ms. The ten archive entries matched the release. ZIP 7,305,233 bytes, extracted 11,460,055, initial 10,490,933. SHA-256 2E27880FFC643D708FAB2149B87BAA31DAE784621EA92C04A781554F3C807A1A.

### Stage 4B · The Hunted

[Gameplay comparison and scene frames](../output/previews/forest-v04.html) · [Run the checks](../story/README.md#the-hunted--4b)

- G02 passed. Inspect paired boot and paw prints, follow the gray wolf west and break three pulsing tethers. Cover, damage, death and retry, single pendant ownership, locked early abilities, gate passage, checkpoint recovery and the bridge were tested. Full campaign checks reached credits with and without storage and compared 14 skips. The freed wolf and restored forest now have separate save conditions.
- CS03 (6 seconds) and CS04 (15 seconds) use live cameras with English dialogue. The crescent arch opens after F. Both side walls retract so the path back from the cage stays open. The gray messenger and spirit form remain scarf-free.
- Self-review with the same 51 degree gameplay cameras at 1280 × 720, seed 5823, one second. Scores were 50 baseline, 70 canopy and floor, 75 physical clues, 82.5 lamps and lane clearance, then 91.25 after lantern metalwork, root thorns and ground variation. The p2 return path failed and the first p3 gate capture exposed a detached wall. Both were repaired and retested. Final grades were read 3, form 4, surface 3, lighting 4, space 4 and intent 4. This exceeds the village self-review of 88.75. Some prints are behind the player and the ground pattern still repeats. Local evidence under tmp/4b includes review.json, final-review.json and timing.json in each run directory.
- Visible Chrome on Intel UHD D3D11, two seconds warmup followed by a 6.5 second pan per view. At 720p the approach improved from 34.8 to 46.4 FPS and the arena from 63.9 to 67.7. Final p95 was 27.7 and 20.8 ms. At 1920 × 1080 in Auto, internal 1280 × 720, the same views averaged 46.1 and 68.4 FPS with 27.8 and 20.7 ms p95. One approach frame took 104 ms. These short pans do not certify sustained performance or native 1080p.
- Final cold startup at 20 Mbps and 30 ms with skip was 7.26 seconds. Initial 10,521,072 bytes, extracted 11,544,499 bytes, ZIP 7,352,804 bytes. All ten files matched. SHA-256 651C38AC411158481C04B24CB40725C31D237F62E177EC3F9D5C23FF91F69E38. Retest after the full opening and next chapter.

### Stage 4C · The Forbidden Ruins

[Compare two gameplay cameras and six story frames](../output/previews/ruins-v04.html) · [Run the tests](../story/README.md)

- Inspect the bent cage and scar drawing with F. R shows the written record. Align moon, claw and eye in order. CS05 runs in the live scene for 12 seconds. The dials sink, the ivory spirit follows golden scent and the marked leap crosses the broken causeway. P07 and P08 are English synthetic first takes awaiting listening review.
- G03 covers incorrect order, checkpoint reloads, the same unlock after playback and skip, human failure, two falls, recovery and spirit landing. Use check-ruins.cjs, check-route.cjs and check-forest.cjs together. Check the gallery for the visual handoff.
- Redscale Graphic 2.2 self-review, target 92 with a minimum of 3 per dimension. Fixed 51° camera, seed 5823, 1280 × 720 at one second. Baseline 50, first pass 66.25, second 80, third 92.5 rejected on speed, final 92.5 after removing detached trim. Readability 4, form 3, surface 4, light 4, space 3, intent 4. Distant spires repeat and the temporary chapter title covers part of the arcade.
- Chrome 159, Intel UHD, two 8.5-second pans including two seconds of warm-up. Full quality 63.38 and 64.47 FPS. Auto at 1920 × 1080 with internal 1280 × 720 held 63.24 and 64.08 FPS, p95 20.9 ms for both, worst frame 48.7 ms. With heavy competing Edge GPU activity, both archived builds fell to 7–10 FPS. Retest without other 3D workloads and do a longer traversal before release.
- Cold start with skip at 20 Mbps and 30 ms reached HUD in 7.27 s. Startup 10,531,738 bytes, extracted 11,603,502 bytes, ZIP 7,389,593 bytes. All ten files matched. ZIP SHA-256 756874C04F447E4C6B8F47A1265DD4E39BD946CED0934E888EBE3251BC63AF8D.

### Stage 4D · The Prisoner

[Gameplay comparison and ten scene frames](../output/previews/prison-v04.html) · [Build instructions](../story/README.md) · [Rig provenance](../assets/characters/lyra/README.md)

- The owner's Lyra V1 is skinned to 11 bones with procedural poses. CS06 uses 20 seconds of live cameras through the grille. CS07 uses a 10-second live comic treatment with a wrist detail. The interaction follows PRD order, so the recognition dialogue follows the human lever pull. Six English takes await listening review. There is no facial animation.
- G04 passed. A timed pursuit triggers recovery at the passage. Save and reload after binding. Fire early, miss after the signal, then hit the marked binding. Only the hit drops the span after both actors have crossed. The next scene leads to the hall. The escort uses a fixed route. All checkpoints and 14 skip comparisons passed, as did the campaign with storage both enabled and disabled, English UI, legacy and corrupted saves, muted audio, forest and leap recovery.
- Redscale Graphic 2.2 self-review. Minimum 93 with a 3/4 floor to match 4C at 92.5. Seed 5823, 51° lens, one second, 1280 × 720, normal HUD. Baseline 36.25, first playable cell and wheel 55, undercroft and lamps 75, fabric and metal detailing plus camera fixes 83.75, isolated target and release 96.25. Final grades 4/4/4/4/3/4. The near parapet can overlap boots. The first geometry merge failed before rendering and was repaired. The release check corrected fingertip weights and removed suspended chalk.
- Intel UHD Chrome 159, two 8.5-second sweeps with two seconds of warm-up. The fourth pass initially failed at 8.35 and 10.34 FPS with Edge using around 95% of the GPU. After contention subsided, full quality reached 91.86 and 89.24 FPS, with one 104.1 ms frame. Auto at 1920 × 1080 kept 1280 × 720 internally and reached 89.40 and 87.55 FPS. Auto p95 was 14.1 and 14.0 ms. These samples do not measure sustained performance through the full campaign.
- Cold start with skip at 20 Mbps and 30 ms reached control in 7.02 seconds. Initial 10,547,290 bytes, extracted 13,223,557 bytes, ZIP 8,344,902 bytes. All ten files matched. SHA-256 6BD05D2BA554918DFDF5C6D884484D06EF3E9B1B261F92F527726CF9776E2EE5. Both gallery comparisons and the slider passed offline.

### Stage 4E · The Betrayal

[Gameplay comparison and eleven shots](../output/previews/mirror-v04.html) · [Captain](karakter/captain.md) · [Test instructions](../story/README.md)

- Chapter 5 uses the existing save sequence. CS08 is a 25-second live reveal of the sunburst and mask. CS09 uses two illustrated panels over 35 seconds. Seven English synthetic takes were auditioned locally. The first Captain line in the flashback was re-recorded for a clearer opening syllable. The Captain uses the Zafu stock voice at a lower pitch. His armor and sword are procedural, with pivot animation. The glass uses moving highlights and staged copies instead of a second rendering pass.
- G05 covers a false reflection, claw and tower, skip versus playback, a premature Q, unguarded damage, death and checkpoint restore, dodge into a second swing, bind, missed lance, reload and charged impact. Both memories persist in the journal. The former projectile boundary at the prison gate was preventing hits in the hall. The hit now has to intersect the exposed hilt. The closing line runs before CS10.
- Redscale Graphic 2.2 self-review. Match the prison score of 96.25, integer threshold 96 with a minimum 3/4 per dimension. Two gameplay cameras at 51°, 1280 × 720, t=1, seed 5823. The obstructed baseline scored 20 and failed speed at 9.60 and 7.67 FPS with Edge using 94% GPU. Separate scenes and a first Captain scored 63.75, brass gallery and continuous strike lane 75, silvering and face armor 92.5, carved tower, crest and isolated wind-up 96.25. Grades 4/4/4/4/3/4. The raised sword approaches the top of the camera and the bell tower crops on the right in combat. Delivery corrections included pillar contact, hilt checkpoint aim, glare and HUD during the ritual.
- Visible Chrome 159 on Intel UHD. Two 8.5-second pans including two seconds of warm-up. Fixed 720p reached 68.09 and 63.79 FPS. Auto at 1920 × 1080 retained 1280 × 720 internally with 66.62 and 62.56 FPS. Auto p95 was 20.8 and 20.9 ms. The initial GPU contention prevents attributing the entire change to code. These are short samples with no sustained thermal test.
- Cold startup to control with skip took 8.35 seconds at 20 Mbps and 30 ms. Initial 10,569,119 bytes, extracted 13,475,698 bytes, ZIP 8,510,630 bytes. All ten files matched. SHA-256 F16A43172268D660BE2CDC79F04001D2ABC5EE9BF01D4FBDFB6C4B62900BF31B.

### Stage 4F · The Hollow Guardian

- [Compare the two playable views and inspect CS10–11](../output/previews/guardian-v04.html) · [Mechanics and G06](karakter/guardian.md) · [Build instructions](../story/README.md) · [Runtime source](../story/guardian.js)
- Preserve the Ancient God silhouette, wrist contrast, gold pulses and the path from Lyra to the eclipse. The original 15,149,468-byte GLB is unchanged. Chapter 6 loads a 1,594,344-byte derivative, 19,262 triangles. Arm movement deforms vertex positions. There is no separate finger rig. CS10 lasts 15 seconds in 3D. CS11 lasts 15 seconds with a 3D opening and illustrated reflection. Four synthetic English lines were auditioned locally.
- G06 passed with voice and effects muted, left first and right first. The automated route tested early Q, a full-health bind, two 120-damage lances per 200-HP wrist across cooldowns, a wolf dash through the free side, an interrupted hold, a missed shot and entry to Escape. Both storage modes reached credits. Checkpoint decoding and 14 skip comparisons passed. The first wrist is saved. Partial damage carries between openings in a live attempt. Reload restores the last completed milestone. The optional extra chest phase is outside this script.
- Redscale 2.2 self-review. At 1280 × 720 with a 51° lens, step 1 at 1 s, positions (0, −28) and (−4, −36), yaw 0, pitch −0.195 and −0.22, seed 5823. Target 96.25, four repairs. The integer runner threshold of 96 has the same minimum attainable passing score. Baseline 16.25, first arena with missing mesh 32.5, reparented Guardian and night sky 66.25, HUD clearance and gold lighting 83.75, wrist tether, connected arches and cleared upper sightline 96.25. Grades in read, form, surface, light, space, intent order were 4/4/3/4/4/4. Repeated column trim remains simple. The near view crops the head to emphasize the wrists.
- Visible Chrome 159, Intel UHD. Two 8.5-second pans, first two seconds excluded. Fixed 720p measured 83.77 and 80.10 FPS, p95 14.1 ms. Auto at 1920 × 1080 retained 1280 × 720 internally, 87.64 and 88.69 FPS, p95 14.0 ms. One arrival frame reached 76.4 ms. No sustained thermal, RTX or human 4.5-minute pacing test.
- Cold startup with skip at 20 Mbps and 30 ms took 8.61 s. Initial 10,584,067 bytes, extracted 15,712,464, ZIP 10,015,129. All ten files matched. SHA-256 5F7552C26215E88E118F1D0426D7F7097A75A0377547F4D3E89ADD21FD85B33C.

### Stage 4G · The Final Escape

- [Review the bridge, rescue and ending](../output/previews/escape-v04.html) · [Playable route](../story/release/index.html) · [Test instructions](../story/README.md)
- CS12 uses a 10-second side view with staged debris, then moves behind Zafu. The first arch saves automatically. A failed jump returns both siblings. The F rescue uses a 2.45-second scripted reach and lift. A dawn fade returns to the damaged village. F records completion before CS13. The 25-second ridge sequence transitions into panel 23. CS14 uses a 0.48-second violet reveal in panel 24 and fades to the title within seven seconds. All three new synthetic English takes were auditioned locally. There is no separate facial rig or simulated structural destruction.
- G07 passed on both routes including storage and audio disabled. The route test falls, resumes at the arch, sprints, jumps, repeats F during rescue, reloads the rescued checkpoint, sits and checks the single completion flag. Escape returns credits to the title. A fresh offline page reads the completed save without offering Resume. Cancelling New Story preserves the save. All 14 pause and skip state comparisons passed. The 78-second active play target and 27-minute campaign still need human timing.
- Redscale 2.2 self-review at 1280 × 720, 51° lens, seed 5823, 1 s. Positions (0, 16) and (−0.6, 30.7), yaw π, pitches 0.19 and 0.28. Minimum 96.25 with floor 3. The integer runner uses 96, equivalent on its score grid. Baseline village markers 35, isolated span 55, horizon and towers 71.25, inset shafts and banners 82.5, violet lips, rescue cue and dawn threshold 96.25. Read, form, surface, light, space, intent scored 4/4/3/4/4/4. Stone and small debris repeat. The runner flagged STOP retrospectively at pass 2 after three slow samples with Edge consuming 91–100% of the 3D engine. GPU contention cleared before the next measured pass. The two final passes met the timing criteria. Do not attribute the entire speed change to geometry.
- Chrome 159, Intel UHD. Initial shared-GPU result 4.02–5.14 FPS. With contention cleared, the final two 8.5-second pans excluding two warm-up seconds reached 142.33 and 142.94 FPS at 720p. Auto at 1920 × 1080 retained internal 720p, 136.32 and 143.10 FPS, p95 7.4 and 7.3 ms. No frame over 50 ms in those final samples. These tests cover the bridge and rescue approach, not the full ridge or thermal endurance.
- Cold startup to control with skip at 20 Mbps and 30 ms took 8.64 s. Initial 10,598,047 bytes, extracted 15,803,324, ZIP 10,069,405. All ten files matched. SHA-256 9CE8F03B294FD453D64DF556DB0AE0791F95B235418ECDBF91D6A723F57E4A67. Offline review verified 13 images, both views and slider.

</details>
