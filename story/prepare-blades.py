"""Create the small embedded sword variants from nodgerty's Sketchfab GLBs."""
from pathlib import Path
from PIL import Image
from io import BytesIO
import struct,json
folder=Path(__file__).resolve().parents[1]/'assets/environment/spirit-blade'
for name in ['magma-forged-hook-sword','crystal-elemental-sword']:
    src=folder/(name+'-v01.glb')
    b=src.read_bytes()
    length=struct.unpack_from('<I',b,12)[0]
    j=json.loads(b[20:20+length])
    assert len(j['materials'])==1 and not any('uri' in i for i in j['images']+j['buffers'])
    binary=b[28+length:]
    out=bytearray()
    images={img['bufferView']:img for img in j['images']}
    for i,view in enumerate(j['bufferViews']):
        a=view.get('byteOffset',0)
        raw=binary[a:a+view['byteLength']]
        if i in images:
            image=images[i]
            idx=j['textures'][0]['source']
            edge=768 if image is j['images'][idx] else 512
            stream=BytesIO()
            im=Image.open(BytesIO(raw)).convert('RGB')
            im.thumbnail((edge,edge),Image.Resampling.LANCZOS)
            im.save(stream,'JPEG',quality=90,subsampling=0,optimize=True)
            image['mimeType']='image/jpeg'
            raw=stream.getvalue()
        out.extend(bytes(-len(out)%4))
        view.update(byteOffset=len(out),byteLength=len(raw))
        out.extend(raw)
    j['buffers'][0]['byteLength']=len(out)
    out.extend(bytes(-len(out)%4))
    meta=json.dumps(j,separators=(',',':')).encode()
    meta+=b' '*(-len(meta)%4)
    dest=folder/(name+'-runtime-v01.glb')
    dest.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(meta)+len(out),len(meta),b'JSON')
                 +meta+struct.pack('<I4s',len(out),b'BIN\0')+out)
    print(name,dest.stat().st_size)
