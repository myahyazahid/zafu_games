# ZAFU · Wild Odyssey
## Product requirements · v0.4

[Story review](storyboard/gerhana/index.html) · [Shot list](storyboard/gerhana/alur.md) · [English voice script](storyboard/gerhana/voice.md) · [Production plan](TAHAPAN.md) · [Previous PRD](PRD-v0.3.md)

**Release goal.** A free, single-player third-person dark fantasy adventure for desktop browsers. Target a 20–30 minute first run. The player hunts a beast, learns to take its shape and finally recognizes what happened the night the village burned.

**Status.** This is the design for the next build. The [current prototype](../story/index.html) still follows the village well and seed story. Its movement, combat, wolf encounter, bridge, save system and HUD are starting points. Its eight chapters, temporary interactions, Indonesian copy and single-file packaging do not count as delivered v0.4 content. The new concept art is for review. No recorded voices or finished cinematics are implied.

## Narrative and player contract

The Captain used the Order of the Eclipse to provoke Zafu’s first uncontrolled change. Zafu destroyed the village and lost the memory. Lyra let the Captain move the curse into her to save her brother. He needs the siblings together to awaken the Hollow Guardian. Her gray wolf carries the pendant that puts Zafu on her trail.

The player learns the truth through evidence. Show the outward hinges and the neighbor’s fear before the beast, then the familiar scar and Lyra’s recognition before the mirror. Reveal Zafu’s responsibility in chapter 5. At the climax the player deliberately interrupts an attack to answer Lyra’s signal. The siblings escape and choose to face the survivors. A violet iris leaves the fate of the curse open.

**SHAPE UP.** The same shift that lets Zafu follow a scent and cross a gap becomes a threat in the final battle. Learning when to return to human form is essential to victory. The gray wolf is a separate animal. Neither wolf wears a scarf.

## First-run pacing

| Chapter | First run | Play | Scenes | Save ID |
| --- | --- | --- | --- | --- |
| 1. The Silent Village | 00:00–04:00 | 03:30 | 00:30 | `village` |
| 2. The Hunted | 04:00–08:00 | 03:39 | 00:21 | `forest` |
| 3. The Forbidden Ruins | 08:00–12:00 | 03:48 | 00:12 | `ruins` |
| 4. The Prisoner | 12:00–16:00 | 03:30 | 00:30 | `prison` |
| 5. The Betrayal | 16:00–20:00 | 03:00 | 01:00 | `mirror` |
| 6. The Hollow Guardian | 20:00–25:00 | 04:30 | 00:30 | `guardian` |
| 7. Escape | 25:00–27:00 | 01:18 | 00:42 | `escape` |
| Total | 27:00 | 23:15 | 03:45 | complete |

The timeline includes all 14 scenes. It ends at the first credit. Full playback adds 225 seconds to 1,395 seconds of playable content. Measure active play, actual scene time, retries, optional exploration, load and pause separately. Report elapsed session time too. Never use forced waits or extra enemy health to fill minutes.

## Chapter requirements

### 1. The Silent Village · [Panel 1](storyboard/gerhana/index.html#panel-01)

**HUD objective** — Find Lyra and get out of the village.

Wake on the ridge, inspect the broken door and collect the kitchen key. Release the cart to block pursuers. The gate needs the key. Villagers can be avoided. Save the gate exit and play the first two whistles.

### 2. The Hunted · [Panel 4](storyboard/gerhana/index.html#panel-04)

**HUD objective** — Follow the whistles and free the wolf.

Read the paired tracks. Three visible tethers drive the gray wolf’s attacks. Break the knots from different angles, receive the pendant once, play its message and open the crescent door. Keep the pendant.

### 3. The Forbidden Ruins · [Panel 7](storyboard/gerhana/index.html#panel-07)

**HUD objective** — Learn to shift and follow Lyra’s scent.

Collect the cage clue, align moon → claw → eye and unlock E and Q together. Use spirit scent and a marked leap to reach the prison. A fall returns the player to the latest safe bank.

### 4. The Prisoner · [Panel 10](storyboard/gerhana/index.html#panel-10)

**HUD objective** — Free Lyra and cross the bridge together.

Enter through the gap, shift back, open the cell and return the pendant. Follow Lyra’s chalk marks. Hold the pursuers while she operates the winch. Enable the rope shot only when she is safe. Both must cross.

### 5. The Betrayal · [Panel 13](storyboard/gerhana/index.html#panel-13)

**HUD objective** — Recover last night’s memory and stop the Captain.

Identify the Captain, follow scent to the correct mirror and inspect the claw and tower. Record both revelations even if CS09 is skipped. Bait the heavy strike, bind the arm and break the hilt. Lyra dispels the decoys.

### 6. The Hollow Guardian · [Panel 17](storyboard/gerhana/index.html#panel-17)

**HUD objective** — Break the ritual without losing control.

Choose either wrist. Bind exposed hands and break both crystals. Dodge the wave as a wolf. After CS11, hold E through both pulses. The ring becomes vulnerable. A charged shot at the exposed ring releases Lyra.

### 7. Escape · [Panel 22](storyboard/gerhana/index.html#panel-22)

**HUD objective** — Get Lyra out and return to the ridge.

Restore both characters at the latest arch after a fall. Pull Lyra up, reach the ridge and sit with F. Commit completion once before the final scenes. Play the violet blink and credits. Returning to the title preserves completion.

## Controls and balance

| Input | English action | Contract |
| --- | --- | --- |
| WASD, C, X | Move, Sprint, Walk | Relative to camera. Sprint consumes stamina. |
| Mouse, arrows, wheel | Look, Zoom | Arrow keys and middle drag work without pointer lock. |
| Space, Shift | Jump, Dodge | Spirit form leaps at paw marks and dashes instead of rolling. |
| F | Interact | Context prompt for clues, levers, mirrors and rescue. Human hands required for mechanisms. |
| Left click or J | Spirit Bloom / Solar Lance | Tap for combo. Hold 1.2 s and release for a charged shot costing 20 mana. |
| Right click, Tab | Lock On, Cycle Target | Select visible valid threats. No targeting Lyra. |
| E | Spirit Shift | Unlock at the shrine. Grounded only. The final pulse override uses Hold E. |
| Q | Root Bind | Human only. Can pin an exposed arm at full HP. A spirit receives a return-to-human prompt. |
| Esc, H | Pause, Controls | Blur also pauses and clears all held actions. |
| Hold Space | Skip Scene | Only during a cinematic. Require a fresh press after playback. |

- Start at 100 HP, mana and stamina. Restore resources and clear transient attacks at safe spawns. Reuse the existing third-person camera, collision handling and adaptive graphics.
- Start tuning with three 60 HP knots, 15 damage per wolf pounce, a 100 HP sword hilt and two 200 HP wrist crystals. Telegraph attacks with movement and sound. Apply damage once per strike. Cover blocks shots. No friendly damage.
- Root Bind heals up to 25 HP, with a 12 s cooldown. A valid bind lasts 4 s. A missed window always returns. Telegraph the next opening after cooldown. Persist crystal damage between cycles. Retry a lost boss attempt with both crystals intact. Retrying the whistle or ring never resets the duel.
- Keep Lyra on authored routes with safe waiting points, no escort health bar and no collision that blocks the player. Recover her at the last clear anchor if separated. A rescue trigger cannot fire twice.
- Show one objective. At 15 s without progress, highlight a landmark. At 30 s, add an English action prompt. Reset on progress. Pair audio cues with shapes, captions and light. No mandatory clue depends on color or sound alone.

## Cinematic and language requirements

Use the [14-scene edit list](storyboard/gerhana/alur.md) for trigger order, lengths and skip destinations. Real-time 3D reuses the loaded cast, cameras and environment. Motion comics use layered foreground, background, masks, lighting and restrained movement for memories and close-ups. Match the last pose to the gameplay camera. Do not ship full-length rendered video or raw contact sheets.

**English only.** All player-facing text, recorded speech, AI voice output and subtitles must be English. This includes boot and error states, menus, settings, controls, tutorials, HUD, hints, objectives, journal, signs, dialogue, accessibility captions, save warnings, pause, death, credits and the browser wrapper. Use one English string catalog and one approved line per take ID. Preserve proper names and required legal attribution. No Indonesian fallback strings.

**Voice production.** The [recording manifest](storyboard/gerhana/voice.csv) contains 29 spoken takes. Use original licensed English AI voices for Zafu, Lyra, the Captain and the villager. Keep casting consistent. Archive provider, model, voice ID, usage rights, pronunciation, take version and approval. Check every take against the subtitle. Mix separate Voice, Music and Effects controls. Duck music under speech. Keep subtitles on by default, with named speakers and at most two lines at once. Split long cues at natural pauses. Missing audio falls back to timed captions without blocking play.

**Scene state.** Freeze enemy logic and gameplay input, keep pause available, show Hold Space to Skip, and honor reduced motion. Use a single idempotent completion handler for playback, skip and recovery. Stop dialogue, clear captions, release the camera and apply the listed result exactly once. Never skip the interactive whistle or final shot. Persist the flashback summary in the journal. Allow credits to be skipped.

## Save and recovery

Use a new local key `zafu.story.v3` for the incompatible campaign. Store schema version, chapter ID, safe anchor, completed actions, visited scene IDs, pendant owner, puzzle progress, rescue flags and completion. Derive powers and gates from validated progress. Do not restore an airborne position, active attack or partial held key.

- Save chapter entry, shrine unlock, landing, cell release, bridge exit, mirror revelation, boss entry, ritual break, escape arches and completion. Retry at the latest valid anchor.
- Preserve v1 and v2 records. Offer **Start New Story** with an English explanation for legacy saves. Do not silently map old seed-story progress into this campaign. Prefer valid v3. Confirm before replacing progress or damaged data. Keep preferences separate. If storage fails, allow a session-only finish.
- Record anonymous local chapter entry, exit, failures, pauses, skips and scene durations. Do not send telemetry. Keep review notes outside game saves.

## Distribution and asset budget

Ship a static HTML5 ZIP with index.html at its root and hashed local assets. Keep the source workspace, old builds, uncompressed audio, art masters, AI prompts and test fixtures outside the package. These are project limits, measured in decimal MB.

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

**Release gates.** Count every extracted file once. Fail over 60,000,000 bytes. Also record ZIP bytes and keep the upload within 60 MB. The first-load column is a subset. Sum cold, uncached response bodies through first playable input, including startup requests still in flight. Cap at 15,000,000 bytes. Record transfer bytes separately. Budget overruns require an offset elsewhere. Never count the reserve twice.

Use shared rigs, compressed GLB geometry, KTX2 textures where supported, WebP comic layers and compressed mono voice clips. Include decoder costs. Load the ridge, village, CS01 and essential UI first. Prefetch the next section only after control returns. Release old textures and audio at safe transitions. Show a retry option for failed chapter loads. No runtime AI service or external CDN dependency. Test local hosting with network access limited to the package and verify the embedded browser build before release.

## Acceptance tests

| ID | Required evidence |
| --- | --- |
| G01 | Cold start, English menus and key prompts. Block premature exits. Complete the village without killing a villager. |
| G02 | Free the gray wolf, recover after death, confirm one pendant and no early E/Q. |
| G03 | Save the rings, unlock both powers once, try a human jump, fall twice and recover as a wolf. |
| G04 | Open the cell, interrupt the escort, attempt an early rope shot and recover at the bridge. |
| G05 | View and skip CS09. Both paths log the same truth. Defeat the Captain after a failed bind. |
| G06 | Test both wrist orders, full-HP bind, missed pulses, missed shot and muted play. No phase lock. |
| G07 | Fall during escape, pull Lyra up, sit, skip credits and reload. Completion fires once. |
| G08 | For each of 14 scenes, compare natural finish, skip, pause, focus loss and reload. No stuck camera, doubled reward or overlapping voice. |
| G09 | Review every take and caption, English-only strings, missing audio, silent mode, reduced motion and readable UI at 720p. |
| G10 | Resume each chapter. Test v1/v2 isolation, corrupt v3, blocked storage and restart cancellation. |
| G11 | Record archive, extracted and first-load bytes. Verify a cold start to control within 10 s at 20 Mbps using the opening skip. Measure unskipped playback separately. |
| G12 | Target 30 FPS at 720p on Intel UHD and 60 FPS at 1080p on RTX 3050 Laptop. Frame-time p95 targets are 42 and 23 ms. Test village, forest and Guardian on hardware. |
| G13 | Five new players, no coaching. At least four finish unaided. Median of at least four finishes within 20–30 minutes excluding pauses and loading. Report scene skips and retries. |
| G14 | Confirm browser embedding, input focus, audio unlock, asset rights, AI contribution and new work against the archived baseline. |

Use the [jam rules](https://itch.io/jam/ai-jam-6) and [HTML5 upload guide](https://itch.io/docs/creators/html5) at release review. Keep the game free and playable in-browser. Document majority AI assistance and majority new content for this existing project. Publishing requires owner approval.
