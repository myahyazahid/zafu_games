# 5D · Campaign V04

[Play offline](../../output/builds/campaign-v04.html) · [Six passages, before, during and after](../../output/previews/campaign-v04.jpg) · [Campaign rules and open items](campaign-v01.md)

Private review, 30494539 bytes. V01 and V02 stay available. Same save, so progress carries over. There is no V03.

## What changed

The owner disliked the black screen between chapters and saw that the maps did not join. Three chapters even ended at a wall.

- Every map now ends in a passage that the next map begins with. The passage has the same shape, light and position in both places. Its far opening already shows the next map.
- Zafu keeps the position, camera direction and held keys across the change. The wolf and Lyra keep their places.
- The last picture stays on screen while the next chapter loads, then dissolves. Only the chapter name appears over it. The picture stands still during loading.
- Chapter 6 still opens with its own film, so that change is a dissolve into the film.
- The mirror at the end of the Ancient Corridor is now an open ring that Zafu walks through. It no longer reflects.
- A quality drop used to blank the canvas for one frame. It now happens before drawing.

[threshold-route.mjs](../../story/threshold-route.mjs) holds the twelve positions, walk limits and finish lines. [threshold.js](../../story/threshold.js) builds the art. The pictures in `assets/environment/passages/` were taken from the game itself. If the start of a map changes, take its picture again.

## Checks

Software rendering, 24 December 2026.

- `node story/check-passages.cjs 0` walks all six with W held and the camera turned. It checks position, camera, brightness during the change, walking on without a new press, and turning back.
- Full runs to the credits, all 23 checkpoints, menus, three memory laps, storage, quick exits, the Mountain Pass and the route tests passed.
