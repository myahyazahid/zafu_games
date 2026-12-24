# ZAFU · Wild Odyssey
## Product requirements · v0.5 · Spirit Blade

[5C traversal prototype](../output/builds/journey-v01.html) · [Test scope and limits](../story/README.md#5c--the-crossing). Combat outcomes are simulated only in the isolated route test.

[Playable v0.4 status](STATUS.md) · [Interactive board](storyboard/gerhana/index.html) · [Script](storyboard/gerhana/alur.md) · [Plan](TAHAPAN.md) · [Previous PRD](prd-v04.md)

**[Stage 5B.2 trial](../output/builds/spirit-blade-v07.html) available separately.** The campaign still ends at Stage 4G with the original spell kit and fourteen scenes. This revision supersedes the gameplay and cinematic plan for the next build. Keep the existing world art, character masters and playable baseline for comparison.

A free, single-player third-person action fantasy for desktop browsers. The player should close distance, read a moving threat, strike and recover into another choice. Each arena presents one dramatic problem. The player discovers why Lyra disappeared through the fight and the journey.

### Eight changes and how to judge them

| Feedback | Product decision | Proof |
| --- | --- | --- |
| 1 · Aggression | Moving sword combinations, aerial pursuit, responsive evasion and enemies that close distance | C01–03 |
| 2 · Interruptions | Five full-motion scenes totaling 190 seconds in the target cut | G08 |
| 3 · Opposition | A distinct hostile encounter in each of seven arenas | G01–07 |
| 4 · Density | One persistent goal per arena. Keep clues in motion and exits readable | G01–07, G13 |
| 5 · Wolf | A direct duel ends in recognition and a companion bond | G02 |
| 6 · Scale | Separate zones with traversable approaches, broken sightlines and bounded loading | M01, G12 |
| 7 · Cinematic craft | Camera, character performance, sound, reaction and handoff for each major turn | G08–09 |
| 8 · Physical action | Two contextual F moments. Show contact, resistance and consequence | I01 |

## Story and SHAPE UP

The Captain provoked Zafu’s first uncontrolled change. Zafu destroyed his village, lost the memory and believes a beast took his sister. Lyra accepted the curse to save him. The Captain needs both siblings for the ritual. Establish the scar, family whistle and Captain’s crest on the road home. Reveal responsibility only in the mirror hall. The siblings return to face the survivors. One violet blink leaves the curse unresolved.

The gray wolf is Lyra’s animal. The shadow beast in the memory is Zafu. The Spirit Blade visibly changes from gold to a turquoise wolf-edged form as the bond grows. Eclipse power darkens the blade and casts a beast silhouette. At the climax the player must stop attacking through Lyra’s two whistles to retain control. Both wolves remain scarf-free. Prototype the companion and Wolf Dash first. Free wolf transformation is deferred pending playtests. No mandatory route depends on it.

## First-run pacing

| Chapter | Clock | Play | Film | Objective |
| --- | --- | ---: | ---: | --- |
| 1. The Silent Village | 00:00–04:00 | 03:00 | 01:00 | Survive and leave the village. |
| 2. The Cursed Hunt | 04:00–08:00 | 04:00 | 00:00 | Hunt the Shadow Wolf. |
| 3. The Forbidden Ruins | 08:00–11:00 | 03:00 | 00:00 | Reach the underground temple. |
| 4. The Prisoner | 11:00–15:00 | 03:35 | 00:25 | Rescue Lyra. |
| 5. The Betrayal | 15:00–19:00 | 03:15 | 00:45 | Defeat the Captain. |
| 6. The Hollow Guardian | 19:00–24:00 | 04:40 | 00:20 | Defeat the Hollow Guardian. |
| 7. The Final Escape | 24:00–27:00 | 02:20 | 00:40 | Get Lyra out and return to the ridge. |
| **Total** | **27:00** | **23:50** | **03:10** | First run with all five films |

The 20–30 minute range is the acceptance band. Aim for roughly 60% fighting, 25% traversal, 10% storytelling and 5% interaction. For the timed cut allow 15:30 combat, 07:00 traversal, 03:10 films and 01:20 physical actions and in-play story beats. Each second counts once. Dialogue over combat stays in combat time. A clean skip route should remain satisfying. Never pad the route with waiting, extra switches or inflated HP.

## Combat and controls

The starting hypothesis is roughly 70% blade and 30% magic by player action. Test it as a feel target. Keep the existing movement, sprint, pause, journal, accessibility and camera controls. Teach one new move at a time during play.

| Input | Action | Behavior |
| --- | --- | --- |
| WASD, mouse or arrows, C | Move, turn, sprint | Retain steering through attack entry. Face the intended target within reach. |
| Left click or J | Spirit Blade | Advancing cut → reverse diagonal → spin → rising slash → plunge. A tap from the air attacks downward. |
| Hold then release attack | Crescent Blade | A committed ranged slash spends spirit energy. Cancel before commitment. A short tap always attacks immediately. |
| Right click | Parry | Deflect a readable strike, then attack to counter. Move the old lock toggle to Tab. |
| Shift | Dodge | Evade toward input. A late dodge gives a short counter opportunity with reduced-motion support. |
| Space | Jump | Clear low sweeps. Attack while rising to extend the air chain. Use Shift once in air to change direction. |
| Q | Root Bind | Briefly pin a light enemy or add stagger to a heavy enemy. Never a story key. |
| E | Wolf Dash | After recognition, close a short gap with the gray wolf. A staggered target enables a synchronized follow-up. |
| R | Eclipse Awakening | Spend a full meter for a brief empowered chain. The ruins record prompt is retired. |
| F | Context action | Release Lyra or pull her up. Only show in reach and while safe. |
| Tab | Target | Select or cycle a visible target. Release on loss of sight, defeat or manual camera override. |

**Combat prototype values.** Start with a 120 ms input buffer, a 150 ms parry window, 40–65 ms of local impact pause on heavy contact and at most 2 m of assisted approach. Tune from captured inputs. Never cross a wall, slide through a target or turn a miss into a hit. Each swing has anticipation, active contact and recovery. Accept a buffered follow-up, dodge out of recovery, and reject repeated damage to the same actor during one hit window. Root motion and foot plants must agree with collision. Keep one air dash per jump. Counter timing remains viable at 30 and 60 FPS.

Use a short turquoise arc, impact sparks, stagger and separate sounds for air, armor and flesh. Widen the camera before a large sweep. Keep the next threat visible during launch, return and finisher. Optional shake and slowdown must respect reduced motion. Enemies pursue, flank, feint and recover. Start with one committed melee attacker and one signaled ranged threat. Telegraph offscreen attacks visually. Avoid simultaneous unavoidable hits. No universal kill-all gate.

**Reference memory.** In the supplied 47 s clip a small fighter advances under a much larger opponent. At 5.5–8.5 s alternating blue cuts lead into a rising strike while the orange blade keeps sweeping. At 19–22 s the leap clears the sweep and turns into a downward return. At 36–44 s the last hit, flare and fall resolve in order. Review those relationships at gameplay distance. Use original Zafu animations and effects. The clip does not establish input timings or engine performance.

## Seven arenas

| Arena | Opposition | Exit |
| --- | --- | --- |
| [The Silent Village](storyboard/gerhana/index.html#panel-01) | Corrupted Villagers · Eclipse Soldiers | A Mountain Pass switchback takes the bell tower out of view before the pine line appears. |
| [The Cursed Hunt](storyboard/gerhana/index.html#panel-04) | Shadow Wolves · Forest Stalkers · Cursed Wolf | The wolf leads through a blind bend into Misty Canyon. The waterfall drowns out the forest. |
| [The Forbidden Ruins](storyboard/gerhana/index.html#panel-07) | Ancient Sentinels · Cursed Archers | Temple Stairway doubles back under a vault. Cut daylight before revealing the prison. |
| [The Prisoner](storyboard/gerhana/index.html#panel-10) | Prison Guards · Executioner | The Ancient Corridor turns behind the cell block. Reflections replace the sound of chains. |
| [The Betrayal](storyboard/gerhana/index.html#panel-13) | Elite Knights · The Captain | A broken section of the Eclipse Gate folds inward. An angled passage hides the sanctuary until its threshold. |
| [The Hollow Guardian](storyboard/gerhana/index.html#panel-17) | Hollow Guardian | The altar cracks into the escape span. Dust masks the next arch until the first piece falls. |
| [The Final Escape](storyboard/gerhana/index.html#panel-22) | Pursuing Shadows | Cut to black on the violet blink. Return from credits to the title with completion preserved. |

Each row has one HUD objective. Context prompts expire with proximity. Dialogue, sounds and tracks may guide movement without creating more tasks. Keep the door splinters, scar and reflected tracks as environmental clues. Delete compulsory hinge inspection, kitchen key, cart trap, manual gate, purple wolf knots, cage prompt, three-dial puzzle, lever, rope shot, multiple mirror inspections and final sit prompt. Doors without a dramatic function are already open.

**Wolf duel.** Hunt through the ambush, read the shoulder and paw, evade pounce, double rake and linear charge, then punish recovery. Direct damage removes the curse. Clamp the last hit before lethal damage, including simultaneous hits. Recognition, pendant transfer and companion unlock occur once in play. The wolf flanks, briefly staggers and joins counters. It may never body-block a doorway, steal the player’s finisher or gate progress through pathfinding failure.

**Boss rules.** The Captain pressures the player with a lunge and delayed mirror echo. Normal attacks can win. The Guardian alternates fists, low sweeps and fractured ground. Both wrists are optional stagger accelerators. Enable an enraged reverse sweep at low health. Keep direct body damage useful. At the whistle release attack through both gold pulses while retaining movement. Missing repeats only that opening. One normal attack triggers the ring finisher. No fixed wrist sequence, required form switch or charged projectile lock.

**Physical interactions.** In the prison F aligns the feet, grasps the chain, braces the blade and releases the clasp. On the bridge F reaches, grips, shifts weight, lifts and plants both feet. Budget 2–3 seconds each. Keep the gameplay camera, blend back into movement and protect the pair through recovery. Commit the result once at visible separation or secure landing. On interruption restore the last stable pose. Draw, parry, wolf recognition, automatic doors and finishers are contextual animations. Remove an optional prop interaction if its full movement cannot be delivered.

## Distance and streaming

Village → Mountain Pass → Forest → Misty Canyon → Ruins → Temple Stairway → Prison → Ancient Corridor → Mirror Hall → Eclipse Gate → Sanctuary → collapsing span → Escape. Return to the original ridge through the dawn transition.

Give each zone an approach, a landmark, space to flank and an exit beyond a bend or change of height. Measure travel from the first safe entry to the far exit, count alternate combat lines and compare with v0.4. Expand playable paths where movement runs out of room. Reject a longer empty corridor. At both ends of each connector test sprint, jump apex, air dash, high ground and a 360° turn. No neighboring arena, spawn or unloaded edge may be visible. Combine rock faces, switchbacks, tunnels, doors, depth fog and occlusion. Fog alone is insufficient.

Keep the active zone and a bounded shared transition resident. Prefetch the next package behind cover after control returns. Confirm geometry, colliders, audio and safe ally anchors before crossing. Release old enemies, projectiles, lights and unshared textures after handoff. On failure hold at a safe threshold with retry. Test reversal before commitment, reload after crossing and repeated transitions for leaks.

## Five major films

| v0.5 | Target | Source and handoff |
| --- | ---: | --- |
| CS01 · Opening | 60 s | Edit the 90 s road-home treatment. Return control on the ridge facing the damaged street. |
| CS02 · Reunion | 25 s | After physical release, return Lyra’s pendant and reveal the mark. Both siblings can move. |
| CS03 · The Betrayal | 45 s | Merge the unmasking, destruction and bargain. Journal both truths and start the duel safely. |
| CS04 · Guardian Awakening | 20 s | Show the tether, fists and clear lane. No damage until control returns. |
| CS05 · Ending | 40 s | After completion, combine the ridge, answer, blink and title. Skip goes to credits. |

Use real-time 3D or a finished moving video within budget. No held stills or photo pans as substitutes. Use the existing paintings for composition. Block camera, eyelines, contact and reaction before lighting. Review English AI voice performances, lip timing for visible speech, spatial effects, transitions and silent comprehension. Keep the whistle response playable. Only the five listed scenes can take control for extended sequences. Hold Space skips, Esc pauses, and credits allow immediate exit.

All UI, input hints, dialogue, voice, captions and credits remain English. [23 planned takes](storyboard/gerhana/voice-v05.csv) use separate IDs. Reuse a recording only when text, performance and rights match. Provide named subtitles, sound captions, separate voice/music/effects controls, ducking, muted accessibility and reduced motion. Missing audio must never block play.

## Save and recovery

Use a separate versioned save namespace for the revised campaign. Preserve v1–v3 and settings. The old CS numbers have different meanings. Never silently reuse scene flags. Confirm new story or corrupted-save replacement and permit session-only completion. Save chapter entry, companion unlock, safe crossings, Lyra’s release, both revelations, boss entry, ritual break, the escape arch, rescue and completion. Restore only grounded poses and validated abilities. Reset active inputs, damage windows and pursuit on retry.

Use one completion path per film for natural finish, skip and recovery. Pause and blur must suspend scene clocks and sound. On entry to the safe ridge record completion once before CS05. Preserve it through credits and reload. Keep only anonymous local timing, death, frame and skip data. Never upload telemetry.

## Distribution and asset budget

Ship a static HTML5 ZIP with index.html at its root and hashed local assets. Keep the source workspace, old builds, uncompressed audio, art masters, AI prompts and test fixtures outside the package. These are project limits, measured in decimal MB.

| Shipped content | Total MB | Included in first load, MB |
| --- | ---: | ---: |
| HTML, code, UI, fonts and effects | 3 | 2 |
| Zafu, both wolves and shared animation | 9 | 5 |
| Lyra, Captain, villagers, cultists and Guardian | 12 | 2 |
| Environment geometry, lighting and textures | 16 | 3 |
| Cinematic video, animation and masks | 6 | 1 |
| English voice clips | 3 | 0.3 |
| Music, ambience, whistles and effects | 6 | 1.2 |
| Reserve for integration | 5 | 0.5 |
| **Maximum** | **60** | **15** |

**Release gates.** Count every extracted file once. Fail over 60,000,000 bytes. Also record ZIP bytes and keep the upload within 60 MB. The first-load column is a subset. Sum cold, uncached response bodies through first playable input, including startup requests still in flight. Cap at 15,000,000 bytes. Record transfer bytes separately. Budget overruns require an offset elsewhere. Never count the reserve twice.

Use shared rigs, compressed GLB geometry, KTX2 textures where supported, compressed cinematic layers and compressed mono voice clips. Include decoder costs. Load the ridge, village, CS01 and essential UI first. Prefetch the next section only after control returns. Release old textures and audio at safe transitions. Show a retry option for failed chapter loads. No runtime AI service or external CDN dependency. Test local hosting with network access limited to the package and verify the embedded browser build before release.

## Acceptance tests

These targets apply to the revised build. Earlier test runs establish the baseline only.

| ID | Evidence required |
| --- | --- |
| C01 | Record input and contact at 30 and 60 FPS. Complete the five-hit chain, whiff, cancel, switch target and test against a wall. |
| C02 | Jump a sweep, dash once, plunge and land. Test parry, perfect dodge, camera collision, reduced motion and overlapping threats. |
| C03 | Verify visible tells, damage once, resource costs, cooldowns, stagger and recovery. Win without the ultimate. |
| M01 | Cross all six boundaries forward and test retreat. Save reverse, elevated and airborne captures. Fail a load, retry and check memory after three loops. |
| I01 | Spam F, interrupt, pause and reload at both contacts. No floating grip, instant state flip, duplicate rescue or hidden lever gate. |
| G01 | Start in English. Escape through either route without killing a villager or collecting a key. |
| G02 | Lose the hunt and retry. Break the curse directly. One gray ally, one crescent, one unlock. |
| G03 | Reach the temple under fire. Miss the dash, recover both characters and cross with no puzzle. |
| G04 | Clear pressure, free Lyra once, skip or watch reunion. Both routes restore the mark and her pendant. |
| G05 | Both mirror truths survive skip. Defeat the Captain through direct combat without mandatory Q. |
| G06 | Win with either wrist or neither. Miss a pulse and a finishing opening with audio disabled. Recover without a softlock. |
| G07 | Escape pursuing shadows, fall, retry, rescue, cross the ridge and exit credits. Reload and cancel restart. Completion fires once. |
| G08 | Compare pause, focus loss, skip, full playback and reload for all five films. Confirm no extra camera interruption in play. |
| G09 | Review every take and caption, English-only strings, missing audio, silent mode, reduced motion and readable UI at 720p. |
| G10 | Resume each chapter. Test v1–v3 isolation, damaged current saves, blocked storage and restart cancellation. |
| G11 | Record archive, extracted and first-load bytes. Verify a cold start to control within 10 s at 20 Mbps using the opening skip. Measure unskipped playback separately. |
| G12 | Target 30 FPS at 720p on Intel UHD and 60 FPS at 1080p on RTX 3050 Laptop. Frame-time p95 targets are 42 and 23 ms. Test village, forest, Guardian, rescue and the heaviest transition on hardware. |
| G13 | Five new players, no coaching. At least four finish unaided. Median of at least four finishes within 20–30 minutes excluding pauses and loading. Report scene skips and retries. |
| G14 | Confirm browser embedding, input focus, audio unlock, asset rights, AI contribution and new work against the archived baseline. |

Use the [jam rules](https://itch.io/jam/ai-jam-6) and [HTML5 upload guide](https://itch.io/docs/creators/html5) at release review. Keep the game free and playable in-browser. Document majority AI assistance and majority new content for this existing project. Publishing requires owner approval.
