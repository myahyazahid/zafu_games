# 5D · Campaign V02

[Play offline](../../output/builds/campaign-v02.html) · [Mountain Pass, eight views](../../output/previews/campaign-v02.jpg) · [Campaign rules, checks and open items](campaign-v01.md)

Private review, 30335622 bytes. V01 stays available. Same save, so progress carries over.

## Mountain Pass

The owner reported Zafu passing through rock and a trail that felt cramped. Purple ridge rocks from the village backdrop reached about 1.6 m into the first bend. The cliffs, floor and collision were also defined separately.

- [pass-route.mjs](../../story/pass-route.mjs) now describes the trail once. Cliffs, floor, player and camera use it. The walkable width went from 4.3 to 5.6 m, with 0.6 m more before rock starts on each side.
- The village ridge sits behind the trail's cliffs. Roots and loose stones moved to the wall, and boulders fill the inner bends.
- `node story/check-mountain-pass.cjs 0` samples every surface between knee and shoulder height, then runs, rolls and jumps into the walls from all directions. Solid surface points within a shoulder of the walkable area went from 190,891 to 0. Only fern leaves still reach the edge. All 73,325 movement samples stayed on the trail.
- The village check, menus, three memory laps and a full run to credits passed again with software rendering. Frame rate was not measured again.
