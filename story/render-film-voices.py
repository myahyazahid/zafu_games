"""Render the voice takes. python render-film-voices.py [take ...]
Needs NumPy, ONNX Runtime, FFmpeg and the Kokoro files in tmp/kokoro (see README)."""
from pathlib import Path
import json, subprocess, sys
import numpy as np
import onnxruntime as ort

base = Path(__file__).resolve().parent
models = base.parent / 'tmp/kokoro'
RATE = 24000
VOICES = {'Zafu': 'am_michael', 'Lyra': 'af_heart', 'Captain': 'am_onyx', 'Villager': 'am_echo',
          'Baker': 'am_puck', 'Woodcutter': 'am_fenrir', 'Eclipse Soldier': 'am_adam', 'Survivor': 'bf_isabella'}
# Older voices: a lower, slower throat.
THROAT = {'Survivor': .9, 'Woodcutter': .93, 'Eclipse Soldier': .92}
# take, speed, pronunciation. Speaker and caption text stay in film-lines.json.
TAKES = [
    ('V05-P01-1', .98, 'ʌv kˈɔɹs ju dˈɪd, bˈɪɡ bɹˈʌðəɹ.'),
    ('V05-P01-2', .84, 'hˈWz ðə hˈænd?'),
    ('V05-P01-3', .94, 'lˈIɹə? wˈɛɹ ɑɹ jˈu?'),
    ('V05-P02-1', .98, 'lˈɑk ɪt. dˈOnt lˈɛt hɪm bˈæk ˈɪn.'),
    ('V05-P03-1', .96, 'tˈu ʃˈɔɹt wˈɪsᵊlz. ðˈæts hˈɜɹ.'),
    ('V05-P06-1', .92, 'ju wɜɹ tɹˈIɪŋ tə bɹˈɪŋ mi tə hˈɜɹ.'),
    ('V05-P07-1', .92, 'ðˈæt skˈɑɹ… ɪts mˈIn.'),
    ('V05-P12-1', .94, 'zˈɑfu?'),
    ('V05-P12-2', .94, 'hˌW dɪd ju nˈO ɪt wəz mˈi?'),
    ('V05-P12-3', .90, 'I nˈO jʊɹ ˈIz.'),
    ('V05-P12-4', .94, 'wʌtˈɛvəɹ hˈæpənz, dˈOnt lˈʊk ɪn ðə mˈɪɹəɹ.'),
    ('V05-P13-1', .90, 'ju stˈɪl θˈɪŋk I tˈʊk hɜɹ?'),
    ('V05-P14-1', .88, 'ˈI ˈOpənd ðə kˈAʤ. jˈu tˈɔɹ θɹu ðə vˈɪlɪʤ.'),
    ('V05-P14-2', .90, 'ðˈOz tɹˈæks… ðA wɜɹ mˈIn.'),
    ('V05-P15-1', .96, 'tˈAk ɪt ˈWt ʌv hɪm. ɡˈɪv ɪt tə mˈi.'),
    ('V05-P15-2', .86, 'ðɛn ɡˈɪv mi jɔɹ hˈænd.'),
    ('V05-P16-1', .90, 'wˈʌn bˈɛɹz ðə ʃˈAp. ði ˈʌðəɹ bˈɛɹz ðə kˈɜɹs.'),
    ('V05-P17-1', 1.06, 'ɪts hˈændz, zˈɑfu!'),
    ('V05-P20-1', .94, 'lˈɪsən tə mˈi. tˈu ʃˈɔɹt wˈʌnz, ɹɪmˈɛmbəɹ?'),
    ('V05-P21-1', 1.08, 'zˈɑfu, ðə flˈɔɹ!'),
    ('V05-P22-1', .96, 'ðɪs tˈIm, tˈAk mI hˈænd.'),
    ('V05-P23-1', .88, 'ˈI hæv tə tˈɛl ðɛm wʌt ˈI dˈɪd.'),
    ('V05-P23-2', .90, 'wil tˈɛl ðɛm təɡˈɛðəɹ.'),
    ('V09-P25-1', 1.02, 'jˈu hæv mI blˈʌd. lˈiv mI bɹˈʌðəɹ əlˈOn!'),
    ('V09-P27-1', .96, 'hˈOld stˈɪl. ˈIv ɡˈɑt ju.'),
    ('V09-P28-1', .82, 'zˈɑfu…?'),
    ('V09-P28-2', .88, 'hˈA. ɪts mˈi.'),
    ('V09-P28-3', .90, 'ju ʃˈʊdᵊnt hæv kˈʌm.'),
    ('V09-P28-4', .92, 'ju ɹˈiᵊli θˈɔt ˈId lˈiv ju hˈɪɹ?'),
    ('V09-P28-5', .86, 'jʊɹ hˈænd… ɪts ɡˈɛTɪŋ wˈɜɹs.'),
    ('V09-P28-6', .90, 'ju wɜɹ lˈʊkɪŋ fɔɹ ə kjˈʊɹ, wˈɜɹᵊnt ju?'),
    ('V09-P28-7', .86, 'ˈI θˈɔt ˈI kʊd sˈAv ju.'),
    ('V09-P28-8', .88, 'wˌʌt dɪd ðA dˈu tə ju?'),
    ('V09-P28-9', .84, 'hi jˈuzd mI blˈʌd tə ˈOpən ðə sˈil.'),
    ('V09-P28-10', .90, 'ðˈɛn wi klˈOz ɪt.'),
    ('V09-P28-11', .82, 'zˈɑfu…'),
    ('V09-P28-12', .84, 'təɡˈɛðəɹ.'),
    ('V09-P01-1', 1.0, 'θɹˈi dˈAz ɪn ðə hˈɪlz, ænd ju stˈɪl mˈAd ɪt bəfˈɔɹ klˈOzɪŋ.'),
    ('V09-P01-2', .96, 'mI lˈɪTᵊl sˈɪstəɹ wʊd nˈɛvəɹ fəɹɡˈɪv mi. sˈAv ðə ʧˈɛɹi wˈʌn fɔɹ lˈIɹə.'),
    ('V09-P02-1', .96, 'lˈIɹə? ˈI bɹˈɔt jʊɹ fˈAvəɹət.'),
    ('V09-P02-2', .84, 'lˈIɹə…?'),
    ('V09-P03-1', .94, 'kˈæptən? dˈɪd ju ɡˈɛt mI lˈɛTəɹ əbˌWt ðə fˈivəɹ?'),
    ('V09-P03-2', .84, 'hˌu ˈɛls hæz sˈin jʊɹ nˈOts?'),
    ('V09-P04-1', .82, 'ju ʃʊd hæv lˈɛft ðə pˈæst bˈɛɹid.'),
    ('V09-P05-1', .88, 'ˌWəɹ ˈOld hˈIdɪŋ plˈAs.'),
    ('V09-P06-1', .92, 'ðə fˈivəɹ stˈɑɹTᵻd ɪn dˈʌskhˌɑlO. ðə sˈAm blˈæk vˈAnz æz ɑn mI bɹˈʌðəɹz hˈænd.'),
    ('V09-P06-2', .94, 'ði ˈOld bɹˈɪʤ. ˈI kæn ɡˈɛt ðɛɹ bI mˈɔɹnɪŋ.'),
    ('V09-P08-1', .88, 'lˈIɹə. jˈu mˈAd ɪt ðˈɪs fˈɑɹ.'),
    ('V09-P10-1', .98, 'dˈɪd sˈOlʤəɹz kˈʌm θɹu hˈɪɹ wɪð ə jˈʌŋ wˈʊmən?'),
    ('V09-P10-2', .88, 'ðˈæt hˈænd… ju ʃˈʊdᵊnt hæv kˌʌm bˈæk.'),
    ('V09-P10-3', .96, 'bˈæk? ˈIv nˈɛvəɹ bɪn hˈɪɹ.'),
    ('V09-P11-1', .92, 'ˈizi. ˈIm nˌɑt ɡˌOɪŋ tə hˈɜɹt ju.'),
    ('V09-P12-1', .90, 'ɪts ðə sˈAm mˈɑɹk.'),
    ('V09-P14-1', 1.08, 'ðˈɛɹ! bI ðə wˈɛl!'),
    ('V09-P15-1', .98, 'mI sˈɪstəɹ. wˈIt hˈɛɹ, sˈɪlvəɹ kɹˈɛsənt. hˈæv ju sˈin hɜɹ?'),
    ('V09-P15-2', .94, 'ðɪs mˈɔɹnɪŋ. ðA tˈʊk hɜɹ θɹu ðə fˈɔɹəst, tə ði ˈOld sˈæŋkʧuˌɛɹi.'),
    ('V09-P15-3', .94, 'ʃi ˈæskt əbˌWt ə bˈY hu əskˈApt ðɪs vˈɪlɪʤ sˌɛvəntˈin jˈɪɹz əɡˌO.'),
    ('V09-P15-4', .96, 'wˌʌt bˈY?'),
    ('V09-P15-5', .78, 'jˈu.'),
    ('V09-P16-1', 1.02, 'ðə vˈɛsᵊl hæz ɹətˈɜɹnd! tˈAk hɪm əlˈIv!'),
    ('V09-P16-2', .92, 'hˈOld ˈɑn, lˈIɹə.'),
]


def finish(wave):
    """Trim to the speech, even out the level between takes and soften both ends."""
    level = np.sqrt(np.convolve(wave**2, np.ones(480) / 480, 'same'))
    heard = np.flatnonzero(level > level.max() * .025)
    wave = wave[max(0, heard[0] - 960):heard[-1] + 3600].copy()
    level = np.sqrt(np.convolve(wave**2, np.ones(480) / 480, 'same'))
    wave *= .115 / np.sqrt((wave[level > level.max() * .1]**2).mean())
    # A soft knee keeps loud consonants below full scale without clipping.
    wave = np.where(abs(wave) > .6, np.sign(wave) * (.6 + .3 * np.tanh((abs(wave) - .6) / .3)), wave)
    ramp = np.linspace(0, 1, 240)
    wave[:240] *= ramp
    wave[-1200:] *= np.linspace(1, 0, 1200)
    return wave.astype(np.float32)


if __name__ == '__main__':
    sheet = base / 'film-lines.json'
    lines = json.loads(sheet.read_text(encoding='utf8'))
    tokens = json.loads((models / 'tokenizer.json').read_text(encoding='utf8'))['model']['vocab']
    session = ort.InferenceSession(str(models / 'model_quantized.onnx'), providers=['CPUExecutionProvider'])
    for take, speed, ipa in TAKES:
        if len(sys.argv) > 1 and take not in sys.argv[1:]:
            continue
        seq = [tokens[c] for c in ipa]
        speaker = lines[take]['speaker']
        style = np.fromfile(models / (VOICES[speaker.split(' · ')[0]] + '.bin'), dtype=np.float32).reshape(-1, 256)
        # The two published files name the first input differently.
        name = session.get_inputs()[0].name
        wave = session.run(None, dict(style=style[len(seq):len(seq) + 1],
                                      speed=np.array([speed / THROAT.get(speaker, 1)], np.float32),
                                      **{name: np.array([[0, *seq, 0]], np.int64)}))[0].ravel()
        assert np.isfinite(wave).all() and abs(wave).max() > .01
        if speaker in THROAT:
            k = THROAT[speaker]
            wave = np.interp(np.arange(0, len(wave) - 1, k), np.arange(len(wave)), wave)
        wave = finish(wave)
        # The villager speaks from behind a closed shutter.
        tone = ['-af', 'highpass=f=180,lowpass=f=2600,volume=1.25'] if speaker == 'Villager' else ['-af', 'highpass=f=65']
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                        *tone, '-c:a', 'libvorbis', '-q:a', '4', str(base / 'voice' / (take + '.ogg'))],
                       input=wave.tobytes(), check=True)
        lines[take]['seconds'] = round(len(wave) / RATE, 2)
        print(take, speaker, lines[take]['seconds'])
    sheet.write_text(json.dumps(lines, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
