# Campaign V08, health bars for every enemy

[Play offline](../../output/builds/campaign-v08.html) · [Bars in game](../../output/previews/campaign-v08.jpg) · [Connected chapters, V07](campaign-v07.md) · [Enemies, V06](campaign-v06.md)

Private review. V07 with one addition. All earlier builds stay available. Same save. The build embeds AMVs audio and must stay private.

- Every living enemy within 24 m has a health bar above its head: old and new enemies, possessed villagers, wolves, the Executioner and the Captain.
- The pale part shows what the last blow took. After death the bar empties and fades.
- No bar while an enemy is still entering, while a guest sleeps, or during films. Walls and pillars hide the bar with its enemy.
- The Guardian keeps only his large bar at the top. The named bar at the top of the other chapters stays.

Source: [foe-bars.js](../../story/foe-bars.js), drawn from [foe-cast.js](../../story/foe-cast.js).

## Checks

Run in a cloud container with software rendering: New Game to the credits by both village routes, screens, memory over three laps, all six crossings, films CS02, CS04 and CS05, and `test-foes.mjs`.

`play-campaign.cjs` stops in V07 and V08 when it finds two open audio devices right after a crossing. The old sound is still fading out for half a second. Both full runs passed with a copy of the script that waits for the fade.
