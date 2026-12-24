# ZAFU · Wild Odyssey
## Product requirements · v0.9 · Duskhollow

[Current playable V09](../output/builds/campaign-v09.html) · [Visual board](storyboard/gerhana/index.html) · [Script](storyboard/gerhana/alur.md) · [Roadmap](TAHAPAN.md) · [Handover V5](../handover.md)

**Design target, not shipped.** The integrated V09 campaign remains the private comparison build. Keep its seven continuous chapters, health bars, controls, motion library, transitions and full screen. The G01–04 concepts and revised story below supersede the v0.5 narrative. Implementation and voice recording are pending. Preserve source art, old saves and baseline evidence. Earlier specifications remain accessible at Git revision 10d7307.

A free, single-player third-person action fantasy for desktop browsers. The player should close distance, read a moving threat, strike and recover into another choice. Each arena presents one dramatic problem. The player discovers why Lyra disappeared through the fight and the journey.

### Eight changes and how to judge them

| Feedback | Product decision | Proof |
| --- | --- | --- |
| 1 · Aggression | Moving sword combinations, aerial pursuit, responsive evasion and enemies that close distance | C01–03 |
| 2 · Interruptions | Five full-motion scenes totaling 260 seconds in the target cut | G08 |
| 3 · Opposition | A distinct hostile encounter in each of seven arenas | G01–07 |
| 4 · Density | One persistent goal per arena. Keep clues in motion and exits readable | G01–07, G13 |
| 5 · Wolf | A direct duel ends in recognition and a spirit bond without an escort | G02 |
| 6 · Scale | Separate zones with traversable approaches, broken sightlines and bounded loading | M01, G12 |
| 7 · Cinematic craft | Camera, character performance, sound, reaction and handoff for each major turn | G08–09 |
| 8 · Physical action | Two contextual F moments. Show contact, resistance and consequence | I01 |

## Story and SHAPE UP

**Promise.** Find a missing sister in a village that recognizes the hunter who has forgotten it. Distinguish Eldermere, the siblings’ present home, from Duskhollow, Zafu’s birthplace beyond the old bridge. The forest lies north of Duskhollow on the way to the sanctuary. Start with a simple family habit, two pies after a hunt. Show a broken routine before explaining the supernatural stakes.

**What happened.** Seventeen years ago the wardens attempted to confine the Hollow inside young Zafu. The seal held imperfectly and the village was cursed. His parents escaped with him and infant Lyra, suppressing his memory. Zafu’s father split the seal. Zafu contains the Hollow and the family wolf stabilizes it. Separation erodes the bond and sickens both. The protector can cross between physical and spirit form. Reveal this only in G05. Years later, Lyra investigates black veins in her brother’s hand and writes to the Captain about the fever. He abducts her for her blood and as bait. He needs the vessel back at the sanctuary to complete the ritual. Zafu breaks the ring, saves Lyra and chooses to help the villagers. One violet blink leaves the cost unresolved.

**Who knows what.** Show the Captain’s face to the audience in a daylight flashback. Zafu arrives later and only sees a broken uniform insignia. The private note names Duskhollow and marks the bridge. Embroidery proves Lyra passed through. The witness confirms she was alive, names the sanctuary and identifies the escaped child. G03 suggests family ties. G04 reveals the use of Lyra’s blood. Only G05 establishes the child’s role, the lost memory and the trap. A skipped scene must restore the same facts through a short English recap. Do not give Zafu knowledge of the flashback.

**Continuity rules**

| Element | Progression | Failure to reject |
| --- | --- | --- |
| Silver crescent | Worn by Lyra in G01. A family motif appears in G03. Still on her neck in G04–07. | Duplicate necklace or ownership transfer. |
| Gold embroidery | Robe → scrap on wagon → Zafu carries it → wolf smells it → Lyra ties it to his wrist → grip and ridge. | Loot prompt, duplicate item or wrist wrap before reunion. |
| Broken sun brooch | Breaks at abduction. Matches a faction crest on the map. The broken edge identifies the officer in G05. | Key puzzle or premature accusation. |
| Silent Guardian | The protector intervenes at limited story beats. A saved bond grants E. | Follower AI, stray ally mesh, passive kills or mandatory pet navigation. |
| Spirit Blade | Turquoise wolf edge marks the bond. Eclipse deepens the silhouette. At the climax players release attack through two visible ring pulses. | Audio-dependent progress, lip signal, or a replacement coded sound. |

The cracked market bell is a single local warning with an equivalent visible reaction. Recognition, navigation, combat and the ending must work with all audio muted. No family sound code anywhere, including titles, captions, idle poses and credits. Retain the two brief contextual F actions. Do not add clue collection, locks or dialogue prompts.

## First-run pacing

| Chapter | Clock | Play | Film | Objective |
| --- | --- | --- | --- | --- |
| [G01 · The Silent Village](storyboard/gerhana/index.html#g01) | 00:00–06:30 | 04:40 | 01:50 | Find out where they took Lyra. |
| [G02 · The Cursed Hunt](storyboard/gerhana/index.html#g02) | 06:30–11:30 | 05:00 | 00:00 | Follow Lyra’s trail through the forest. |
| [G03 · The Forbidden Ruins](storyboard/gerhana/index.html#g03) | 11:30–15:30 | 04:00 | 00:00 | Reach the cells beneath the temple. |
| [G04 · The Prisoner](storyboard/gerhana/index.html#g04) | 15:30–19:30 | 03:15 | 00:45 | Free Lyra. |
| [G05 · The Betrayal](storyboard/gerhana/index.html#g05) | 19:30–23:00 | 02:45 | 00:45 | Stop the Captain. |
| [G06 · The Hollow Guardian](storyboard/gerhana/index.html#g06) | 23:00–27:00 | 03:40 | 00:20 | Break the ritual ring. |
| [G07 · The Final Escape](storyboard/gerhana/index.html#g07) | 27:00–30:00 | 02:20 | 00:40 | Get Lyra to the ridge. |
| **Total** | **30:00** | **25:40** | **04:20** | All five films watched |

Target 1,800 seconds including 1,540 seconds under player control. Count one branch per fork. Proposed pacing trade for review: G04 gains 60 seconds including 20 more for CS02. Shorten only G05 entry and exit traversal by 15 seconds each. Preserve its 45-second reveal and 110-second duel. The plan reaches the 30-minute ceiling. Test both paths, film skips and full combat against the 20–30 minute first-run median. Trim travel before emotional beats. No enforced waits.

## Combat and controls

Zafu starts at **250/250 HP**. Clamp healing to 250, preserve remaining HP through live crossings and prevent accidental resets on film finish or skip. Use the same safe retry policy on both market branches. Never auto-lock a retreat. Keep normalized Shift timing and silent footsteps.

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
| E | Spectral Fang | After G02 recognition, Zafu dashes and strikes once. A turquoise wolf silhouette trails the blade for 0.6–0.9 s. No summoned actor, passive AI, lock-on or second hit. |
| R | Eclipse Awakening | Spend a full meter for a brief empowered chain. The ruins record prompt is retired. |
| F | Context action | Release Lyra or pull her up. Only show in reach and while safe. |
| Tab | Target | Select or cycle a visible target. Release on loss of sight, defeat or manual camera override. |

**Combat prototype values.** Start with a 120 ms input buffer, a 150 ms parry window, 40–65 ms of local impact pause on heavy contact and at most 2 m of assisted approach. Tune from captured inputs. Never cross a wall, slide through a target or turn a miss into a hit. Each swing has anticipation, active contact and recovery. Accept a buffered follow-up, dodge out of recovery, and reject repeated damage to the same actor during one hit window. Root motion and foot plants must agree with collision. Keep one air dash per jump. Counter timing remains viable at 30 and 60 FPS.

Use a short turquoise arc, impact sparks, stagger and separate sounds for air, armor and flesh. Widen the camera before a large sweep. Keep the next threat visible during launch, return and finisher. Optional shake and slowdown must respect reduced motion. Enemies pursue, flank, feint and recover. Start with one committed melee attacker and one signaled ranged threat. Telegraph offscreen attacks visually. Avoid simultaneous unavoidable hits. No universal kill-all gate.

**Reference memory.** In the supplied 47 s clip a small fighter advances under a much larger opponent. At 5.5–8.5 s alternating blue cuts lead into a rising strike while the orange blade keeps sweeping. At 19–22 s the leap clears the sweep and turns into a downward return. At 36–44 s the last hit, flare and fall resolve in order. Review those relationships at gameplay distance. Use original Zafu animations and effects. The clip does not establish input timings or engine performance.

## Seven arenas

| Place and script | Play and opposition | Exit and continuity |
| --- | --- | --- |
| [Duskhollow](storyboard/gerhana/index.html#g01) | Start at the abandoned wagon. Woodcutter, recoverable villager, market ambush, sheltered witness and gate soldiers. Follow the [map](storyboard/gerhana/duskhollow-v01/map.svg). | The well and bakery routes converge **before** the witness. A short fallback line carries the clue on a sprint. Only one exit via Mountain Pass. |
| [Whispering Forest](storyboard/gerhana/index.html#g02) | Stalkers, archer and the cursed wolf at Moon Basin. | The protector disappears at the basin. Cross Misty Canyon alone, E optional. |
| [Forbidden Ruins](storyboard/gerhana/index.html#g03) | Optional Warden of Ash, archive or high path, archer and shield guard, Broken Span and mural. | The guard’s order directs the player down Temple Stairway. |
| [Prison](storyboard/gerhana/index.html#g04) | Guards and Executioner. Approach Lyra by voice, fabric and line of sight. | Free her once. The siblings enter Ancient Corridor alone. |
| [Mirror Hall](storyboard/gerhana/index.html#g05) | Elite knights and Captain. Reframe the historic ritual from the child’s perspective. | Eclipse Gate opens after the duel. Ritual energy persists. |
| [Sanctuary](storyboard/gerhana/index.html#g06) | Guardian, tether and ring. | The broken ring collapses the altar into the span. |
| [Escape](storyboard/gerhana/index.html#g07) | Pursuing Shadows, three jumps, two half spans and Lyra’s rescue. | Return to the overlook above Duskhollow. Save completion, then credits. |

Keep one objective visible at a time. The chapter goal may advance through local instructions. Context prompts expire with proximity. Dialogue, sounds and tracks may guide movement without creating more tasks. Keep the door splinters, scar and reflected tracks as environmental clues. Delete compulsory hinge inspection, kitchen key, cart trap, manual gate, purple wolf knots, cage prompt, three-dial puzzle, lever, rope shot, multiple mirror inspections and final sit prompt. Doors without a dramatic function are already open.

### The Silent Guardian

[Forest board](storyboard/gerhana/whispering-forest-v01/index.html) · [Map](storyboard/gerhana/whispering-forest-v01/map.svg) · [Presence and ability contract](karakter/spirit-wolf.md)

**G02 / 300 s live target.** A–B 45 s. Let players choose a lookout or a covered root trail. C 60 s. Converge on medicine paper, a falling Stalker and archer cover. D–E 45 s. The protector intercepts a separate marksman and retreats past the shrine as black smoke surfaces. F 95 s. Duel in Moon Basin. F 23 s. Scent, brow contact and departure. G 32 s. Optional Spectral Fang trial and solo exit. No extra cutscene, inspection, timer or kill-all. The clock is editorial. Score the route even if players bypass the optional silhouette or final fight.

**Combat.** Predator above 70% circles and pounces. Frenzy to 35% combines a double rake and a charge. Desperation shows resistance to the curse with a brief opening after the lunge. Thresholds are tuning targets. Resolve the current move before changing patterns. Direct damage purges the curse once even on simultaneous hits. Avoid floor warnings and health inflation. Show the cloth and scar, then remove the physical actor before unlocking E. On early movement, shorten the pose and preserve the unlock.

**Presence.** G01 only iconography. G02 silhouette, rescue, duel and farewell. G03 one brief rescue at Broken Span. G04 absent. G05 childhood memory only. G06 one intervention at the first Eclipse crisis. Keep the ring readable on retries without re-summoning the wolf. G07 the siblings escape alone. No final sacrifice or permanent fusion is decided. Enemy wolves and the optional E effect are separate from this actor.

**Acceptance.** Outside the listed beats, no active allied wolf mesh, shadow, collider, update, attack, target or audio loop. Test the unlocked skill beside walls and cliffs, with and without a target, after reload, on interruption and during crossing. No teleport through cover or forced landing. Keep the spectral effect off during physical interventions. Assist scripts must fail safely without blocking progression.

**Boss rules.** The Captain pressures the player with a lunge and delayed mirror echo. Normal attacks can win. The Guardian alternates fists, low sweeps and fractured ground. Both wrists are optional stagger accelerators. Enable an enraged reverse sweep at low health. Keep direct body damage useful. When the ring contracts, release attack through both visible gold pulses while retaining movement. Missing repeats only that opening. One normal attack triggers the ring finisher. No fixed wrist sequence, required form switch or charged projectile lock.

**Physical interactions.** In the prison F aligns the feet, grasps the chain, braces the blade and releases the clasp. On the bridge F reaches, grips, shifts weight, lifts and plants both feet. Use the current contacts as references, roughly 2.8 seconds for release and 3.56 for the pull. Keep the gameplay camera, blend back into movement and protect the pair through recovery. Commit the result once at visible separation or secure landing. On interruption restore the last stable pose. Draw, parry, wolf recognition, automatic doors and finishers are contextual animations. Remove an optional prop interaction if its full movement cannot be delivered.

### G03 · The Forbidden Ruins / 04:00

[16 panels](storyboard/gerhana/forbidden-ruins-v01/index.html) · [Map](storyboard/gerhana/forbidden-ruins-v01/map.svg) · [PDF](storyboard/gerhana/forbidden-ruins-v01/forbidden-ruins-v01.pdf)

Keep control from Misty Canyon through the two bends of Temple Stairway. Use one chapter goal, “Reach the cells beneath the temple.” Temporary HUD guidance follows R08–16 and replaces the goal in place. No new film, inspection, F prompt, kill quota or required E. The crescent stays with Lyra. The split circle is a question until Mirror Hall.

| Local time | Space | Player decision and story |
| --- | --- | --- |
| 00:00–00:55 | Mistfall and Hall of Wardens | Show the distant bridge, empty plinth and mother’s crescent along the exit. Keep the prison hidden. |
| 00:55–01:40 | Sun Court | Parry the Warden’s sweep or bait it away and pass. End pursuit at the fork. |
| 01:40–02:10 | Lost Archive or Overgrown Path | Left reveals Lyra’s drawing and V09-P22-1 once at the desk. Right grants a protected overlook and a shorter flank. Both lead to the same gallery. |
| 02:10–02:55 | Archer’s Gallery | First arrow chips cover. Use pillars, two stairs and reload windows. E needs clear line of sight and the same floor. Both exits converge before the gap. |
| 02:55–03:35 | Broken Span and Ancient Mural | Space clears the gap independently. Validate grounding on the far side before the brief rescue. Protect the player if the wolf fails to load. Frame the forked bow, parents, baby and defaced child beyond combat on both routes. |
| 03:35–04:00 | Temple Descent | Show medicine stains and caption the guard’s order before the turn. G04 explains the blood’s use. |

Save safe floor and route at Sun Court, Gallery, Broken Span approach and Ancient Mural. A miss preserves the rescue for the next successful landing. Commit far-side progress and rescue together. Resume without replay or a following actor. Old saves without branch data use safe ground and never infer the archive line. Stream the gallery behind stone occluders and retire courtyard AI before spawning the next group. Keep review sheets outside the build.

### G04 · The Prisoner / 04:00

[16 panels](storyboard/gerhana/the-prisoner-v01/index.html) · [Vertical map](storyboard/gerhana/the-prisoner-v01/map.svg) · [PDF](storyboard/gerhana/the-prisoner-v01/the-prisoner-v01.pdf)

Keep “Free Lyra.” until release, then “Follow the corridor.” in play. Preserve entry HP up to 250. No physical wolf, compulsory E, key, inspection or escort meter. Lyra’s crescent stays on her neck. Use the G01 blue cloth with gold leaves. Panel times are budgets for a first visit.

| Local time | Space | Required player experience |
| --- | --- | --- |
| 00:00–00:30 | Temple Stairway and Upper Gallery | See Lyra below, the counterweight and its release near the bars. Her protest, named subtitle and torn blue cape work together. Keep the camera free. |
| 00:30–01:10 | Guard Quarters or Broken Balcony | Trade fighting space for a narrow flank. Both routes descend to Lower Cell Block. No kill quota. Stop pursuit before the medical room. |
| 01:10–01:30 | Blood Extraction Room | Pass chair, notes, medicine and the divided circle. The red channel moves uphill. No dependence on the G03 archive. |
| 01:30–02:40 | Axe Chamber | A five-second safe pillar strike introduces the Executioner in play. Read shoulder and hook cues, evade Iron Sweep, Guillotine, Chain Pull and Prison Charge. Punish Axe Recovery. |
| 02:40–02:55 | Lyra’s Cell | Approach and press F once. Shield both actors during the brief release. Frame chain tension and clasp separation without blade contact with skin. |
| 02:55–03:40 | CS02 | Recognition and matching cloth, concern for Zafu’s hand, explanation of the cure and blood, wrist wrap and moving red line. Keep the vessel secret for G05. |
| 03:40–04:00 | Ancient Corridor | Lyra yields at doors. Show the third reflection before G05 reveals the brooch. |

Lyra pulls the reachable cord once per attempt as the late Execution Combo begins. The falling weight staggers the enemy and never damages Zafu. Preserve control and a recoverable fight if the opening is missed. If victory comes first, use the same action to clear the path without reviving the boss or delaying the player. Release depends only on local safety.

Restore safe ground at Cell Block, Axe Hall and Lyra. Before the clasp opens, restore the bound pose. On separation commit release with Reunion pending. Resume the film without repeating F. Skip and natural end commit Ancient Corridor, Lyra following, wrist cloth, crescent and blood knowledge together. On skip show “Lyra was looking for a cure. The Captain used her blood to open the seal.” Keep the two actors clear of each other on reload.

## Distance and streaming

Village → Mountain Pass → Forest → Misty Canyon → Ruins → Temple Stairway → Prison → Ancient Corridor → Mirror Hall → Eclipse Gate → Sanctuary → collapsing span → Escape. Return to the wagon overlook through the dawn transition.

Give each zone an approach, a landmark, space to flank and an exit beyond a bend or change of height. Measure travel from the first safe entry to the far exit, count alternate combat lines and compare with v0.4. Expand playable paths where movement runs out of room. Reject a longer empty corridor. At both ends of each connector test sprint, jump apex, air dash, high ground and a 360° turn. No neighboring arena, spawn or unloaded edge may be visible. Combine rock faces, switchbacks, tunnels, doors, depth fog and occlusion. Fog alone is insufficient.

Keep the active zone and a bounded shared transition resident. Prefetch the next package behind cover after control returns. Confirm geometry, colliders, audio and safe ally anchors before crossing. Release old enemies, projectiles, lights and unshared textures after handoff. On failure hold at a safe threshold with retry. Test reversal before commitment, reload after crossing and repeated transitions for leaks.

## Five major films

| Film | Target | Staging and postcondition on watch or skip |
| --- | ---: | --- |
| CS01 · Disappearance | 110 s | Eldermere, abduction, note, bridge, wagon. Control at A facing tracks. Recap why Lyra matters and where her trail leads. |
| CS02 · Reunion | 45 s | After release. Wrist wrap visible, Lyra free, blood use known, corridor safe. |
| CS03 · The Betrayal | 45 s | Mask, brooch, childhood memory, split seal and lure. Both facts known before a fresh duel. |
| CS04 · Awakening | 20 s | Tether and ring. Reset combat inputs before first attack. |
| CS05 · Ending | 40 s | Return to the overlook. Embroidery, survivors, cherry pie, violet blink, title. Completion precedes the film. Skip goes to credits. |

Use real-time 3D or a finished moving video within budget. No held stills or photo pans as substitutes. Use the existing paintings for composition. Block camera, eyelines, contact and reaction before lighting. Review English AI voice performances, lip timing for visible speech, spatial effects, transitions and silent comprehension. Cue the ring with contraction, contrast and a persistent count. Only the five listed scenes can take control for extended sequences. Hold Space skips, Esc pauses, and credits allow immediate exit.

All UI, input hints, dialogue, voice, captions and credits remain English. [63 draft takes](storyboard/gerhana/voice-v09.csv) use separate IDs. Reuse a recording only when text, performance and rights match. Provide named subtitles, sound captions, separate voice/music/effects controls, ducking, muted accessibility and reduced motion. Missing audio must never block play.

## Save and recovery

Use a separate versioned save namespace for the revised campaign. Leave V09 (zafu.campaign.v5.1), standalone reviews, v1–v3 and settings intact. Introduce a new validated slot for changed checkpoints. Derive story facts from the stable chapter and checkpoint wherever possible. The old CS numbers have different meanings. Never silently reuse scene flags. Confirm new story or corrupted-save replacement and permit session-only completion. Save chapter entry, Spectral Fang unlock, safe crossings, Lyra’s release, both revelations, boss entry, ritual break, the escape arch, rescue and completion. Restore only grounded poses and validated abilities. Reset active inputs, damage windows and pursuit on retry.

Use one completion path per film for natural finish, skip and recovery. Pause and blur must suspend scene clocks and sound. On entry to the safe ridge record completion once before CS05. Preserve it through credits and reload. Keep only anonymous local timing, death, frame and skip data. Never upload telemetry.

## Distribution and asset budget

Ship a static HTML5 ZIP with index.html at its root and hashed local assets. Keep the source workspace, old builds, uncompressed audio, art masters, AI prompts and test fixtures outside the package. These are project limits, measured in decimal MB.

| Shipped content | Total MB | Included in first load, MB |
| --- | ---: | ---: |
| HTML, code, UI, fonts and effects | 3 | 2 |
| Zafu, wolf variants and shared animation | 9 | 5 |
| Lyra, Captain, villagers, cultists and Guardian | 12 | 2 |
| Environment geometry, lighting and textures | 16 | 3 |
| Cinematic video, animation and masks | 6 | 1 |
| English voice clips | 3 | 0.3 |
| Music, ambience and effects | 6 | 1.2 |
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
| G01 | Start in English. Run each market lane after skip and full playback. Identify the sanctuary, avoid lethal villager damage and enter the forest once. |
| G02 | Lose the hunt and retry. Break the curse directly. One nonlethal contact, one unlock, no necklace transfer. Verify both trails, fast exit and a solo reload at Shrine Echo. |
| G03 | Run both paths without E, with audio muted and at sprint. Test parry, bypass, blocked dash, early fall, long landing, reload before and after rescue and G04 entry. Verify both family clues, route-specific captions and one rescue. |
| G04 | Test both paths muted, quick victory, missed counter, no wolf, repeated F, pre/post-clasp recovery, skip at 1/22/44 s, full film and G05 transfer. Check cloth, pendant and knowledge parity. |
| G05 | Vessel identity and the Captain’s trap survive skip. Defeat the Captain through direct combat without mandatory Q. |
| G06 | Win with either wrist or neither. Miss a pulse and a finishing opening with audio disabled. Recover without a softlock. |
| G07 | Escape pursuing shadows, fall, retry, rescue, cross the ridge and exit credits. Reload and cancel restart. Completion fires once. |
| G08 | Compare pause, focus loss, skip, full playback and reload for all five films. Confirm no extra camera interruption in play. |
| G09 | Review every take and caption, English-only strings, missing audio, silent mode, reduced motion and readable UI at 720p. |
| G10 | Resume each chapter. Test V09 and v1–v3 isolation, damaged current saves, blocked storage and restart cancellation. |
| G11 | Record archive, extracted and first-load bytes. Verify a cold start to control within 10 s at 20 Mbps using the opening skip. Measure unskipped playback separately. |
| G12 | Target 30 FPS at 720p on Intel UHD and 60 FPS at 1080p on RTX 3050 Laptop. Frame-time p95 targets are 42 and 23 ms. Test village, forest, Guardian, rescue and the heaviest transition on hardware. |
| G13 | Five new players, no coaching. At least four finish unaided. Median of at least four finishes within 20–30 minutes excluding pauses and loading. Report scene skips and retries. |
| G14 | Confirm browser embedding, input focus, audio unlock, asset rights, AI contribution and new work against the archived baseline. |

Use the [jam rules](https://itch.io/jam/ai-jam-6) and [HTML5 upload guide](https://itch.io/docs/creators/html5) at release review. Keep the game free and playable in-browser. Document majority AI assistance and majority new content for this existing project. Publishing requires owner approval.
