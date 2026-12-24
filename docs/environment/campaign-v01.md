# 5D · Campaign V01

[Play offline](../../output/builds/campaign-v01.html) · [Nine frames, ending included](../../output/previews/campaign-v01.jpg)

G01–G07 run as one story in one offline HTML file (30,334,898 bytes). Open it in Chrome or Edge. Private review only. It embeds the AMVs combat pack and third-party voices, so do not upload or share it before their use is cleared.

## What changed

- **One campaign.** Leaving a place fades to the next one with its name. There is no menu between places. Movement keys that are held and the captured mouse carry over. If the mouse was released during a crossing, the game waits on Pause.
- **250 HP everywhere.** G01–G04 used 100. Each place starts at 250, damage lasts within that place, and a retry or a reload returns 250 at the latest checkpoint. Heals keep their old amounts in points, so each one restores a smaller share of the bar than before.
- **One save.** `zafu.campaign.v5.1` holds `{version, chapter, checkpoint, completed}`. Older saves (`zafu.story.*`, `zafu.chapter.v5.*`) are neither read nor changed. A damaged save stays as it is until the player confirms a new story. With storage blocked, progress lasts until the page closes.
- **Title.** Continue, New story (asks before replacing progress) and Credits for all seven places. Pause and death offer a way back to the title.

The chapters are the same source files as the standalone reviews. Each exports a function that receives its host. [solo.js](../../story/solo.js) runs one chapter by itself, [campaign.js](../../story/campaign.js) runs them in order. Only one chapter exists at a time. On leaving, its audio device closes and its models, textures and shaders are released.

## Build and check

Run from the repository root. The build needs the private inputs already in `prototype/`, `tmp/5b1/`, `tmp/5d/` and `output/packages/`.

```
node story/build-campaign.cjs
node story/test-campaign-save.mjs
node story/play-campaign.cjs 0 gate
node story/play-campaign.cjs 1 yard
node story/check-campaign.cjs
node story/bench-campaign.cjs
```

Do not run the last four together. They share `tmp/5d/campaign-test.html`. The seven standalone builders now write the next version number, so the earlier review files stay as they were.

## Results · 24 December 2026

Checked in Chrome 159 with software rendering. That covers behavior. It says nothing about frame rate.

| Check | Result |
| --- | --- |
| Clean save to credits | Passed through Bell Gate and through Bakery Yard. Every place opened at 250 / 250 HP with one audio device and no menu. |
| Checkpoints | Reloaded and continued at the start of each place and at all 23 named checkpoints. |
| Pause, mute, death, retry | Passed. Mute stays on in the next place. A story started muted can turn sound back on. |
| Title, replace, credits | Passed. Cancel keeps the save. |
| Three laps through all places | GPU object counts are identical on laps two and three. The first run leaked one bark texture per lap, now fixed. |
| Damaged save | Shown on the title and left untouched until a new story is confirmed. |
| Offline release file | No network requests and no console errors. |
| Standalone chapters | The scripted play of G02–G06 and the G01 check passed after the change. G07 passed on the laptop. |

Frame rate on the laptop, Chrome with Intel UHD through D3D11, 1280 × 720, plugged in. About 3.5 seconds per place, after a real crossing. The gate is 30 FPS with p95 at or below 42 ms. The target is 60 FPS.

| Place | FPS | p95 ms | Crossing s |
| --- | ---: | ---: | ---: |
| G01 | 50.9 | 27.8 | 1.7 |
| G02 | 74.9 | 14.3 | 1.4 |
| G03 | 66.6 | 20.7 | 1.4 |
| G04 | 71.3 | 27.4 | 1.5 |
| G05 | 82.0 | 14.1 | 2.1 |
| G06 | 73.4 | 20.8 | 1.1 |
| G07 | 70.5 | 20.8 | 1.1 |
| G01 again | 56.2 | 21.0 | 1.6 |

All pass the gate. G01 is below the target. The RTX 3050 was not measured, because Chrome used the Intel GPU.

## Open

- **Length.** Scripted play takes 9 minutes of game time, including films. The PRD asks for 20–30 minutes on a first run. A script knows the route and never explores, so this does not settle it. Time a first play by a person before lengthening anything.
- **Size.** The PRD limits first load to 15 MB. This single file is about twice that. Splitting it per chapter belongs to stage 6.
- **Audio rights.** AMVs and the pending voices still need clearance or replacement before anything goes public.
