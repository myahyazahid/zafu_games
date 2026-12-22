"""Offline studio recipe. Keep the model and voice vectors out of the web package."""
from pathlib import Path
import subprocess, json, sys
import onnxruntime as ort
import numpy as np

base = Path(__file__).resolve().parent
models = base.parent / 'tmp/kokoro'
out = base / 'voice'
out.mkdir(exist_ok=True)
tokens = json.loads((models/'tokenizer.json').read_text(encoding='utf8'))['model']['vocab']
session = ort.InferenceSession(str(models/'model_quantized.onnx'), providers=['CPUExecutionProvider'])
for take, voice, ipa in [
    ('P01-1','af_heart','zˈɑfu! wˈAk ˈʌp!'),
    ('P01-2','am_michael','lˈIɹə? wˈɛɹ ɑɹ jˈu?'),
    ('P04-1','am_michael','ʃi wəz wˈɔkɪŋ bɪsˈId ju.'),
    ('P06-1','af_heart','ɪf ju fˈInd mI bɹˈʌðəɹ, bɹˈɪŋ hɪm tə mˈi.'),
    ('P07-1','am_michael','ðæt skˈɑɹ, ɪts mˈIn.'),
    ('P08-1','am_michael','Iv dˈʌn ðɪs bɪfˈɔɹ.'),
    ('P10-1','af_heart','zˈɑfu?'),
    ('P10-2','am_michael','hˌW dɪd ju nˈO ɪt wəz mˈi?'),
    ('P10-3','af_heart','I nˈO jʊɹ ˈIz.'),
    ('P11-1','am_michael','hˈu bɹˈɔt ju hˈɪɹ?'),
    ('P11-2','af_heart','lˈAtəɹ. wʌtˈɛvəɹ hˈæpənz, dˈOnt lˈʊk ɪn ðə mˈɪɹəɹ.'),
    ('P12-1','af_heart','nˈW! kˈʌt ɪt!'),
    ('P13-1','am_michael','ju stˈɪl θˈɪŋk I tˈʊk hɜɹ?'),
    ('P13-2','af_heart','plˈiz. dˈOnt mˈAk hɪm wˈɑtʃ.'),
    ('P14-1','am_michael','ˈI ˈOpənd ðə kˈAʤ. jˈu tˈɔɹ θɹu ðə vˈɪlɪʤ.'),
    ('P14-2','am_michael','ðOz tɹˈæks, ðA wɜɹ mˈIn.'),
    ('P15-1','af_heart','tˈAk ɪt ˈWt ʌv hɪm. ɡˈɪv ɪt tə mˈi.'),
    ('P15-2','am_michael','ðɛn ɡˈɪv mi jɔɹ hˈænd.'),
    ('P16-1','am_michael','wˈʌn bˈɛɹz ðə ʃˈAp. ði ˈʌðəɹ bˈɛɹz ðə kˈɜɹs. æt lˈæst, jʊɹ bˈOθ hˈɪɹ.'),
    ('P17-1','af_heart','ɪts hˈændz, zˈɑfu!'),
    ('P18-1','am_michael','ˈI kæn hˈOld ɪt. ɡɛt klˈɪɹ!'),
    ('P20-1','af_heart','lˈɪsən tə mˈi. tˈu ʃˈɔɹt wˈʌnz, ɹɪmˈɛmbəɹ?'),
    ('P21-1','af_heart','zˈɑfu, ðə flˈɔɹ!'),
    ('P22-1','am_michael','ðɪs tˈIm, tˈAk mI hˈænd.'),
    ('P23-1','am_michael','ˈI hæv tə tˈɛl ðɛm wʌt ˈI dˈɪd.'),
    ('P23-2','af_heart','wil tˈɛl ðɛm təɡˈɛðəɹ.')
]:
    if len(sys.argv)>1 and take not in sys.argv[1:]: continue
    seq = [tokens[c] for c in ipa]
    style = np.fromfile(models/(voice+'.bin'), dtype=np.float32).reshape(-1,256)
    wave = session.run(None,dict(input_ids=np.array([[0,*seq,0]],np.int64),
                                  style=style[len(seq):len(seq)+1],
                                  speed=np.array([0.94],np.float32)))[0].ravel()
    assert np.isfinite(wave).all() and abs(wave).max() > .01
    wave *= .86/abs(wave).max()
    rate = 21500 if take in {'P13-1','P14-1','P15-2','P16-1'} else 24000
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(rate),'-ac','1',
                    '-i','-','-ar','24000','-c:a','libvorbis','-q:a','5',str(out/(take+'.ogg'))],
                   input=wave.tobytes(),check=True)
    print(take,voice,len(wave)/rate)
