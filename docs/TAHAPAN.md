# ZAFU · Wild Odyssey / Production roadmap v0.9

[PRD](PRD.md) · [Storyboard](storyboard/gerhana/index.html) · [Script](storyboard/gerhana/alur.md) · [Voice list](storyboard/gerhana/voice-v09.csv) · [Claude handover V5](../handover.md) · [Baseline](STATUS.md)

**Scope.** The current private [Campaign V09](../output/builds/campaign-v09.html) already connects all seven chapters. Work forward from that integration. Its content, timings and test evidence describe v0.5. The G01–04 boards and revised scripts describe the next iteration. A checked design row does not certify runtime behavior.

| Work | State | Evidence |
| --- | --- | --- |
| 3–4G | Historical reference | [Older production history](tahapan-v05.md) |
| 5A–5C | Combat, encounters, traversal and recovery available | [Source and test guide](../story/README.md) |
| 5D | Connected, including six traversable approaches and enemy health bars | [V07](environment/campaign-v07.md), [V08](environment/campaign-v08.md) |
| 5E | Five moving films and prior audio in V09 | [V09 notes](environment/campaign-v09.md). Pending evidence placeholders are not measured results. |
| 5F | Duskhollow story migration | Design delivered. 5F.1, 5F.2 and 5F.4 are built and wait for review. All other runtime tasks open. |
| 6–7 | Verification, optimization and publication review | Repeat on the exact new package. |

## 5F.0 — Establish the baseline

- [x] Write the seven-chapter story, 41 panels, five film targets, prop continuity and 63 English take drafts. Keep [G01 visual review](storyboard/gerhana/duskhollow-v01/index.html) and its [map](storyboard/gerhana/duskhollow-v01/map.svg).
- [ ] Record the source revision, changed files, input availability, both market runs, frame pacing, transitions and current package bytes before modifying gameplay. Preserve V09 and old saves. Use the next unused build number.
- [ ] Plan a separate campaign slot and checkpoint validator. Derive progression from stable stops. Account for live HP carry and chapter retry without reviving transient attacks. Update route bots, scene clocks, title and resume tests together with each changed chapter.
- [ ] Remove the previous family signal from the new campaign’s title, gestures, objective text, captions, ambient triggers, generated tones, spoken takes, bundles and test expectations. Replace each function with the visible evidence below. Keep old review artifacts reproducible. Preserve the single local market bell.
- [ ] Prepare English caption fallbacks for all new lines before audio production. Use V09 IDs. Unrecorded speech must never stall a chapter.

## 5F.1 — G01 / The Silent Village · 06:30

[P01–16](storyboard/gerhana/index.html#g01) · 110 s film + 280 s play. First review milestone.

- [x] CS01. Stage return, interrupted routine, daylight abduction, hidden paper, matching crest, overnight ride and wagon. Review two pies, blue bottle, gold embroidery, scar, uniform and elapsed time. The player sees the Captain. Zafu does not.
- [x] Build A–C. Place tracks, blind bend, woodcutter, safe conversation gap and first nonlethal confrontation. Preserve 250 max HP, smoke and breathing recovery. Sprint cannot suppress the critical clue.
- [x] Build D–E. Well ambush from above or bakery flank. Trigger only the selected ambush. Test backtracking. Both branches reach the sheltered witness before the north gate. Provide the short witness line on the fast path.
- [x] Build F–G. Pursuit through an open gate, two stone bends into Mountain Pass. Remove the old early exit. Validate saves at A/C/D/F and transition G. Verify full and skipped opening, both branches, neutral and aggressive runs, camera angles, local FPS and continuous entry to G02.
- [ ] Present a playable review with these four runs, village map comparison, HP, timings and issues. Preserve this build for later regression checks. **Built and tested, see [Silent Village V15](environment/silent-village-v15.md). Open: human runs.**

## 5F.2 — G02 / The Cursed Hunt · 05:00

[16 forest panels](storyboard/gerhana/whispering-forest-v01/index.html) · [A–G map](storyboard/gerhana/whispering-forest-v01/map.svg) · [PDF](storyboard/gerhana/whispering-forest-v01/whispering-forest-v01.pdf) · [Presence rules](karakter/spirit-wolf.md)

- [x] Story and visual proposal. Retain campaign P17–20, expand locally into F01–16. No change to shipped code.
- [ ] 2a. Profile the existing integrated route and crossings first. Preserve G01 edits in progress. Record time, attack windows, frame times and both approaches.
- [x] 2b. P17 / F01–04. Mountain Pass and Split Cedar fork. Two routes, one optional distant silhouette. Check sprint, reverse and high sightlines.
- [x] 2c. P18 / F05–08. Both routes converge at a medicine packet, then canopy ambush and archer cover. Cap simultaneous threats at two for initial tuning. No follower.
- [x] 2d. P19 / F09–14. Stage the bridge rescue independently from the camp. Show protective intent before smoke. Preserve the crossing on retreat. Build shrine, water and three nonlethal duel behaviors. Test burst damage, parry, misses, death and retry.
- [x] 2e. P20 / F15–16. Cloth scent, hand scar, optional memory, departure, Shrine Echo save, E unlock and optional strike. Test walking away during the gesture, pause, blocked storage, reload and solo canyon crossing.
- [ ] 2f. Separate permanent ability from temporary actor for all seven chapters. Check hidden actors do no offscreen work. Update bots, HUD, in-game hints, saves, voice triggers and tests. Deliver a private review from G01 exit through G03 entry with snapshots, route timings and laptop measurements. **Chapter 2 itself is done, see [Whispering Forest V04](environment/whispering-forest-v04.md). Open: the joined run with chapters 1 and 3, and a human run.**

## 5F.3 — G03 / The Forbidden Ruins · 04:00

[16 panels](storyboard/gerhana/forbidden-ruins-v01/index.html) · [Map](storyboard/gerhana/forbidden-ruins-v01/map.svg) · [PDF](storyboard/gerhana/forbidden-ruins-v01/forbidden-ruins-v01.pdf) · [Campaign P21–24](storyboard/gerhana/index.html#g03) · [Claude handover](../handover.md)

- [x] Design only. R01–16 cover 11:30–15:30 with alternate R08 and R09. Four draft lines, three heard on the high route.
- [ ] 3a. Confirm 5F.2 exit and old-save behavior. Block out A–G, preserve the waterfall sightline to the bridge, hide prison behind two bends. Show crescent and empty plinth on the run. Remove Zafu’s duplicate necklace.
- [ ] 3b. Build one skippable Warden using existing Sentinel assets. Test sweep, recovery, bypass and pursuit limit. Open both paths without clearing enemies.
- [ ] 3c. Prototype the desk and upper route, gallery stairs, cover and warning shot. Test both approaches, shield flank, sprint and same-floor E. Gate V09-P22-1 on the desk only.
- [ ] 3d. Replace automatic crossing with grounded landing detection, recover misses, trigger one rescue and checkpoint the mural. Verify missing wolf model and post-rescue reload.
- [ ] 3e. Stage both family clues, medicine and the guard’s order with named captions. Check sprint, muted run and G04 transfer. Keep the seal mystery intact.
- [ ] 3f. Update route tests, bots and save migration. Deliver both playthroughs, before/after laptop frame times, package delta, collision checks and checkpoint results. Time real players separately from bots.

## 5F.4 — G04 / The Prisoner · 04:00

[16 panels](storyboard/gerhana/the-prisoner-v01/index.html) · [Vertical map](storyboard/gerhana/the-prisoner-v01/map.svg) · [PDF](storyboard/gerhana/the-prisoner-v01/the-prisoner-v01.pdf) · [P25–29](storyboard/gerhana/index.html#g04) · [Claude handover](../handover.md)

- [x] Review design only. L01–16, 03:15 playable and CS02 00:45. Fourteen English drafts including twelve Reunion cues.
- [x] 4a. Connect G03 to the upper gallery. Remove old audio signal and companion dependencies. Confirm mute, sprint, Lyra sightlines and visible hoist.
- [x] 4b. Block out both stairs, local guard limits and extraction room. Verify upper enemies cannot stall the release. Test occlusion, chain reach and camera clearance.
- [x] 4c. Introduce the Executioner in play. Implement the six attack/recovery patterns and Lyra’s intervention. Test early victory, missed counter, repeated attempts and collision near bars.
- [x] 4d. Animate the single F release with actual models. Verify hand, boot, floor clasp and chain contact. Test repeated input and recovery either side of separation.
- [ ] 4e. Direct CS02 with the V09-P28 cues. Review English caption readability, breath, lip timing, cloth and pendant continuity. Test full watch, skip and reload into Ancient Corridor. **Built and tested for full watch, skip and reload. Open: voices and lip timing have not been judged by a person.**
- [ ] 4f. Deliver G03→G04→G05 runs for both routes, automated checks, gameplay captures, package delta and laptop median/p95 frame times against the same baseline. Time human runs separately. **Both routes, captures, package size and checks are in [The Prisoner V04](environment/the-prisoner-v04.md). Open: human runs and the laptop frame times of the final build.**

## 5F.5 — G05 / The Betrayal · 03:30

Proposed pacing test. P30 approach 35 s, P31 film 45 s, P32 duel 110 s, P33 exit 20 s. Reduce travel at both ends by 15 s each.

- [ ] [P30–33](storyboard/gerhana/index.html#g05). CS03, 45 s. Match the broken brooch, stage the childhood ritual, escape with the baby and memory seal. Show the split seal and wolf only in the memory. Remove the adult-transformation memory and the old bargain.
- [ ] Preserve mask contact and avoid mesh penetration. On watch, skip and reload, retain both truths. Validate a normal blade victory without Q, a clean duel retry and an active altar after Eclipse Gate.

## 5F.6 — G06 / The Hollow Guardian · 04:00

- [ ] [P34–37](storyboard/gerhana/index.html#g06). CS04, 20 s. Connect blood, ring and first safe attack lane. Preserve body and optional wrist routes.
- [ ] The protector holds back the shadow once at the first crisis, then disappears. Replace the old cue with two shrinking gold rings, a 0/2–2/2 HUD and Lyra’s warning. Release attack with movement still available. Retry the window alone if missed. Use one normal strike to split the ring.
- [ ] Test both wrists, neither wrist, misses, muted playback, low-motion mode, controller recovery and a clean descent to Broken Altar.

## 5F.7 — G07 / The Final Escape · 03:00

- [ ] [P38–41](storyboard/gerhana/index.html#g07). Keep the escape and final shot on the siblings alone. Retain three jumps, two partial lanes, seven starts and bypassable pursuit. Check wrist cloth in the grip shot and Lyra’s planted feet. Protect rescue and commit Together once.
- [ ] CS05, 40 s. Match the G01 ridge, touch the embroidery, resolve the pie conversation, leave one violet blink. Record completion before the film. Verify skip, credits, reload and cancel restart without replaying Guardian.

## 5F.8 — Editorial and audio integration

- [ ] Validate [V09 takes](storyboard/gerhana/voice-v09.csv) against actor, scene, trigger, visible lips and available recording rights. Panel time is not an audio timestamp. P14 is well-only. P22 is archive-only. Use F02, F06, F11, F12 and F15 for the six G02 lines. The short witness fallback reuses existing lines. Avoid overlapping mission-critical voices on sprint.
- [ ] Check captions, spoken words, gesture, cut and handoff at normal speed. Preserve approved metallic blade impacts and silent footsteps. Review the mix by ear. Clear or replace private AMVs samples before distribution.
- [ ] Run title to credits, both market routes, all skips, save recovery and every connector on the integrated build. Attach evidence to a new versioned report.

## 6 — Verification and optimization

- [ ] Repeat [C01–03, M01, I01, G01–10](PRD.md#acceptance-tests). Record version, device, graphics preset, controls, expected vs observed behavior and evidence. Log skips and crossings separately.
- [ ] G11–12. ZIP and extracted each ≤60 MB decimal. Cold payload ≤15 MB. Skipped opening to control ≤10 s at 20 Mbps. Measure 720p Intel UHD ≥30 FPS, p95 ≤42 ms and 1080p RTX 3050 Laptop ≥60 FPS, p95 ≤23 ms. Include transition peaks and a long run.
- [ ] G13. Five new players. Four finish unaided. Median 20–30 min among finishers. Compare against 30:00 watched, including 04:20 films. Record where players lose the clue, get lost or miss a tell. Adjust encounter spacing before adding objectives.

## 7 — Release review

- [ ] G14. Verify current jam rules, embed, focus, sound unlock, asset rights, credits, AI disclosure and changes from baseline. Retest the exact deliverable. No release with private audio or missing permissions.
- [ ] Attach package sizes, performance, playtest results and known issues. Obtain owner approval before publication.
