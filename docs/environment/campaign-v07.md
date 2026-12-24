# Campaign V07, six different ways through

[Play offline](../../output/builds/campaign-v07.html) · [The six places and the arena](../../output/previews/campaign-v07.jpg) · [Enemies, V06](campaign-v06.md) · [Films and voices, V05](campaign-v05.md) · [Connected maps, V04](campaign-v04.md)

Private review. All earlier builds stay available. Same save, so progress carries over. The build embeds AMVs audio and must stay private.

## What changed

- **No stop between chapters.** The next place is built in small steps while the current one is still played. The change happens inside one frame and Zafu keeps his stride. If the next place is not ready, he walks on for up to two seconds. Only after that does the held picture of V04 appear.
- **Six different places** instead of one tunnel:

| Between | Place |
| --- | --- |
| 1 and 2 | A mossy ravine under giant roots, open to the sky |
| 2 and 3 | A flooded cave behind the waterfall, lit by crystals |
| 3 and 4 | The hall of the old kings, with stone guards and fire |
| 4 and 5 | A walk between tall crystal mirrors |
| 5 and 6 | A bridge under the eclipse, with stars on both sides |
| 6 and 7 | A broken terrace at sunset |

- **A walk into the arena.** Chapter 6 starts on the bridge. Zafu enters the arena and sees the Guardian across it. The film begins when he steps onto the inner ring. Continue from the start of chapter 6 begins on the bridge as well.
- **The gap at the Mountain Pass is closed.** The cliffs now reach the rock face of the passage on both sides.

## Source

- [campaign.js](../../story/campaign.js): `watch` decides when to build, `prepare` builds, `warm` hands shaders, textures and shapes to the graphics card in portions, `swap` changes places. [pace.js](../../story/pace.js): `breathe()` splits long work between frames. Chapters read their page through `host.page`, because two of them exist for a while.
- [passage-rooms.js](../../story/passage-rooms.js): the six places. [threshold.js](../../story/threshold.js): light, doorways and the picture of the next map. Widths are in [threshold-route.mjs](../../story/threshold-route.mjs).
- [sanctuary-route.mjs](../../story/sanctuary-route.mjs): phase `enter` comes before `film`.
- If the first view of a map changes, capture its picture in `assets/environment/passages/` again.

## Checks

Run in a cloud container with software rendering:

- `check-passages.cjs`: all six crossings with W held. Zafu moves in every frame around the change, nothing covers the page, the camera and the key carry over. In chapter 6 the film starts only inside the arena.
- `check-campaign.cjs`: resume, screens, memory, haste and storage. New parts: `walk` (two laps on foot, equal memory) and `early` (pause, title and a crossing before the next place is finished).
- `play-campaign.cjs`: New Game to the credits by both village routes.
- `check-films.cjs`, `check-mountain-pass.cjs`, `test-foes.mjs` and the route tests.
- Standalone checks of chapters 2 to 7. The one of chapter 1 stops at its old enemy layout, which V06 replaced. Its movement part passes.

Frame times on the laptop GPU are not measured yet. Run `node story/bench-crossings.cjs` there: it prints the longest frames while the next chapter is built and at each change.

Open: nobody has walked the six places by hand yet.
