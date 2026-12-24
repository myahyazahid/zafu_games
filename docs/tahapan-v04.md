# ZAFU · Wild Odyssey — Production roadmap v0.4

[PRD and test IDs](prd-v04.md) · [Visual review](storyboard/gerhana/index-v04.html) · [English script](storyboard/gerhana/alur-v04.md) · [Voice takes](storyboard/gerhana/voice.csv) · [Archived production record](TAHAPAN-v0.3.md)

## Handoff

**[Current milestone and remaining work](STATUS.md)** · [Play the story build](../story/release/index.html) · [Build and test notes](../story/README.md) · [Package](../output/Zafu-v04.zip). Track the Stage 3.8 opening film separately from the playable village milestones below.

- [x] Keep the previous PRD, storyboard and roadmap available. Preserve the Indonesian review and its original art.
- [x] Map seven chapters, 24 concept panels, 14 skippable scenes, 29 English voice takes and the 60 MB budget.
- [x] Identify reusable prototypes from stages 0–3.6. These include locomotion, spells, gray and spirit wolves, knot combat, camera, bridge recovery, saves, chapter tracking and local timing.
- [ ] Revalidate all reused systems against the new story. Old U-series tests and the temporary eight-chapter route are historical evidence only.
- [ ] Produce, license and integrate the English voice tracks, subtitle timings, comic layers and real-time camera sequences.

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

## Stage 5 — Cinematics and English audio

Begin casting and rig tests while building 4A. Finish each scene with its chapter.

- **3D** — block cameras with the actual gameplay rigs. Reuse the ridge for opening and closing. Test both sibling sightlines, the Captain’s sword and Guardian impact readability.
- **Motion comic** — separate character, background, effects and masks for CS01, CS07, CS09, CS11, CS13 and CS14. Check silhouette continuity, reduced motion and handoff frames. Composite at runtime. Keep raw sheets outside the ZIP.
- **Voice** — audition one English sample per speaking role. Lock pronunciation and voice IDs before rendering the 29 takes. Log rights and costs. Review consonants, emotion and names. Edit silence, normalize, compress and align subtitles. Store the whistle separately. Never voice the lab record, cues or speaker labels.
- **Integration** — a scene manifest maps panel, trigger, clip, subtitle, duration, camera, preload and completion. CS09 shares 35 s across two panels. Test a missing clip, every skip and blur during playback. Complete G08–G09 with evidence.

## Stage 6 — Optimization and verification

| Shipped content | Total MB | Included in first load, MB |
| --- | ---: | ---: |
| HTML, code, UI, fonts and effects | 3 | 2 |
| Zafu, both wolves and shared animation | 9 | 5 |
| Lyra, Captain, villagers, cultists and Guardian | 12 | 2 |
| Environment geometry, lighting and textures | 16 | 3 |
| Layered motion comic art and masks | 6 | 1 |
| English voice clips | 3 | 0.3 |
| Music, ambience, whistles and effects | 6 | 1.2 |
| Reserve for integration | 5 | 0.5 |
| **Maximum** | **60** | **15** |

Use decimal MB. Initial bytes are included in the package cap. Keep the 5 MB reserve unassigned. Report actual bytes alongside targets at each milestone. If over budget, deduplicate rigs and textures, trim unused audio, compress the largest assets and defer later chapters. Never solve an extracted-size overrun by changing ZIP compression alone.

- [ ] G10–G11. Test legacy storage, restart, browser-only assets, failed lazy loads, a cold cache and the complete package. Require both ZIP and extracted sizes ≤60 MB and startup ≤15 MB.
- [ ] G12. Record device, browser, resolution, preset, median FPS, p95 frame time and capture for each hardware scene. Headless rendering does not establish GPU performance.
- [ ] G13. Observe five first-time players. Record chapter splits, scene time, retries, optional detours and skips. Ask when they recognized the tracks and why Lyra accepted the mark. Fix unclear clues before adjusting enemy health.
- [ ] Repeat G01–G13 after final asset substitution. Attach build hash, test steps, expected result, actual result and evidence.

## Stage 7 — Release review

Planning targets carried forward from the project calendar, in WIB. Aim for the full route by 29 December 2026, integration and playtests on 30–31 December, a candidate by 2 January 2027 and review on 3 January. The recorded jam cutoff is 4 January 2027 at 11:00 WIB. Recheck the event page before submission. These dates are estimates. New rigs, voice licensing and companion behavior are schedule risks.

If time is tight, cut optional lore, reuse layouts and simplify facial animation. Protect the mirror confession, the playable whistle response, the ending, all English accessibility cues and the budget. Do not label an unfinished encounter as complete.

G14 requires a dated asset ledger, human and AI contributions, redistribution rights, credits and proof of new content. Keep a local release ZIP, screenshots, test log and size report. With owner authorization, test the itch.io draft embed and verify input, fullscreen, loading and audio before submission.
