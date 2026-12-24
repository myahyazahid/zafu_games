# Silent Village V15 · Duskhollow, and Campaign V11

[Play chapter 1](../../output/builds/silent-village-v15.html) · [Play the campaign](../../output/builds/campaign-v11.html) · [Every area and film shot](../../output/previews/silent-village-v15.jpg) · [Design](../storyboard/gerhana/duskhollow-v01/index.html) · [Assets and licences](../../assets/environment/duskhollow/README.md)

Stage 5F.1. Private review. Both builds embed AMVs audio and must stay private. Older builds stay as they are.

## What the player meets

| Place | What happens |
| --- | --- |
| Opening film, 110 s | Market in the rain, two pies, an empty house. Earlier that day the Captain comes for Lyra with two guards. She hides a page and her brooch breaks. Zafu finds the notes, rides through the night past a headless statue and over an old bridge, finds blue cloth on a prison wagon, and sees Duskhollow. Title, then the camera sinks behind him |
| South Road | Wheel ruts lead down past the guards' camp |
| The Woodcutter | He sees Zafu's hand, drops the axe and bolts his door |
| South Barn | A cursed villager kneels there. Walk around him, or break the curse. He is never killed |
| Market Square | The bell rings once, everybody stops and tiles fall. The Troll sleeps beside the road and wakes only for someone close |
| Market Street or Bakery Yard | Two ways. By the well a shadow crosses the stones and one soldier drops. Through the yard one soldier walks around a cart, and the door falls shut behind Zafu |
| The Bakery | A woman behind a shutter tells of Lyra, and of a boy who escaped seventeen years ago. "What boy?" "You." |
| North Gate | "The vessel has returned! Take him alive!" The Orc guards the gate, one elite joins him |

- **Health carries over** from chapter 1 to 2, 3 and 4. A checkpoint or a retry gives 250. Chapters 5 to 7 start at 250 as before.
- **Save.** The campaign uses `zafu.campaign.v7.1`. Saves of V10 and V09 are left alone, so V11 starts a new story.
- **Checkpoints.** Cliff Road, South Barn, Market Square, North Gate.
- **24 new lines**, P01 to P16, made with Kokoro. The old whistle signal is gone from this chapter.

## Choices to review

- The Captain's face is visible. The witness says "You".
- Every person, the horse, the wagon, cages, walls, barn, well, rocks and most props come from free libraries. Built in code: ground, rain, puddles, stalls, fire, light and parts of the bridge deck. Lyra's two notes are drawn by script in a handwriting font.
- The horse has the body of one free model and the gaits of another, because no single free one had both.
- The witness finishes her story even when Zafu runs on.

## Checks

- `node story/test-dusk-route.mjs`: both ways, fighting and walking past, every checkpoint, the curse, the sleeping troll, death, and line lengths.
- `node story/check-silent-village.cjs`: the same in the page, plus the film watched and skipped early and late.
- Campaign: two clean runs to the credits, all crossings, all checkpoints, pause, death, mute, quitting, CS01, and two laps on foot without a leak.
- `node story/bench-silent-village.cjs` measures frame times on a graphics card. On the laptop's Intel UHD at 1280x720 the twelve measured scenes, two of them from the film, have medians of 10.4 to 14.6 ms and p95 of 11.1 to 17.2 ms (limits 33.3 and 42 ms). No crossing holds a frame longer than 150 ms. While the next chapter is being prepared there are single frames of up to 133 ms (1 to 2), 120 ms (2 to 3), 244 ms (4 to 5) and 224 ms (6 to 7).

## Open

- **Length.** The scripted player needs 1:06 to 1:09 after the film, or 0:39 when it runs past everybody. The design asks for 4:40 of play after the film. A first run by a person has not been timed.
- Difficulty and the new voices have not been judged by a person.
- Campaign size: 57.6 MB of the 60 MB limit.
