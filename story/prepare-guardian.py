"""Repack the original geometry with smaller embedded maps for Chapter 6."""
from pathlib import Path
from PIL import Image
from io import BytesIO
import json, struct

folder = Path(__file__).resolve().parents[1] / 'assets/characters/guardian'
source = (folder / 'hasil/guardian-v01.glb').read_bytes()
length = struct.unpack_from('<I', source, 12)[0]
doc = json.loads(source[20:20+length])
binary = source[28+length:]
images = {im['bufferView']: (i, im) for i, im in enumerate(doc['images'])}
data = bytearray()
for i, view in enumerate(doc['bufferViews']):
    start = view.get('byteOffset', 0)
    raw = binary[start:start+view['byteLength']]
    if i in images:
        n, desc = images[i]
        img = Image.open(BytesIO(raw)).convert('RGB')
        edge = (2048, 512, 1024)[n]
        stream = BytesIO()
        img.resize((edge, edge), Image.Resampling.LANCZOS).save(
            stream, 'JPEG', quality=(89, 78, 88)[n], subsampling=0, optimize=True)
        desc['mimeType'] = 'image/jpeg'
        raw = stream.getvalue()
    data.extend(bytes(-len(data) % 4))
    view.update(byteOffset=len(data), byteLength=len(raw))
    data.extend(raw)
doc['buffers'][0]['byteLength'] = len(data)
data.extend(bytes(-len(data) % 4))
meta = json.dumps(doc, separators=(',', ':')).encode()
meta += b' ' * (-len(meta) % 4)
out = folder / 'runtime/guardian-v01.glb'
out.parent.mkdir(exist_ok=True)
out.write_bytes(struct.pack('<4sIII4s', b'glTF', 2, 28+len(meta)+len(data), len(meta), b'JSON')
                + meta + struct.pack('<I4s', len(data), b'BIN'+bytes(1)) + data)
print(out.name, out.stat().st_size)
