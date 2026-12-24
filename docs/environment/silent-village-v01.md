# G01 · The Silent Village

Target for laptop players. Reuse the 4A.3 timber, plaster, cobble, street fire and bell assemblies. Give the Spirit Blade a clear silhouette, keep the wet central lane cooler than the fire, show two usable openings under stress, anchor roofs to walls and preserve the broken bell above the fork. Medieval architecture controls construction, stylized fantasy controls color. Original combat, stable village identity. Only layout, effects, gameplay and performance adaptations.

Control views at 1280 × 720, 51° vertical, exposure 1, seed 5823, full quality, time 1.25 s, game HUD. Follow Zafu at (0,0,52) facing north. Stress at (-3,0,32) facing the bakery, yaw -0.32. Record transforms with the harness. Compare the first playable integration to corrections. The 4A.3 camera differs, so use editorial visual review, no pixel similarity. Required checks are navigation (both nonlethal exits, no legacy tasks), stability (moving camera, shadow and chapter handoff), performance (Intel UHD 720p at least 30 FPS, p95 ≤42 ms), packaging (offline, initial under 15 MB). Aim for 85 with no grade below 3 and no failed checks. Baseline plus up to four corrections. Self-review.

[Playable HTML](../../output/builds/silent-village-v01.html) · [Seven gameplay views and two baseline frames](../../output/previews/silent-village-v01.html) · [Build and test commands](../../story/README.md#5d--the-silent-village--g01)

## Delivery record

G01 covers the broken doorway, shield ambush, possessed villagers, Bell Gate and Bakery Yard exits, Mountain Pass and first pines. It stops at the G02 boundary. The yard uses a physical turn sign. The arch and bell frame the direct route. Captions, shutter movement and the two whistles run in play. The opening film and spoken performances remain in 5E. Soldier art reuses the existing KayKit units. Only soldiers have a lethal health state.

Self-review with Redscale Graphic 2.2.0. The score measures alignment with the target, not a percentage match to the [4A.3 gallery](../../output/Zafu-4A3-Comparison.html). The reference has stronger sky separation above the tower. The new framing prioritizes blade clearance and the two lanes. The former cart and inspection marker are absent. Locked camera positions were (0.360, 2.344, 56.429) and (−1.265, 2.344, 36.091). Side camera uses the same lens and pitch. The harness samples the game camera at scripted player positions.

| Pass | Score | Result |
| --- | ---: | --- |
| Initial integration | 16.25 | Fence blocked entry, cart blocked the yard |
| 1 | 75 | Cleared camera arms and initialized guard poses |
| 2 | 75 | Corrected scale, stone and lighting. Bakery branch failed stability |
| 3 | 80 | Cleared side lane, restored tree depth and forest horizon |
| 4 | 85 | Supported sign, restored bronze focal point, clarified turn and reduced hidden rendering |

Final grades in rubric order are 4, 3, 3, 3, 3, 4. Fire cores remain bright and small cliff faces can stretch. The runner returned PASS. Local evidence lives in `tmp/5d/review.json` and `tmp/5d/result.json`. The gallery preserves the entry and yard before and after.

## Measurements and limits

- Standalone HTML is 11,262,543 bytes. Offline headless Chrome, Intel UHD D3D11, 1280 × 720. The first production sprint measured 29.6 FPS with p95 41.9 ms. After culling hidden kitchen props and cedar instances, the final sample measured 53.26 FPS and 27.8 ms p95 from the opening to the pass. The rotating synchronous readback test measured 53.17 frames/s and 21.4 ms p95. These short measurements can vary with other laptop activity. No sustained thermal or RTX result.
- Deterministic simulation reached the forest through Bell Gate in 16.59 s and Bakery Yard in 18.16 s, both with 88 HP and zero player strikes. Engaging both soldiers took 29.38 s with 79 HP left. Idle exposure caused death. Retry restored full HP. Production reload restored the passage checkpoint.
- Pacing remains open. Scripted routes do not demonstrate the three-minute first-play target in the PRD. Review the encounter before scaling later chapters. Avoid forced timers or mandatory kills.
