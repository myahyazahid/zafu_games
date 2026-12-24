"""Render the 23 v0.5 takes. python render-film-voices.py [take ...]
Needs NumPy, ONNX Runtime, FFmpeg and the Kokoro files in tmp/kokoro (see README)."""
from pathlib import Path
import json, subprocess, sys
import numpy as np
import onnxruntime as ort

base = Path(__file__).resolve().parent
models = base.parent / 'tmp/kokoro'
RATE = 24000
VOICES = {'Zafu': 'am_michael', 'Lyra': 'af_heart', 'Captain': 'am_onyx', 'Villager': 'am_echo'}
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
        style = np.fromfile(models / (VOICES[speaker] + '.bin'), dtype=np.float32).reshape(-1, 256)
        wave = session.run(None, dict(input_ids=np.array([[0, *seq, 0]], np.int64),
                                      style=style[len(seq):len(seq) + 1],
                                      speed=np.array([speed], np.float32)))[0].ravel()
        assert np.isfinite(wave).all() and abs(wave).max() > .01
        wave = finish(wave)
        # The villager speaks from behind a closed shutter.
        tone = ['-af', 'highpass=f=180,lowpass=f=2600,volume=1.25'] if speaker == 'Villager' else ['-af', 'highpass=f=65']
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-',
                        *tone, '-c:a', 'libvorbis', '-q:a', '4', str(base / 'voice' / (take + '.ogg'))],
                       input=wave.tobytes(), check=True)
        lines[take]['seconds'] = round(len(wave) / RATE, 2)
        print(take, speaker, lines[take]['seconds'])
    sheet.write_text(json.dumps(lines, ensure_ascii=False, indent=1) + '\n', encoding='utf8')
