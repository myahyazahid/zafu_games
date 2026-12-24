# Campaign V09, the five films remade

[Play offline](../../output/builds/campaign-v09.html) · [Frames from the films](../../output/previews/campaign-v09.jpg) · [Health bars, V08](campaign-v08.md) · [Films in V05](campaign-v05.md)

Private review. V08 with new films and full screen. All earlier builds stay available. Same save. The build embeds AMVs audio and must stay private.

The owner rejected the V05 films: stiff motion and poor pictures. Length, dialogue, cues and the state after each film are unchanged.

## Motion

- Lyra had 11 bones. [Her second rig](../../assets/characters/lyra/runtime/lyra-v02.glb) has 57 joints with fingers, braid and skirt on the same model. All chapters use it, so she also walks, runs, hangs and climbs with recorded motion in play.
- Films play recorded clips: 35 for Zafu and Lyra, 12 for the Captain. Hands, eyes and leaning are aimed on top. [people.js](../../story/people.js) and [sister.js](../../story/sister.js) hold the actors.
- Steps follow the measured stride of each clip, so feet stay in place.
- A sweep of every frame looked for hands, heads and feet that jump within a shot. The two found are fixed.

## Pictures

- Home-made props gave way to free models: cart, houses, tower, spruces, fences, grass, mountains, table, candle, stools, shelves, irons, crescent, sun medal, bell and bench. [Sources and licences](../../assets/films/README.md). Authors are in the game credits.
- The mark on the palm and wrist is painted from scans of real ink. Fire is a prepared image sequence. Skies come from a photographed sunset.
- The ridge at the end of the escape shows a valley, a village and a wood. The old coloured cones are gone.
- Camera, light and staging were set again shot by shot.

## Also new

- F11, or the button in the title and pause menus, switches full screen. Esc still pauses. Holding Esc leaves full screen. The game keeps drawing at most 1280 by 720.
- After Continue, Space could press the same button again and restart the chapter if no frame had been drawn since. Title buttons now work only on the title.
- Film materials are drawn once while the chapter loads, and the number of lights no longer changes inside a film.

## Checks

Run in a cloud container with software rendering:

@@CHECKS@@

@@LAPTOP@@

Two checks were at fault and are fixed: `play-campaign.cjs` waits for the old chapter's sound to fade, and its test save survives a reload.

Open: nobody has judged the voices by ear yet.
