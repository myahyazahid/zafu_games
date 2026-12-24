# 5E · Campaign V05, films and voices

[Play offline](../../output/builds/campaign-v05.html) · [Twenty frames from the five films](../../output/previews/campaign-v05.jpg) · [Connected maps, V04](campaign-v04.md)

Private review. V01, V02 and V04 stay available. Same save, so progress carries over. The build embeds AMVs audio and must stay private.

## Films

All five run in the game engine from one film clock. Enter skips. Holding Space for 0.65 s skips. Esc or leaving the window pauses.

| Film | Length | Where | After it |
| --- | ---: | --- | --- |
| CS01 Opening | 60 s | New story, before control | Control at the first step, stop `Village Road` |
| CS02 Reunion | 25 s | Chapter 4, Lyra's cell | Lyra wears the crescent, the mark shows |
| CS03 Betrayal | 45 s | Chapter 5, Mirror Hall | Mark moves to Lyra, Captain duel |
| CS04 Awakening | 20 s | Chapter 6, first frame | Same safe opening against the Guardian |
| CS05 Ending | 40 s | Chapter 7, the ridge | Credits. Completion is saved before it starts |

- CS01 is new. There is no horse model, so Zafu pulls the medicine cart by hand. The set is loaded only for a new story and freed when control starts.
- Zafu kept his low fighting stance in CS02, CS03 and CS05. He now stands, walks and sits.
- CS02 and CS03 were two or three long wide shots. They now cut to faces, hands and the mark when a line needs it.
- The Guardian lifts its head so the face is visible. In CS05 both walk around the ledge. They used to pass through it.
- The crescent now sits at Lyra's collar.

## Voices

23 takes, made locally with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache-2.0). [render-film-voices.py](../../story/render-film-voices.py) holds the recipe. Vectors: Zafu am_michael, Lyra af_heart, Captain am_onyx, Villager am_echo, low-pass. A speech recogniser and level checks passed over the takes. Nobody has judged the acting by ear yet.

| Take | Speaker | Line | File |
| --- | --- | --- | --- |
| P01-1 | Lyra | Of course you did, big brother. | [1.86 s](../../story/voice/V05-P01-1.ogg) |
| P01-2 | Captain | How’s the hand? | [1.35 s](../../story/voice/V05-P01-2.ogg) |
| P01-3 | Zafu | Lyra? Where are you? | [1.48 s](../../story/voice/V05-P01-3.ogg) |
| P02-1 | Villager | Lock it. Don’t let him back in. | [1.97 s](../../story/voice/V05-P02-1.ogg) |
| P03-1 | Zafu | Two short whistles. That’s her. | [1.87 s](../../story/voice/V05-P03-1.ogg) |
| P06-1 | Zafu | You were trying to bring me to her. | [1.84 s](../../story/voice/V05-P06-1.ogg) |
| P07-1 | Zafu | That scar… it’s mine. | [1.53 s](../../story/voice/V05-P07-1.ogg) |
| P12-1 | Lyra | Zafu? | [0.79 s](../../story/voice/V05-P12-1.ogg) |
| P12-2 | Zafu | How did you know it was me? | [1.58 s](../../story/voice/V05-P12-2.ogg) |
| P12-3 | Lyra | I know your eyes. | [1.15 s](../../story/voice/V05-P12-3.ogg) |
| P12-4 | Lyra | Whatever happens, don’t look in the mirror. | [2.26 s](../../story/voice/V05-P12-4.ogg) |
| P13-1 | Captain | You still think I took her? | [1.94 s](../../story/voice/V05-P13-1.ogg) |
| P14-1 | Captain | I opened the cage. You tore through the village. | [2.90 s](../../story/voice/V05-P14-1.ogg) |
| P14-2 | Zafu | Those tracks… they were mine. | [1.76 s](../../story/voice/V05-P14-2.ogg) |
| P15-1 | Lyra | Take it out of him. Give it to me. | [1.95 s](../../story/voice/V05-P15-1.ogg) |
| P15-2 | Captain | Then give me your hand. | [1.56 s](../../story/voice/V05-P15-2.ogg) |
| P16-1 | Captain | One bears the shape. The other bears the curse. | [2.87 s](../../story/voice/V05-P16-1.ogg) |
| P17-1 | Lyra | Its hands, Zafu! | [1.23 s](../../story/voice/V05-P17-1.ogg) |
| P20-1 | Lyra | Listen to me. Two short ones, remember? | [2.42 s](../../story/voice/V05-P20-1.ogg) |
| P21-1 | Lyra | Zafu, the floor! | [1.10 s](../../story/voice/V05-P21-1.ogg) |
| P22-1 | Zafu | This time, take my hand. | [1.64 s](../../story/voice/V05-P22-1.ogg) |
| P23-1 | Zafu | I have to tell them what I did. | [2.14 s](../../story/voice/V05-P23-1.ogg) |
| P23-2 | Lyra | We’ll tell them together. | [1.37 s](../../story/voice/V05-P23-2.ogg) |

P14-1 is one take in two parts. Captions follow the film clock, so a missing recording never holds a film.

## Source

[opening.js](../../story/opening.js) and [opening-set.js](../../story/opening-set.js) hold CS01. [film-cues.js](../../story/film-cues.js) times lines, captions and sounds. [dialogue.js](../../story/dialogue.js) plays voices and captions in every chapter. [film-pose.js](../../story/film-pose.js) holds the shared acting tools. [fresh-skins.js](../../story/fresh-skins.js) fixes a three.js quirk that showed a character one frame late, or not at all, on the first frame of a shot.

## Checks

Run in a cloud container with software rendering:

- `check-films.cjs` (`bench-films.cjs` measures their frame pacing), all five films: exact length, every line heard and captioned, Enter, hold Space, a tap of Space, pause, window switch, mute, reload and lost recordings. Every route leaves the same state.
- `play-campaign.cjs`: one run from New Game to the credits, all seven chapters, no page errors.
- `check-campaign.cjs`: screens, storage, haste, resume and memory. `check-passages.cjs` and `check-mountain-pass.cjs`.
- All eleven `test-*.mjs` files.

The fresh-skins fix came after those runs. The five films were redrawn with it and the frames in the preview come from that build.

On the laptop at 1280 by 720, `bench-films.cjs`: CS01 88 fps, CS02 83, CS03 67, CS04 78, CS05 118. CS01 and CS03 had one hitch each, 243 and 854 ms. [Campaign V09](campaign-v09.md) remakes these films.

Not done: nobody has judged the voices by ear yet. The per-chapter `check-*.cjs` scripts and `test-mirror-grip.cjs` were not rerun. The seven standalone chapters build but were not released.
