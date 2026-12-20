# ZAFU · Wild Odyssey — Production roadmap v0.4

[PRD and test IDs](PRD.md) · [Visual review](storyboard/gerhana/index.html) · [English script](storyboard/gerhana/alur.md) · [Voice takes](storyboard/gerhana/voice.csv) · [Archived production record](TAHAPAN-v0.3.md)

## Handoff

**Current milestone — design approved for production planning.** The new campaign is specified in English. The playable build still uses the earlier story. Checkmarks below refer to documents or existing prototypes, never to untested release features.

- [x] Keep the previous PRD, storyboard and roadmap available. Preserve the Indonesian review and its original art.
- [x] Map seven chapters, 24 concept panels, 14 skippable scenes, 29 English voice takes and the 60 MB budget.
- [x] Identify reusable prototypes from stages 0–3.6. These include locomotion, spells, gray and spirit wolves, knot combat, camera, bridge recovery, saves, chapter tracking and local timing.
- [ ] Revalidate all reused systems against the new story. Old U-series tests and the temporary eight-chapter route are historical evidence only.
- [ ] Produce, license and integrate the English voice tracks, subtitle timings, comic layers and real-time camera sequences.

## Stage 3.7 — Campaign and delivery foundation

Start here. Retain the old build until the new one passes the end-to-end smoke test.

1. Capture Git status, build hash and byte count. Separate pre-jam assets from new work. The original practice HTML measured 4,839,350 bytes with SHA-256 `DF79BEB91696A6BFA37CCA6273285D073C593AF1D6BE6BC3F266C2267E179469`. The later story prototype measured 10,439,514 bytes. Recheck before comparing.
2. Replace the seed route with the seven IDs in the PRD. Implement prerequisite flags, companion anchors, checkpoints, journal, local timing and v3 save validation. Show the legacy campaign notice. No debug chapter controls in the release.
3. Extract every string into an English catalog. Include title, HTML language, load failures, interaction verbs, tooltips, accessibility labels, prompts, pause, storage warnings and credits. Remove all legacy objective fallbacks.
4. Split the bundle into shared assets and chapter packs. Add a reproducible size report by directory, archive, extracted total and first-load requests. Enforce the PRD gates before adding new assets.
5. Build one complete opening sample. Combine CS01 comic layers with a 3D camera handoff, a licensed English AI take, timed subtitles, optional captions, ducking, pause and skip. Test the no-audio path.
6. Connect placeholder encounters through the final credits. Compare save state after playback and skip, including CS09, CS11 and completion. Confirm no mandatory combat is auto-completed.

**Exit** — a tester can reach credits in an English graybox build, resume all seven chapters and inspect a size report. Run G08, G10 and G11 on the sample. The final tests remain open until all content is integrated.

## Stage 4 — Playable chapters

| Stage | Panels / scenes | Deliverable | Exit |
| --- | --- | --- | --- |
| 4A · Village | 01–03 / CS01–02 | Burned ridge, outward hinges, key, cart trap, two villagers, whistle cue. | G01. The key gates departure. Check first-load bytes again. |
| 4B · Forest | 04–06 / CS03–04 | Cloth and paired tracks, wolf pursuit, three knots, pendant exchange and crescent door. | G02. Keep both wolf rigs scarf-free. |
| 4C · Ruins | 07–09 / CS05 | Cage clues, rotating rings, spirit scent, unlock and marked leap. | G03. Powers survive reload. |
| 4D · Prison | 10–12 / CS06–07 | Lyra rig, cell lever, sleeve reveal, chalk route, winch and controlled rope shot. | G04. Lyra always reaches the safe anchor. |
| 4E · Mirror | 13–16 / CS08–09 | Captain, mirror selection, two playable clues, flashback, hilt encounter. | G05. The reveal survives a skip and death. |
| 4F · Guardian | 17–21 / CS10–11 | Two wrists, wave, controlled shift, pulse prompt and eclipse ring. | G06. Defeat it with voice and effects muted. |
| 4G · Escape | 22–24 / CS12–14 | Escape arches, rescue, ridge, violet blink, title, credits and restart. | G07. No repeated rescue or reward. |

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
